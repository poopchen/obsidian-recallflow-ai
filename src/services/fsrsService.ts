/* =============================================
   RecallFlow AI — FSRS (Free Spaced Repetition
   Scheduler) algorithm implementation
   Based on FSRS-5  (simplified for plugin use)
   ============================================= */

import type { Card, FSRSRating, FSRSState } from '../types';

// Default parameters (FSRS-5 memory parameters)
const DEFAULT_PARAMS = {
	w: [
		0.4, 0.6, 2.4, 5.8,  // w[0]–w[3]
		0.97, 0.0, 0.0, 1.0, // w[4]–w[7]
	],
	decay: -0.5,
	factor: 19 / 81,
	requestRetention: 0.9,
};

const MAX_DIFFICULTY = 10;
const MIN_DIFFICULTY = 1;

/**
 * Initialize a brand new card's FSRS state
 */
export function initCardFSRS(): Pick<
	Card,
	'state' | 'due' | 'stability' | 'difficulty' | 'repetition' | 'lapses'
> {
	const now = Date.now();
	return {
		state: 0, // New
		due: now,
		stability: 0,
		difficulty: 0,
		repetition: 0,
		lapses: 0,
	};
}

/**
 * Calculate the next interval (in milliseconds) based on stability
 */
function getInterval(stability: number): number {
	// stability is in days, convert to ms
	return Math.round(stability * 24 * 60 * 60 * 1000);
}

/**
 * Clamp difficulty between 1 and 10
 */
function clampDifficulty(d: number): number {
	return Math.max(MIN_DIFFICULTY, Math.min(MAX_DIFFICULTY, d));
}

/**
 * Apply FSRS scheduling when user rates a card.
 *
 * rating: 1=again, 2=hard, 3=good, 4=easy
 *
 * Returns a partial Card with updated FSRS fields.
 */
export function scheduleCard(
	card: Card,
	rating: FSRSRating,
	now: number = Date.now(),
): Partial<Card> {
	const { w, decay, factor } = DEFAULT_PARAMS;
	// eslint-disable-next-line @typescript-eslint/no-unused-vars -- reserved for future FSRS recalc
const deltaT = card.state === 0 ? 0 : (now - (card.lastReview ?? card.due)) / (1000 * 60 * 60 * 24);

	let newStability: number;
	let newDifficulty: number;
	let newState: FSRSState;
	let newRepetition: number;
	let newLapses: number;
	let newDue: number;

	const currentDifficulty = card.difficulty || 5;
	const currentStability = card.stability || 0.01;

	switch (rating) {
		case 1: // Again — user forgot
			newLapses = card.lapses + 1;
			newRepetition = 0;
			newState = card.state === 0 ? 1 : 3; // Learning or Relearning
			newStability = Math.max(
				currentStability * w[0]!,
				0.01,
			);
			newDifficulty = clampDifficulty(
				currentDifficulty + w[1]! * (newLapses - 1),
			);
			newDue = now + getInterval(newStability);
			break;

		case 2: { // Hard
			newLapses = card.lapses;
			newRepetition = card.repetition + 1;
			newState = card.state === 0 ? 1 : 2;
			const hardStability =
				currentStability * w[2]!;
			newStability = Math.max(hardStability, 0.01);

			newDifficulty = clampDifficulty(
				currentDifficulty + w[3]! * (0.5 - currentDifficulty / MAX_DIFFICULTY),
			);
			newDue = now + getInterval(newStability);
			break;
		}

		case 3: { // Good
			newLapses = card.lapses;
			newRepetition = card.repetition + 1;
			newState = card.state === 0 ? 1 : 2;

			// FSRS-5 stability increment
			const SInc = Math.pow(1 + factor * (currentDifficulty / MAX_DIFFICULTY), decay);
			newStability = Math.max(
				currentStability * (1 + SInc),
				0.01,
			);

			newDifficulty = clampDifficulty(
				currentDifficulty + w[3]! * (0.5 - currentDifficulty / MAX_DIFFICULTY),
			);
			newDue = now + getInterval(newStability);
			break;
		}

		case 4: { // Easy
			newLapses = card.lapses;
			newRepetition = card.repetition + 1;
			newState = card.state === 0 ? 1 : 2;

			const SInc = Math.pow(1 + factor * (currentDifficulty / MAX_DIFFICULTY), decay);
			newStability = Math.max(
				currentStability * (1 + SInc) * w[4]!,
				0.01,
			);

			newDifficulty = clampDifficulty(
				currentDifficulty + w[3]! * (1.0 - currentDifficulty / MAX_DIFFICULTY),
			);
			newDue = now + getInterval(newStability);
			break;
		}
	}

	return {
		state: newState,
		due: newDue,
		stability: newStability,
		difficulty: newDifficulty,
		repetition: newRepetition,
		lapses: newLapses,
		lastReview: now,
	};
}

/**
 * Get cards that are due for review (due <= now)
 */
export function getDueCards(cards: Card[], now: number = Date.now()): Card[] {
	return cards.filter(
		(c) => (c.state === 0 || c.due <= now) && c.state !== undefined,
	);
}

/**
 * Build one study session while respecting the configured daily limits.
 * Due review cards are shown first, followed by new cards, so new material
 * cannot crowd out cards that are already due.
 */
export function getStudyQueue(
	cards: Card[],
	limits: { maxNewCardsPerDay: number; maxReviewCardsPerDay: number },
	now: number = Date.now(),
): Card[] {
	const reviews = cards
		.filter((card) => card.repetition > 0 && card.due <= now)
		.sort((a, b) => a.due - b.due)
		.slice(0, limits.maxReviewCardsPerDay);

	const newCards = cards
		.filter((card) => card.repetition === 0)
		.sort((a, b) => a.createdAt - b.createdAt)
		.slice(0, limits.maxNewCardsPerDay);

	return [...reviews, ...newCards];
}

/**
 * Check if a card is still in learning phase
 */
export function isLearning(card: Card): boolean {
	return card.state === 1 || card.state === 3;
}
