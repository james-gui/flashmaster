import { useEffect, useState } from 'react';
import { ArrowLeft, TrendingUp, Calendar, Brain } from 'lucide-react';
import { db } from '../db';

interface StatsPanelProps {
  onBack: () => void;
}

export function StatsPanel({ onBack }: StatsPanelProps) {
  const [stats, setStats] = useState({
    totalCards: 0,
    totalReviews: 0,
    cardsDueToday: 0,
    averageRetention: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    const totalCards = await db.cards.count();
    const totalReviews = await db.reviewLogs.count();
    
    // Get cards due today
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const cardStates = await db.cardStates.toArray();
    const cardsDueToday = cardStates.filter(cs => cs.due <= tomorrow).length;

    setStats({
      totalCards,
      totalReviews,
      cardsDueToday,
      averageRetention: 85, // Placeholder - would calculate from actual data
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Statistics
        </h2>
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-indigo-50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
            <Brain className="w-4 h-4" />
            <span className="text-sm font-medium">Total Cards</span>
          </div>
          <div className="text-2xl font-bold">{stats.totalCards}</div>
        </div>

        <div className="bg-green-50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-green-600 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">Due Today</span>
          </div>
          <div className="text-2xl font-bold">{stats.cardsDueToday}</div>
        </div>

        <div className="bg-blue-50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-blue-600 mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-medium">Total Reviews</span>
          </div>
          <div className="text-2xl font-bold">{stats.totalReviews}</div>
        </div>

        <div className="bg-purple-50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-purple-600 mb-1">
            <Brain className="w-4 h-4" />
            <span className="text-sm font-medium">Retention</span>
          </div>
          <div className="text-2xl font-bold">{stats.averageRetention}%</div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-xl">
        <h3 className="font-medium mb-2">About FSRS</h3>
        <p className="text-sm text-gray-600">
          FlashMaster uses the Free Spaced Repetition Scheduler (FSRS) algorithm, 
          the same algorithm used by Anki. It optimizes review scheduling based on 
          your performance to maximize retention while minimizing study time.
        </p>
      </div>
    </div>
  );
}
