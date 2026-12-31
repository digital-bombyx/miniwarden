// Local patch: runs once when the server starts. Replaces the separate worker
// process, which only had search indexing left to do.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startBackgroundJobs } = await import("./lib/api/backgroundJobs");
    startBackgroundJobs();
  }
}
