import { useState } from "react";
import Layout from "../components/Layout";
import API from "../api/api";

function Flashcards() {
  const [topic, setTopic] = useState("");
  const [numCards, setNumCards] = useState(8);
  const [deck, setDeck] = useState(null);
  const [flipped, setFlipped] = useState({});
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateDeck = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setDeck(null);
    setFlipped({});
    setIndex(0);
    try {
      const { data } = await API.post("/flashcards/generate", {
        topic,
        num_cards: Number(numCards),
      });
      setDeck(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't generate flashcards. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = (i) => setFlipped((prev) => ({ ...prev, [i]: !prev[i] }));

  const card = deck?.cards?.[index];

  return (
    <Layout title="Flashcards">
      <div className="max-w-2xl mx-auto">
        <form
          onSubmit={generateDeck}
          className="bg-white p-6 rounded-2xl shadow border border-gray-100 grid sm:grid-cols-3 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. French Revolution"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1"># Cards</label>
            <input
              type="number"
              min={1}
              max={20}
              value={numCards}
              onChange={(e) => setNumCards(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg"
          >
            {loading ? "Generating..." : "Generate Flashcards"}
          </button>
        </form>

        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

        {card && (
          <div className="mt-8 flex flex-col items-center">
            <div
              onClick={() => toggleFlip(index)}
              className="w-full h-56 bg-white rounded-2xl shadow-lg border border-gray-100 flex items-center justify-center text-center p-6 cursor-pointer select-none"
            >
              <p className="text-lg font-medium text-gray-800">
                {flipped[index] ? card.answer : card.question}
              </p>
            </div>
            <p className="text-xs text-gray-400 mt-2">Tap the card to flip it</p>

            <div className="flex items-center gap-4 mt-4">
              <button
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="text-sm text-gray-500">
                {index + 1} / {deck.cards.length}
              </span>
              <button
                onClick={() => setIndex((i) => Math.min(deck.cards.length - 1, i + 1))}
                disabled={index === deck.cards.length - 1}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Flashcards;
