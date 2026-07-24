import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import Layout from "../components/Layout";
import API from "../api/api";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

function Progress() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/progress/summary")
      .then((res) => setSummary(res.data))
      .catch(() => setError("Couldn't load progress data."));
  }, []);

  if (error) {
    return (
      <Layout title="Progress">
        <p className="text-red-500">{error}</p>
      </Layout>
    );
  }

  if (!summary) {
    return (
      <Layout title="Progress">
        <p className="text-gray-400">Loading...</p>
      </Layout>
    );
  }

  const recent = [...summary.recent_quiz_scores].reverse();
  const chartData = {
    labels: recent.map((q) => q.topic),
    datasets: [
      {
        label: "Score %",
        data: recent.map((q) => Math.round((q.score / q.total) * 100)),
        borderColor: "#2563eb",
        backgroundColor: "#93c5fd",
        tension: 0.3,
      },
    ],
  };

  return (
    <Layout title="Progress">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Quizzes taken" value={summary.total_quizzes_taken} />
        <Stat label="Avg. score" value={`${summary.average_score_percent}%`} />
        <Stat label="Chat questions" value={summary.total_chat_questions} />
        <Stat label="Flashcard decks" value={summary.total_flashcard_decks} />
      </div>

      <div className="bg-white rounded-2xl shadow border border-gray-100 p-6 mt-8">
        <h3 className="font-semibold text-gray-800 mb-4">Recent quiz scores</h3>
        {recent.length > 0 ? (
          <Line data={chartData} />
        ) : (
          <p className="text-gray-400 text-sm">
            No quizzes taken yet — head to the Quiz Generator to get started.
          </p>
        )}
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

export default Progress;
