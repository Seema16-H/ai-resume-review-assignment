import { useEffect, useState } from "react";
import { api } from "../api/client";

interface HistoryRow {
  review_request_id: string;
  status: string;
  created_at: string;
  candidate_name: string;
  job_title: string;
  role_fit_score: number | null;
  recommended_assignment_complexity: string | null;
}

export default function HistoryPage() {
  const [rows, setRows] = useState<HistoryRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getHistory().then(setRows).catch((err) => setError(err.message));
  }, []);

  return (
    <div>
      <h2>Review History</h2>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
            <th>Candidate</th>
            <th>Job</th>
            <th>Status</th>
            <th>Role Fit</th>
            <th>Complexity</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.review_request_id} style={{ borderBottom: "1px solid #f0f0f0" }}>
              <td>{r.candidate_name}</td>
              <td>{r.job_title}</td>
              <td>{r.status}</td>
              <td>{r.role_fit_score ?? "-"}</td>
              <td>{r.recommended_assignment_complexity ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
