export type TranslationKey =
	// settings tab
	| 'settings-title'
	| 'settings-desc'
	| 'llm-section'
	| 'base-url'
	| 'base-url-desc'
	| 'api-key'
	| 'api-key-desc'
	| 'model'
	| 'model-desc'
	| 'test-connection'
	| 'test-connection-desc'
	| 'test-btn'
	| 'notice-enter-api-key'
	| 'test-loading'
	| 'notice-test-ok'
	| 'notice-test-fail'
	| 'language'
	| 'language-desc'
	| 'study-limits-section'
	| 'max-new'
	| 'max-new-desc'
	| 'max-review'
	| 'max-review-desc'
	| 'heatmap-title'
	| 'heatmap-less'
	| 'heatmap-more'
	| 'manage-section'
	| 'rerun-name'
	| 'rerun-desc'
	| 'rerun-btn'
	| 'rerun-reset-notice'
	| 'rerun-none-notice'
	| 'edit-name'
	| 'edit-desc'
	| 'edit-btn'
	| 'recallflow-summary-title'
	| 'aiFlowTitle'
	| 'fsrsStateDescTitle'
	| 'rating-again'
	| 'rating-hard'
	| 'rating-good'
	| 'rating-easy'
	| 'support-section'
	| 'support-desc'
	| 'support-btn'
	| 'crammingModeTag'
	// review modal
	| 'noCardsToReviewNotice'
	| 'submit-answer-btn'
	| 'qa-input-placeholder'
	| 'correct'
	| 'incorrect'
	| 'your-answer-label'
	| 'no-answer-text'
	| 'empty-cloze'
	| 'summary-duration'
	| 'summary-correct'
	| 'summary-incorrect'
	| 'summary-accuracy'
	| 'done-btn'
	| 'summary-title'
	| 'close-btn'
	| 'correct-answer-label'
	| 'noReviewedCardsTodayNotice'
	| 'prevCard'
	| 'nextCard'
	| 'finishCramming'
	| 'aiFlowDesc'
	| 'fsrsStateDesc'
	// main
	| 'command-start-review'
	| 'command-generate-selection'
	| 'command-generate-note'
	| 'notice-api-key-required-short'
	| 'notice-generating'
	| 'notice-saved-cards'
	| 'notice-failed'
	;

type TranslationMap = Partial<Record<TranslationKey, string>>;

