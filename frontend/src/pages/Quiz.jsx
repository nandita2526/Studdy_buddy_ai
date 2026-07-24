import { useState } from "react";
import Layout from "../components/Layout";
import API from "../api/api";

function Quiz() {
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateQuiz = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setQuiz(null);
    setResult(null);
    setAnswers({});
    try {
      const { data } = await API.post("/quiz/generate", {
        topic,
        num_questions: Number(numQuestions),
        difficulty,
      });
      setQuiz(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't generate quiz. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (qIndex, option) => {
    setAnswers((prev) => ({ ...prev, [qIndex]: option }));
  };

  const submitQuiz = async () => {
    if (!quiz) return;
    const orderedAnswers = quiz.questions.map((_, i) => answers[i] || "");
    try {
      const { data } = await API.post(`/quiz/${quiz.id}/submit`, {
        answers: orderedAnswers,
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't submit quiz.");
    }
  };

  return (
    <Layout title="Quiz Generator">
      <div className="max-w-3xl mx-auto">
        <form
          onSubmit={generateQuiz}
          className="bg-white p-6 rounded-2xl shadow border border-gray-100 grid sm:grid-cols-4 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Photosynthesis"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Questions</label>
            <input
              type="number"
              min={1}
              max={20}
              value={numQuestions}
              onChange={(e) => setNumQuestions(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg"
          >
            {loading ? "Generating..." : "Generate Quiz"}
          </button>
        </form>

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

        {quiz && (
          <div className="mt-6 space-y-4">
            {quiz.questions.map((q, i) => (
              <div key={i} className="bg-white p-5 rounded-xl shadow border border-gray-100">
                <p className="font-medium text-gray-800 mb-3">
                  {i + 1}. {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const isSelected = answers[i] === opt;
                    const isCorrect = result && opt === result.correct_answers[i];
                    const isWrongSelected = result && isSelected && !isCorrect;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={!!result}
                        onClick={() => selectAnswer(i, opt)}
                        className={`w-full text-left px-4 py-2 rounded-lg border text-sm transition-colors ${
                          result
                            ? isCorrect
                              ? "bg-green-50 border-green-400 text-green-700"
                              : isWrongSelected
                              ? "bg-red-50 border-red-400 text-red-700"
                              : "border-gray-200 text-gray-600"
                            : isSelected
                            ? "bg-blue-50 border-blue-400 text-blue-700"
                            : "border-gray-200 hover:border-blue-300"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {result && q.explanation && (
                  <p className="text-xs text-gray-500 mt-3">💡 {q.explanation}</p>
                )}
              </div>
            ))}

            {!result ? (
              <button
                onClick={submitQuiz}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 rounded-lg"
              >
                Submit Answers
              </button>
            ) : (
              <div className="bg-white p-5 rounded-xl shadow border border-gray-100 text-center">
                <p className="text-lg font-bold text-gray-800">
                  Score: {result.score} / {result.total_questions}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Quiz;
