import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import API from "../api/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    API.get("/progress/summary")
      .then((res) => setSummary(res.data))
      .catch(() => setSummary(null));
  }, []);

  const cards = [
    { to: "/tutor", icon: "🤖", title: "AI Tutor", desc: "Ask doubts anytime, get instant explanations." },
    { to: "/quiz", icon: "❓", title: "Quiz Generator", desc: "Turn any topic into a practice quiz." },
    { to: "/flashcards", icon: "🗂️", title: "Flashcards", desc: "Auto-generate flashcard decks to revise." },
    { to: "/progress", icon: "📈", title: "Progress", desc: "See how your scores are trending." },
  ];

  return (
    <Layout title="Dashboard">
      <h1 className="text-3xl font-bold text-gray-800">
        👋 Welcome back{user ? `, ${user.fullname.split(" ")[0]}` : ""}
      </h1>
      <p className="text-gray-500 mt-1">Your personal AI learning assistant</p>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <Stat label="Quizzes taken" value={summary.total_quizzes_taken} />
          <Stat label="Avg. score" value={`${summary.average_score_percent}%`} />
          <Stat label="Chat questions" value={summary.total_chat_questions} />
          <Stat label="Flashcard decks" value={summary.total_flashcard_decks} />
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6 mt-8">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className="bg-white p-6 rounded-xl shadow hover:shadow-md transition-shadow border border-gray-100"
          >
            <h2 className="text-xl font-bold">
              {c.icon} {c.title}
            </h2>
            <p className="mt-2 text-gray-500 text-sm">{c.desc}</p>
          </Link>
        ))}
      </div>
    </Layout>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-white rounded-xl shadow p-4 text-center border border-gray-100">
      <div className="text-2xl font-bold text-blue-600">{value}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  );
}

export default Dashboard;
