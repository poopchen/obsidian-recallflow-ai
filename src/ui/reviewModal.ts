/* =============================================
   RecallFlow AI — Immersive Review Modal
   ============================================= */

import { Modal, App, setIcon } from 'obsidian';
import type { Card, FSRSRating } from '../types';
import type RecallFlowPlugin from '../main';
import { scheduleCard } from '../services/fsrsService';
import { t, type TranslationKey } from '../services/i18n';



/** Full answer state for cramming mode card persistence. */
interface CardAnswerState {
	selectedOptionIndex: number;
	qaUserAnswer: string;
	clozeUserAnswers: string[];
	isSubmitted: boolean;
	isCorrect: boolean;
}

interface ReviewModalOptions {
	plugin: RecallFlowPlugin;
	cards: Card[];
	isCrammingMode?: boolean;
}

export class ReviewModal extends Modal {
	private plugin: RecallFlowPlugin;
	private cards: Card[];
	private currentIndex = 0;
	private showingAnswer = false;
	private isCrammingMode: boolean;

	// ---- Interactive input state ----
	/** For choice cards: index of the option the user tapped (-1 = not answered) */
	private selectedOptionIndex = -1;
	/** For QA cards: the user's typed answer */
	private qaUserAnswer = '';
	/** For cloze cards: user's answers for each blank */
	private clozeUserAnswers: string[] = [];
	private startTime = 0;
	private correctCount = 0;
	private incorrectCount = 0;
	private currentCardIsCorrect = false;
	/** Cache answered state per card id during cramming mode. */
	private crammingStateMap = new Map<string, CardAnswerState>();

	/** Labels for choice card options */
	private readonly CHOICE_LABELS = ['A', 'B', 'C', 'D'];

	constructor(app: App, options: ReviewModalOptions) {
		super(app);
		this.plugin = options.plugin;
		this.cards = options.cards;
		this.isCrammingMode = options.isCrammingMode ?? false;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass('recallflow-review-modal');
		this.startTime = Date.now();
		this.renderCurrentCard();
		this.registerKeyBindings();
	}

	onClose(): void {
		const { contentEl } = this;
		contentEl.empty();
	}

	/* ---- Render ---- */

	private renderCurrentCard(): void {
		const { contentEl } = this;
		contentEl.empty();

		if (this.cards.length === 0) {
			this.renderEmptyState(contentEl);
			return;
		}

		if (this.currentIndex >= this.cards.length) {
			this.renderSummary(contentEl);
			return;
		}

		const card = this.cards[this.currentIndex];
		if (!card) return;

		this.renderHeader(contentEl, card);
		this.renderCardBody(contentEl, card);
	}

	private renderEmptyState(container: HTMLElement): void {
		container.createEl('h2', {
			text:  t('empty-state-all-done'),
			cls: 'recallflow-done-message',
		});
		const closeBtn = container.createEl('button', {
			text: t('close-btn'),
			cls: 'mod-cta',
		});
		closeBtn.addEventListener('click', () => this.close());
	}

	private renderHeader(container: HTMLElement, card: Card): void {
		const headerEl = container.createDiv({
			cls: 'recallflow-review-header',
		});
		headerEl.createSpan({
			text: `\u{1F4C7} ${this.currentIndex + 1} / ${this.cards.length}`,
			cls: 'recallflow-progress',
		});
		const noteName = card.notePath.split('/').pop() ?? 'unknown';
		headerEl.createSpan({
			text: `  \u{2022}  ${noteName}`,
			cls: 'recallflow-note-name',
		});
		let badge: string;
		if (card.type === 'cloze') badge = '\u{1F524} Cloze';
		else if (card.type === 'choice') badge = '\u{1F3AF} Choice';
		else badge = '\u2753 Q&A';
		headerEl.createSpan({
			text: `  \u{2022}  ${badge}`,
			cls: 'recallflow-type-badge',
		});
	
		if (this.isCrammingMode) {
			headerEl.createSpan({
				text: t('crammingModeTag'),
				cls: 'recallflow-cramming-tag',
			});
		}}