const translations: Record<string, TranslationMap> = {
	English: {
		// settings tab
		'settings-title': 'RecallFlow AI settings',
		'settings-desc': 'Configure your LLM connection and daily study limits.',
		'llm-section': 'LLM connection',
		'base-url': 'Base URL',
		'base-url-desc': 'The base URL of an OpenAI-compatible API endpoint.',
		'api-key': 'API key',
		'api-key-desc': 'Stored locally in this vault by Obsidian.',
		'model': 'Model',
		'model-desc': 'For example: gpt-4o, claude-3-5-sonnet, or deepseek-chat.',
		'test-connection': 'Test connection',
		'test-connection-desc': "Test the LLM connection with the current settings. If it fails, check your API key and base URL.",
		'test-btn': 'Test',
		'notice-enter-api-key': 'Please enter your API key to test the connection.',
		'test-loading': 'Testing...',
		'notice-test-ok': 'Connection successful!',
		'notice-test-fail': 'Connection failed. Please check your API key and base URL.',
		'language': 'Card language',
		'language-desc': 'Language used for newly generated flashcards.',
		'study-limits-section': 'Daily study limits',
		'max-new': 'Maximum new cards per day',
		'max-new-desc': 'Maximum number of new cards across all study sessions today.',
		'max-review': 'Maximum review cards per day',
		'max-review-desc': 'Maximum number of due review cards across all study sessions today.',
		'heatmap-title': 'Daily activity (last 12 months)',
		'heatmap-less': 'Less',
		'recallflow-summary-title': 'RecallFlow AI Overview',
		'aiFlowTitle': 'RecallFlow AI',
		'fsrsStateDescTitle': 'FSRS spaced repetition algorithm',
		'heatmap-more': 'More',
		'manage-section': 'Flashcard management',
		// review modal
		'noCardsToReviewNotice': '\u{1F389}All done! No more cards to review.',
		'qa-input-placeholder': 'Type your answer here...',
		'submit-answer-btn': 'Submit',
		'correct': '\u2705 Correct!',
		'incorrect': '\u274C Incorrect',
		'your-answer-label': 'Your answer:',
		'no-answer-text': 'No answer provided.',
		'empty-cloze': 'empty',
		'summary-duration': 'Duration',
		'summary-correct': 'Correct',
		'summary-incorrect': 'Incorrect',
		'summary-accuracy': 'Accuracy',
		'done-btn': 'Done',
		'summary-title': '\u{1F389} Review complete!',
		'close-btn': 'Close',
		'correct-answer-label': 'Correct answer:',
		'rerun-name': 'Rerun today\u2019s cards',
		'rerun-desc': 'Cram review: re-quiz today cards without affecting their FSRS schedule.',
		'rerun-btn': 'Rerun',
		'rerun-reset-notice': 'Reset {count} card(s) \u2014 they will appear again in review.',
		'rerun-none-notice': 'No cards reviewed today to reset.',
		'edit-name': 'Edit cards',
		'edit-desc': 'Browse, search, and modify your flashcard content (question, answer, options).',
		'edit-btn': 'Open Manager',
		'rating-again': 'Again (1)',
		'rating-hard': 'Hard (2)',
		'rating-good': 'Good (3)',
		'rating-easy': 'Easy (4)',
		'support-section': 'Support RecallFlow AI',
		'support-desc': 'If you find this plugin helpful, consider supporting its development.',
		'support-btn': 'Ko-fi.com/chongpochen',
		'crammingModeTag': '\u{1F525} Cramming Mode',
		'noReviewedCardsTodayNotice': 'No cards reviewed today. Please complete regular review first!',
		'prevCard': '\u2B05\uFE0F Previous',
		'nextCard': 'Next \u27A1\uFE0F',
		'finishCramming': '\uD83C\uDF89 Finish Cramming',
		'aiFlowDesc': 'RecallFlow AI helps you build a fast memory system: right-click to generate cards via AI; configure daily new/review limits in settings; the review modal auto-selects cards based on FSRS; click Rerun for cramming mode with free navigation, never polluting algorithm data.',
		'fsrsStateDesc': 'Cards follow the FSRS spaced repetition algorithm with 4 lifecycle states: New (first test) to Learning; with memory consolidation to Review; if forgotten, cards enter Relearning for rapid reinforcement until re-mastered.',
		// main
		'command-start-review': 'Start review session',
		'command-generate-selection': 'Generate 1 flashcard from selection',
		'command-generate-note': 'Generate flashcards from note',
		'notice-api-key-required-short': 'Please set your API key in the plugin settings.',
		'notice-generating': 'Generating flashcards...',
		'notice-saved-cards': 'Saved card!',
		'notice-failed': 'Failed to generate flashcards. Please check your API key, base URL, and model.',
	},
	'中文': {
		'settings-title': 'RecallFlow AI 设置',
		'settings-desc': '配置 LLM 连接和每日学习上限。',
		'llm-section': 'LLM 连接',
		'base-url': '基础 URL',
		'base-url-desc': '兼容 OpenAI 的 API 服务基础地址。',
		'api-key': 'API 密钥',
		'api-key-desc': '由 Obsidian 保存在当前仓库的本地插件数据中。',
		'model': '模型',
		'model-desc': '例如：gpt-4o、claude-3-5-sonnet 或 deepseek-chat。',
		'language': '卡片语言',
		'language-desc': '新生成闪卡所使用的语言。',
		'study-limits-section': '每日学习上限',
		'max-new': '每日新卡上限',
		'max-new-desc': '今天所有学习会话中最多加入的新卡数量。',
		'max-review': '每日复习卡上限',
		'max-review-desc': '今天所有学习会话中最多加入的到期复习卡数量。',
		'heatmap-title': '每日活动（近 12 个月）',
		'heatmap-less': '少',
		'heatmap-more': '多',
		'manage-section': '闪卡管理',
		'rerun-name': '重跑今天已复习的闪卡',
		'rerun-desc': '将今天已复习的卡片重置为「新」状态，使其重新出现在复习队列中。',
		'rerun-btn': '重跑',
		'rerun-reset-notice': '已重置 {count} 张卡片——它们将重新出现在复习队列中。',
		'rerun-none-notice': '今天没有已复习的卡片需要重置。',
		'edit-name': '编辑闪卡',
		'edit-desc': '浏览、搜索和修改闪卡内容（问题、答案、选项）。',
		'edit-btn': '打开管理器',
		'rating-again': '重来 (1)',
		'rating-hard': '困难 (2)',
		'rating-good': '良好 (3)',
		'rating-easy': '简单 (4)',
		'support-section': '赞助支持 RecallFlow AI',
		'support-desc': '如果你觉得这个插件有帮助，欢迎赞助支持它的持续开发。',
		'support-btn': 'Ko-fi.com/chongpochen',
	},
	'日本語': {
		'settings-title': 'RecallFlow AI の設定',
		'settings-desc': 'LLM 接続と 1 日あたりの学習上限を設定します。',
		'llm-section': 'LLM 接続',
		'base-url': 'ベース URL',
		'base-url-desc': 'OpenAI 互換 API エンドポイントのベース URL です。',
		'api-key': 'API キー',
		'api-key-desc': 'Obsidian によりこの保管庫のローカルデータに保存されます。',
		'model': 'モデル',
		'model-desc': '例: gpt-4o、claude-3-5-sonnet、deepseek-chat。',
		'language': 'カードの言語',
		'language-desc': '新しく生成するフラッシュカードの言語です。',
		'study-limits-section': '1 日あたりの学習上限',
		'max-new': '新規カードの上限',
		'max-new-desc': 'その日のすべての学習に含める新規カードの最大数です。',
		'max-review': '復習カードの上限',
		'max-review-desc': 'その日のすべての学習に含める期限切れ復習カードの最大数です。',
		'heatmap-title': '毎日の活動（過去 12 か月）',
		'heatmap-less': '少',
		'heatmap-more': '多',
	},
	'한국어': {
		'settings-title': 'RecallFlow AI 설정',
		'settings-desc': 'LLM 연결과 일일 학습 한도를 설정합니다.',
		'llm-section': 'LLM 연결',
		'base-url': '기본 URL',
		'base-url-desc': 'OpenAI 호환 API 엔드포인트의 기본 URL입니다.',
		'api-key': 'API 키',
		'api-key-desc': 'Obsidian이 이 볼트의 로컬 데이터에 저장합니다.',
		'model': '모델',
		'model-desc': '예: gpt-4o, claude-3-5-sonnet, deepseek-chat.',
		'language': '카드 언어',
		'language-desc': '새로 생성하는 플래시카드에 사용할 언어입니다.',
		'study-limits-section': '일일 학습 한도',
		'max-new': '일일 새 카드 한도',
		'max-new-desc': '오늘의 모든 학습 세션에 포함할 새 카드의 최대 수입니다.',
		'max-review': '일일 복습 카드 한도',
		'max-review-desc': '오늘의 모든 학습 세션에 포함할 기한이 지난 복습 카드의 최대 수입니다.',
		'heatmap-title': '일일 활동(최근 12개월)',
		'heatmap-less': '적음',
		'heatmap-more': '많음',
	},
	Español: {
		'settings-title': 'Ajustes de RecallFlow AI',
		'settings-desc': 'Configura la conexión LLM y los límites diarios de estudio.',
		'llm-section': 'Conexión LLM',
		'base-url': 'URL base',
		'base-url-desc': 'URL base de un endpoint de API compatible con OpenAI.',
		'api-key': 'Clave API',
		'api-key-desc': 'Obsidian la guarda localmente en esta bóveda.',
		'model': 'Modelo',
		'model-desc': 'Por ejemplo: gpt-4o, claude-3-5-sonnet o deepseek-chat.',
		'language': 'Idioma de las tarjetas',
		'language-desc': 'Idioma usado para las nuevas tarjetas generadas.',
		'study-limits-section': 'Límites diarios de estudio',
		'max-new': 'Máximo de tarjetas nuevas por día',
		'max-new-desc': 'Máximo de tarjetas nuevas en todas las sesiones de hoy.',
		'max-review': 'Máximo de tarjetas de repaso por día',
		'max-review-desc': 'Máximo de tarjetas vencidas en todas las sesiones de hoy.',
		'heatmap-title': 'Actividad diaria (últimos 12 meses)',
		'heatmap-less': 'Menos',
		'heatmap-more': 'Más',
	},
	Français: {
		'settings-title': 'Paramètres de RecallFlow AI',
		'settings-desc': 'Configurez la connexion LLM et les limites d’étude quotidiennes.',
		'llm-section': 'Connexion LLM',
		'base-url': 'URL de base',
		'base-url-desc': 'URL de base d’un endpoint API compatible OpenAI.',
		'api-key': 'Clé API',
		'api-key-desc': 'Obsidian la stocke localement dans ce coffre.',
		'model': 'Modèle',
		'model-desc': 'Par exemple : gpt-4o, claude-3-5-sonnet ou deepseek-chat.',
		'language': 'Langue des cartes',
		'language-desc': 'Langue utilisée pour les nouvelles cartes générées.',
		'study-limits-section': 'Limites quotidiennes',
		'max-new': 'Nouvelles cartes maximum par jour',
		'max-new-desc': 'Nombre maximal de nouvelles cartes sur toutes les sessions du jour.',
		'max-review': 'Cartes de révision maximum par jour',
		'max-review-desc': 'Nombre maximal de cartes dues sur toutes les sessions du jour.',
		'heatmap-title': 'Activité quotidienne (12 derniers mois)',
		'heatmap-less': 'Moins',
		'heatmap-more': 'Plus',
	},
	Deutsch: {
		'settings-title': 'RecallFlow-AI-Einstellungen',
		'settings-desc': 'LLM-Verbindung und tägliche Lernlimits konfigurieren.',
		'llm-section': 'LLM-Verbindung',
		'base-url': 'Basis-URL',
		'base-url-desc': 'Basis-URL eines OpenAI-kompatiblen API-Endpunkts.',
		'api-key': 'API-Schlüssel',
		'api-key-desc': 'Wird von Obsidian lokal in diesem Vault gespeichert.',
		'model': 'Modell',
		'model-desc': 'Zum Beispiel: gpt-4o, claude-3-5-sonnet oder deepseek-chat.',
		'language': 'Kartensprache',
		'language-desc': 'Sprache für neu generierte Karteikarten.',
		'study-limits-section': 'Tägliche Lernlimits',
		'max-new': 'Maximale neue Karten pro Tag',
		'max-new-desc': 'Maximale Anzahl neuer Karten über alle Lernsitzungen des Tages.',
		'max-review': 'Maximale Wiederholungskarten pro Tag',
		'max-review-desc': 'Maximale Anzahl fälliger Karten über alle Lernsitzungen des Tages.',
		'heatmap-title': 'Tägliche Aktivität (letzte 12 Monate)',
		'heatmap-less': 'Weniger',
		'heatmap-more': 'Mehr',
	},
	Русский: {
		'settings-title': 'Настройки RecallFlow AI',
		'settings-desc': 'Настройте подключение к LLM и дневные лимиты обучения.',
		'llm-section': 'Подключение к LLM',
		'base-url': 'Базовый URL',
		'base-url-desc': 'Базовый URL API-эндпоинта, совместимого с OpenAI.',
		'api-key': 'Ключ API',
		'api-key-desc': 'Obsidian хранит его локально в этом хранилище.',
		'model': 'Модель',
		'model-desc': 'Например: gpt-4o, claude-3-5-sonnet или deepseek-chat.',
		'language': 'Язык карточек',
		'language-desc': 'Язык для новых генерируемых карточек.',
		'study-limits-section': 'Дневные лимиты обучения',
		'max-new': 'Максимум новых карточек в день',
		'max-new-desc': 'Максимум новых карточек во всех учебных сессиях за сегодня.',
		'max-review': 'Максимум карточек для повторения в день',
		'max-review-desc': 'Максимум просроченных карточек во всех учебных сессиях за сегодня.',
		'heatmap-title': 'Ежедневная активность (последние 12 месяцев)',
		'heatmap-less': 'Меньше',
		'heatmap-more': 'Больше',
	},
	'Tiếng Việt': {
		'settings-title': 'Cài đặt RecallFlow AI',
		'settings-desc': 'Cấu hình kết nối LLM và giới hạn học hằng ngày.',
		'llm-section': 'Kết nối LLM',
		'base-url': 'URL cơ sở',
		'base-url-desc': 'URL cơ sở của điểm cuối API tương thích OpenAI.',
		'api-key': 'Khóa API',
		'api-key-desc': 'Obsidian lưu cục bộ trong kho này.',
		'model': 'Mô hình',
		'model-desc': 'Ví dụ: gpt-4o, claude-3-5-sonnet hoặc deepseek-chat.',
		'language': 'Ngôn ngữ thẻ',
		'language-desc': 'Ngôn ngữ dùng cho các thẻ mới được tạo.',
		'study-limits-section': 'Giới hạn học hằng ngày',
		'max-new': 'Số thẻ mới tối đa mỗi ngày',
		'max-new-desc': 'Số thẻ mới tối đa trong tất cả phiên học hôm nay.',
		'max-review': 'Số thẻ ôn tập tối đa mỗi ngày',
		'max-review-desc': 'Số thẻ đến hạn tối đa trong tất cả phiên học hôm nay.',
		'heatmap-title': 'Hoạt động hằng ngày (12 tháng qua)',
		'heatmap-less': 'Ít',
		'heatmap-more': 'Nhiều',
	},
};

