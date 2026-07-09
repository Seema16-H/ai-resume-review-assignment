import { useEffect, useState } from "react";
import { api } from "../api/client";

interface Job {
  id: string;
  title: string;
  description: string;
  mandatory_skills: string[];
  nice_to_have_skills: string[];
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [mandatorySkills, setMandatorySkills] = useState("");
  const [niceToHave, setNiceToHave] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadJobs() {
    try {
      setJobs(await api.listJobs());
    } catch (err) {
      setError((err as Error).message);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.createJob({
        title,
        description,
        mandatorySkills: mandatorySkills.split(",").map((s) => s.trim()).filter(Boolean),
        niceToHaveSkills: niceToHave.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setTitle("");
      setDescription("");
      setMandatorySkills("");
      setNiceToHave("");
      await loadJobs();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Create Job Description</h2>
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, maxWidth: 500 }}>
        <input placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <textarea
          placeholder="Job description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          required
        />
        <input
          placeholder="Mandatory skills (comma separated)"
          value={mandatorySkills}
          onChange={(e) => setMandatorySkills(e.target.value)}
          required
        />
        <input
          placeholder="Nice to have skills (comma separated)"
          value={niceToHave}
          onChange={(e) => setNiceToHave(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Job"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <h3 style={{ marginTop: 32 }}>Existing Jobs</h3>
      <ul>
        {jobs.map((job) => (
          <li key={job.id} style={{ marginBottom: 8 }}>
            <strong>{job.title}</strong> — mandatory: {job.mandatory_skills.join(", ")}
          </li>
        ))}
      </ul>
    </div>
  );
}