	private renderCardBody(container: HTMLElement, card: Card): void {
		const cardEl = container.createDiv({ cls: 'recallflow-card' });
		const questionEl = cardEl.createDiv({ cls: 'recallflow-question' });
		questionEl.setText(card.question);

		if (card.type === 'choice') {
			this.renderChoiceOptions(cardEl, card);
			if (this.showingAnswer) {
				this.renderSourceRef(container, card);
				this.renderRatingButtons(container, card);
			}
		} else if (card.type === 'qa') {
			if (!this.showingAnswer) {
				this.renderQAInput(cardEl, card);
			} else {
				this.renderQAAnswer(cardEl, card);
				this.renderSourceRef(container, card);
				this.renderRatingButtons(container, card);
			}
		} else if (card.type === 'cloze') {
			if (!this.showingAnswer) {
				this.renderClozeInput(cardEl, card);
			} else {
				this.renderClozeAnswer(cardEl, card);
				this.renderSourceRef(container, card);
				this.renderRatingButtons(container, card);
			}
		}
	}

	/* ---- Source reference ---- */

	private renderSourceRef(container: HTMLElement, card: Card): void {
		const parts: string[] = [];

		// File name
		const fileName = card.notePath.split('/').pop() ?? card.notePath;
		parts.push(`\u{1F4C4} ${fileName}`);

		if (parts.length === 0) return;

		const refEl = container.createDiv({ cls: 'recallflow-source-ref' });
		refEl.setText(parts.join('  \u{2022}  '));
		refEl.title = `Source: ${card.notePath}`;
	}

	/* ---- QA card: input & compare ---- */

	private renderQAInput(container: HTMLElement, _card: Card): void {
		const inputEl = container.createEl('textarea', {
			cls: 'recallflow-qa-input',
			attr: {
				placeholder: t('qa-input-placeholder'),
				rows: '3',
			},
		});
		inputEl.value = this.qaUserAnswer;
		inputEl.addEventListener('input', () => {
			this.qaUserAnswer = inputEl.value;
		});

		const submitBtn = container.createEl('button', {
			text: t('submit-answer-btn'),
			cls: 'recallflow-submit-btn',
		});
		setIcon(submitBtn, 'check');
		submitBtn.addEventListener('click', () => {
			this.showingAnswer = true;
			this.renderCurrentCard();
		});
	}

	private renderQAAnswer(container: HTMLElement, card: Card): void {
		const userDiv = container.createDiv({
			cls: 'recallflow-qa-user-answer',
		});
		userDiv.createEl('strong', { text: t('your-answer-label') });
		userDiv.createSpan({
			text: ` ${this.qaUserAnswer || t('no-answer-text')}`,
		});

		const correctDiv = container.createDiv({
			cls: 'recallflow-qa-correct-answer',
		});
		const isCorrect = this.isAnswerCorrect(
			this.qaUserAnswer,
			typeof card.answer === 'string' ? card.answer : card.answer.join(' '),
		);

		this.currentCardIsCorrect = isCorrect;
		correctDiv.addClass(isCorrect ? 'qa-correct' : 'qa-wrong');
		if (isCorrect) {
			correctDiv.createEl('strong', { text: t('correct') });
		} else {
			correctDiv.createEl('strong', { text: t('incorrect') });
			correctDiv.createEl('div', { text: typeof card.answer === 'string' ? card.answer : card.answer.join(' ; '), cls: 'recallflow-qa-answer-text' });
		}
		
	}

	private isAnswerCorrect(
		userAnswer: string,
		correctAnswer: string,
	): boolean {
		const u = userAnswer.trim().toLowerCase();
		const c = correctAnswer.trim().toLowerCase();
		if (u === c) return true;
		if (u.length > 3 && c.length > 3) {
			if (u.includes(c) || c.includes(u)) return true;
		}
		return false;
	}

	/* ---- Cloze card: fill-in-blanks & compare ---- */

	private parseClozeBlanks(question: string): string[] {
		const parts: string[] = [];
		const regex = /\{?_{3,}\}?/g;
		let match: RegExpExecArray | null;
		while ((match = regex.exec(question)) !== null) {
			parts.push(match[0]);
		}
		return parts;
	}

	/** Normalize card.answer: cloze cards always store string[], return as-is. */
	private getClozeAnswers(card: Card): string[] {
		return Array.isArray(card.answer) ? card.answer : [String(card.answer)];
	}

