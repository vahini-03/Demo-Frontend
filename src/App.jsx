import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const API = "http://localhost:5000/api";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);

  // ---------------- TYPING EFFECT ----------------
  const typeMessage = async (text) => {
    let current = "";
    for (let char of text) {
      current += char;
      await new Promise((r) => setTimeout(r, 18));
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "assistant",
          content: current,
        };
        return copy;
      });
    }
  };

  // ---------------- START SESSION ----------------
  useEffect(() => {
    const startSession = async () => {
      const res = await fetch(`${API}/session/start`, { method: "POST" });
      const data = await res.json();

      setSessionId(data.sessionId);
      setMessages([
        { role: "assistant", content: data.message },
        { role: "assistant", content: "" },
      ]);

      await typeMessage(data.question);
    };

    startSession();
  }, []);

  // ---------------- SEND MESSAGE ----------------
  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userText = input;
    setInput("");
    setLoading(true);

    setMessages((prev) => [...prev, { role: "user", content: userText }]);

    const res = await fetch(`${API}/session/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, answer: userText }),
    });

    const data = await res.json();

    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    await typeMessage(
      `${data.feedback}\n\n${
        data.completed
          ? `🎯 Score: ${data.score}\n📌 ${data.recommendation}`
          : data.nextQuestion
      }`
    );

    setLoading(false);
  };

  // ---------------- UI ----------------
  return (
    <div className="min-h-screen bg-[#343541] flex flex-col">
      <div className="text-white text-center py-4 font-semibold border-b border-gray-700">
        DSA Mentor AI
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 mx-auto w-full max-w-3xl">
        <AnimatePresence>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xl px-4 py-3 rounded-2xl text-sm whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-[#10a37f] text-white"
                    : "bg-[#444654] text-gray-100"
                }`}
              >
                {msg.content || (loading && "● ● ●")}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="border-t border-gray-700 p-4">
        <div className="max-w-3xl mx-auto flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
            placeholder="Send a message"
            className="flex-1 bg-[#40414f] text-white px-4 py-3 rounded-xl outline-none disabled:opacity-50"
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="bg-[#10a37f] px-6 py-3 rounded-xl text-white disabled:opacity-50"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}