// Language aliases for short codes
const LANG_ALIAS: Record<string, string> = { en: 'English', zh: '中文', ja: '日本語', ko: '한국어' };
function resolveLang(l: string): string { return LANG_ALIAS[l] ?? l; }

let currentLocale = 'English';

export function setLocale(locale: string): void { currentLocale = resolveLang(locale); }
export function getLocale(): string { return currentLocale; }

export function t(lang: string, key?: string | Record<string, string | number>): string {
	if (typeof key === 'undefined' || typeof key === 'object') {
		const k = lang;
		const vars = key as Record<string, string | number> | undefined;
		const map = translations[currentLocale] as Record<string, string> | undefined;
		const en = translations.English as Record<string, string> | undefined;
		let text = map?.[k] ?? en?.[k] ?? k;
		if (vars) for (const [v, val] of Object.entries(vars)) text = text.replace(`{${v}}`, String(val));
		return text;
	}
	const map = translations[resolveLang(lang)] as Record<string, string> | undefined;
	const en = translations.English as Record<string, string> | undefined;
	return map?.[key] ?? en?.[key] ?? key;
}

export const SUPPORTED_LANGUAGES = Object.keys(translations);

// ---------------------------------------------------------------------------
// Localised arrays (heatmap months / weekdays)
// ---------------------------------------------------------------------------
export type ArrayGroupKey = 'months' | 'weekdays';