	private renderClozeInput(container: HTMLElement, card: Card): void {
		const blanks = this.parseClozeBlanks(card.question);
		const blankCount = blanks.length;
		if (this.clozeUserAnswers.length !== blankCount) {
			this.clozeUserAnswers = new Array<string>(blankCount).fill('');
		}
		const inputContainer = container.createDiv({
			cls: 'recallflow-cloze-input-area',
		});
		if (blankCount === 1) {
			const inputEl = inputContainer.createEl('input', {
				cls: 'recallflow-cloze-input',
				attr: { type: 'text' },
			});
			inputEl.value = this.clozeUserAnswers[0] ?? '';
			inputEl.addEventListener('input', () => {
				this.clozeUserAnswers[0] = inputEl.value;
			});
			inputEl.addEventListener('keydown', (evt) => {
				if (evt.key === 'Enter' && !evt.shiftKey) {
					evt.preventDefault();
					this.submitClozeAnswer();
				}
			});
		} else {
			const parts = card.question.split(/\{?_{3,}\}?/);
			const frag = document.createDocumentFragment();
			for (let i = 0; i < parts.length; i++) {
				frag.appendChild(document.createTextNode(parts[i] ?? ''));
				if (i < blankCount) {
					const inp = document.createElement('input');
					inp.className = 'recallflow-cloze-input recallflow-cloze-inline';
					inp.type = 'text';
					inp.placeholder = `#${i + 1}`;
					inp.value = this.clozeUserAnswers[i] ?? '';
					const idx = i;
					inp.addEventListener('input', () => {
						this.clozeUserAnswers[idx] = inp.value;
					});
					inp.addEventListener('keydown', (evt) => {
						if (evt.key === 'Enter' && !evt.shiftKey) {
							evt.preventDefault();
							this.submitClozeAnswer();
						}
					});
					frag.appendChild(inp);
				}
			}
			inputContainer.appendChild(frag);
		}
		const submitBtn = container.createEl('button', {
			text: t('submit-answer-btn'),
			cls: 'recallflow-submit-btn',
		});
		setIcon(submitBtn, 'check');
		submitBtn.addEventListener('click', () => this.submitClozeAnswer());
	}

	private submitClozeAnswer(): void {
		this.showingAnswer = true;
		this.renderCurrentCard();
	}

	private renderClozeAnswer(container: HTMLElement, card: Card): void {
		const blanks = this.parseClozeBlanks(card.question);
		const correctParts = this.getClozeAnswers(card);
		const parts = card.question.split(/\{?_{3,}\}?/);
		const resultContainer = container.createDiv({
			cls: 'recallflow-cloze-result',
		});
		for (let i = 0; i < parts.length; i++) {
			resultContainer.appendChild(
				document.createTextNode(parts[i] ?? ''),
			);
			if (i < blanks.length) {
				const userAns = this.clozeUserAnswers[i] ?? '';
				const correctAns = correctParts[i] ?? '';
				const match = userAns.trim().toLowerCase() === correctAns.trim().toLowerCase();
				const span = resultContainer.createEl('span', {
					cls: `recallflow-cloze-blank-result ${match ? 'blank-correct' : 'blank-wrong'}`,
				});
				if (match) {
					span.setText(userAns || t('empty-cloze'));
				} else {
					span.setText(userAns || t('empty-cloze'));
					span.addClass('blank-user-wrong');
					resultContainer.createSpan({
						text: ` ${t('correct-answer-label')} ${correctAns}`,
						cls: 'recallflow-cloze-correct-hint',
					});
				}
			}
		}
		const allCorrect = blanks.every((_, i) => {
			const u = this.clozeUserAnswers[i] ?? '';
			const c = correctParts[i] ?? '';
			return u.trim().toLowerCase() === c.trim().toLowerCase();
		});
		const feedbackEl = container.createDiv({
			cls: `recallflow-choice-feedback ${allCorrect ? 'feedback-correct' : 'feedback-wrong'}`,
		});
		this.currentCardIsCorrect = allCorrect;
		feedbackEl.setText(allCorrect ? '\u2705 All correct!' : '\u274C Incorrect');
	}

	/* ---- Choice card options ---- */

