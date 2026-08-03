/* =============================================
   RecallFlow AI — Card Manager Modal
   ============================================= */

import { Modal, App, setIcon, Notice } from 'obsidian';
import { t } from '../services/i18n';
import type { Card } from '../types';
import type RecallFlowPlugin from '../main';

class DeleteCardConfirmModal extends Modal {
	constructor(
		app: App,
		private readonly question: string,
		private readonly onConfirm: () => Promise<void>,
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: t('delete-confirm-title') });
		const actions = contentEl.createDiv({ cls: 'modal-button-container' });
		const cancel = actions.createEl('button', { text: t('cancel-btn') });
		cancel.addEventListener('click', () => this.close());
		const remove = actions.createEl('button', {
			text: t('delete-btn'),
			cls: 'mod-warning',
		});
		remove.addEventListener('click', () => {
			remove.disabled = true;
			void this.onConfirm()
				.catch((error: unknown) => {
					console.error('RecallFlow AI card deletion failed:', error);
					new Notice(t('notice-delete-fail'));
				})
				.finally(() => this.close());
		});
	}
}

export class CardManageModal extends Modal {
	private plugin: RecallFlowPlugin;
	private cards: Card[];
	private searchQuery = '';
	private currentPage = 0;
	private readonly PAGE_SIZE = 10;
	private filteredCards: Card[] = [];
	/** Index of the card currently being edited, or -1 */
	private editingIndex = -1;

	constructor(app: App, plugin: RecallFlowPlugin) {
		super(app);
		this.plugin = plugin;
		this.cards = [...plugin.cards];
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass('recallflow-manage-modal');
		this.render();
	}

	onClose(): void {
		const { contentEl } = this;
		contentEl.empty();
	}

	private render(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.removeClass('recallflow-manage-editing');

		contentEl.createEl('h2', {
			text: `\u{1F4CB} Flashcard Manager`,
		});

		const searchInput = contentEl.createEl('input', {
			cls: 'recallflow-manage-search',
			attr: { type: 'text', placeholder: t('search-placeholder') },
		});
		searchInput.value = this.searchQuery;
		searchInput.addEventListener('input', () => {
			this.searchQuery = searchInput.value;
			// A new search starts from the first page.
			this.currentPage = 0;
			this.renderList();
		});

		const listEl = contentEl.createDiv({ cls: 'recallflow-manage-list' });
		this.renderCardList(listEl);
		this.renderPagination(contentEl);
	}


	/** Get display text for an answer (string or string[]). */
	private answerText(a: string | string[]): string {
		return Array.isArray(a) ? a.join(' ; ') : a;
	}

