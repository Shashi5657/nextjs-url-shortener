"use client";

import { useEffect, useState } from "react";

function truncate(str, n = 30) {
  if (!str) return "";
  return str.length > n ? str.slice(0, n - 1) + "..." : str;
}

export default function Home() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [originalUrl, setOriginalUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchLinks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/links`);
      if (!res.ok) throw new Error("Failed to load links");
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      setError(err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/links`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl, customCode: customCode || undefined }),
      });
      if (res.status === 409) {
        const body = await res.json();
        throw new Error(body.error || "Code exists");
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to create");
      }
      setOriginalUrl("");
      setCustomCode("");
      await fetchLinks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (code) => {
    if (!confirm(`Delete ${code}?`)) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/links/${code}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchLinks();
    } catch (err) {
      setError(err.message || "Error deleting");
    }
  };

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";

  const handleOpen = async (code) => {
    try {
      // Open the backend redirect endpoint so the backend increments clicks
      const target = `${apiBase}/${code}`;
      window.open(target, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err.message || "Failed to open link");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">URL Shortener — Dashboard</h1>
          <p className="text-sm text-zinc-600">Create, view and delete short links.</p>
        </header>

        <section className="mb-6 rounded bg-white p-4 shadow">
          <form onSubmit={handleCreate} className="flex gap-2 flex-col sm:flex-row">
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="https://example.com/long/url"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              required
            />
            <input
              className="w-48 rounded border px-3 py-2"
              placeholder="custom code (optional)"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
            />
            <button
              className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create"}
            </button>
          </form>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </section>

        <section className="rounded bg-white p-4 shadow">
          <h2 className="mb-3 text-lg font-medium">Links</h2>
          {loading ? (
            <p>Loading…</p>
          ) : links.length === 0 ? (
            <p className="text-sm text-zinc-600">No links yet — add one above.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-left">
                <thead>
                  <tr className="text-sm text-zinc-600">
                    <th className="w-32">Code</th>
                    <th>Target</th>
                    <th className="w-24">Clicks</th>
                    <th className="w-40">Last Clicked</th>
                    <th className="w-36">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((l) => (
                    <tr key={l.shortId} className="border-t">
                      <td className="py-2 align-top">
                          <button
                            className="font-mono text-sm text-blue-600 underline"
                            onClick={() => handleOpen(l.shortId)}
                          >
                            {l.shortId}
                          </button>
                      </td>
                      <td className="py-2 align-top">
                        <a className="text-sm text-zinc-800" href={l.originalUrl} target="_blank">
                          {truncate(l.originalUrl, 80)}
                        </a>
                      </td>
                      <td className="py-2 align-top">{l.clicks ?? 0}</td>
                      <td className="py-2 align-top text-sm text-zinc-600">{l.lastClicked ? new Date(l.lastClicked).toLocaleString() : "—"}</td>
                      <td className="py-2 align-top">
                        <div className="flex gap-2">
                          <a className="rounded border px-3 py-1 text-sm" href={`/code/${l.shortId}`}>Stats</a>
                          <button
                            className="rounded bg-red-600 px-3 py-1 text-sm text-white"
                            onClick={() => handleDelete(l.shortId)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
