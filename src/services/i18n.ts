export type TranslationKey =
	// settings tab
	| 'settings-title'
	| 'settings-desc'
	| 'llm-section'
	| 'base-url'
	| 'base-url-desc'
	| 'api-key'
	| 'api-key-desc'
	| 'api-key-how-to'
	| 'api-key-help'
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
	// CardManageModal
	| 'card-manager-title'
	| 'search-placeholder'
	| 'edit-card-title'
	| 'back-to-list-btn'
	| 'card-type'
	| 'field-question'
	| 'field-answer'
	| 'field-options'
	| 'metadata'
	| 'field-status'
	| 'field-last-review'
	| 'field-due'
	| 'field-source'
	| 'field-created'
	| 'total'
	| 'never'
	| 'new'
	| 'learning'
	| 'review'
	| 'relearning'
	| 'delete-confirm-title'
	| 'cancel-btn'
	| 'delete-btn'
	| 'notice-card-updated'
	| 'notice-card-deleted'
	// preview modal
	| 'generated-cards-preview'
	| 'cloze'
	| 'choice'
	| 'qa'
	| 'generate-btn'
	| 'generate-loading'
	| 'confirm'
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
		'api-key-how-to': 'how to get a api key',
		'api-key-help':'Don\u2019t have a key? Get one from [DeepSeek Platform](https://platform.deepseek.com/api_keys) or other AI providers. Note: API usage is pay-as-you-go and separate from web subscriptions.',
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
		'fsrsStateDesc': 'Cards follow the FSRS algorithm across 4 states: New cards move to Learning after first test (reviewed within ~10m-1d); with memory consolidation, they enter Review (intervals grow exponentially, e.g., 3d \u2794 10d \u2794 1mo); if forgotten, cards enter Relearning (due within 1d) for rapid reinforcement until re-mastered.',
		// main
		'command-start-review': 'Start review session',
		'command-generate-selection': 'Generate 1 flashcard from selection',
		'command-generate-note': 'Generate flashcards from note',
		'notice-api-key-required-short': 'Please set your API key in the plugin settings.',
		'notice-generating': 'Generating flashcards...',
		'notice-saved-cards': 'Saved card!',
		'notice-failed': 'Failed to generate flashcards. Please check your API key, base URL, and model.',
		// card manage modal
		'card-manager-title':'\u{1F4CB} Flashcard Manager',
		'search-placeholder':'Search by question, answer',
		'edit-card-title':'\u{270F} Edit Flashcard',
		'back-to-list-btn':'  \u{2190} Back to list',
		'card-type':'Card type',
		'field-question':'Question',
		'field-answer':'Answer',
		'field-options':'Options (A, B, C, D)',
		'metadata':'Metadata',
		'field-status':'Status',
		'field-last-review':'Last review',
		'field-due':'Next review',
		'field-source':'Source',
		'field-created':'Created Time',
		'total':'Total',
		'never':'Never',
		'new':'New',
		'learning':'Learning',
		'review':'Review',
		'relearning':'Relearning',
		'delete-confirm-title': 'Are you sure you want to delete this card? This action cannot be undone.',
		'cancel-btn': 'Cancel',
		'delete-btn': 'Delete',
		'notice-card-updated': 'Card updated successfully!',
		'notice-card-deleted': 'Card deleted successfully!',
		// preview modal
		'generated-cards-preview': 'Generated Cards Preview',
		'cloze': 'Cloze',
		'choice': 'Choice',
		'qa': 'QA',
		'generate-btn': 'Generate',
		'generate-loading': 'Generating...',
		'confirm': 'Confirm',
	},
	'中文': {
		'settings-title': 'RecallFlow AI 设置',
		'settings-desc': '配置 LLM 连接和每日学习上限。',
		'llm-section': 'LLM 连接',
		'base-url': '基础 URL',
		'base-url-desc': '兼容 OpenAI 的 API 服务基础地址。',
		'api-key': 'API 密钥',
		'api-key-desc': '由 Obsidian 保存在当前仓库的本地插件数据中。',
		'api-key-help': '还没有 API 密钥？可前往 [DeepSeek 开放平台](https://platform.deepseek.com/api_keys) 或其他 AI 平台控制台获取。注：API 通常按量计费，与网页版会员不通用。',
		'api-key-how-to': '如何获取一个API密钥',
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
		'test-connection': '测试连接',
		'test-connection-desc': '用当前设置测试 LLM 连接。如果失败，请检查 API 密钥和基础 URL。',
		'test-btn': '测试',
		'notice-enter-api-key': '请输入 API 密钥以测试连接。',
		'test-loading': '测试中...',
		'notice-test-ok': '连接成功！',
		'notice-test-fail': '连接失败，请检查 API 密钥和基础 URL。',
		'recallflow-summary-title': 'RecallFlow AI 概览',
		'aiFlowTitle': 'RecallFlow AI 流程说明',
		'fsrsStateDescTitle': 'FSRS 间隔重复算法说明',
		'noCardsToReviewNotice': '\u{1F389} 太棒了！今天没有待复习的闪卡。',
		'qa-input-placeholder': '在此输入你的答案...',
		'submit-answer-btn': '提交',
		'correct': '\u2705 正确！',
		'incorrect': '\u274C 错误',
		'your-answer-label': '你的回答：',
		'no-answer-text': '未作答',
		'empty-cloze': '未填写',
		'summary-duration': '用时',
		'summary-correct': '答对',
		'summary-incorrect': '答错',
		'summary-accuracy': '正确率',
		'done-btn': '完成',
		'summary-title': '\u{1F389} 复习完成！',
		'close-btn': '关闭',
		'correct-answer-label': '正确答案：',
		'crammingModeTag': '\u{1F525} 突击重跑模式',
		'noReviewedCardsTodayNotice': '今天还没有已复习的卡片，请先完成常规复习！',
		'prevCard': '\u2B05\uFE0F 上一题',
		'nextCard': '下一题 \u27A1\uFE0F',
		'finishCramming': '\uD83C\uDF89 完成重跑',
		'aiFlowDesc': 'RecallFlow AI 帮助你构建极速闭环的记忆系统：右键划词即可瞬间生成闪卡并存入仓库；在设置页配置每日新卡与复习上限；每天唤醒 Modal 智能调度到期卡片；需要临考巩固时，点击【重跑】即可开启突击模式，自由翻页测验且绝不污染底层算法数据。',
		'fsrsStateDesc': '闪卡采用 FSRS 科学间隔重复算法，包含 4 个生命周期状态：新卡 (New) 首次测验后进入学习中 (Learning，约 10 分钟~1 天内复习)；随着记忆巩固转入已掌握 (Review，到期间隔按指数拉长，如 3 天 ➔ 10 天 ➔ 1 个月)；若不慎遗忘则进入重学 (Relearning，当天/1 天内重来) 快速巩固，直至重新掌握。',
		'command-start-review': '开始复习会话',
		'command-generate-selection': '划词生成 1 张闪卡',
		'command-generate-note': '从当前笔记自动生成闪卡',
		'notice-api-key-required-short': '请先在插件设置中配置 API 密钥。',
		'notice-generating': '正在生成闪卡...',
		'notice-saved-cards': '闪卡已成功保存！',
		'notice-failed': '生成闪卡失败，请检查 API 密钥、基础 URL 及模型配置。',
		'card-manager-title':'\u{1F4CB} 卡片管理',
		'search-placeholder': '搜索问题或答案...',
		'edit-card-title': '\u{270F} 编辑闪卡',
		'back-to-list-btn': '  \u{2190} 返回列表',
		'card-type': '卡片类型',
		'field-question': '问题',
		'field-answer': '答案',
		'field-options': '选项 (A, B, C, D)',
		'metadata': '元数据',
		'field-status': '状态',
		'field-last-review': '上次复习',
		'field-due': '下次复习',
		'field-source': '来源',
		'field-created': '创建时间',
		'total': '总计',
		'never': '从未',
		'new': '新卡',
		'learning': '学习中',
		'review': '已掌握',
		'relearning': '重学中',
		'delete-confirm-title': '删除确认',
		'cancel-btn': '取消',
		'delete-btn': '删除',
		'notice-card-updated': '卡片已更新。',
		'notice-card-deleted': '卡片已删除。',
		'generated-cards-preview': '生成的闪卡预览',
		'cloze': '填空',
		'choice': '选择',
		'qa': '问答',
		'generate-btn': '生成闪卡',
		'generate-loading': 'AI 生成中...',
		'confirm': '确认',
	},
	'日本語': {
		'settings-title': 'RecallFlow AI の設定',
		'settings-desc': 'LLM 接続と 1 日あたりの学習上限を設定します。',
		'llm-section': 'LLM 接続',
		'base-url': 'ベース URL',
		'base-url-desc': 'OpenAI 互換 API エンドポイントのベース URL です。',
		'api-key': 'API キー',
		'api-key-desc': 'Obsidian によりこの保管庫のローカルデータに保存されます。',
		'api-key-help': 'API キーをお持ちでないですか？[DeepSeek プラットフォーム](https://platform.deepseek.com/api_keys) などのコンソールから取得できます。※ API は従量課金制であり、Web 版サブスクとは異なります。',
		'api-key-how-to': 'APIキーの取得方法',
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
		'test-connection': '接続テスト',
		'test-connection-desc': '現在の設定でLLM接続をテストします。失敗した場合はAPIキーとベースURLを確認してください。',
		'test-btn': 'テスト',
		'notice-enter-api-key': '接続テスト用にAPIキーを入力してください。',
		'test-loading': 'テスト中...',
		'notice-test-ok': '接続成功！',
		'notice-test-fail': '接続失敗。APIキーとベースURLを確認してください。',
		'recallflow-summary-title': 'RecallFlow AI 概要',
		'aiFlowTitle': 'RecallFlow AI プロセスガイド',
		'fsrsStateDescTitle': 'FSRS 間隔反復アルゴリズム',
		'manage-section': 'フラッシュカード管理',
		'rerun-name': '今日のカードを再実行',
		'rerun-desc': '詰め込み復習：今日のカードをFSRSスケジュールに影響させずに再テストします。',
		'rerun-btn': '再実行',
		'rerun-reset-notice': '{count}枚のカードをリセットしました——復習キューに再表示されます。',
		'rerun-none-notice': '今日復習したカードはありません。',
		'edit-name': 'カードを編集',
		'edit-desc': 'フラッシュカードの内容（問題・回答・選択肢）を閲覧・検索・編集します。',
		'edit-btn': 'マネージャーを開く',
		'rating-again': 'もう一度 (1)',
		'rating-hard': '難しい (2)',
		'rating-good': '良い (3)',
		'rating-easy': '簡単 (4)',
		'support-section': 'RecallFlow AI をサポート',
		'support-desc': 'このプラグインが役立つと感じたら、開発をサポートしてください。',
		'support-btn': 'Ko-fi.com/chongpochen',
		'noCardsToReviewNotice': '\u{1F389} すべて完了！復習するカードはありません。',
		'qa-input-placeholder': 'ここに答えを入力してください...',
		'submit-answer-btn': '回答を送信',
		'correct': '\u2705 正解！',
		'incorrect': '\u274C 不正解',
		'your-answer-label': 'あなたの回答：',
		'no-answer-text': '未回答',
		'empty-cloze': '未入力',
		'summary-duration': '所要時間',
		'summary-correct': '正解',
		'summary-incorrect': '不正解',
		'summary-accuracy': '正解率',
		'done-btn': '完了',
		'summary-title': '\u{1F389} 復習完了！',
		'close-btn': '閉じる',
		'correct-answer-label': '正解：',
		'crammingModeTag': '\u{1F525} 詰め込みモード',
		'noReviewedCardsTodayNotice': '本日復習したカードはありません。先に通常の復習を完了してください！',
		'prevCard': '\u2B05\uFE0F 前のカード',
		'nextCard': '次のカード \u27A1\uFE0F',
		'finishCramming': '\uD83C\uDF89 詰め込み完了',
		'aiFlowDesc': 'RecallFlow AI は高速な記憶システムを構築します：右クリックで AI によりカードを生成；設定で 1 日の新規・復習上限を設定；復習モーダルが FSRS に基づきカードを自動選択；「再実行」で詰め込みモードに切り替え、アルゴリズムデータを汚染せず自由にページ移動が可能です。',
		'fsrsStateDesc': 'カードは FSRS 科学的間隔反復アルゴリズムに従い、4 つの状態を持ちます：新規 (New) は初回テスト後に学習中 (Learning、約10分〜1日以内に再テスト) へ；記憶が定着すると復習済み (Review、間隔は指数関数的に延長、例：3日 ➔ 10日 ➔ 1ヶ月) へ；忘れた場合は再学習 (Relearning、当日/1日以内) に入り、再習得まで迅速に強化されます。',
		'command-start-review': '復習セッションを開始',
		'command-generate-selection': '選択テキストから集中カードを1枚生成',
		'command-generate-note': '現在のノートからフラッシュカードを自動生成',
		'notice-api-key-required-short': 'まずプラグイン設定でAPIキーを設定してください。',
		'notice-generating': 'フラッシュカードを生成中...',
		'notice-saved-cards': 'フラッシュカードを保存しました！',
		'notice-failed': '生成に失敗しました。APIキー、ベースURL、モデル設定を確認してください。',
		'card-manager-title': '\u{1F4CB} フラッシュカード管理',
		'search-placeholder': '問題や回答で検索...',
		'edit-card-title': '\u{270F} フラッシュカードを編集',
		'back-to-list-btn': '  \u{2190} 一覧に戻る',
		'card-type': 'カードタイプ',
		'field-question': '問題',
		'field-answer': '回答',
		'field-options': '選択肢 (A, B, C, D)',
		'metadata': 'メタデータ',
		'field-status': '状態',
		'field-last-review': '最終復習',
		'field-due': '次回復習',
		'field-source': '出典',
		'field-created': '作成日時',
		'total': '合計',
		'never': '未実施',
		'new': '新規',
		'learning': '学習中',
		'review': '復習済み',
		'relearning': '再学習中',
		'delete-confirm-title': '削除確認',
		'cancel-btn': 'キャンセル',
		'delete-btn': '削除',
		'notice-card-updated': 'カードを更新しました。',
		'notice-card-deleted': 'カードを削除しました。',
		'generated-cards-preview': '生成されたカードのプレビュー',
		'cloze': '穴埋め',
		'choice': '選択',
		'qa': '一問一答',
		'generate-btn': 'カードを生成',
		'generate-loading': 'AI 生成中...',
		'confirm': '確認',
	},
	'한국어': {
		'settings-title': 'RecallFlow AI 설정',
		'settings-desc': 'LLM 연결과 일일 학습 한도를 설정합니다.',
		'llm-section': 'LLM 연결',
		'base-url': '기본 URL',
		'base-url-desc': 'OpenAI 호환 API 엔드포인트의 기본 URL입니다.',
		'api-key': 'API 키',
		'api-key-desc': 'Obsidian이 이 볼트의 로컬 데이터에 저장합니다.',
		'api-key-how-to': 'API 키 발급 방법',
		'api-key-help': 'API 키가 없으신가요? [DeepSeek 플랫폼](https://platform.deepseek.com/api_keys) 등에서 발급받으세요. (참고: API는 사용량에 따라 부과되며 Web 구독과 별개입니다.)',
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
		'test-connection': '연결 테스트',
		'test-connection-desc': '현재 설정으로 LLM 연결을 테스트합니다. 실패하면 API 키와 기본 URL을 확인하세요.',
		'test-btn': '테스트',
		'notice-enter-api-key': '연결 테스트를 위해 API 키를 입력하세요.',
		'test-loading': '테스트 중...',
		'notice-test-ok': '연결 성공!',
		'notice-test-fail': '연결 실패. API 키와 기본 URL을 확인하세요.',
		'recallflow-summary-title': 'RecallFlow AI 개요',
		'aiFlowTitle': 'RecallFlow AI 프로세스 가이드',
		'fsrsStateDescTitle': 'FSRS 간격 반복 알고리즘',
		'manage-section': '플래시카드 관리',
		'rerun-name': '오늘 복습한 카드 다시 실행',
		'rerun-desc': '벼락치기 복습: 오늘의 카드를 FSRS 일정에 영향 없이 다시 테스트합니다.',
		'rerun-btn': '다시 실행',
		'rerun-reset-notice': '{count}장의 카드를 초기화했습니다——복습 대기열에 다시 표시됩니다.',
		'rerun-none-notice': '오늘 복습한 카드가 없습니다.',
		'edit-name': '카드 편집',
		'edit-desc': '플래시카드 내용(질문, 답변, 선택지)을 찾아보고 검색하고 수정합니다.',
		'edit-btn': '관리자 열기',
		'rating-again': '다시 (1)',
		'rating-hard': '어려움 (2)',
		'rating-good': '좋음 (3)',
		'rating-easy': '쉬움 (4)',
		'support-section': 'RecallFlow AI 후원',
		'support-desc': '이 플러그인이 도움이 되셨다면 개발 후원을 고려해 주세요.',
		'support-btn': 'Ko-fi.com/chongpochen',
		'noCardsToReviewNotice': '\u{1F389} 모두 완료! 복습할 카드가 없습니다.',
		'qa-input-placeholder': '여기에 답변을 입력하세요...',
		'submit-answer-btn': '답변 제출',
		'correct': '\u2705 정답!',
		'incorrect': '\u274C 오답',
		'your-answer-label': '내 답변:',
		'no-answer-text': '답변 없음',
		'empty-cloze': '미입력',
		'summary-duration': '소요 시간',
		'summary-correct': '정답',
		'summary-incorrect': '오답',
		'summary-accuracy': '정답률',
		'done-btn': '완료',
		'summary-title': '\u{1F389} 복습 완료!',
		'close-btn': '닫기',
		'correct-answer-label': '정답:',
		'crammingModeTag': '\u{1F525} 벼락치기 모드',
		'noReviewedCardsTodayNotice': '오늘 복습한 카드가 없습니다. 먼저 일반 복습을 완료하세요!',
		'prevCard': '\u2B05\uFE0F 이전 카드',
		'nextCard': '다음 카드 \u27A1\uFE0F',
		'finishCramming': '\uD83C\uDF89 벼락치기 종료',
		'aiFlowDesc': 'RecallFlow AI는 초고속 기억 시스템을 구축합니다: 우클릭으로 AI 카드를 즉시 생성; 설정에서 일일 신규/복습 한도 구성; 복습 모달이 FSRS 기반으로 카드를 자동 선택; [다시 실행]을 클릭하면 벼락치기 모드로 전환되어 자유롭게 페이지를 넘기며 테스트할 수 있으며 알고리즘 데이터를 오염시키지 않습니다.',
		'fsrsStateDesc': '카드는 FSRS 과학적 간격 반복 알고리즘을 따르며 4가지 상태를 가집니다: 신규(New)는 첫 테스트 후 학습 중(Learning, 약 10분~1일 이내 재테스트)으로; 기억이 강화되면 복습 완료(Review, 간격이 지수적으로 증가, 예: 3일 ➔ 10일 ➔ 1개월)로; 잊어버리면 재학습(Relearning, 당일/1일 이내)에 들어가 재숙달될 때까지 빠르게 강화됩니다.',
		'command-start-review': '복습 세션 시작',
		'command-generate-selection': '선택 텍스트에서 집중 카드 1장 생성',
		'command-generate-note': '현재 노트에서 플래시카드 자동 생성',
		'notice-api-key-required-short': '먼저 플러그인 설정에서 API 키를 설정하세요.',
		'notice-generating': '플래시카드 생성 중...',
		'notice-saved-cards': '플래시카드가 저장되었습니다!',
		'notice-failed': '생성에 실패했습니다. API 키, 기본 URL, 모델 설정을 확인하세요.',
		'card-manager-title': '\u{1F4CB} 플래시카드 관리',
		'search-placeholder': '질문이나 답변으로 검색...',
		'edit-card-title': '\u{270F} 플래시카드 편집',
		'back-to-list-btn': '  \u{2190} 목록으로 돌아가기',
		'card-type': '카드 유형',
		'field-question': '질문',
		'field-answer': '답변',
		'field-options': '선택지 (A, B, C, D)',
		'metadata': '메타데이터',
		'field-status': '상태',
		'field-last-review': '마지막 복습',
		'field-due': '다음 복습',
		'field-source': '출처',
		'field-created': '생성 시간',
		'total': '합계',
		'never': '없음',
		'new': '신규',
		'learning': '학습 중',
		'review': '복습 완료',
		'relearning': '재학습 중',
		'delete-confirm-title': '삭제 확인',
		'cancel-btn': '취소',
		'delete-btn': '삭제',
		'notice-card-updated': '카드가 업데이트되었습니다.',
		'notice-card-deleted': '카드가 삭제되었습니다.',
		'generated-cards-preview': '생성된 카드 미리보기',
		'cloze': '빈칸 채우기',
		'choice': '선택형',
		'qa': '문답형',
		'generate-btn': '카드 생성',
		'generate-loading': 'AI 생성 중...',
		'confirm': '확인',
	},
};

