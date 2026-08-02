import {
	Editor,
	MarkdownView,
	MarkdownFileInfo,
	Notice,
	Plugin,
	Menu,
	TFile,
} from 'obsidian';
import type { Card, PluginData, PluginSettings } from './types';
import { DEFAULT_SETTINGS } from './types';
import { RecallFlowSettingsTab } from './ui/settingsTab';
import { ReviewModal } from './ui/reviewModal';
import { generateFlashcards, llmCardsToStoreCards } from './services/llmService';
import { getStudyQueue } from './services/fsrsService';

let cardIdCounter = 0;
function generateCardId(): string {
	return `rf-${Date.now()}-${++cardIdCounter}`;
}

export default class RecallFlowPlugin extends Plugin {
	settings!: PluginSettings;
	cards: Card[] = [];
	private saveQueue: Promise<void> = Promise.resolve();

	async onload() {
		await this.loadPluginData();

		// 閳光偓閳光偓 Ribbon icon 閳光偓閳光偓
		this.addRibbonIcon('crossed-star', 'RecallFlow AI 閳?Start Review', (_evt: MouseEvent) => {
			this.startReviewSession();
		});

		// 閳光偓閳光偓 Status bar 閳光偓閳光偓
		const statusBarEl = this.addStatusBarItem();
		statusBarEl.setText('RecallFlow AI ready');
		statusBarEl.addClass('recallflow-status-bar');

		// 閳光偓閳光偓 Commands 閳光偓閳光偓
		this.addCommand({
			id: 'recallflow-start-review',
			name: 'Start review session',
			callback: () => this.startReviewSession(),
		});

		this.addCommand({
			id: 'recallflow-generate-from-selection',
			name: 'Generate AI flashcards from selection',
			editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => {
				const selection = editor.getSelection();
				if (!selection) {
					new Notice('No text selected. Select text in the editor first.');
					return;
				}
				const cursor = editor.getCursor();
				const content = editor.getValue();
				void this.generateFromText(selection, ctx.file, {
					sourceLineStart: cursor.line,
					editorContent: content,
				});
			},
		});

		this.addCommand({
			id: 'recallflow-generate-from-note',
			name: 'Generate AI flashcards from entire note',
			checkCallback: (checking: boolean) => {
				const view = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (view) {
					if (!checking) {
						const content = view.editor.getValue();
						void this.generateFromText(content, view.file);
					}
					return true;
				}
				return false;
			},
		});

		// 閳光偓閳光偓 Context menu (right-click) 閳光偓閳光偓
		this.registerEvent(
			this.app.workspace.on('editor-menu', (menu: Menu, editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => {
				const selection = editor.getSelection();
				if (selection) {
					const cursor = editor.getCursor();
					const content = editor.getValue();
					menu.addItem((item) => {
    				item.setTitle('\u{1F9E0} RecallFlow: Generate 1 focused card')
        				.setIcon('wand')
        				.onClick(() => void this.generateWithPreview(selection, ctx.file, 'single'));
					});
				}
			}),
		);

		// 閳光偓閳光偓 Settings tab 閳光偓閳光偓
		this.addSettingTab(new RecallFlowSettingsTab(this.app, this));
	}

	onunload() {
		// Cleanup handled by Obsidian's register* helpers
	}

	/* ================ Review session ================ */

	startReviewSession(): void {
		const now = Date.now();
		const today = this.getDateKey(new Date(now));
		const studiedToday = this.settings.dailyStudyCounts[today] ?? {
			newCards: 0,
			reviewCards: 0,
		};
		const dueCards = getStudyQueue(this.cards, {
			maxNewCardsPerDay: Math.max(
				0,
				this.settings.maxNewCardsPerDay - studiedToday.newCards,
			),
			maxReviewCardsPerDay: Math.max(
				0,
				this.settings.maxReviewCardsPerDay - studiedToday.reviewCards,
			),
		}, now);

		if (dueCards.length === 0) {
			new Notice('No cards due for review! Create some flashcards first.');
			return;
		}

		new ReviewModal(this.app, {
			plugin: this,
			cards: dueCards,
		}).open();
	}

	async generateWithPreview(text: string, file: TFile | null, mode: 'single' | 'multi'): Promise<void> {
    	const config = this.settings.llmConfig;
    	if (!config.apiKey) { new Notice('Please configure your LLM API Key first.'); return; }
		const today = this.getDateKey(new Date());
		const counts = this.settings.dailyStudyCounts[today] || { newCards: 0, reviewCards: 0 };
		const remaining = this.settings.maxNewCardsPerDay - counts.newCards;
		if (remaining <= 0) { new Notice('Daily new card limit reached. Adjust in settings.'); return; }

    	new Notice('Generating...');
    	try {
    	    const response = await generateFlashcards(text, config, this.settings.language, mode);
    	    const { CardPreviewModal } = await import('./ui/cardPreviewModal');
    	    new CardPreviewModal(this.app, {
    	        response,
    	        sourceText: text,
        	    }, (data) => {
    	        const newCards = llmCardsToStoreCards(data.response, file?.name ?? 'unknown', text, generateCardId);
    	        this.cards.push(...newCards);
    	        void this.saveCardsToDisk();
    	        const today2 = this.getDateKey(new Date());
				const c2 = this.settings.dailyStudyCounts[today2] || { newCards:0, reviewCards:0 };
				c2.newCards += newCards.length;
				this.settings.dailyStudyCounts[today2] = c2;
				void this.saveSettings();
				const rem = this.settings.maxNewCardsPerDay - c2.newCards;
				new Notice('Saved ' + newCards.length + ' card(s). Remaining today: ' + Math.max(0, rem));
    	    }, async () => {
    	        return await generateFlashcards(text, config, this.settings.language, mode);
    	    }).open();
    	} catch (err) {
    	    new Notice('Failed: ' + (err instanceof Error ? err.message : String(err)));
    	}
	}


	/* ================ LLM card generation ================ */

	/**
	 * Find the nearest Markdown heading above a given line in the content.
	 * Returns the heading text (without #) or undefined.
	 */
	findNearestHeading(content: string, lineNumber: number): string | undefined {
		const lines = content.split('\n');
		// Search backwards from lineNumber to find the nearest heading
		for (let i = Math.min(lineNumber, lines.length - 1); i >= 0; i--) {
			const line = lines[i]?.trim() ?? '';
			if (line.startsWith('#')) {
				// Remove leading # and trim
				return line.replace(/^#+\s*/, '');
			}
		}
		return undefined;
	}

	async generateFromText(
		text: string,
		file: TFile | null,
		options?: { sourceLineStart?: number; editorContent?: string },
	): Promise<void> {
		const config = this.settings.llmConfig;
		if (!config.apiKey) {
			new Notice('Please configure your LLM API Key in RecallFlow AI settings first.');
			return;
		}

		const notePath = file?.path.split('/').pop() ?? 'unknown';
		new Notice('Generating flashcards with AI...');

		try {
			const response = await generateFlashcards(text, config, this.settings.language);
			const newCards = llmCardsToStoreCards(
				response,
				notePath,
				text,
				generateCardId
			);

			this.cards.push(...newCards);
			await this.saveCardsToDisk();

			new Notice(`Generated ${newCards.length} flashcard(s) from "${notePath}"`);
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			new Notice(`Failed to generate flashcards: ${msg}`);
			console.error('RecallFlow AI generation error:', err);
		}
	}

	/* ================ Daily stats tracking ================ */

	/**
	 * Record a correct answer (rating 3 or 4) for today's heatmap.
	 * Call this from the review modal when user rates Good or Easy.
	 */
	async trackCorrectAnswer(): Promise<void> {
		const key = this.getDateKey(new Date());
		this.settings.dailyStats[key] = (this.settings.dailyStats[key] ?? 0) + 1;
		await this.saveSettings();
	}

	/**
	 * Record total reviewed cards for today's heatmap update.
	 * Call from review modal on session complete.
	 */
	async trackReviewLog(count: number): Promise<void> {
		const key = this.getDateKey(new Date());
		this.settings.reviewLogs[key] = (this.settings.reviewLogs[key] ?? 0) + count;
		await this.saveSettings();
	}

	/** Record one completed rating so daily limits apply across sessions. */
	async trackStudiedCard(wasNew: boolean): Promise<void> {
		const key = this.getDateKey(new Date());
		const counts = this.settings.dailyStudyCounts[key] ?? {
			newCards: 0,
			reviewCards: 0,
		};
		if (wasNew) counts.newCards++;
		else counts.reviewCards++;
		this.settings.dailyStudyCounts[key] = counts;
		await this.saveSettings();
	}

	private getDateKey(date: Date): string {
		return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
	}

	/* ================ Card management ================ */

	/**
	 * Reset all cards reviewed today back to "New" state (due = now).
	 * Returns the number of cards reset.
	 */
	async rerunTodayCards(): Promise<number> {
		const now = Date.now();
		const todayStart = new Date();
		todayStart.setHours(0, 0, 0, 0);
		const startOfDay = todayStart.getTime();

		let count = 0;
		for (const card of this.cards) {
			if (card.lastReview && card.lastReview >= startOfDay) {
				card.state = 0;
				card.due = now;
				card.stability = 0;
				card.difficulty = 0;
				card.repetition = 0;
				card.lapses = 0;
				card.lastReview = undefined;
				count++;
			}
		}
		if (count > 0) {
			await this.saveCardsToDisk();
		}
		return count;
	}

	/**
	 * Update a card's content fields and persist.
	 */
	async updateCard(updated: Card): Promise<void> {
		const idx = this.cards.findIndex((c) => c.id === updated.id);
		if (idx !== -1) {
			this.cards[idx] = updated;
			await this.saveCardsToDisk();
		}
	}

	/**
	 * Delete a card by id and persist.
	 */
	async deleteCard(cardId: string): Promise<void> {
		this.cards = this.cards.filter((c) => c.id !== cardId);
		await this.saveCardsToDisk();
	}

	/* ================ Data persistence ================ */

	private async loadPluginData(): Promise<void> {
		const data = (await this.loadData()) as Partial<PluginData> | null;
		this.settings = {
			llmConfig: {
				...DEFAULT_SETTINGS.llmConfig,
				...(data?.llmConfig ?? {}),
			},
			maxNewCardsPerDay:
				data?.maxNewCardsPerDay ?? DEFAULT_SETTINGS.maxNewCardsPerDay,
			maxReviewCardsPerDay:
				data?.maxReviewCardsPerDay ?? DEFAULT_SETTINGS.maxReviewCardsPerDay,
			dailyStats: data?.dailyStats ?? {},
			dailyStudyCounts: data?.dailyStudyCounts ?? {},
			reviewLogs: data?.reviewLogs ?? {},
			language: data?.language ?? DEFAULT_SETTINGS.language,
		};
		this.cards = Array.isArray(data?.cards) ? data.cards : [];
	}

	private createDataSnapshot(): PluginData {
		return {
			...this.settings,
			llmConfig: { ...this.settings.llmConfig },
			dailyStats: { ...this.settings.dailyStats },
			dailyStudyCounts: { ...this.settings.dailyStudyCounts },
			reviewLogs: { ...this.settings.reviewLogs },
			cards: this.cards.map((card) => ({
				...card,
				options: card.options ? [...card.options] : undefined,
				answer: Array.isArray(card.answer) ? [...card.answer] : card.answer,
			})),
		};
	}

	private queueSave(): Promise<void> {
		const snapshot = this.createDataSnapshot();
		this.saveQueue = this.saveQueue
			.catch((error: unknown) => {
				console.error('RecallFlow AI previous save failed:', error);
			})
			.then(() => this.saveData(snapshot));
		return this.saveQueue;
	}

	async saveSettings(): Promise<void> {
		await this.queueSave();
	}

	async saveCardsToDisk(): Promise<void> {
		await this.queueSave();
	}
}
