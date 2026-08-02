/* =============================================
   RecallFlow AI — Settings Tab
   ============================================= */

import { App, PluginSettingTab, Setting, Notice, setIcon, requestUrl } from 'obsidian';
import type RecallFlowPlugin from '../main';
import { DEFAULT_SETTINGS } from '../types';
import { t, SUPPORTED_LANGUAGES } from '../services/i18n';

export class RecallFlowSettingsTab extends PluginSettingTab {
	plugin: RecallFlowPlugin;

	constructor(app: App, plugin: RecallFlowPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		const lang = this.plugin.settings.language || 'English';

		new Setting(containerEl)
			.setName(t(lang, 'settings-title'))
			.setHeading();
		containerEl.createEl('p', {
			text: t(lang, 'settings-desc'),
			cls: 'recallflow-settings-desc',
		});

		// ---- About flashcards ----
		new Setting(containerEl)
			.setName('闪卡是什么？')
			.setDesc('闪卡是一种高效的记忆学习方法：正面是问题，反面是答案。你自测后根据记忆情况打分。')
			.setHeading();

		containerEl.createEl('p', {
			text: '卡片状态：New（新卡，刚创建未复习）→ Learning（学习中，间隔短）→ Review（已掌握，间隔长）→ Relearning（遗忘，重新快速复习）',
			cls: 'recallflow-about-text',
		});

		containerEl.createEl('p', {
			text: 'FSRS 算法：Free Spaced Repetition Scheduler，目前最精准的间隔重复算法。根据你的评分自动调整记忆稳定性和难度，精确计算下次复习时间。',
			cls: 'recallflow-about-text',
		});

		containerEl.createEl('p', {
			text: '评分规则：1 = 重来（完全忘了）| 2 = 困难 | 3 = 良好 | 4 = 简单',
			cls: 'recallflow-about-text',
		});

		// ---- State flow diagram ----
		const flowPre = containerEl.createEl('pre', { cls: 'recallflow-state-flow' });
		flowPre.setText([
			'新卡创建',
			'  │',
			'  ▼',
			'┌──────┐   评分 3/4    ┌──────────┐   评分 3/4    ┌────────┐',
			'│ New  │ ──────────→ │ Learning │ ──────────→ │ Review │',
			'└──────┘              └──────────┘              └────────┘',
			'                         │  ▲                      │  ▲',
			'                         │  │    评分 1 (Again)     │  │',
			'                         ▼  └──────────────────────┘  │',
			'                    ┌─────────────┐                     │',
			'                    │ Relearning  │── 评分 3/4 ───────→┘',
			'                    └─────────────┘',
			'                  (再点 Again 留在此)',
		].join('\n'));

		containerEl.createEl('p', {
			text: '例：新卡评 3 进入 Learning，几小时后再次复习 → 再评 3 进入 Review，1天后→间隔逐次增长至数周。若某次评 1（Again），回到 Relearning 短间隔学习。',
			cls: 'recallflow-about-text',
		});

		// ---- LLM Section ----
		new Setting(containerEl).setName(t(lang, 'llm-section')).setHeading();

		new Setting(containerEl)
			.setName(t(lang, 'base-url'))
			.setDesc(t(lang, 'base-url-desc'))
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.llmConfig.baseUrl)
					.setValue(this.plugin.settings.llmConfig.baseUrl)
					.onChange(async (value) => {
						this.plugin.settings.llmConfig.baseUrl = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName(t(lang, 'api-key'))
			.setDesc(t(lang, 'api-key-desc'))
			.addText((text) => {
				text
					.setPlaceholder('sk-...')
					.setValue(this.plugin.settings.llmConfig.apiKey)
					.onChange(async (value) => {
						this.plugin.settings.llmConfig.apiKey = value;
						await this.plugin.saveSettings();
					});
				text.inputEl.type = 'password';
			});

		new Setting(containerEl)
			.setName(t(lang, 'model'))
			.setDesc(t(lang, 'model-desc'))
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.llmConfig.model)
					.setValue(this.plugin.settings.llmConfig.model)
					.onChange(async (value) => {
						this.plugin.settings.llmConfig.model = value;
						await this.plugin.saveSettings();
					}),
			);