// Language aliases for short codes
const LANG_ALIAS: Record<string, string> = { en: 'English', zh: '中文', ja: '日本語', ko: '한국어' };
function resolveLang(l: string): string { return LANG_ALIAS[l] ?? l; }

let currentLocale = 'English';

export function setLocale(locale: string): void { currentLocale = resolveLang(locale); }
export function getLocale(): string { return currentLocale; }

export function t(lang: string, key?: string | Record<string, string | number>): string {
	// New API: t('key') or t('key', {vars})
	if (typeof key === 'undefined' || typeof key === 'object') {
		const k = lang;
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- Partial<Record<TranslationKey, string>> lacks string index signature
		const vars = key as Record<string, string | number> | undefined;
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- Partial<Record<TranslationKey, string>> lacks string index signature
		const map = translations[currentLocale] as Record<string, string> | undefined;
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- Partial<Record<TranslationKey, string>> lacks string index signature
		const en = translations.English as Record<string, string> | undefined;
		let text = map?.[k] ?? en?.[k] ?? k;
		if (vars) for (const [v, val] of Object.entries(vars)) text = text.replace(`{}`, String(val));
		return text;
	}
	// Old API: t(lang, 'key')
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- Partial<Record<TranslationKey, string>> lacks string index signature
	const map = translations[resolveLang(lang)] as Record<string, string> | undefined;
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- Partial<Record<TranslationKey, string>> lacks string index signature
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
