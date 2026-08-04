/* =============================================
   RecallFlow AI Card Preview Modal
   ============================================= */

import { Modal, App, setIcon } from 'obsidian';
import { t } from '../services/i18n';
import type { CardType, LLMFlashcardResponse } from "../types";

interface PreviewData {
response: LLMFlashcardResponse;
sourceText: string;
}

type EditableCard = { type: CardType; question: string; answer: string | string[]; options?: string[] };

export class CardPreviewModal extends Modal {
private data: PreviewData;
private cards: EditableCard[];
private onConfirm: (data: PreviewData) => void;
private onRegenerate: () => Promise<LLMFlashcardResponse | null>;

constructor(app: App, data: PreviewData, onConfirm: (data: PreviewData) => void, onRegenerate: () => Promise<LLMFlashcardResponse | null>) {
super(app);
this.data = data;
this.onConfirm = onConfirm;
this.onRegenerate = onRegenerate;
this.cards = data.response.cards.map(c => ({ type: c.type, question: c.question, answer: Array.isArray(c.answer) ? [...c.answer] : c.answer, options: c.options ? [...c.options] : undefined }));
}

onOpen(): void { this.contentEl.empty(); this.contentEl.addClass("recallflow-preview-modal"); this.render(); }
onClose(): void { this.contentEl.empty(); }

private render(): void {
const el = this.contentEl;
el.empty();
el.createEl("h2", { text: t('generated-cards-preview')});

const src = this.data.sourceText.length > 150 ? this.data.sourceText.slice(0, 150) + "..." : this.data.sourceText;
el.createEl("p", { text: src, cls: "recallflow-preview-source" });

const list = el.createDiv({ cls: "recallflow-preview-list" });

for (const c of this.cards) {
const cardEl = list.createDiv({ cls: "recallflow-preview-card" });

// Type badge
const badge = cardEl.createSpan({ cls: "recallflow-preview-badge" });
if (c.type === "cloze") badge.setText(t('cloze'));
else if (c.type === "choice") badge.setText(t('choice'));
else badge.setText(t('qa'));

// Question
const qLabel = cardEl.createEl("label", { text: t('field-question'), cls: "recallflow-preview-label" });
const qEl = cardEl.createEl("textarea", { cls: "recallflow-preview-field", attr: { rows: "2" } });
qEl.value = c.question;
qEl.addEventListener("input", () => { c.question = qEl.value; });

// Answer
const aLabel = cardEl.createEl("label", { text: t('field-answer'), cls: "recallflow-preview-label" });
const aEl = cardEl.createEl("textarea", { cls: "recallflow-preview-field", attr: { rows: "1" } });
aEl.value = Array.isArray(c.answer) ? c.answer.join(" ; ") : c.answer;
aEl.addEventListener("input", () => { c.answer = aEl.value; });

// Options (choice only)
if (c.type === "choice" && c.options) {
cardEl.createEl("label", { text: t('field-options'), cls: "recallflow-preview-label" });
const optRow = cardEl.createDiv({ cls: "recallflow-preview-options" });
for (let i = 0; i < c.options.length; i++) {
const optInp = optRow.createEl("input", { cls: "recallflow-preview-field", attr: { type: "text", placeholder: String.fromCharCode(65 + i) } });
optInp.value = c.options[i] ?? "";
let idx = i;
optInp.addEventListener("input", () => { if (c.options) c.options[idx] = optInp.value; });
}
}
}

// Buttons
const btnRow = el.createDiv({ cls: "recallflow-preview-actions" });

const reBtn = btnRow.createEl("button", { text: t('generate-btn'), cls: "recallflow-preview-btn" });
setIcon(reBtn, "reset");
reBtn.addEventListener("click", () => { void (async () => {
reBtn.disabled = true; reBtn.setText(t('generate-loading'));
const resp = await this.onRegenerate();
if (resp) { this.cards = resp.cards.map(c => ({ type: c.type, question: c.question, answer: c.answer, options: c.options ? [...c.options] : undefined })); this.data.response = resp; }
reBtn.disabled = false; reBtn.setText(t('generate-btn'));
this.render();
})(); });

const okBtn = btnRow.createEl("button", { text: t('confirm'), cls: "recallflow-preview-btn mod-cta" });
setIcon(okBtn, "check");
okBtn.addEventListener("click", () => {
for (let i = 0; i < this.data.response.cards.length; i++) {
   let dc = this.data.response.cards[i]!;
   dc.question = this.cards[i]!.question;
   dc.answer = this.cards[i]!.answer;
   if (dc.type === "choice" && this.cards[i]!.options) dc.options = this.cards[i]!.options;
   }
   this.onConfirm(this.data);
   this.close();
   });
}
}