	private renderChoiceOptions(container: HTMLElement, card: Card): void {
		const opts = card.options ?? [];
		if (opts.length !== 4) return;

		const groupEl = container.createDiv({ cls: 'recallflow-choice-group' });

		for (let i = 0; i < opts.length; i++) {
			const opt = opts[i]!;
			const label = this.CHOICE_LABELS[i]!;
			const btn = groupEl.createEl('button', {
				cls: 'recallflow-choice-btn',
			});

			// Option label (A/B/C/D)
			btn.createSpan({
				text: label,
				cls: 'recallflow-choice-label',
			});

			// Option text
			btn.createSpan({
				text: ` ${opt}`,
				cls: 'recallflow-choice-text',
			});

			if (this.showingAnswer) {
				// --- Highlight phase ---
				const isCorrect = opt === card.answer;
				const isSelected = i === this.selectedOptionIndex;

				if (isCorrect) {
					btn.addClass('choice-correct');
					// ✅ icon after correct answer
					btn.createSpan({
						text: '\u2705',
						cls: 'recallflow-choice-icon',
					});
				} else if (isSelected) {
					btn.addClass('choice-wrong');
					// ❌ icon after wrong user selection
					btn.createSpan({
						text: '\u274C',
						cls: 'recallflow-choice-icon',
					});
				}

				// Freeze all buttons after answering
				btn.disabled = true;
			} else {
				// --- Selection phase ---
				btn.addEventListener('click', () => {
					this.selectedOptionIndex = i;
					this.showingAnswer = true;
					this.renderCurrentCard();
				});
			}
		}

		// Show feedback text after answering
		if (this.showingAnswer) {
			const isCorrect =
				this.selectedOptionIndex >= 0 &&
				card.options?.[this.selectedOptionIndex] === card.answer;
			this.currentCardIsCorrect = isCorrect;
			const feedbackEl = container.createDiv({
				cls: `recallflow-choice-feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`,
			});
			if (isCorrect) {
				feedbackEl.setText(t('correct'));
			} else {
				feedbackEl.setText(
					`\u274C Incorrect ${card.answer as string}`,
				);
			}
		}
	}

	private renderRatingButtons(container: HTMLElement, card: Card): void {
		

		if (this.isCrammingMode) {
			this.renderCrammingNav(container);
			return;
		}

		const btnGroup = container.createDiv({
			cls: 'recallflow-rating-group',
		});

		const ratings: Array<{
			rating: FSRSRating;
			labelKey: TranslationKey;
			cls: string;
		}> = [
			{ rating: 1, labelKey: 'rating-again', cls: 'rating-again' },
			{ rating: 2, labelKey: 'rating-hard', cls: 'rating-hard' },
			{ rating: 3, labelKey: 'rating-good', cls: 'rating-good' },
			{ rating: 4, labelKey: 'rating-easy', cls: 'rating-easy' },
		];

		for (const r of ratings) {
			const btn = btnGroup.createEl('button', {
				text: t(r.labelKey),
				cls: `recallflow-rating-btn ${r.cls}`,
			});
			btn.setAttr('data-rating', String(r.rating));
			btn.addEventListener('click', () => {
				void this.handleRating(r.rating, card);
			});
		}
	}

	private renderCrammingNav(container: HTMLElement): void {
		const navGroup = container.createDiv({ cls: 'recallflow-cramming-nav' });

		const prevBtn = navGroup.createEl('button', {
			text: t('prevCard'),
			cls: 'recallflow-cramming-btn',
		});
		if (this.currentIndex === 0) prevBtn.disabled = true;
		prevBtn.addEventListener('click', () => this.goCrammingCard(-1));

		const isLast = this.currentIndex >= this.cards.length - 1;
		const nextBtn = navGroup.createEl('button', {
			text: isLast ? t('finishCramming') : t('nextCard'),
			cls: `recallflow-cramming-btn ${isLast ? 'cramming-finish' : ''}`,
		});
		nextBtn.addEventListener('click', () => {
			// Save this card's answer before advancing
			this.saveCrammingState();
			// Count after recording
			this.currentCardIsCorrect ? this.correctCount++ : this.incorrectCount++;
			if (isLast) {
				this.currentIndex++;
				this.showingAnswer = false;
				this.renderCurrentCard();
			} else {
				this.goCrammingCard(1);
			}
		});
	}

	private goCrammingCard(delta: number): void {
		this.saveCrammingState();
		this.currentIndex += delta;
		this.restoreCrammingState();
		this.renderCurrentCard();
	}

	/** Save the current card's full answer state into the cache. */
	private saveCrammingState(): void {
		const card = this.cards[this.currentIndex];
		if (!card) return;
		this.crammingStateMap.set(card.id, {
			selectedOptionIndex: this.selectedOptionIndex,
			qaUserAnswer: this.qaUserAnswer,
			clozeUserAnswers: [...this.clozeUserAnswers],
			isSubmitted: this.showingAnswer,
			isCorrect: this.currentCardIsCorrect,
		});
	}

	/** Restore the current card's full answer state from the cache. */
	private restoreCrammingState(): void {
		const card = this.cards[this.currentIndex];
		const cached = card ? this.crammingStateMap.get(card.id) : undefined;
		if (cached) {
			this.selectedOptionIndex = cached.selectedOptionIndex;
			this.qaUserAnswer = cached.qaUserAnswer;
			this.clozeUserAnswers = [...cached.clozeUserAnswers];
			this.showingAnswer = cached.isSubmitted;
			this.currentCardIsCorrect = cached.isCorrect;
		} else {
			this.selectedOptionIndex = -1;
			this.qaUserAnswer = '';
			this.clozeUserAnswers = [];
			this.showingAnswer = false;
			this.currentCardIsCorrect = false;
		}
	}



