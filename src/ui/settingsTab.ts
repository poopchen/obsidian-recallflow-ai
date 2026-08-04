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
		const inf1 = containerEl.createDiv({ cls: 'setting-item' });
		const infoEl1 = inf1.createDiv({ cls: 'setting-item-info' });
		infoEl1.addClass('recallflow-setting-info-full');

		infoEl1.createDiv({ cls: 'setting-item-name', text: t('aiFlowTitle') });
		const descEl1 = infoEl1.createDiv({ cls: 'setting-item-description' });
		descEl1.createSpan({ text: t('aiFlowDesc') });

		// 挂载 SVG 节点
		const flowSvg = this.parseSvg(SVG_FLOW_GUIDE);
		if (flowSvg) {
		    descEl1.appendChild(flowSvg);
		}
		 

		// Card 2
		const inf2 = containerEl.createDiv({ cls: 'setting-item' });
		const infoEl2 = inf2.createDiv({ cls: 'setting-item-info' });
		infoEl2.addClass('recallflow-setting-info-full');

		infoEl2.createDiv({ cls: 'setting-item-name', text: t('fsrsStateDescTitle') });
		const descEl2 = infoEl2.createDiv({ cls: 'setting-item-description' });
		descEl2.createSpan({ text: t('fsrsStateDesc') });

		// 挂载 SVG 节点
		const fsrsSvg = this.parseSvg(SVG_FSRS_STATES);
		if (fsrsSvg) {
		    descEl2.appendChild(fsrsSvg);
		}
		 

		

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

	/** Safely parse an SVG string into a DOM node (no innerHTML). */
	private parseSvg(svgString: string): SVGElement | null {
		const parser = new DOMParser();
		const doc = parser.parseFromString(svgString, 'image/svg+xml');
		const svg = doc.querySelector('svg');
		if (!svg) return null;
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- DOM type narrowing
return document.importNode(svg, true) as unknown as SVGElement;
	}


}

