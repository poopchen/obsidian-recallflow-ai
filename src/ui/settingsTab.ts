/* =============================================
   RecallFlow AI — Settings Tab
   ============================================= */

import { App, PluginSettingTab, Setting, Notice, requestUrl } from 'obsidian';
import type RecallFlowPlugin from '../main';
import { DEFAULT_SETTINGS } from '../types';
import { t, setLocale, SUPPORTED_LOCALES } from '../services/i18n';

export class RecallFlowSettingsTab extends PluginSettingTab {
	plugin: RecallFlowPlugin;

	constructor(app: App, plugin: RecallFlowPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		setLocale(this.plugin.settings.language);

		new Setting(containerEl)
			.setName(t('settings-title'))
			.setHeading();
		containerEl.createEl('p', {
			text: t('settings-desc'),
			cls: 'recallflow-settings-desc',
		});

				// ---- LLM Section ----

		new Setting(containerEl).setName(t('llm-section')).setHeading();

		new Setting(containerEl)
			.setName(t('base-url'))
			.setDesc(t('base-url-desc'))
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
			.setName(t('api-key'))
			.setDesc(t('api-key-desc'))
			.addText((text) => {
				text
					.setPlaceholder('Sk-...')
					.setValue(this.plugin.settings.llmConfig.apiKey)
					.onChange(async (value) => {
						this.plugin.settings.llmConfig.apiKey = value;
						await this.plugin.saveSettings();
					});
				text.inputEl.type = 'password';
			});

		new Setting(containerEl)
			.setName(t('model'))
			.setDesc(t('model-desc'))
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.llmConfig.model)
					.setValue(this.plugin.settings.llmConfig.model)
					.onChange(async (value) => {
						this.plugin.settings.llmConfig.model = value;
						await this.plugin.saveSettings();
					}),
			);
		new Setting(containerEl)
    		.setName(t('api-key-how-to'))
    		.then((setting) => {
    		    const descEl = setting.descEl;
    		    descEl.empty(); // 清空默认纯文本容器
    		    const fullText = t('api-key-help');
    		    // 使用正则匹配 [链接文本](URL)
    		    const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
    		    let lastIndex = 0;
    		    let match;
			
    		    while ((match = linkRegex.exec(fullText)) !== null) {
   			        // 1. 插入链接前面的普通文本
   			        if (match.index > lastIndex) {
   			            descEl.appendText(fullText.substring(lastIndex, match.index));
   			        }
   			        // 2. 插入带 <a> 标签的超链接
   			        const linkText = match[1];
   			        const linkUrl = match[2];
   			        descEl.createEl('a', {
   			            text: linkText,
   			            href: linkUrl,
   			        });
				
   			        lastIndex = linkRegex.lastIndex;
   			    }
   	    		// 3. 插入剩余的普通文本
   	    		if (lastIndex < fullText.length) {
   	    		    descEl.appendText(fullText.substring(lastIndex));
   	    		}
    	});

		// ---- Test Connection ----
		new Setting(containerEl)
			.setName(t('test-connection'))
			.setDesc(t('test-connection-desc'))
			.addButton((btn) =>
				btn.setButtonText(t('test-btn')).setCta().onClick(async () => {
					const cfg = this.plugin.settings.llmConfig;
					if (!cfg.apiKey) { new Notice(t('notice-enter-api-key')); return; }
					btn.setButtonText(t('test-loading')); btn.setDisabled(true);
					try {
						const u = cfg.baseUrl || DEFAULT_SETTINGS.llmConfig.baseUrl;
						const url = u.endsWith('/') ? u.slice(0,-1)+'/chat/completions' : u+'/chat/completions';
						await requestUrl({url,method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.apiKey},body:JSON.stringify({model:cfg.model,messages:[{role:'user',content:'hi'}],max_tokens:5})});
						new Notice(t('notice-test-ok'));
					} catch(e) { new Notice(t('notice-test-fail', {error: e instanceof Error?e.message:String(e)})); }
					finally { btn.setButtonText(t('test-btn')); btn.setDisabled(false); }
				}),
			);

		// ---- Language ----
		new Setting(containerEl)
			.setName(t('language'))
			.setDesc(t('language-desc'))
			.addDropdown((dropdown) => {
				for (const l of SUPPORTED_LOCALES) {
					dropdown.addOption(l.code, l.name);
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
			.setName(t('study-limits-section'))
			.setHeading();

		new Setting(containerEl)
			.setName(t('max-new'))
			.setDesc(t('max-new-desc'))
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
			.setName(t('max-review'))
			.setDesc(t('max-review-desc'))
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

		// ---- Heatmap ----
		new Setting(containerEl).setName(t('heatmap-title')).setHeading();
		this.renderHeatmap(containerEl);

		// ---- Flashcard Management ----
		new Setting(containerEl)
			.setName(t('manage-section'))
			.setHeading();

		new Setting(containerEl)
			.setName(t('rerun-name'))
			.setDesc(t('rerun-desc'))
			.addButton((btn) =>
				btn
					.setButtonText(t('rerun-btn')).setCta()
					.onClick(async () => {
						await this.plugin.rerunTodayCards();
					}),
			);

		new Setting(containerEl)
			.setName(t('edit-name'))
			.setDesc(t('edit-desc'))
			.addButton((btn) =>
				btn
					.setButtonText(t('edit-btn')).setCta()
					.onClick(async () => {
						const { CardManageModal } = await import('./cardManageModal');
						new CardManageModal(this.app, this.plugin).open();
					}),
			);


		// ---- RecallFlow AI 说明 ----
		new Setting(containerEl).setName(t('recallflow-summary-title')).setHeading();

		// Card 1
		// eslint-disable-next-line @typescript-eslint/no-unused-vars -- element mounted via innerHTML
const inf1 = containerEl.createDiv({ cls: 'setting-item' });
		 

		// Card 2
		// eslint-disable-next-line @typescript-eslint/no-unused-vars -- element mounted via innerHTML
const inf2 = containerEl.createDiv({ cls: 'setting-item' });
		 

		

		// ---- Support ----
		new Setting(containerEl)
			.setName(t('support-section'))
			.setHeading();

		new Setting(containerEl)
			.setName(t('support-desc'))
			.addButton((btn) =>
				btn
					.setIcon('heart')
					.setButtonText(t('support-btn')).setCta()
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
		setLocale(this.plugin.settings.language);
		const stats = this.plugin.settings.reviewLogs ?? {};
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
			squaresContainer.createDiv({
				cls: 'recallflow-heatmap-cell recallflow-heatmap-cell-empty',
			});
		}

		// Fill actual day cells
		const dayCursor = new Date(startDate);
		for (let i = 0; i < totalDays; i++) {
			const dateStr = this.formatDate(dayCursor);
			const count = stats[dateStr] ?? 0;
			const square = squaresContainer.createDiv({
				cls: this.getHeatmapCellClass(count, maxVal),
			});
			square.setAttr(
				'title',
				`${dateStr}: ${count} card(s) reviewed`,
			);
			dayCursor.setDate(dayCursor.getDate() + 1);
		}

		// ── Legend ──
		this.renderLegend(wrapper, maxVal);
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

	private renderLegend(container: HTMLElement, maxVal: number): void {
		const legendRow = container.createDiv({
			cls: 'recallflow-heatmap-legend',
		});
		legendRow.createSpan({
			text: t('heatmap-less'),
			cls: 'recallflow-legend-text',
		});

		for (let lv = 0; lv <= 4; lv++) {
			const cls =
				lv === 0
					? 'recallflow-heatmap-cell'
					: `recallflow-heatmap-cell level-${lv}`;
			const cell = legendRow.createDiv({ cls });
			const label =
				lv === 0 || maxVal === 0
					? '0'
					: String(Math.round((lv / 4) * maxVal));
			cell.setAttr('title', label);
		}

		legendRow.createSpan({
			text: t('heatmap-more'),
			cls: 'recallflow-legend-text',
		});
	}
}
