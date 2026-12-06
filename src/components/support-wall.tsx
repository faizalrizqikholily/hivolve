"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type SupportMessage = { id: string; message: string; author: string; createdAt?: string };

function isSupportMessage(value: unknown): value is SupportMessage {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "message" in value && typeof value.message === "string" &&
    "author" in value && typeof value.author === "string";
}

export default function SupportWall() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [messagesError, setMessagesError] = useState("");
  const [loading, setLoading] = useState(false);
  const [messagesLoaded, setMessagesLoaded] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (formOpen && !dialog.open) dialog.showModal();
    else if (!formOpen && dialog.open) dialog.close();
  }, [formOpen]);

  useEffect(() => {
    let active = true;
    fetch("/api/support-messages", { cache: "no-store" })
      .then(async (response) => {
        const payload: unknown = await response.json();
        if (!response.ok || typeof payload !== "object" || payload === null || !("messages" in payload) || !Array.isArray(payload.messages)) {
          throw new Error("Pesan komunitas belum dapat dimuat.");
        }
        if (active) {
          setMessages(payload.messages.filter(isSupportMessage));
        }
      })
      .catch(() => {
        if (active) setMessagesError("Pesan komunitas terbaru belum dapat dimuat.");
      })
      .finally(() => {
        if (active) setMessagesLoaded(true);
      });
    return () => { active = false; };
  }, []);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");
    setLoading(true);
    try {
      const response = await fetch("/api/support-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, consent }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const detail = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "Pesan belum dapat dikirim.";
        throw new Error(detail);
      }
      const entry = typeof payload === "object" && payload !== null && "entry" in payload
        ? payload.entry
        : undefined;
      if (!isSupportMessage(entry)) {
        throw new Error("Respons pengiriman tidak dapat dibaca. Coba muat ulang halaman.");
      }
      setMessages((items) => [entry, ...items.filter((item) => item.id !== entry.id)]);
      setMessage("");
      setConsent(false);
      setStatus("Terima kasih. Pesanmu sekarang tampil di Wall of Support.");
      setFormOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Pesan belum dapat dikirim.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="support-wall-toolbar">
        <p>{messagesLoaded ? `${messages.length} pesan dukungan` : "Memuat pesan dukungan..."}</p>
        <button className="button button-primary" type="button" onClick={() => {
          setError("");
          setStatus("");
          setFormOpen(true);
        }} aria-haspopup="dialog">
          <span aria-hidden="true">+</span> Tambah pesan
        </button>
      </div>
      {status && <p className="support-form-status support-wall-status" role="status">{status}</p>}
      {messagesError && <p className="support-form-error support-wall-status" role="alert">{messagesError}</p>}
      <div className="support-grid">
        {messages.map((item, index) => <blockquote className={`support-quote quote-${index % 3}`} key={item.id}>
          <span aria-hidden="true">“</span><p>{item.message}</p><cite>— {item.author}</cite>
        </blockquote>)}
        {!messagesLoaded && <p className="support-empty">Memuat pesan dukungan...</p>}
        {messagesLoaded && messages.length === 0 && !messagesError && <p className="support-empty">Belum ada pesan dukungan. Jadilah yang pertama mengirim.</p>}
      </div>
      <dialog
        className="support-modal"
        ref={dialogRef}
        aria-labelledby="support-modal-title"
        onClose={() => setFormOpen(false)}
        onCancel={(event) => {
          event.preventDefault();
          setFormOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setFormOpen(false);
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setFormOpen(false);
        }}
      >
        <form className="support-submit-form" onSubmit={submitMessage}>
          <div className="support-modal-heading">
            <div>
              <p className="eyebrow">PESAN ANONIM</p>
              <h2 id="support-modal-title">Kirim pesan dukungan</h2>
            </div>
            <button className="support-modal-close" type="button" onClick={() => setFormOpen(false)} aria-label="Tutup formulir">×</button>
          </div>
          <label htmlFor="support-message">Tulis pesan dukungan anonim</label>
          <textarea id="support-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={280} required rows={3} placeholder="Contoh: Kamu layak didengar dan dihargai." />
          <small>{message.length}/280 karakter. Jangan tulis nama, status HIV, kontak, atau detail pribadi siapa pun.</small>
          <label className="support-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required /> Saya setuju pesan ini ditampilkan secara anonim dan dapat dibaca semua orang.</label>
          {error && <p className="support-form-error" role="alert">{error}</p>}
          <div className="support-form-actions">
            <button className="support-modal-cancel" type="button" onClick={() => setFormOpen(false)} disabled={loading}>Batal</button>
            <button className="button button-primary" type="submit" disabled={!message.trim() || !consent || loading}>{loading ? "Mengirim..." : "Kirim pesan"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
