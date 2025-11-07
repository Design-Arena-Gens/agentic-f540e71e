"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import "./globals.css";
import { generateAssistantReply, extractName } from "../components/AssistantEngine";

export default function Home() {
  const [messages, setMessages] = useState(() => [
    {
      role: "assistant",
      text:
        "Namaste ji! ?? Main VIKAS AI Assistant hoon ? VIKAS CSC par aapko Pension/DLC (SPARSH), Samman/Sambhal Card, Banking & AEPS, Aadhaar, PAN, Passport, PM Schemes, Bill Payment & Recharge jaise services mein madad karta hoon. Aap apna sawal batayein.\n\n???????! ?? Aapka apna VIKAS CSC ? Vikas ke sath aapke vikas ki baat.",
    },
  ]);
  const [input, setInput] = useState("");
  const [storedName, setStoredName] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const canSend = useMemo(() => input.trim().length > 0, [input]);

  async function onSend() {
    const text = input.trim();
    if (!text) return;

    const maybeName = extractName(text);
    if (maybeName) setStoredName(maybeName);

    const userMsg = { role: "user", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");

    // Simulate small thinking delay for UX polish
    await new Promise((r) => setTimeout(r, 300));

    const { message, name } = generateAssistantReply({
      history: messages,
      latest: text,
      storedName,
    });
    if (name && name !== storedName) setStoredName(name);

    const aiMsg = { role: "assistant", text: message };
    setMessages((m) => [...m, aiMsg]);
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  }

  return (
    <div className="container">
      <div className="header">
        <div className="logo">VC</div>
        <div>
          <div className="title">VIKAS AI Assistant</div>
          <div className="badge">Fastrac Digital Service Provider</div>
        </div>
      </div>

      <div className="card chat">
        <div ref={listRef} className="messages">
          {messages.map((m, idx) => (
            <div key={idx} className={`bubble ${m.role}`}>{m.text}</div>
          ))}
        </div>
        <div className="hints">
          Try: "Mera naam Rakesh hai, DLC kaise hoga?", "PAN update chahiye", "Bill payment karna hai".
        </div>
        <div className="footer">
          <textarea
            className="input"
            rows={2}
            placeholder="Apna sawal yahan likhein..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button className="button" onClick={onSend} disabled={!canSend}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