/** Inline SVG: RecallFlow AI Process Guide */
const SVG_FLOW_GUIDE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 480" style="display:block;width:100%;max-width:820px;margin-top:12px"><defs><marker id="ag" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#2e7d32"/></marker><marker id="ab" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0288d1"/></marker><marker id="ap" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#7b1fa2"/></marker><marker id="ao" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#e65100"/></marker><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#d32f2f"/></marker></defs><g><rect x="15" y="15" width="790" height="450" rx="20" fill="var(--background-primary-alt)" stroke="var(--background-modifier-border)" stroke-width="2" stroke-dasharray="5,5"/><text x="35" y="42" font-size="16" font-weight="bold" fill="var(--text-normal)">RecallFlow AI Process Guide</text><g transform="translate(35,60)"><rect x="0" y="0" width="210" height="140" rx="15" fill="var(--background-secondary)" stroke="#3f51b5" stroke-width="2"/><text x="105" y="24" text-anchor="middle" font-size="13" font-weight="bold" fill="#1a237e">1. Selection + AI Card Creation</text><rect x="15" y="38" width="180" height="38" rx="8" fill="var(--background-primary)" stroke="#9fa8da" stroke-width="1.5"/><text x="105" y="55" text-anchor="middle" font-size="11" font-weight="bold" fill="#283593">Select Obsidian Text</text><text x="105" y="69" text-anchor="middle" font-size="9" fill="#5c6bc0">Right-click for AI Generation</text><path d="M 105 76 L 105 88" fill="none" stroke="#3f51b5" stroke-width="1.5" marker-end="url(#ab)"/><rect x="15" y="90" width="180" height="38" rx="8" fill="var(--background-secondary)" stroke="#3f51b5" stroke-width="1"/><text x="105" y="107" text-anchor="middle" font-size="11" font-weight="bold" fill="#1a237e">Vault Card Reservoir</text><text x="105" y="121" text-anchor="middle" font-size="9" fill="#3f51b5">Unlimited storage</text></g><g transform="translate(270,60)"><rect x="0" y="0" width="220" height="140" rx="15" fill="var(--background-secondary)" stroke="#ef6c00" stroke-width="2"/><text x="110" y="24" text-anchor="middle" font-size="13" font-weight="bold" fill="#e65100">2. Daily Settings Limits</text><rect x="12" y="38" width="196" height="42" rx="8" fill="var(--background-primary)" stroke="#ffcc80" stroke-width="1.5"/><text x="22" y="55" font-size="11" font-weight="bold" fill="#e65100">maxNewCardsPerDay</text><text x="22" y="70" font-size="10" fill="#6D4C41">Max new cards/day (e.g. 20)</text><rect x="12" y="88" width="196" height="42" rx="8" fill="var(--background-primary)" stroke="#ffcc80" stroke-width="1.5"/><text x="22" y="105" font-size="11" font-weight="bold" fill="#e65100">maxReviewCardsPerDay</text><text x="22" y="120" font-size="10" fill="#6D4C41">Max review cards/day (e.g. 100)</text></g><path d="M 245 130 L 270 130" fill="none" stroke="#3f51b5" stroke-width="2" marker-end="url(#ab)"/><path d="M 490 130 L 515 130" fill="none" stroke="#ef6c00" stroke-width="2" marker-end="url(#ao)"/><g transform="translate(515,60)"><rect x="0" y="0" width="265" height="140" rx="15" fill="var(--background-secondary)" stroke="#00695c" stroke-width="2"/><text x="132" y="24" text-anchor="middle" font-size="13" font-weight="bold" fill="#004d40">3. Daily Queue Scheduler</text><rect x="12" y="38" width="241" height="42" rx="8" fill="var(--background-primary)" stroke="#80cbd2" stroke-width="1.5"/><text x="20" y="55" font-size="11" font-weight="bold" fill="#00695c">1. Priority: Due Cards</text><text x="20" y="70" font-size="10" fill="#004d40">Filter due now</text><rect x="12" y="88" width="241" height="42" rx="8" fill="var(--background-primary)" stroke="#80cbd2" stroke-width="1.5"/><text x="20" y="105" font-size="11" font-weight="bold" fill="#00695c">2. Fill-in: New Cards</text><text x="20" y="120" font-size="10" fill="#004d40">Filter repetition=0</text></g><path d="M 647 200 L 647 220 L 410 220 L 410 230" fill="none" stroke="#00695c" stroke-width="2.5" marker-end="url(#ag)"/><g transform="translate(35,235)"><rect x="0" y="0" width="745" height="100" rx="15" fill="var(--background-secondary)" stroke="#7b1fa2" stroke-width="2"/><text x="372" y="22" text-anchor="middle" font-size="13" font-weight="bold" fill="#4a148c">4. Regular Review</text><rect x="20" y="36" width="705" height="50" rx="10" fill="var(--background-primary)" stroke="#ce93d8" stroke-width="1.5"/><text x="130" y="58" text-anchor="middle" font-size="11" font-weight="bold" fill="#4a148c">Active Recall Test</text><text x="130" y="73" text-anchor="middle" font-size="10" fill="#6a1b9a">Input Answer</text><path d="M 230 62 L 265 62" fill="none" stroke="#7b1fa2" stroke-width="2" marker-end="url(#ap)"/><text x="365" y="58" text-anchor="middle" font-size="11" font-weight="bold" fill="#4a148c">FSRS 4-Level Rating</text><text x="365" y="73" text-anchor="middle" font-size="10" fill="#2e7d32">Again/Hard/Good/Easy</text><path d="M 465 62 L 500 62" fill="none" stroke="#7b1fa2" stroke-width="2" marker-end="url(#ap)"/><text x="605" y="58" text-anchor="middle" font-size="11" font-weight="bold" fill="#00695c">Update FSRS & Next Due</text><text x="605" y="73" text-anchor="middle" font-size="10" fill="#546e7a">Save stability,difficulty</text></g><g transform="translate(35,350)"><rect x="0" y="0" width="745" height="95" rx="15" fill="var(--background-secondary)" stroke="#d32f2f" stroke-width="2"/><text x="372" y="22" text-anchor="middle" font-size="13" font-weight="bold" fill="#b71c1c">Cramming Mode</text><rect x="20" y="34" width="190" height="48" rx="8" fill="var(--background-primary)" stroke="#ef9a9a" stroke-width="1.5"/><text x="115" y="52" text-anchor="middle" font-size="11" font-weight="bold" fill="#b71c1c">Fetch Reviewed Cards</text><text x="115" y="68" text-anchor="middle" font-size="9" fill="#546e7a">lastReviewed == today</text><path d="M 210 58 L 240 58" fill="none" stroke="#d32f2f" stroke-width="2" marker-end="url(#ar)"/><rect x="240" y="34" width="220" height="48" rx="8" fill="var(--background-primary)" stroke="#ef9a9a" stroke-width="1.5"/><text x="350" y="52" text-anchor="middle" font-size="11" font-weight="bold" fill="#b71c1c">Navigation / Self-Test</text><text x="350" y="68" text-anchor="middle" font-size="9" fill="#2e7d32">[Prev] & [Next]</text><path d="M 460 58 L 490 58" fill="none" stroke="#d32f2f" stroke-width="2" marker-end="url(#ar)"/><rect x="490" y="34" width="235" height="48" rx="8" fill="var(--background-secondary)" stroke="#d32f2f" stroke-width="1.5"/><text x="607" y="52" text-anchor="middle" font-size="11" font-weight="bold" fill="#b71c1c">FSRS Algorithm Protected</text><text x="607" y="68" text-anchor="middle" font-size="9" fill="#c62828">Never mutate FSRS data</text></g></g></svg>`;

