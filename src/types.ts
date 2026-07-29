/* ==============================
   RecallFlow AI — Type definitions
   ============================== */

/** FSRS card state (0=New, 1=Learning, 2=Review, 3=Relearning) */
export type FSRSState = 0 | 1 | 2 | 3;

/** Card type: cloze (fill-in-the-blank), qa, or choice (multiple choice) */
export type CardType = 'cloze' | 'qa' | 'choice';

export interface Card {
	/** Unique identifier */
	id: string;
	/** The note file path this card belongs to */
	notePath: string;
	/** Card type */
	type: CardType;
	/** The question / front text */
	question: string;
	/** The answer / back text */
	answer: string;
	/** For choice cards: the 4 options presented */
	options?: string[];
	/** Source markdown note content (optional, used when generating) */
	sourceText?: string;
	/** The nearest heading above the selected text in the source note */
	sourceHeading?: string;
	/** The line number where the selection starts (1-based) */
	sourceLineStart?: number;

	// ---- FSRS fields ----
	state: FSRSState;
	/** Due date (ISO string or timestamp ms) */
	due: number;
	/** Memory stability (days) */
	stability: number;
	/** Difficulty (1–10) */
	difficulty: number;
	/** Number of successful repetitions */
	repetition: number;
	/** Lapse count (times forgotten) */
	lapses: number;
	/** Last review timestamp (ms) */
	lastReview?: number;
	/** Date created (ms) */
	createdAt: number;
}

export interface LLMConfig {
	baseUrl: string;
	apiKey: string;
	model: string;
}

export interface DailyStudyCount {
	newCards: number;
	reviewCards: number;
}

export interface PluginSettings {
	llmConfig: LLMConfig;
	maxNewCardsPerDay: number;
	maxReviewCardsPerDay: number;
	/** Daily correct answer stats: key = "YYYY-MM-DD", value = count */
	dailyStats: Record<string, number>;
	/** Daily study counts used to enforce the configured limits. */
	dailyStudyCounts: Record<string, DailyStudyCount>;
	/** Language for generated flashcards, e.g. "English", "中文", "日本語" */
	language: string;
}

/** Complete data persisted by the plugin. */
export interface PluginData extends PluginSettings {
	cards: Card[];
}

export const DEFAULT_SETTINGS: PluginSettings = {
	llmConfig: {
		baseUrl: 'https://api.openai.com/v1',
		apiKey: '',
		model: 'gpt-4o',
	},
	maxNewCardsPerDay: 20,
	maxReviewCardsPerDay: 100,
	dailyStats: {},
	dailyStudyCounts: {},
	language: 'English',
};

/** Response schema from LLM */
export interface LLMFlashcardResponse {
	cards: Array<{
		type: CardType;
		question: string;
		answer: string;
		clozePosition?: number;
		/** For choice cards: the 4 options (distractors + correct answer) */
		options?: string[];
	}>;
}

/** FSRS rating (user feedback) */
export type FSRSRating = 1 | 2 | 3 | 4;
/* 1 = again (forgotten)
   2 = hard
   3 = good
   4 = easy */
