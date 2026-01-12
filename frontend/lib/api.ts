export async function fetchJobs() {
  const res = await fetch("http://localhost:5000/jobs", {
    cache: "no-store", // prevents caching
  });
  return res.json();
}
