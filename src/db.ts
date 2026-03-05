import Dexie, { type Table } from 'dexie';

export interface Card {
  id?: number;
  front: string;
  back: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewLog {
  id?: number;
  cardId: number;
  rating: number; // 1-4 (Again, Hard, Good, Easy)
  reviewDate: Date;
  scheduledDays: number;
  elapsedDays: number;
}

export interface CardState {
  id?: number;
  cardId: number;
  due: Date;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  state: number; // 0=New, 1=Learning, 2=Review, 3=Relearning
  lastReview?: Date;
}

export class FlashMasterDB extends Dexie {
  cards!: Table<Card>;
  reviewLogs!: Table<ReviewLog>;
  cardStates!: Table<CardState>;

  constructor() {
    super('FlashMasterDB');
    this.version(1).stores({
      cards: '++id, createdAt',
      reviewLogs: '++id, cardId, reviewDate',
      cardStates: '++id, cardId, due',
    });
  }
}

export const db = new FlashMasterDB();