		// ---- Test Connection ----
		new Setting(containerEl)
			.setName('Test Connection')
			.setDesc('Verify your API key, base URL, and model are configured correctly.')
			.addButton((btn) =>
				btn.setButtonText('Test').setCta().onClick(async () => {
					const cfg = this.plugin.settings.llmConfig;
					if (!cfg.apiKey) { new Notice('Enter API Key first'); return; }
					btn.setButtonText('...'); btn.setDisabled(true);
					try {
						const u = cfg.baseUrl || DEFAULT_SETTINGS.llmConfig.baseUrl;
						const url = u.endsWith('/') ? u.slice(0,-1)+'/chat/completions' : u+'/chat/completions';
						await requestUrl({url,method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.apiKey},body:JSON.stringify({model:cfg.model,messages:[{role:'user',content:'hi'}],max_tokens:5})});
						new Notice('OK');
					} catch(e) { new Notice('Fail: '+(e instanceof Error?e.message:String(e))); }
					finally { btn.setButtonText('Test'); btn.setDisabled(false); }
				}),
			);

		// ---- Language ----
		new Setting(containerEl)
			.setName(t(lang, 'language'))
			.setDesc(t(lang, 'language-desc'))
			.addDropdown((dropdown) => {
				for (const l of SUPPORTED_LANGUAGES) {
					dropdown.addOption(l, l);
				}
				dropdown
					.setValue(this.plugin.settings.language)
					.onChange(async (value) => {
						this.plugin.settings.language = value;
						await this.plugin.saveSettings();
						// Re-render settings with the new language
						this.display();
					});
			});

		// ---- Study Limits ----
		new Setting(containerEl)
			.setName(t(lang, 'study-limits-section'))
			.setHeading();

		new Setting(containerEl)
			.setName(t(lang, 'max-new'))
			.setDesc(t(lang, 'max-new-desc'))
			.addSlider((slider) =>
				slider
					.setLimits(1, 100, 1)
					.setValue(this.plugin.settings.maxNewCardsPerDay)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.maxNewCardsPerDay = value;
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName(t(lang, 'max-review'))
			.setDesc(t(lang, 'max-review-desc'))
			.addSlider((slider) =>
				slider
					.setLimits(1, 500, 5)
					.setValue(this.plugin.settings.maxReviewCardsPerDay)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.maxReviewCardsPerDay = value;
						await this.plugin.saveSettings();
					}),
			);

		// ---- Today's stats ----
		new Setting(containerEl)
			.setName('New cards today: ' + this.plugin.cards.filter(c => { 
				const d = new Date(c.createdAt); 
				const t = new Date(); 
				return d.getFullYear()===t.getFullYear() && d.getMonth()===t.getMonth() && d.getDate()===t.getDate(); 
			}).length);

		// ---- Heatmap ----
		new Setting(containerEl).setName(t(lang, 'heatmap-title')).setHeading();
		this.renderHeatmap(containerEl);

		// ---- Flashcard Management ----
		new Setting(containerEl)
			.setName(t(lang, 'manage-section'))
			.setHeading();

		new Setting(containerEl)
			.setName(t(lang, 'rerun-name'))
			.setDesc(t(lang, 'rerun-desc'))
			.addButton((btn) =>
				btn
					.setButtonText(t(lang, 'rerun-btn'))
					.onClick(async () => {
						const count = await this.plugin.rerunTodayCards();
						if (count > 0) {
							new Notice(t(lang, 'rerun-reset-notice').replace('{count}', String(count)));
						} else {
							new Notice(t(lang, 'rerun-none-notice'));
						}
					}),
			);

		new Setting(containerEl)
			.setName(t(lang, 'edit-name'))
			.setDesc(t(lang, 'edit-desc'))
			.addButton((btn) =>
				btn
					.setButtonText(t(lang, 'edit-btn'))
					.onClick(async () => {
						const { CardManageModal } = await import('./cardManageModal');
						new CardManageModal(this.app, this.plugin).open();
					}),
			);

		// ---- Support ----
		new Setting(containerEl)
			.setName(t(lang, 'support-section'))
			.setHeading();

		new Setting(containerEl)
			.setName(t(lang, 'support-desc'))
			.addButton((btn) =>
				btn
					.setIcon('heart')
					.setButtonText(t(lang, 'support-btn'))
					.onClick(() => {
						window.open('https://ko-fi.com/chongpochen', '_blank');
					}),
			);
	}

	/* =============================================
	   GitHub-style contribution heatmap
	   ============================================= */

	/**
	 * Render a GitHub-style green contribution heatmap.
	 * Uses CSS grid: 7 rows (Sun–Sat), auto‑flow columns (weeks).
	 */
	private renderHeatmap(container: HTMLElement): void {
		const lang = this.plugin.settings.language || 'English';
		const stats = this.plugin.settings.dailyStats ?? {};
		const now = new Date();

		// Find the max count for color scaling
		const values = Object.values(stats);
		const maxVal = values.length > 0 ? Math.max(...values) : 0;

		// Show ~53 weeks (371 days) going back from today
		const totalDays = 371;
		const startDate = new Date(now);
		startDate.setDate(startDate.getDate() - totalDays + 1);
		const startDay = startDate.getDay(); // 0=Sun

		// Calculate how many grid cells we need (first week may be partial)
		const totalGridCells = startDay + totalDays;
		const totalWeeks = Math.ceil(totalGridCells / 7);

		const wrapper = container.createDiv({
			cls: 'recallflow-heatmap-wrapper',
		});
		wrapper.setCssProps({ '--heatmap-weeks': String(totalWeeks) });

		// ── Month labels row ──
		const monthRow = wrapper.createDiv({
			cls: 'recallflow-heatmap-month-row',
		});
		// spacer to align with weekday labels column
		monthRow.createDiv({ cls: 'recallflow-heatmap-month-spacer' });
		// 53 week columns: mark each column where the month changes
		const cursor = new Date(startDate);
		cursor.setDate(cursor.getDate() - startDay); // back up to Sunday of first week
		let lastMonth = -1;
		for (let w = 0; w < totalWeeks; w++) {
			const month = cursor.getMonth();
			if (month !== lastMonth) {
				lastMonth = month;
				const abbr = [
					'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
					'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
				][month] ?? '';
				const label = monthRow.createDiv({
					text: abbr,
					cls: 'recallflow-heatmap-month-label',
				});
				// Column 1 is reserved for weekday labels; month labels start at column 2.
				label.setCssProps({ '--heatmap-column': String(w + 2) });
			}
			cursor.setDate(cursor.getDate() + 7);
		}

		// ── Main grid row: labels + squares ──
		const gridRow = wrapper.createDiv({
			cls: 'recallflow-heatmap-grid-row',
		});

		// Weekday labels (left column)
		const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
		const labelCol = gridRow.createDiv({
			cls: 'recallflow-heatmap-labels',
		});
		for (const name of dayNames) {
			labelCol.createDiv({
				text: name,
				cls: 'recallflow-heatmap-day-label',
			});
		}

		// Squares grid — CSS grid with 7 rows, auto-fill columns
		const squaresContainer = gridRow.createDiv({
			cls: 'recallflow-heatmap-squares',
		});
		// Pad empty cells before startDate
		const emptyBefore = startDay;
		for (let p = 0; p < emptyBefore; p++) {
			squaresContainer.createEl('div', {
				cls: 'recallflow-heatmap-cell recallflow-heatmap-cell-empty',
			});
		}

		// Fill actual day cells
		const dayCursor = new Date(startDate);
		for (let i = 0; i < totalDays; i++) {
			const dateStr = this.formatDate(dayCursor);
			const count = stats[dateStr] ?? 0;
			const square = squaresContainer.createEl('div', {
				cls: this.getHeatmapCellClass(count, maxVal),
			});
			square.setAttr(
				'title',
				`${dateStr}: ${count} correct answer(s)`,
			);
			dayCursor.setDate(dayCursor.getDate() + 1);
		}

		// ── Legend ──
		this.renderLegend(wrapper, maxVal, lang);
	}

	private formatDate(d: Date): string {
		const y = d.getFullYear();
		const m = String(d.getMonth() + 1).padStart(2, '0');
		const day = String(d.getDate()).padStart(2, '0');
		return `${y}-${m}-${day}`;
	}

	private getHeatmapCellClass(
		count: number,
		maxVal: number,
	): string {
		const base = 'recallflow-heatmap-cell';
		if (count === 0) return base;
		const ratio = maxVal > 0 ? count / maxVal : 0;
		if (ratio <= 0.25) return `${base} level-1`;
		if (ratio <= 0.5) return `${base} level-2`;
		if (ratio <= 0.75) return `${base} level-3`;
		return `${base} level-4`;
	}

	private renderLegend(container: HTMLElement, maxVal: number, lang: string): void {
		const legendRow = container.createDiv({
			cls: 'recallflow-heatmap-legend',
		});
		legendRow.createSpan({
			text: t(lang, 'heatmap-less'),
			cls: 'recallflow-legend-text',
		});

		for (let lv = 0; lv <= 4; lv++) {
			const cls =
				lv === 0
					? 'recallflow-heatmap-cell'
					: `recallflow-heatmap-cell level-${lv}`;
			const cell = legendRow.createEl('div', { cls });
			const label =
				lv === 0 || maxVal === 0
					? '0'
					: String(Math.round((lv / 4) * maxVal));
			cell.setAttr('title', label);
		}

		legendRow.createSpan({
			text: t(lang, 'heatmap-more'),
			cls: 'recallflow-legend-text',
		});
	}
}
