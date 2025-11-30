"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function CodePage() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/links/${code}`);
        if (res.status === 404) {
          setError("Not found");
          return;
        }
        if (!res.ok) throw new Error("Failed to load");
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message || "Error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [code]);

  const handleDelete = async () => {
    if (!confirm(`Delete ${code}?`)) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/links/${code}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      router.push("/");
    } catch (err) {
      setError(err.message || "Error deleting");
    }
  };

  const handleRedirect = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_BASE_URL || ""}/${data.shortId}`;
  }

  if (loading) return <div className="p-6">Loading…</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="mx-auto max-w-3xl bg-white p-6 shadow">
        <h1 className="text-xl font-semibold mb-2">Stats for {data.shortId}</h1>
        <p className="text-sm text-zinc-600 mb-4">Target: <a href={data.originalUrl} className="text-blue-600">{data.originalUrl}</a></p>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <div className="text-sm text-zinc-600">Clicks</div>
            <div className="text-2xl font-medium">{data.clicks ?? 0}</div>
          </div>
          <div>
            <div className="text-sm text-zinc-600">Last Clicked</div>
            <div className="text-sm">{data.lastClicked ? new Date(data.lastClicked).toLocaleString() : "—"}</div>
          </div>
          <div>
            <div className="text-sm text-zinc-600">Created</div>
            <div className="text-sm">{new Date(data.createdAt).toLocaleString()}</div>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="font-medium">Visit History</h3>
          {data.visitHistory && data.visitHistory.length > 0 ? (
            <ul className="mt-2 text-sm text-zinc-700">
              {data.visitHistory.map((v, i) => (
                <li key={i}>{new Date(v.timestamp).toLocaleString()}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-600">No visits yet.</p>
          )}
        </div>

            <div className="flex gap-2">
              <button
                  className="rounded border px-3 py-1"
                  onClick={async () => {
                    try {
                      const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
                      const target = `${apiBase}/${data.shortId}`;
                      window.open(target, "_blank", "noopener,noreferrer");
                    } catch (err) {
                      setError(err.message || "Failed to open");
                    }
                  }}
                >
                  Open Redirect
                </button>
          <button className="rounded bg-red-600 px-3 py-1 text-white" onClick={handleDelete}>Delete</button>
          <a className="rounded border px-3 py-1" href="/">Back</a>
        </div>
      </div>
    </div>
  );
}
