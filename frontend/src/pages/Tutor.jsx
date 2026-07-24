import { useState, useRef, useEffect } from "react";
import Layout from "../components/Layout";
import API from "../api/api";

function Tutor() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const askAI = async (e) => {
    e.preventDefault();
    if (!question.trim() || loading) return;

    const q = question;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await API.post("/ai/chat", { question: q });
      setMessages((prev) => [...prev, { role: "ai", text: response.data.answer }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Sorry, something went wrong talking to the AI." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="AI Tutor">
      <div className="max-w-3xl mx-auto flex flex-col h-[75vh] bg-white rounded-2xl shadow border border-gray-100">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <p className="text-gray-400 text-center mt-10">
              Ask StudyBuddy anything — from calculus to computer networks 🤓
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-blue-600 text-white ml-auto rounded-br-sm"
                  : "bg-gray-100 text-gray-800 rounded-bl-sm"
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div className="bg-gray-100 text-gray-500 text-sm px-4 py-2.5 rounded-2xl w-fit">
              Thinking...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={askAI} className="border-t border-gray-100 p-4 flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask your question..."
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium px-5 py-2.5 rounded-lg"
          >
            Ask
          </button>
        </form>
      </div>
    </Layout>
  );
}

export default Tutor;
