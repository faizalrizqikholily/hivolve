"use client";

import { useState } from "react";

type PendingMessage = { id: string; message: string; author: string; createdAt: string };

function isPendingMessage(value: unknown): value is PendingMessage {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "message" in value && typeof value.message === "string" &&
    "author" in value && value.author === "Anonim" &&
    "createdAt" in value && typeof value.createdAt === "string";
}

export default function SupportModeration() {
  const [token, setToken] = useState("");
  const [messages, setMessages] = useState<PendingMessage[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadMessages() {
    setError("");
    setStatus("");
    setLoading(true);
    try {
      const response = await fetch("/api/support-messages/moderation", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const payload: unknown = await response.json();
      if (!response.ok || typeof payload !== "object" || payload === null || !("messages" in payload) || !Array.isArray(payload.messages)) {
        const detail = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "Antrean moderasi belum dapat dimuat.";
        throw new Error(detail);
      }
      setMessages(payload.messages.filter(isPendingMessage));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Antrean moderasi belum dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }

  async function moderate(id: string, action: "approve" | "reject") {
    setError("");
    setStatus("");
    setLoading(true);
    try {
      const response = await fetch("/api/support-messages/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id, action }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const detail = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "Tindakan moderasi gagal.";
        throw new Error(detail);
      }
      setMessages((items) => items.filter((item) => item.id !== id));
      setStatus(action === "approve" ? "Pesan disetujui dan tampil di Wall of Support." : "Pesan ditolak dan dihapus.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Tindakan moderasi gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="moderation-panel">
      <form onSubmit={(event) => { event.preventDefault(); void loadMessages(); }}>
        <label htmlFor="moderation-token">Token moderator</label>
        <input id="moderation-token" type="password" autoComplete="current-password" value={token} onChange={(event) => setToken(event.target.value)} required />
        <button className="button button-primary" type="submit" disabled={!token || loading}>{loading ? "Memuat..." : "Tampilkan antrean"}</button>
      </form>
      {status && <p role="status" className="support-form-status">{status}</p>}
      {error && <p role="alert" className="support-form-error">{error}</p>}
      <div className="moderation-queue">
        {messages.map((item) => <article className="moderation-item" key={item.id}>
          <p>{item.message}</p>
          <small>{new Date(item.createdAt).toLocaleString("id-ID")}</small>
          <div>
            <button type="button" className="button button-primary" disabled={loading} onClick={() => void moderate(item.id, "approve")}>Setujui</button>
            <button type="button" className="button button-quiet" disabled={loading} onClick={() => void moderate(item.id, "reject")}>Tolak</button>
          </div>
        </article>)}
      </div>
      {!loading && messages.length === 0 && <p>Belum ada pesan menunggu moderasi.</p>}
    </section>
  );
}