	/* ---- Key bindings ---- */

	private registerKeyBindings(): void {
		this.scope.register(['Shift'], ' ', (evt) => {
			const card = this.cards[this.currentIndex];
			// Skip for QA and Cloze — they use interactive input
			if (card && (card.type === 'qa' || card.type === 'cloze')) return;
			evt.preventDefault();
			if (!this.showingAnswer) {
				this.showingAnswer = true;
				this.renderCurrentCard();
			}
		});

		this.scope.register(null, 'Space', (evt) => {
			const card = this.cards[this.currentIndex];
			// Skip for QA and Cloze — they use interactive input
			if (card && (card.type === 'qa' || card.type === 'cloze')) return;
			evt.preventDefault();
			if (!this.showingAnswer) {
				this.showingAnswer = true;
				this.renderCurrentCard();
			}
		});

		this.scope.register(null, '1', (evt) => {
			evt.preventDefault();
			if (this.showingAnswer) {
				const card = this.cards[this.currentIndex];
				if (card) void this.handleRating(1, card);
			}
		});
		this.scope.register(null, '2', (evt) => {
			evt.preventDefault();
			if (this.showingAnswer) {
				const card = this.cards[this.currentIndex];
				if (card) void this.handleRating(2, card);
			}
		});
		this.scope.register(null, '3', (evt) => {
			evt.preventDefault();
			if (this.showingAnswer) {
				const card = this.cards[this.currentIndex];
				if (card) void this.handleRating(3, card);
			}
		});
		this.scope.register(null, '4', (evt) => {
			evt.preventDefault();
			if (this.showingAnswer) {
				const card = this.cards[this.currentIndex];
				if (card) void this.handleRating(4, card);
			}
		});
	}

	/* ---- Rating handler ---- */

	private async handleRating(rating: FSRSRating, card: Card): Promise<void> {
		const wasNew = card.state === 0;
		const updatedFields = scheduleCard(card, rating);
		Object.assign(card, updatedFields);
		await this.plugin.trackStudiedCard(wasNew);
		// Track correct answers (Good=3 or Easy=4) for the heatmap
		if (rating === 3 || rating === 4) {
			await this.plugin.trackCorrectAnswer();
		}
		await this.plugin.saveCardsToDisk();
		// Reset interactive input state
		this.selectedOptionIndex = -1;
		this.qaUserAnswer = '';
		this.clozeUserAnswers = [];
		if (this.currentCardIsCorrect) this.correctCount++;
		else this.incorrectCount++;
		this.currentIndex++;
		this.showingAnswer = false;
		this.renderCurrentCard();
	}

	/* ---- Summary ---- */

	private renderSummary(container: HTMLElement): void {
		const elapsed = Date.now() - this.startTime;
		const mins = Math.floor(elapsed / 60000);
		const secs = Math.floor((elapsed % 60000) / 1000);
		const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
		const total = this.correctCount + this.incorrectCount;
		const pct = total > 0 ? Math.round((this.correctCount / total) * 100) : 0;

		container.createEl('h2', {
			text: t('summary-title'),
			cls: 'recallflow-summary-title',
		});

		const grid = container.createDiv({ cls: 'recallflow-summary-grid' });
		this.addStatItem(grid, '\u23F1', timeStr, t('summary-duration'));
		this.addStatItem(grid, '\u2705', String(this.correctCount), t('summary-correct'));
		this.addStatItem(grid, '\u274C', String(this.incorrectCount), t('summary-incorrect'));
		this.addStatItem(grid, '\u{1F4CA}', `${pct}%`, t('summary-accuracy'));

		const closeBtn = container.createEl('button', {
			text: t('done-btn'),
			cls: 'recallflow-summary-btn',
		});
		closeBtn.addEventListener('click', () => this.close());

		// Update heatmap
		void this.plugin.trackReviewLog(total);
	}

	private addStatItem(container: HTMLElement, icon: string, value: string, label: string): void {
		const item = container.createDiv({ cls: 'recallflow-summary-item' });
		item.createSpan({ text: icon, cls: 'recallflow-summary-icon' });
		item.createSpan({ text: value, cls: 'recallflow-summary-value' });
		item.createSpan({ text: label, cls: 'recallflow-summary-label' });
	}
}
