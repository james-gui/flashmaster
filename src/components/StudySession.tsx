import { useState, useEffect } from 'react';
import { getDueCards, scheduleCard } from '../srs';
import type { Card, CardState } from '../db';
import { ArrowLeft, RotateCw } from 'lucide-react';
import { Rating } from 'ts-fsrs';

interface StudySessionProps {
  onComplete: () => void;
  onBack: () => void;
}

export function StudySession({ onComplete, onBack }: StudySessionProps) {
  const [cards, setCards] = useState<{ card: Card; state: CardState }[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionStats, setSessionStats] = useState({ reviewed: 0, again: 0, good: 0 });

  useEffect(() => {
    loadCards();
  }, []);

  async function loadCards() {
    const due = await getDueCards();
    setCards(due);
    setLoading(false);
    if (due.length === 0) {
      onComplete();
    }
  }

  async function handleRate(rating: Rating) {
    const current = cards[currentIndex];
    if (!current) return;

    await scheduleCard(current.card, current.state, rating);

    setSessionStats(prev => ({
      reviewed: prev.reviewed + 1,
      again: prev.again + (rating === Rating.Again ? 1 : 0),
      good: prev.good + (rating >= Rating.Good ? 1 : 0),
    }));

    setShowAnswer(false);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RotateCw className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">All caught up!</h2>
        <p className="text-gray-600 mb-4">No cards due for review.</p>
        <button
          onClick={onBack}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const current = cards[currentIndex];
  const progress = ((currentIndex) / cards.length) * 100;

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="p-2 hover:bg-gray-200 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <span className="text-sm text-gray-600">
          {currentIndex + 1} / {cards.length}
        </span>
      </div>

      {/* Card */}
      <div
        className="bg-white rounded-xl shadow-lg p-8 min-h-[300px] flex flex-col justify-center cursor-pointer transition-transform"
        onClick={() => !showAnswer && setShowAnswer(true)}
      >
        <div className="text-center">
          <div className="text-sm text-gray-500 mb-4 uppercase tracking-wide">
            {showAnswer ? 'Answer' : 'Question'}
          </div>
          <div className="text-xl font-medium whitespace-pre-wrap">
            {showAnswer ? current.card.back : current.card.front}
          </div>
          {!showAnswer && (
            <div className="mt-8 text-sm text-gray-400">
              Tap to reveal answer
            </div>
          )}
        </div>
      </div>

      {/* Rating Buttons */}
      {showAnswer && (
        <div className="grid grid-cols-4 gap-2">
          <button
            onClick={() => handleRate(Rating.Again)}
            className="py-3 bg-red-100 text-red-800 rounded-lg font-medium hover:bg-red-200 transition-colors"
          >
            <div className="text-lg">↻</div>
            <div className="text-xs">Again</div>
          </button>
          <button
            onClick={() => handleRate(Rating.Hard)}
            className="py-3 bg-orange-100 text-orange-800 rounded-lg font-medium hover:bg-orange-200 transition-colors"
          >
            <div className="text-lg">💪</div>
            <div className="text-xs">Hard</div>
          </button>
          <button
            onClick={() => handleRate(Rating.Good)}
            className="py-3 bg-blue-100 text-blue-800 rounded-lg font-medium hover:bg-blue-200 transition-colors"
          >
            <div className="text-lg">✓</div>
            <div className="text-xs">Good</div>
          </button>
          <button
            onClick={() => handleRate(Rating.Easy)}
            className="py-3 bg-green-100 text-green-800 rounded-lg font-medium hover:bg-green-200 transition-colors"
          >
            <div className="text-lg">⚡</div>
            <div className="text-xs">Easy</div>
          </button>
        </div>
      )}

      {/* Session Stats */}
      {sessionStats.reviewed > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4 text-center">
          <div className="text-sm text-gray-600">
            Session: {sessionStats.reviewed} reviewed
            {sessionStats.again > 0 && (
              <span className="text-red-600 ml-2">{sessionStats.again} again</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
