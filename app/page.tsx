"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef<any>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // 🎤 START LISTENING
  const startListening = () => {
    // 🔌 Connect WebSocket
    wsRef.current = new WebSocket("ws://localhost:5000");

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTranslated(data.translated);
    };

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    setListening(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      let speechText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        speechText += event.results[i][0].transcript + " ";
      }

      setText(speechText);

      // 📤 send to backend
      wsRef.current?.send(speechText);
    };

    recognition.onend = () => {
      if (listening) recognition.start();
    };
  };

  // ⛔ STOP
  const stopListening = () => {
    recognitionRef.current?.stop();
    wsRef.current?.close();
    setListening(false);
  };

  return (
    <div
      style={{
        height: "100vh",
        background: "black",
        color: "white",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "20px",
      }}
    >
      <h1 style={{ fontSize: "36px", marginBottom: "20px" }}>
        Live Translator
      </h1>

      {/* Buttons */}
      <div style={{ display: "flex", gap: "20px" }}>
        <button
          onClick={startListening}
          style={{
            padding: "12px 25px",
            fontSize: "18px",
            borderRadius: "10px",
            background: "#22c55e",
            border: "none",
            cursor: "pointer",
            color: "black",
            fontWeight: "bold",
          }}
        >
          ▶ Start
        </button>

        <button
          onClick={stopListening}
          style={{
            padding: "12px 25px",
            fontSize: "18px",
            borderRadius: "10px",
            background: "#ef4444",
            border: "none",
            cursor: "pointer",
            color: "white",
            fontWeight: "bold",
          }}
        >
          ⛔ Stop
        </button>
      </div>

      {/* OUTPUT */}
      <div style={{ marginTop: "50px", maxWidth: "1000px" }}>
        <p style={{ opacity: 0.6 }}>Original Speech</p>
        <p style={{ fontSize: "32px", marginBottom: "30px" }}>
          {text}
        </p>

        <p style={{ color: "#38bdf8" }}>Live Translation</p>
        <p style={{ fontSize: "36px", fontWeight: "bold" }}>
          {translated}
        </p>
      </div>

      {/* STATUS */}
      <div style={{ marginTop: "30px", opacity: 0.6 }}>
        {listening ? "🟢 Listening..." : "🔴 Stopped"}
      </div>
    </div>
  );
}