/** Inline SVG: FSRS State Transition Diagram */
const SVG_FSRS_STATES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 260" style="display:block;width:100%;max-width:760px;margin-top:12px"><defs><marker id="sg" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#34c759"/></marker><marker id="sr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ff3b30"/></marker></defs><g><rect x="20" y="40" width="130" height="60" rx="15" fill="var(--background-secondary)" stroke="#1e88e5" stroke-width="2.5"/><text x="85" y="68" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--text-normal)">New</text><text x="85" y="86" text-anchor="middle" font-size="11" fill="var(--text-muted)">created</text><path d="M 150 70 C 175 68,195 72,220 70" fill="none" stroke="#34c759" stroke-width="2.5" marker-end="url(#sg)"/><text x="185" y="58" text-anchor="middle" font-size="11" font-weight="bold" fill="#34c759">3/4</text><rect x="220" y="40" width="150" height="60" rx="15" fill="var(--background-secondary)" stroke="#fbc02d" stroke-width="2.5"/><text x="295" y="68" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--text-normal)">Learning</text><text x="295" y="86" text-anchor="middle" font-size="11" fill="var(--text-muted)">short interval</text><path d="M 370 70 C 410 68,440 72,480 70" fill="none" stroke="#34c759" stroke-width="2.5" marker-end="url(#sg)"/><text x="425" y="58" text-anchor="middle" font-size="11" font-weight="bold" fill="#34c759">3/4 Good/Easy</text><rect x="480" y="40" width="160" height="60" rx="15" fill="var(--background-secondary)" stroke="#43a047" stroke-width="2.5"/><text x="560" y="68" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--text-normal)">Review</text><text x="560" y="86" text-anchor="middle" font-size="11" fill="var(--text-muted)">long interval</text><rect x="350" y="170" width="150" height="60" rx="15" fill="var(--background-secondary)" stroke="#e53935" stroke-width="2.5"/><text x="425" y="198" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--text-normal)">Relearning</text><text x="425" y="216" text-anchor="middle" font-size="11" fill="var(--text-muted)">re-study</text><path d="M 295 100 C 295 140,320 180,350 190" fill="none" stroke="#ff3b30" stroke-width="2" stroke-dasharray="4,4" marker-end="url(#sr)"/><text x="290" y="150" text-anchor="middle" font-size="11" font-weight="bold" fill="#ff3b30">1 Again</text><path d="M 560 100 C 550 140,520 180,500 190" fill="none" stroke="#ff3b30" stroke-width="2" stroke-dasharray="4,4" marker-end="url(#sr)"/><text x="560" y="150" text-anchor="middle" font-size="11" font-weight="bold" fill="#ff3b30">1 Again</text><path d="M 500 200 C 600 210,620 150,610 100" fill="none" stroke="#34c759" stroke-width="2" marker-end="url(#sg)"/><text x="635" y="170" text-anchor="start" font-size="11" font-weight="bold" fill="#34c759">3/4 re-master</text></g></svg>`;