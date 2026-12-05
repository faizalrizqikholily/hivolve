"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
  urgent?: boolean;
  refused?: boolean;
  source?: { label: string; url: string };
  related?: { title: string; href: string };
};
const suggestions = ["Gimana cara nularnya?", "HIV menular lewat pelukan?", "Apa bedanya PrEP dan PEP?", "Apa bedanya HIV dan AIDS?", "Apa arti U=U?"];

export default function AskHivolveChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    setInput("");
    setError("");
    setMessages((items) => [...items, { role: "user", text: message }]);
    setLoading(true);
    try {
      const response = await fetch("/api/ask-hivolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const detail = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string" ? payload.error : "Pesan belum dapat diproses.";
        throw new Error(detail);
      }
      if (typeof payload !== "object" || payload === null || !("answer" in payload) || typeof payload.answer !== "string") {
        throw new Error("Respons edukasi tidak dapat dibaca. Coba lagi.");
      }
      const answer = payload.answer;
      const sourceCandidate = "sources" in payload && Array.isArray(payload.sources) ? payload.sources[0] : undefined;
      const sourceItem = typeof sourceCandidate === "object" && sourceCandidate !== null &&
        "label" in sourceCandidate && typeof sourceCandidate.label === "string" &&
        "url" in sourceCandidate && typeof sourceCandidate.url === "string"
        ? { label: String(sourceCandidate.label), url: String(sourceCandidate.url) }
        : undefined;
      const relatedCandidate = "related" in payload ? payload.related : undefined;
      const relatedItem = typeof relatedCandidate === "object" && relatedCandidate !== null &&
        "title" in relatedCandidate && typeof relatedCandidate.title === "string" &&
        "href" in relatedCandidate && typeof relatedCandidate.href === "string" &&
        relatedCandidate.href.startsWith("/know-hiv/")
        ? { title: relatedCandidate.title, href: relatedCandidate.href }
        : undefined;
      setMessages((items) => [...items, {
        role: "assistant",
        text: answer,
        urgent: "urgent" in payload && payload.urgent === true,
        refused: "refused" in payload && payload.refused === true,
        source: sourceItem,
        related: relatedItem,
      }]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function clearChat() {
    setMessages([]);
    setInput("");
    setError("");
  }

  return (
    <div className="chat-shell">
      <div className="chat-header"><span className="chat-avatar" aria-hidden="true">✳</span><div><strong>HIVOLVE</strong><small>Asisten edukasi · Tidak menghakimi</small></div><button className="chat-clear" type="button" onClick={clearChat} disabled={messages.length === 0}>Hapus chat</button></div>
      <div className="chat-messages" aria-live="polite">
        {messages.length === 0 && <div className="chat-welcome"><span className="chat-welcome-star" aria-hidden="true">✳</span><h2>Halo, apa yang ingin kamu pelajari?</h2><p>Tanyakan hal umum seputar HIV. Kamu tidak perlu memberikan informasi pribadi.</p><div className="suggestions">{suggestions.map((question) => <button type="button" key={question} onClick={() => void sendMessage(question)}>{question} <span aria-hidden="true">↗</span></button>)}</div></div>}
        {messages.map((message, index) => <div className={`chat-message message-${message.role} ${message.urgent ? "message-urgent" : ""}`} key={`${message.role}-${index}`}><span className="message-label">{message.role === "user" ? "KAMU" : message.refused ? "BATAS TOPIK HIVOLVE" : "HIVOLVE · EDUKASI TERVERIFIKASI"}</span><p>{message.text}</p>{message.related && <a className="chat-related" href={message.related.href}>Baca: {message.related.title} ↗</a>}{message.source && <a href={message.source.url} target="_blank" rel="noreferrer">Sumber: {message.source.label} ↗</a>}</div>)}
        {loading && <div className="chat-message message-assistant" role="status"><span className="message-label">HIVOLVE</span><p className="typing-indicator"><i /><i /><i /></p></div>}
        {error && <div className="chat-error" role="alert"><p>{error}</p><button type="button" onClick={() => void sendMessage(messages.filter((item) => item.role === "user").at(-1)?.text ?? "")}>Coba lagi</button></div>}
      </div>
      <form className="chat-input-form" onSubmit={handleSubmit}><label className="visually-hidden" htmlFor="chat-input">Tulis pertanyaan tentang HIV</label><input id="chat-input" value={input} onChange={(event) => setInput(event.target.value)} maxLength={600} placeholder="Tulis pertanyaan tentang HIV..." /><span className="chat-char-count">{input.length}/600</span><button type="submit" disabled={!input.trim() || loading} aria-label="Kirim pertanyaan">↑</button></form>
      <p className="chat-disclaimer">Demo edukasi berbasis jawaban kurasi; bukan layanan diagnosis. Jangan bagikan nama, status HIV, hasil tes, atau data pribadi.</p>
    </div>
  );
}
