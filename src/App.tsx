import { useState, useEffect } from 'react';
import { db } from './db';
import { getDueCards, getStats } from './srs';
import { Plus, Brain, TrendingUp } from 'lucide-react';
import { CardEditor } from './components/CardEditor';
import { StudySession } from './components/StudySession';
import { StatsPanel } from './components/StatsPanel';

function App() {
  const [view, setView] = useState<'home' | 'study' | 'add' | 'stats'>('home');
  const [dueCount, setDueCount] = useState(0);
  const [totalCards, setTotalCards] = useState(0);
  const [reviewedThisWeek, setReviewedThisWeek] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    const due = await getDueCards();
    const stats = await getStats();
    setDueCount(due.length);
    setTotalCards(stats.totalCards);
    setReviewedThisWeek(stats.reviewedThisWeek);
  }

  async function handleAddCard(front: string, back: string) {
    await db.cards.add({
      front,
      back,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await loadStats();
    setView('home');
  }

  async function handleStudyComplete() {
    await loadStats();
    setView('home');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-indigo-600 text-white p-4 shadow-lg">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Brain className="w-6 h-6" />
            FlashMaster
          </h1>
          <span className="text-sm opacity-80">SR Powered</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto p-4">
        {view === 'home' && (
          <div className="space-y-4">
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-indigo-600">{dueCount}</div>
                <div className="text-xs text-gray-500">Due Now</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-green-600">{totalCards}</div>
                <div className="text-xs text-gray-500">Total Cards</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm text-center">
                <div className="text-2xl font-bold text-blue-600">{reviewedThisWeek}</div>
                <div className="text-xs text-gray-500">This Week</div>
              </div>
            </div>

            {/* Study Button */}
            {dueCount > 0 ? (
              <button
                onClick={() => setView('study')}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
              >
                <Brain className="w-5 h-5" />
                Study ({dueCount} cards)
              </button>
            ) : (
              <div className="w-full bg-green-100 text-green-800 py-4 rounded-xl font-semibold text-center">
                ✓ All caught up! No cards due.
              </div>
            )}

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setView('add')}
                className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col items-center gap-2"
              >
                <Plus className="w-6 h-6 text-indigo-600" />
                <span className="text-sm font-medium">Add Cards</span>
              </button>
              <button
                onClick={() => setView('stats')}
                className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col items-center gap-2"
              >
                <TrendingUp className="w-6 h-6 text-indigo-600" />
                <span className="text-sm font-medium">Stats</span>
              </button>
            </div>
          </div>
        )}

        {view === 'study' && (
          <StudySession onComplete={handleStudyComplete} onBack={() => setView('home')} />
        )}

        {view === 'add' && (
          <CardEditor onSave={handleAddCard} onCancel={() => setView('home')} />
        )}

        {view === 'stats' && (
          <StatsPanel onBack={() => setView('home')} />
        )}
      </main>
    </div>
  );
}

export default App;
