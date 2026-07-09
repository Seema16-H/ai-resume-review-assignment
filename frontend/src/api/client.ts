// Single, small API client. Every network call in the app goes through
// here, so if the base URL or error handling changes, there's one place
// to update it.
const BASE_URL = "/api";

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const body = await res.json();
  if (!res.ok) {
    throw new Error(body?.error?.message || "Request failed");
  }
  return body.data;
}

export const api = {
  createJob: (data: unknown) => request("/jobs", { method: "POST", body: JSON.stringify(data) }),
  listJobs: () => request("/jobs"),

  createCandidate: (data: unknown) =>
    request("/candidates", { method: "POST", body: JSON.stringify(data) }),
  listCandidates: () => request("/candidates"),

  triggerReview: (data: unknown) =>
    request("/reviews", { method: "POST", body: JSON.stringify(data) }),
  getReviewResult: (id: string) => request(`/reviews/${id}`),
  getHistory: () => request("/reviews/history"),
};
