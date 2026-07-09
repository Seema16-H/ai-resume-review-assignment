import { useEffect, useState } from "react";
import { api } from "../api/client";

interface Option {
  id: string;
  label: string;
}

export default function ReviewPage() {
  const [jobs, setJobs] = useState<Option[]>([]);
  const [candidates, setCandidates] = useState<Option[]>([]);
  const [jobId, setJobId] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.listJobs().then((data) => setJobs(data.map((j: any) => ({ id: j.id, label: j.title }))));
    api
      .listCandidates()
      .then((data) => setCandidates(data.map((c: any) => ({ id: c.id, label: c.full_name }))));
  }, []);

  async function handleTrigger(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await api.triggerReview({ candidateId, jobDescriptionId: jobId });
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Trigger AI Review</h2>
      <form onSubmit={handleTrigger} style={{ display: "grid", gap: 10, maxWidth: 500 }}>
        <select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} required>
          <option value="">Select candidate</option>
          {candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select value={jobId} onChange={(e) => setJobId(e.target.value)} required>
          <option value="">Select job</option>
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.label}
            </option>
          ))}
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Running AI review..." : "Trigger Review"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
          <h3>Result</h3>
          <p>Role fit score: <strong>{result.review.role_fit_score}</strong>/100</p>
          <p>Missing mandatory skills: {result.review.missing_mandatory_skills.join(", ") || "None"}</p>
          <p>Recommended complexity: {result.review.recommended_assignment_complexity}</p>
          <p>Interviewer notes: {result.review.interviewer_notes}</p>
        </div>
      )}
    </div>
  );
}
