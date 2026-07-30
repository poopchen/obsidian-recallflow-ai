/* =============================================
   RecallFlow AI — Immersive Review Modal
   ============================================= */

import { Modal, App, setIcon } from 'obsidian';
import type { Card, FSRSRating } from '../types';
import type RecallFlowPlugin from '../main';
import { scheduleCard } from '../services/fsrsService';
import { t, type TranslationKey } from '../services/i18n';

interface ReviewModalOptions {
	plugin: RecallFlowPlugin;
	cards: Card[];
}

export class ReviewModal extends Modal {
	private plugin: RecallFlowPlugin;
	private cards: Card[];
	private currentIndex = 0;
	private showingAnswer = false;

	// ---- Interactive input state ----
	/** For choice cards: index of the option the user tapped (-1 = not answered) */
	private selectedOptionIndex = -1;
	/** For QA cards: the user's typed answer */
	private qaUserAnswer = '';
	/** For cloze cards: user's answers for each blank */
	private clozeUserAnswers: string[] = [];

	/** Labels for choice card options */
	private readonly CHOICE_LABELS = ['A', 'B', 'C', 'D'];

	constructor(app: App, options: ReviewModalOptions) {
		super(app);
		this.plugin = options.plugin;
		this.cards = options.cards;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass('recallflow-review-modal');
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
			text: '\u{1F389} All done! No more cards to review.',
			cls: 'recallflow-done-message',
		});
		const closeBtn = container.createEl('button', {
			text: 'Close',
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
	}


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

		// Heading
		if (card.sourceHeading) {
			parts.push(`\u{1F4CD} ${card.sourceHeading}`);
		}

		// Line number
		if (card.sourceLineStart !== undefined) {
			parts.push(`L${card.sourceLineStart + 1}`);
		}

		if (parts.length === 0) return;

		const refEl = container.createDiv({ cls: 'recallflow-source-ref' });
		refEl.setText(parts.join('  \u{2022}  '));
		refEl.title = `Source: ${card.notePath}`;
	}

	private renderAnswer(container: HTMLElement, card: Card): void {
		const answerEl = container.createDiv({ cls: 'recallflow-answer' });
		answerEl.createEl('hr');
		answerEl.createEl('strong', { text: 'Answer:' });
		answerEl.createSpan({ text: ` ${card.answer}` });
	}

	private renderRevealButton(container: HTMLElement): void {
		const revealBtn = container.createEl('button', {
			text: '  Show Answer',
			cls: 'recallflow-reveal-btn',
		});
		setIcon(revealBtn, 'eye');
		revealBtn.addEventListener('click', () => {
			this.showingAnswer = true;
			this.renderCurrentCard();
		});
	}

	/* ---- QA card: input & compare ---- */

	private renderQAInput(container: HTMLElement, _card: Card): void {
		const inputEl = container.createEl('textarea', {
			cls: 'recallflow-qa-input',
			attr: {
				placeholder: 'Type your answer here...',
				rows: '3',
			},
		});
		inputEl.value = this.qaUserAnswer;
		inputEl.addEventListener('input', () => {
			this.qaUserAnswer = inputEl.value;
		});

		const submitBtn = container.createEl('button', {
			text: '  Submit Answer',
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
		userDiv.createEl('strong', { text: 'Your answer:' });
		userDiv.createSpan({
			text: ` ${this.qaUserAnswer || '(no answer)'}`,
		});

		const correctDiv = container.createDiv({
			cls: 'recallflow-qa-correct-answer',
		});
		correctDiv.createEl('hr');

		const isCorrect = this.isAnswerCorrect(
			this.qaUserAnswer,
			card.answer,
		);
		correctDiv.addClass(isCorrect ? 'qa-correct' : 'qa-wrong');

		correctDiv.createEl('strong', { text: 'Correct answer:' });
		correctDiv.createSpan({ text: ` ${card.answer}` });

		const badgeEl = container.createDiv({
			cls: `recallflow-qa-feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`,
		});
		badgeEl.setText(isCorrect ? '\u2705 Correct!' : '\u274C Not quite');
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

	private splitClozeAnswers(answer: string): string[] {
		return answer.split(/[,;、\s]+/).filter(Boolean);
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
				attr: { type: 'text', placeholder: 'Fill in the blank...' },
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
			text: '  Submit Answer',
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
		const correctParts = this.splitClozeAnswers(card.answer);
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
				const correctAns = correctParts[i] ?? card.answer;
				const match = userAns.trim().toLowerCase() === correctAns.trim().toLowerCase();
				const span = resultContainer.createEl('span', {
					cls: `recallflow-cloze-blank-result ${match ? 'blank-correct' : 'blank-wrong'}`,
				});
				if (match) {
					span.setText(userAns || '(empty)');
				} else {
					span.setText(`${userAns || '(empty)'} \u2192 ${correctAns}`);
				}
			}
		}
		const allCorrect = blanks.every((_, i) => {
			const u = this.clozeUserAnswers[i] ?? '';
			const c = correctParts[i] ?? card.answer;
			return u.trim().toLowerCase() === c.trim().toLowerCase();
		});
		const feedbackEl = container.createDiv({
			cls: `recallflow-choice-feedback ${allCorrect ? 'feedback-correct' : 'feedback-wrong'}`,
		});
		feedbackEl.setText(allCorrect ? '\u2705 All correct!' : '\u274C Some blanks are wrong');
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

			// Option label (A/B/C/D) + text
			const labelSpan = btn.createSpan({
				text: label,
				cls: 'recallflow-choice-label',
			});
			btn.createSpan({ text: ` ${opt}` });

			if (this.showingAnswer) {
				// Highlight phase
				const isCorrect = opt === card.answer;
				const isSelected = i === this.selectedOptionIndex;

				if (isCorrect) {
					btn.addClass('choice-correct');
				} else if (isSelected) {
					btn.addClass('choice-wrong');
				}

				btn.disabled = true;
			} else {
				// Selection phase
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
			const feedbackEl = container.createDiv({
				cls: `recallflow-choice-feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`,
			});
			if (isCorrect) {
				feedbackEl.setText('\u2705 Correct!');
			} else {
				feedbackEl.setText(
					`\u274C Incorrect. The correct answer is: ${card.answer}`,
				);
			}
		}
	}

	private renderRatingButtons(container: HTMLElement, card: Card): void {
		const lang = this.plugin.settings.language || 'English';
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
				text: t(lang, r.labelKey),
				cls: `recallflow-rating-btn ${r.cls}`,
			});
			btn.setAttr('data-rating', String(r.rating));
			btn.addEventListener('click', () => {
				void this.handleRating(r.rating, card);
			});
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
		this.currentIndex++;
		this.showingAnswer = false;
		this.renderCurrentCard();
	}

	/* ---- Summary ---- */

	private renderSummary(container: HTMLElement): void {
		container.createEl('h2', {
			text: '\u{1F389} Review Complete!',
			cls: 'recallflow-done-message',
		});
		const stats = container.createDiv({
			cls: 'recallflow-summary-stats',
		});
		stats.createEl('p', {
			text: 'All cards reviewed. Great job!',
		});
		const closeBtn = container.createEl('button', {
			text: 'Close',
			cls: 'mod-cta',
		});
		closeBtn.addEventListener('click', () => this.close());
	}
}
