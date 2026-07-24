import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import API from "../api/api";

function Notes() {
  const [notes, setNotes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("/ai/history")
      .then((res) => setNotes(res.data))
      .catch(() => setError("Couldn't load your notes."));
  }, []);

  return (
    <Layout title="Notes">
      <div className="max-w-3xl mx-auto space-y-4">
        <p className="text-gray-500 text-sm">
          Every question you've asked the AI Tutor is saved here automatically.
        </p>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        {notes && notes.length === 0 && (
          <p className="text-gray-400 text-center mt-10">
            No notes yet — ask the AI Tutor something to get started.
          </p>
        )}

        {notes &&
          notes.map((n) => (
            <div key={n.id} className="bg-white p-5 rounded-xl shadow border border-gray-100">
              <p className="font-medium text-gray-800">Q: {n.question}</p>
              <p className="text-gray-600 text-sm mt-2 whitespace-pre-wrap">{n.answer}</p>
            </div>
          ))}
      </div>
    </Layout>
  );
}

export default Notes;