	private renderCardList(container: HTMLElement): void {
		container.empty();

		const query = this.searchQuery.toLowerCase().trim();
		const filtered = query
			? this.cards.filter(
					(c) =>
						c.question.toLowerCase().includes(query) ||
						this.answerText(c.answer).toLowerCase().includes(query),
			  )
			: this.cards;

		if (filtered.length === 0) {
			// Keep filteredCards in sync so the pagination bar shows the correct count.
			this.filteredCards = [];
			container.createEl('p', {
				text: t('no-cards-found'),
				cls: 'recallflow-manage-empty',
			});
			return;
		}

		this.filteredCards = filtered;
		// Clamp the current page so it always points to a valid page for the
		// current (possibly filtered) list. This keeps pagination stable when
		// the list shrinks (e.g. after a deletion or narrowing a search) and
		// preserves the page when navigating via the prev/next buttons.
		const totalPages = Math.max(1, Math.ceil(filtered.length / this.PAGE_SIZE));
		this.currentPage = Math.min(this.currentPage, totalPages - 1);
		const start = this.currentPage * this.PAGE_SIZE;
		const page = filtered.slice(start, start + this.PAGE_SIZE);
		for (const card of page) {
			const cardEl = container.createDiv({
				cls: 'recallflow-manage-card',
			});
			const content = cardEl.createDiv({
				cls: 'recallflow-manage-card-content',
			});
			const header = content.createDiv({
				cls: 'recallflow-manage-card-header',
			});

			let badge: string;
			if (card.type === 'cloze') badge = '\u{1F524}';
			else if (card.type === 'choice') badge = '\u{1F3AF}';
			else badge = '\u2753';
			header.createSpan({ text: badge, cls: 'recallflow-manage-badge' });

			const qEl = header.createDiv({ cls: 'recallflow-manage-question' });
			qEl.setText(
				card.question.length > 80
					? card.question.slice(0, 80) + '...'
					: card.question,
			);

			const aEl = content.createDiv({ cls: 'recallflow-manage-answer' });
			aEl.setText(
				this.answerText(card.answer).length > 60
					? this.answerText(card.answer).slice(0, 60) + '...'
					: this.answerText(card.answer),
			);
			const dateEl = content.createDiv({ cls: 'recallflow-manage-created' });
			dateEl.setText(new Date(card.createdAt).toLocaleDateString());

			const btnRow = cardEl.createDiv({
				cls: 'recallflow-manage-actions',
			});

			const editBtn = btnRow.createEl('button', {
				text: '  Edit',
				cls: 'recallflow-manage-btn recallflow-manage-edit-btn',
			});
			setIcon(editBtn, 'pencil');
			editBtn.addEventListener('click', () => {
				const idx = this.cards.findIndex((c) => c.id === card.id);
				if (idx !== -1) this.startEditing(idx);
			});

			const delBtn = btnRow.createEl('button', {
				text: '  Delete',
				cls: 'recallflow-manage-btn recallflow-manage-del-btn',
			});
			setIcon(delBtn, 'trash');
			delBtn.addEventListener('click', () => {
				new DeleteCardConfirmModal(this.app, card.question, async () => {
					await this.plugin.deleteCard(card.id);
					this.cards = this.cards.filter((c) => c.id !== card.id);
					this.renderList();
					new Notice('Card deleted');
				}).open();
			});
		}
	}

	/** Re-render only the card list using the current page (preserves search / scroll) */
	private renderList(): void {
		const pagEl = this.contentEl.querySelector('.recallflow-manage-pagination');
		if (pagEl) pagEl.remove();
		const listEl = this.contentEl.querySelector<HTMLElement>(
			'.recallflow-manage-list',
		);
		if (listEl) this.renderCardList(listEl);
		this.renderPagination(this.contentEl);
	}


	/* ---- Inline editing ---- */

	private startEditing(index: number): void {
		this.editingIndex = index;
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass('recallflow-manage-editing');

		const card = this.cards[index];
		if (!card) return;

		contentEl.createEl('h2', { text: '\u{270F} Edit Flashcard' });

		const backBtn = contentEl.createEl('button', {
			text: '  \u{2190} Back to list',
			cls: 'recallflow-manage-back-btn',
		});
		backBtn.addEventListener('click', () => {
			this.editingIndex = -1;
			this.render();
		});

		const form = contentEl.createDiv({ cls: 'recallflow-manage-form' });

		form.createEl('label', { text: 'Type' });
		const typeEl = form.createEl('input', {
			cls: 'recallflow-manage-field recallflow-manage-field-readonly',
			attr: { type: 'text', disabled: true },
		});
		typeEl.value = card.type;

		form.createEl('label', { text: t('field-question') });
		const qInput = form.createEl('textarea', {
			cls: 'recallflow-manage-field',
			attr: { rows: '3' },
		});
		qInput.value = card.question;

		form.createEl('label', { text: t('field-answer') });
		const aInput = form.createEl('textarea', {
			cls: 'recallflow-manage-field',
			attr: { rows: '2' },
		});
		aInput.value = this.answerText(card.answer);

		let optInputs: HTMLInputElement[] = [];
		if (card.type === 'choice' && card.options) {
			form.createEl('label', { text: 'Options (A, B, C, D)' });
			for (let i = 0; i < card.options.length; i++) {
				const inp = form.createEl('input', {
					cls: 'recallflow-manage-field',
					attr: {
						type: 'text',
						placeholder: `Option ${String.fromCharCode(65 + i)}`,
					},
				});
				inp.value = card.options[i] ?? '';
				optInputs.push(inp);
			}
		}

		// ---- Read-only metadata ----
		form.createEl('label', { text: 'Metadata' });

		const meta = form.createDiv({ cls: 'recallflow-manage-meta' });

		const stateLabels = { 0: 'New', 1: 'Learning', 2: 'Review', 3: 'Relearning' };
		this.addMetaRow(meta, 'Status', stateLabels[card.state] || String(card.state));

		this.addMetaRow(meta, 'Last review', card.lastReview
			? new Date(card.lastReview).toLocaleString()
			: 'Never');

		this.addMetaRow(meta, 'Next review', new Date(card.due).toLocaleString());

		const srcParts = [card.notePath.split('/').pop() || card.notePath];
		this.addMetaRow(meta, t('field-source'), srcParts.join('\n'));
		this.addMetaRow(meta, t('field-created'), new Date(card.createdAt).toLocaleString());

		const saveBtn = form.createEl('button', {
			text: t('save-changes-btn'),
			cls: 'recallflow-manage-btn recallflow-manage-save-btn',
		});
		setIcon(saveBtn, 'check');
		saveBtn.addEventListener('click', () => {
			const question = qInput.value.trim();
			const answer = aInput.value.trim();
			const options = optInputs.map((input) => input.value.trim());
			const validationError = this.validateCardInput(card, question, answer, options);
			if (validationError) {
				new Notice(validationError);
				return;
			}

			saveBtn.disabled = true;
			void this.saveCard(card, question, answer, options)
				.catch((error: unknown) => {
					console.error('RecallFlow AI card update failed:', error);
					new Notice(t('notice-save-fail'));
				})
				.finally(() => {
					saveBtn.disabled = false;
				});
		});
	}

