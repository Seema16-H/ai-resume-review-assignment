import { useEffect, useState } from "react";
import { api } from "../api/client";

interface Candidate {
  id: string;
  full_name: string;
  email: string | null;
}

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadCandidates() {
    try {
      setCandidates(await api.listCandidates());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    loadCandidates();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.createCandidate({ fullName, email: email || undefined, resumeText });
      setFullName("");
      setEmail("");
      setResumeText("");
      await loadCandidates();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Submit Candidate Resume</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, maxWidth: 500 }}>
        <input placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <input placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
        <textarea
          placeholder="Paste resume text here"
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={6}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Submit Candidate"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <h3 style={{ marginTop: 32 }}>Candidates</h3>
      <ul>
        {candidates.map((c) => (
          <li key={c.id}>
            {c.full_name} {c.email ? `(${c.email})` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
