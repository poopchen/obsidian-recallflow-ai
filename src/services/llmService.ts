/* =============================================
   RecallFlow AI — LLM Service
   ============================================= */

import { requestUrl } from 'obsidian';
import type { Card, LLMConfig, LLMFlashcardResponse } from '../types';
import { t, localeToDisplayName } from '../services/i18n';
import { DEFAULT_SETTINGS } from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function isUnknownArray(value: unknown): value is unknown[] {
	return Array.isArray(value);
}

/**
 * System prompt that instructs the LLM to output flashcard JSON
 */
/**
 * Build the system prompt with the target language.
 */
function buildSystemPrompt(language: string): string {
	return `You are a flashcard generation assistant for the Obsidian plugin "RecallFlow AI".
Generate high-quality flashcards from the provided markdown note content.

IMPORTANT: All generated card content MUST be in ${language}.
- Questions, answers, and options must all be written in ${language}.
- If the source note is in a different language, translate the concepts to ${language}.

Rules:
- Output ONLY valid JSON matching the schema below — no extra text, no markdown fences.
- Generate a MIX of all three card types:
  1. "qa" (question & answer): one concise question, one precise answer.
  2. "cloze" (fill-in-the-blank): question has 1–3 key terms replaced with {____}.
      CRITICAL: For cloze cards, "answer" MUST be a JSON array of strings — one string per blank, in order.
      Example: 3 blanks → answer MUST be ["term1", "term2", "term3"], NOT a single joined string.
  3. "choice" (multiple choice): question + 4 answer options (one correct, three plausible distractors).
     The correct answer must be included in the options array. Shuffle the correct answer
     among the 4 options randomly — do NOT always put it first.
- Questions should test understanding, not just rote memorization.
- Answers must be concise and self-contained.
- For "choice" cards, options MUST be exactly 4 strings; the answer field is the correct one.
- Generate 3–6 cards per request depending on content length.
- If content is very short (<100 chars), generate at least 1 card.

JSON Schema:
{
  "cards": [
    {
      "type": "qa" | "cloze" | "choice",
      "question": "string (the question or cloze sentence in ${language})",
      "answer": "string (for qa/choice) | ["term1", "term2"] (for cloze — array per blank)",
      "options": ["string", "string", "string", "string"]
    }
  ]
}`;
}

/**
 * Build a user prompt from the selected text / note content
 */
function buildUserPrompt(selectedText: string): string {
	return `Generate flashcards from the following markdown content:\n\n---\n${selectedText}\n---`;
}

/**
 * Parse the LLM response into a structured list of card data.
 * Handles cases where the LLM wraps JSON in markdown code fences.
 */
function parseLLMResponse(raw: string): LLMFlashcardResponse {
	// Remove markdown code fences if present
	let clean = raw.trim();
	if (clean.startsWith('```')) {
		// Remove leading ```json or ``` and trailing ```
		clean = clean.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```$/, '');
	}

	// Try to find a JSON array or object in the cleaned text
	const jsonMatch = clean.match(/\{[\s\S]*\}/);
	if (!jsonMatch) {
		throw new Error('No valid JSON found in LLM response');
	}

	const parsed = JSON.parse(jsonMatch[0]) as LLMFlashcardResponse;

	// Validate structure
	if (!parsed.cards || !Array.isArray(parsed.cards) || parsed.cards.length === 0) {
		throw new Error('LLM response contains no cards array');
	}

	for (const card of parsed.cards) {
		if (!card.type || !card.question || !card.answer) {
			throw new Error('Card missing required fields (type, question, answer)');
		}
		if (card.type !== 'qa' && card.type !== 'cloze' && card.type !== 'choice') {
			// Default unknown types to qa
			card.type = 'qa';
		}
		if (card.type === 'cloze' && Array.isArray(card.answer)) {
			if (card.answer.length === 0) {
				throw new Error('Cloze card must have at least one answer in the array');
			}
		}
		if (card.type === 'choice') {
			if (!Array.isArray(card.options) || card.options.length !== 4) {
				throw new Error('Choice card must have exactly 4 options');
			}
			// Verify the correct answer is in the options
			if (!card.options.includes(card.answer as string)) {
				// If LLM forgot to include the answer, add it and drop the last option
				card.options[3] = card.answer as string;
			}
		}
	}

	return parsed;
}

/**
 * Generate flashcards from a piece of text using the configured LLM.
 */
export async function generateFlashcards(
	text: string,
	config: LLMConfig,
	language?: string,
	mode: 'single' | 'multi' = 'multi',
): Promise<LLMFlashcardResponse> {
	const baseUrl = config.baseUrl || DEFAULT_SETTINGS.llmConfig.baseUrl;
	const model = config.model || DEFAULT_SETTINGS.llmConfig.model;
	const apiKey = config.apiKey || '';
	const lang = language || 'English';

	if (!apiKey) {
		throw new Error(t('error-llm-api-key'));
	}

	// Build the API URL (handle OpenAI-compatible endpoints)
	const apiUrl = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

	const body = {
		model,
		messages: [
			{ role: 'system', content: mode === 'single' ? buildSystemPrompt(lang) + '\n\nCRITICAL: Generate EXACTLY 1 card only.' : buildSystemPrompt(lang) },
			{ role: 'user', content: buildUserPrompt(text) },
		],
		temperature: 0.3,
		max_tokens: 2048,
	};

	const response = await requestUrl({
		url: apiUrl,
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: apiKey.startsWith('Bearer ') ? apiKey : `Bearer ${apiKey}`,
		},
		body: JSON.stringify(body),
		throw: true,
	});

	const json: unknown = response.json;
	if (!isRecord(json) || !isUnknownArray(json.choices)) {
		throw new Error('Unexpected LLM response format');
	}
	const firstChoice = json.choices[0];
	if (!isRecord(firstChoice)) {
		throw new Error('Unexpected LLM response format');
	}
	const message = firstChoice.message;
	if (!isRecord(message)) {
		throw new Error('Unexpected LLM response format');
	}
	const rawContent = message.content;
	if (typeof rawContent !== 'string' || !rawContent.trim()) {
		throw new Error('Unexpected LLM response format');
	}
	return parseLLMResponse(rawContent);
}

/**
 * Convert LLM response cards into Card store objects
 */
export function llmCardsToStoreCards(
	llmResponse: LLMFlashcardResponse,
	notePath: string,
	sourceText: string,
	generateId: () => string,
): Card[] {
	const now = Date.now();

	return llmResponse.cards.map((c) => {
		const card: Card = {
			id: generateId(),
			notePath,
			type: c.type,
			question: c.question,
			answer: c.answer,
			sourceText,
			state: 0 as const,
			due: now,
			stability: 0,
			difficulty: 0,
			repetition: 0,
			lapses: 0,
			createdAt: now,
		};
		if (c.type === 'choice' && c.options) {
			card.options = c.options;
		}
		return card;
	});
}
