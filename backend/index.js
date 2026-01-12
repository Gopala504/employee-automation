const express = require("express");
const cors = require("cors");
const axios = require("axios");
const db = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

/* ==============================
   GET ALL JOBS
============================== */
app.get("/jobs", (req, res) => {
  const query = "SELECT * FROM jobs ORDER BY createdAt DESC";

  db.query(query, (err, results) => {
    if (err) {
      console.error("Fetch jobs error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    // Parse payload JSON before sending
    const jobs = results.map((job) => ({
      ...job,
      payload: JSON.parse(job.payload),
    }));

    res.json(jobs);
  });
});

/* ==============================
   GET JOB BY ID
============================== */
app.get("/jobs/:id", (req, res) => {
  const jobId = req.params.id;

  db.query("SELECT * FROM jobs WHERE id = ?", [jobId], (err, results) => {
    if (err) {
      console.error("Fetch job error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Job not found" });
    }

    const job = results[0];
    job.payload =
      typeof job.payload === "string"
        ? JSON.parse(job.payload)
        : job.payload;

    res.json(job);
  });
});

/* ==============================
   CREATE JOB
============================== */
app.post("/jobs", (req, res) => {
  const { taskName, payload, priority } = req.body;

  if (!taskName || !payload || !priority) {
    return res.status(400).json({
      message: "taskName, payload, and priority are required",
    });
  }

  const query = `
    INSERT INTO jobs (taskName, payload, priority, status)
    VALUES (?, ?, ?, 'pending')
  `;

  db.query(
    query,
    [taskName, JSON.stringify(payload), priority],
    (err, result) => {
      if (err) {
        console.error("Create job error:", err);
        return res.status(500).json({ message: "Database error" });
      }

      res.status(201).json({
        message: "Job created successfully",
        jobId: result.insertId,
      });
    }
  );
});

/* ==============================
   RUN JOB (SIMULATE BACKGROUND)
============================== */
app.post("/run-job/:id", (req, res) => {
  const jobId = req.params.id;

  // 1️⃣ Fetch job
  db.query("SELECT * FROM jobs WHERE id = ?", [jobId], (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (results.length === 0)
      return res.status(404).json({ message: "Job not found" });

    const job = results[0];

    // 2️⃣ Update status → running
    db.query(
      "UPDATE jobs SET status='running', updatedAt=NOW() WHERE id=?",
      [jobId]
    );

    res.json({ message: "Job started" });

    // 3️⃣ Simulate processing (3 seconds)
    setTimeout(async () => {
      const completedAt = new Date();

      // 4️⃣ Update status → completed
      db.query(
        "UPDATE jobs SET status='completed', updatedAt=NOW() WHERE id=?",
        [jobId]
      );

      // 5️⃣ Trigger webhook
      try {
        const webhookUrl =
          "https://webhook.site/3345f82f-714d-4bfa-9dfb-68583c116e58";

        const webhookPayload = {
          jobId: job.id,
          taskName: job.taskName,
          priority: job.priority,
          payload: JSON.parse(job.payload),
          completedAt,
        };

        const response = await axios.post(webhookUrl, webhookPayload);
        console.log("Webhook sent successfully:", response.status);
      } catch (error) {
        console.error("Webhook failed:", error.message);
      }
    }, 3000);
  });
});

/* ==============================
   HEALTH CHECK
============================== */
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

/* ==============================
   SERVER START
============================== */
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
