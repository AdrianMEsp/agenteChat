"use client";

import { useChat } from "@ai-sdk/react";

export default function Page() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: "/api/chat",
  });

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <h1>Agente de Ventas Autónomo</h1>

      <div style={{ border: "1px solid #ccc", padding: 10, minHeight: 300 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <strong>{m.role === "user" ? "Tú" : "Agente"}:</strong> {m.content}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Escribe tu mensaje..."
          style={{ width: "80%", padding: 8 }}
        />
        <button type="submit" style={{ padding: 8 }}>Enviar</button>
      </form>
    </div>
  );
}