const arrays: Record<string, Record<ArrayGroupKey, string[]>> = {
	English: {
		months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
		weekdays: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
	},
	'中文': {
		months: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
		weekdays: ['日','一','二','三','四','五','六'],
	},
	'日本語': {
		months: ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
		weekdays: ['日','月','火','水','木','金','土'],
	},
	'한국어': {
		months: ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'],
		weekdays: ['일','월','화','수','목','금','토'],
	},
};

/** Retrieve a localised string array (month / weekday abbreviations). */
export function tArray(key: ArrayGroupKey): string[] {
	const enArr = arrays.English;
	const arr = arrays[currentLocale] ?? enArr;
	return arr?.[key] ?? enArr?.[key] ?? [];
}

/** Map a locale code to a human-readable language name (for LLM prompts). */
export function localeToDisplayName(code: string): string {
	const map: Record<string, string> = { en: 'English', zh: 'Chinese', ja: 'Japanese', ko: 'Korean' };
	return map[code] ?? code;
}

/** Legacy compat: migrate old language name to locale code. */
export function normalizeLocale(raw: string): string {
	if (!raw) return 'en';
	const l = raw.toLowerCase();
	if (l === 'en' || l === 'english') return 'en';
	if (l === 'zh' || l === 'chinese' || l === '中文') return 'zh';
	if (l === 'ja' || l === 'japanese' || l === '日本語') return 'ja';
	if (l === 'ko' || l === 'korean' || l === '한국어') return 'ko';
	return 'en';
}

/** Supported locales for the settings dropdown (short codes). */
export const SUPPORTED_LOCALES: Array<{ code: string; name: string }> = [
	{ code: 'en', name: 'English' },
	{ code: 'zh', name: '中文' },
	{ code: 'ja', name: '日本語' },
	{ code: 'ko', name: '한국어' },
];
