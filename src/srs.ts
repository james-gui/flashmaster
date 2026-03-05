import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs';
import type { Card, CardState, ReviewLog } from './db';
import { db } from './db';

const f = fsrs({
  w: [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61],
  enable_fuzz: true,
});

export function getRatingFromButton(button: 'again' | 'hard' | 'good' | 'easy'): Rating {
  switch (button) {
    case 'again': return Rating.Again;
    case 'hard': return Rating.Hard;
    case 'good': return Rating.Good;
    case 'easy': return Rating.Easy;
    default: return Rating.Good;
  }
}

export function getButtonFromRating(rating: Rating): string {
  switch (rating) {
    case Rating.Again: return 'again';
    case Rating.Hard: return 'hard';
    case Rating.Good: return 'good';
    case Rating.Easy: return 'easy';
    default: return 'good';
  }
}

export async function scheduleCard(
  card: Card,
  cardState: CardState | undefined,
  rating: Rating
): Promise<{ newState: CardState; nextDue: Date }> {
  const now = new Date();
  
  // Create FSRS card from our state or empty card
  let fsrsCard: any;
  if (cardState && cardState.state !== State.New) {
    fsrsCard = {
      due: cardState.due,
      stability: cardState.stability,
      difficulty: cardState.difficulty,
      elapsed_days: cardState.elapsedDays,
      scheduled_days: cardState.scheduledDays,
      reps: cardState.reps,
      lapses: cardState.lapses,
      state: cardState.state,
      last_review: cardState.lastReview,
    };
  } else {
    fsrsCard = createEmptyCard(now);
  }

  // Get next scheduling info
  const scheduling = f.repeat(fsrsCard, now);
  const schedulingInfo = (scheduling as any)[rating];
  const nextCard = schedulingInfo.card;

  const newState: CardState = {
    cardId: card.id!,
    due: nextCard.due,
    stability: nextCard.stability,
    difficulty: nextCard.difficulty,
    elapsedDays: nextCard.elapsed_days,
    scheduledDays: nextCard.scheduled_days,
    reps: nextCard.reps,
    lapses: nextCard.lapses,
    state: nextCard.state,
    lastReview: now,
  };

  // Save to database
  if (cardState?.id) {
    await db.cardStates.update(cardState.id, newState);
  } else {
    await db.cardStates.add(newState);
  }

  // Log the review
  const reviewLog: ReviewLog = {
    cardId: card.id!,
    rating,
    reviewDate: now,
    scheduledDays: cardState?.scheduledDays || 0,
    elapsedDays: cardState?.elapsedDays || 0,
  };
  await db.reviewLogs.add(reviewLog);

  return { newState, nextDue: nextCard.due };
}

export async function getDueCards(): Promise<{ card: Card; state: CardState }[]> {
  const now = new Date();
  const allCards = await db.cards.toArray();
  const result: { card: Card; state: CardState }[] = [];

  for (const card of allCards) {
    const state = await db.cardStates.where('cardId').equals(card.id!).first();
    
    if (!state) {
      // New card, always due
      result.push({ 
        card, 
        state: { 
          cardId: card.id!, 
          due: now, 
          stability: 0, 
          difficulty: 0, 
          elapsedDays: 0, 
          scheduledDays: 0, 
          reps: 0, 
          lapses: 0, 
          state: State.New 
        } 
      });
    } else if (state.due <= now) {
      result.push({ card, state });
    }
  }

  // Sort by due date
  return result.sort((a, b) => a.state.due.getTime() - b.state.due.getTime());
}

export async function getStats() {
  const totalCards = await db.cards.count();
  const now = new Date();
  const dueCards = await getDueCards();
  
  // Get reviews from last 7 days
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const recentReviews = await db.reviewLogs
    .where('reviewDate')
    .above(weekAgo)
    .count();

  return {
    totalCards,
    dueNow: dueCards.length,
    reviewedThisWeek: recentReviews,
  };
}
