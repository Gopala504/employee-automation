"use client";

import { useEffect, useState, Fragment } from "react";
import { fetchJobs } from "../lib/api";
import { Dialog, Transition } from "@headlessui/react";

type Job = {
  id: number;
  taskName: string;
  priority: string;
  status: string;
  payload: any;
};

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Form
  const [newTaskName, setNewTaskName] = useState("");
  const [newPayload, setNewPayload] = useState("{}");
  const [newPriority, setNewPriority] = useState("Low");

  const loadJobs = async () => {
    const data = await fetchJobs();
    setJobs(data);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  async function runJob(jobId: number) {
    await fetch(`http://localhost:5000/run-job/${jobId}`, { method: "POST" });
    setTimeout(loadJobs, 4000);
  }

  const filteredJobs = jobs.filter(
    (job) =>
      (statusFilter === "All" || job.status === statusFilter) &&
      (priorityFilter === "All" || job.priority === priorityFilter)
  );

  return (
    <main className="p-4 md:p-10">
      <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center md:text-left">
        Job Scheduler Dashboard
      </h1>

      {/* ✅ Create Job */}
      <div className="mb-6 border p-4 rounded bg-gray-50 shadow-sm">
        <h2 className="text-lg font-bold mb-3">Create New Job</h2>

        <div className="grid gap-3 md:grid-cols-3">
          <input
            className="border p-2 rounded"
            placeholder="Task Name"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
          />

          <select
            className="border p-2 rounded"
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <button className="bg-blue-600 text-white rounded px-4 py-2">
            Create Job
          </button>

          <textarea
            className="border p-2 rounded md:col-span-3"
            rows={3}
            value={newPayload}
            onChange={(e) => setNewPayload(e.target.value)}
          />
        </div>
      </div>

      {/* ✅ Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <select
          className="border p-2 rounded"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="pending">Pending</option>
          <option value="running">Running</option>
          <option value="completed">Completed</option>
        </select>

        <select
          className="border p-2 rounded"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="All">All Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      {/* ✅ TABLE (Desktop) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2">Action</th>
              <th className="border p-2">ID</th>
              <th className="border p-2">Task</th>
              <th className="border p-2">Priority</th>
              <th className="border p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.map((job) => (
              <tr key={job.id}>
                <td className="border p-2 space-x-2">
                  <button
                    className="bg-blue-500 text-white px-2 py-1 rounded"
                    onClick={() => runJob(job.id)}
                  >
                    Run
                  </button>
                </td>
                <td className="border p-2">{job.id}</td>
                <td className="border p-2">{job.taskName}</td>
                <td className="border p-2">{job.priority}</td>
                <td className="border p-2 capitalize">{job.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ MOBILE CARD VIEW */}
      <div className="md:hidden space-y-4">
        {filteredJobs.map((job) => (
          <div key={job.id} className="border p-4 rounded shadow">
            <p><b>ID:</b> {job.id}</p>
            <p><b>Task:</b> {job.taskName}</p>
            <p><b>Priority:</b> {job.priority}</p>
            <p><b>Status:</b> {job.status}</p>

            <button
              className="mt-2 bg-blue-600 text-white w-full py-2 rounded"
              onClick={() => runJob(job.id)}
            >
              Run Job
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