	private validateCardInput(
		card: Card,
		question: string,
		answer: string,
		options: string[],
	): string | undefined {
		if (!question) return t('validation-question-empty');
		if (!answer) return t('validation-answer-empty');
		if (card.type !== 'choice') return undefined;
		if (options.length !== 4 || options.some((option) => !option)) {
			return t('validation-options-incomplete');
		}
		if (new Set(options).size !== options.length) {
			return t('validation-options-duplicate');
		}
		if (!options.includes(answer)) {
			return t('validation-answer-not-in-options');
		}
		return undefined;
	}

	private async saveCard(
		card: Card,
		question: string,
		answer: string,
		options: string[],
	): Promise<void> {
		card.question = question;
		card.answer = card.type === 'cloze' ? answer.split(/[;、，；]+/).map(s => s.trim()).filter(Boolean) : answer;
		if (card.type === 'choice') card.options = options;
		await this.plugin.updateCard(card);
		this.editingIndex = -1;
		this.render();
		new Notice(t('notice-card-updated'));
	}

	private renderPagination(container: HTMLElement): void {
		const totalPages = Math.max(1, Math.ceil(this.filteredCards.length / this.PAGE_SIZE));
		const page = this.currentPage + 1;
		const pagEl = container.createDiv({ cls: 'recallflow-manage-pagination' });
		const prevEl = pagEl.createEl('button', { text: '◀', cls: 'recallflow-manage-page-btn' });
		if (this.currentPage === 0) prevEl.disabled = true;
		prevEl.addEventListener('click', () => this.goToPage(this.currentPage - 1));
		pagEl.createSpan({ text: page + ' / ' + totalPages + '  (' + this.filteredCards.length + ' total)', cls: 'recallflow-manage-page-info' });
		const nextEl = pagEl.createEl('button', { text: '▶', cls: 'recallflow-manage-page-btn' });
		if (this.currentPage >= totalPages - 1) nextEl.disabled = true;
		nextEl.addEventListener('click', () => this.goToPage(this.currentPage + 1));
	}

	private goToPage(page: number): void {
		const totalPages = Math.ceil(this.filteredCards.length / this.PAGE_SIZE);
		this.currentPage = Math.max(0, Math.min(page, totalPages - 1));
		this.renderList();
	}

		private addMetaRow(container: HTMLElement, label: string, value: string): void {
		const row = container.createDiv({ cls: 'recallflow-manage-meta-row' });
		row.createSpan({ text: label, cls: 'recallflow-manage-meta-label' });
		row.createSpan({ text: value, cls: 'recallflow-manage-meta-value' });
	}

}