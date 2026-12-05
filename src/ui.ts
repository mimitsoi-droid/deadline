import * as THREE from 'three';
import {
  COACH_COST,
  DOOR_WORLD_POS,
  ITEMS,
  PERSONALITIES,
  RAGE_CRITICAL_THRESHOLD,
  RECRUIT_COST,
  SHOPS,
  VOLUNTARY_BURST_MIN_RAGE,
  getNextLevelRep,
  getPublisherInfo,
  getShopDef,
} from './config';
import {
  formatMoney,
  getArtistText,
  getAwardJudgeQuote,
  getAwardTierInfo,
  getCutsceneBeat,
  getExcuseText,
  getHtmlLang,
  getItemText,
  getLang,
  getLangButtonLabel,
  getPersonalityText,
  getPublisherText,
  getShopText,
  getSurveyComment,
  t,
} from './i18n';
import type {
  ArtistRuntime,
  GameScreen,
  ItemId,
  ReaderSurveyResult,
  SeasonAwardResult,
  ShopId,
} from './types';

interface ArtistTagEls {
  root: HTMLDivElement;
  bubble: HTMLDivElement;
  speechText: HTMLSpanElement;
  needBadge: HTMLSpanElement;
  nameEl: HTMLSpanElement;
  personalityEl: HTMLSpanElement;
  metaEl: HTMLDivElement;
  fillEl: HTMLDivElement;
}

const CUTSCENE_SVGS = [
  `<svg viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg">
    <rect width="180" height="140" fill="#fff9db"/>
    <g stroke="#f59f00" stroke-width="2" opacity="0.45">
      <line x1="90" y1="70" x2="0" y2="10"/><line x1="90" y1="70" x2="180" y2="10"/>
      <line x1="90" y1="70" x2="0" y2="130"/><line x1="90" y1="70" x2="180" y2="130"/>
      <line x1="90" y1="70" x2="90" y2="0"/><line x1="90" y1="70" x2="180" y2="70"/>
    </g>
    <polygon points="48,54 24,42 46,68" fill="#8ce99a" stroke="#2c1d1b" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="132,54 156,42 134,68" fill="#8ce99a" stroke="#2c1d1b" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M52 136 C54 102 126 102 128 136 Z" fill="#fffdf8" stroke="#2c1d1b" stroke-width="3.5"/>
    <polygon points="90,104 82,118 90,136 98,118" fill="#ff5777" stroke="#2c1d1b" stroke-width="2.5"/>
    <circle cx="90" cy="66" r="38" fill="#8ce99a" stroke="#2c1d1b" stroke-width="3.5"/>
    <polygon points="90,22 83,35 97,35" fill="#fff3bf" stroke="#2c1d1b" stroke-width="2.5"/>
    <circle cx="75" cy="64" r="7.5" fill="#2c1d1b"/>
    <circle cx="105" cy="64" r="7.5" fill="#2c1d1b"/>
    <polygon points="75,58 77,63 82,63 78,66 79,71 75,68 71,71 72,66 68,63 73,63" fill="#ffe066"/>
    <polygon points="105,58 107,63 112,63 108,66 109,71 105,68 101,71 102,66 98,63 103,63" fill="#ffe066"/>
    <ellipse cx="64" cy="76" rx="6" ry="3.5" fill="#ff8787" opacity="0.7"/>
    <ellipse cx="116" cy="76" rx="6" ry="3.5" fill="#ff8787" opacity="0.7"/>
    <path d="M78 82 Q90 94 102 82" fill="none" stroke="#2c1d1b" stroke-width="3.5" stroke-linecap="round"/>
    <text x="16" y="26" font-size="18">✨</text>
    <text x="144" y="28" font-size="18">🌟</text>
  </svg>`,
  `<svg viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg">
    <rect width="180" height="140" fill="#e6fcf5"/>
    <rect x="18" y="18" width="32" height="42" rx="3" transform="rotate(-12 34 39)" fill="#fff" stroke="#2c1d1b" stroke-width="2.5"/>
    <rect x="130" y="16" width="32" height="42" rx="3" transform="rotate(14 146 37)" fill="#fff" stroke="#2c1d1b" stroke-width="2.5"/>
    <line x1="23" y1="30" x2="43" y2="27" stroke="#2c1d1b" stroke-width="2"/>
    <line x1="136" y1="28" x2="154" y2="32" stroke="#2c1d1b" stroke-width="2"/>
    <rect x="26" y="96" width="128" height="34" rx="6" fill="#ffd8a8" stroke="#2c1d1b" stroke-width="3"/>
    <rect x="64" y="68" width="46" height="32" rx="4" fill="#adb5bd" stroke="#2c1d1b" stroke-width="3"/>
    <circle cx="52" cy="54" r="18" fill="#ffe3ec" stroke="#2c1d1b" stroke-width="3"/>
    <circle cx="46" cy="54" r="2.5" fill="#2c1d1b"/><circle cx="57" cy="54" r="2.5" fill="#2c1d1b"/>
    <path d="M47 61 Q52 65 57 61" fill="none" stroke="#2c1d1b" stroke-width="2.2"/>
    <polygon points="104,48 92,41 103,56" fill="#8ce99a" stroke="#2c1d1b" stroke-width="2.5"/>
    <polygon points="140,48 152,41 141,56" fill="#8ce99a" stroke="#2c1d1b" stroke-width="2.5"/>
    <circle cx="122" cy="55" r="20" fill="#8ce99a" stroke="#2c1d1b" stroke-width="3"/>
    <circle cx="115" cy="53" r="3" fill="#2c1d1b"/><circle cx="129" cy="53" r="3" fill="#2c1d1b"/>
    <path d="M115 62 Q122 68 129 62" fill="none" stroke="#2c1d1b" stroke-width="2.5"/>
    <text x="74" y="34" font-size="22">🏆</text>
    <text x="76" y="120" font-size="16" font-weight="900" fill="#2c1d1b">✏️ ★ ★ ★</text>
  </svg>`,
  `<svg viewBox="0 0 180 140" xmlns="http://www.w3.org/2000/svg">
    <rect width="180" height="140" fill="#fff3bf"/>
    <polygon points="0,0 102,0 78,140 0,140" fill="#ffe066"/>
    <polygon points="102,0 180,0 180,140 78,140" fill="#ffc9c9"/>
    <line x1="102" y1="0" x2="78" y2="140" stroke="#2c1d1b" stroke-width="4"/>
    <polygon points="44,18 51,34 68,34 54,45 59,62 44,52 29,62 34,45 20,34 37,34" fill="#fffdf8" stroke="#2c1d1b" stroke-width="2.8"/>
    <text x="42" y="92" text-anchor="middle" font-size="16" font-weight="900" fill="#e67700">50% ★</text>
    <text x="39" y="116" text-anchor="middle" font-size="14" font-weight="900" fill="#2c1d1b">⚡ 50/50</text>
    <circle cx="136" cy="44" r="22" fill="#ff6b6b" stroke="#2c1d1b" stroke-width="2.8"/>
    <text x="136" y="53" text-anchor="middle" font-size="24">👹</text>
    <text x="134" y="92" text-anchor="middle" font-size="15" font-weight="900" fill="#c92a2a">100% 💢</text>
    <text x="132" y="116" text-anchor="middle" font-size="14" font-weight="900" fill="#2c1d1b">💔 !!</text>
  </svg>`,
];

export class GameUI {
  private markersLayer = document.getElementById('world-markers') as HTMLDivElement;
  private hudTopEl = document.getElementById('hud-top') as HTMLDivElement;
  private pubSegEl = document.getElementById('hud-pub-seg') as HTMLDivElement;
  private pubShortEl = document.getElementById('hud-pub-short') as HTMLDivElement;
  private pubBadgeEl = document.getElementById('hud-pub-badge') as HTMLDivElement;
  private repTextEl = document.getElementById('hud-rep-text') as HTMLDivElement;
  private repFillEl = document.getElementById('hud-rep-fill') as HTMLDivElement;
  private dayLabelEl = document.getElementById('hud-day-label') as HTMLDivElement;
  private chaptersEl = document.getElementById('hud-chapters') as HTMLDivElement;
  private seasonLabelEl = document.getElementById('hud-season-label') as HTMLDivElement;
  private seasonProgEl = document.getElementById('hud-season-prog') as HTMLDivElement;
  private seasonFillEl = document.getElementById('hud-season-fill') as HTMLDivElement;
  private timerLabelEl = document.getElementById('hud-timer-label') as HTMLDivElement;
  private timerEl = document.getElementById('hud-timer') as HTMLDivElement;
  private salaryLabelEl = document.getElementById('hud-salary-label') as HTMLDivElement;
  private salaryEl = document.getElementById('hud-salary') as HTMLDivElement;

  private btnHudMore = document.getElementById('btn-hud-more') as HTMLButtonElement;
  private hudMorePopover = document.getElementById('hud-more-popover') as HTMLDivElement;
  private popPubEl = document.getElementById('hud-pop-pub') as HTMLDivElement;
  private popRepEl = document.getElementById('hud-pop-rep') as HTMLDivElement;
  private popRepFillEl = document.getElementById('hud-pop-rep-fill') as HTMLDivElement;
  private popSeasonEl = document.getElementById('hud-pop-season') as HTMLDivElement;
  private popSeasonProgEl = document.getElementById('hud-pop-season-prog') as HTMLDivElement;
  private popSeasonFillEl = document.getElementById('hud-pop-season-fill') as HTMLDivElement;

  private btnTasksToggle = document.getElementById('btn-tasks-toggle') as HTMLButtonElement;
  private btnTasksLabel = document.getElementById('btn-tasks-label') as HTMLSpanElement;
  private tasksCountBadge = document.getElementById('tasks-count-badge') as HTMLSpanElement;
  private tasksChevron = document.getElementById('tasks-chevron') as HTMLSpanElement;
  private tasksDrawer = document.getElementById('artist-tasks-drawer') as HTMLDivElement;

  private rageCardEl = document.getElementById('hud-rage-card') as HTMLDivElement;
  private rageBadgeEl = document.getElementById('hud-rage-badge') as HTMLSpanElement;
  private goblinFaceEl = document.getElementById('hud-goblin-face') as HTMLSpanElement;
  private rageLabelEl = document.getElementById('hud-rage-label') as HTMLDivElement;
  private rageFillEl = document.getElementById('hud-rage-fill') as HTMLDivElement;

  private heldPrefixEl = document.getElementById('hud-held-prefix') as HTMLSpanElement;
  private heldEl = document.getElementById('hud-held') as HTMLSpanElement;
  private fireVignette = document.getElementById('fire-vignette') as HTMLDivElement;
  private rageSpeedlines = document.getElementById('rage-speedlines') as HTMLDivElement;
  private actionSpeedlines = document.getElementById('action-speedlines') as HTMLDivElement;
  private mangaFocusCanvas = document.getElementById('manga-focus-canvas') as HTMLCanvasElement;
  private mangaFocusCtx = this.mangaFocusCanvas.getContext('2d');
  private impactCallout = document.getElementById('impact-callout') as HTMLDivElement;

  private toastEl = document.getElementById('toast-banner') as HTMLDivElement;
  private promptInteract = document.getElementById('prompt-interact') as HTMLButtonElement;
  private promptInteractText = document.getElementById('prompt-interact-text') as HTMLSpanElement;
  private promptNurture = document.getElementById('prompt-nurture') as HTMLButtonElement;
  private promptNurtureText = document.getElementById('prompt-nurture-text') as HTMLSpanElement;
  private promptBrute = document.getElementById('prompt-brute') as HTMLButtonElement;
  private promptBruteText = document.getElementById('prompt-brute-text') as HTMLSpanElement;

  private mobilePad = document.getElementById('mobile-action-pad') as HTMLDivElement;
  private thumbInteract = document.getElementById('thumb-interact') as HTMLButtonElement;
  private thumbNurture = document.getElementById('thumb-nurture') as HTMLButtonElement;
  private thumbBrute = document.getElementById('thumb-brute') as HTMLButtonElement;
  private thumbJump = document.getElementById('thumb-jump') as HTMLButtonElement;
  private thumbNurtureLabel = document.getElementById('thumb-nurture-label') as HTMLSpanElement;
  private thumbInteractLabel = document.getElementById('thumb-interact-label') as HTMLSpanElement;
  private thumbBruteLabel = document.getElementById('thumb-brute-label') as HTMLSpanElement;
  private thumbJumpLabel = document.getElementById('thumb-jump-label') as HTMLSpanElement;

  private cutsceneOverlay = document.getElementById('cutscene-overlay') as HTMLDivElement;
  private cutsceneChapterEl = document.getElementById('cutscene-chapter') as HTMLDivElement;
  private cutsceneArtEl = document.getElementById('cutscene-art') as HTMLDivElement;
  private cutsceneSpeakerEl = document.getElementById('cutscene-speaker') as HTMLDivElement;
  private cutsceneTextEl = document.getElementById('cutscene-text') as HTMLDivElement;
  private cutsceneDotsEl = document.getElementById('cutscene-dots') as HTMLDivElement;
  private btnCutsceneNext = document.getElementById('btn-cutscene-next') as HTMLButtonElement;
  private btnCutsceneSkip = document.getElementById('btn-cutscene-skip') as HTMLButtonElement;

  private shopOverlay = document.getElementById('shop-overlay') as HTMLDivElement;
  private shopTitleEl = document.getElementById('shop-title') as HTMLHeadingElement;
  private shopSalaryEl = document.getElementById('shop-salary') as HTMLDivElement;
  private shopTabsEl = document.getElementById('shop-tabs') as HTMLDivElement;
  private shopGrid = document.getElementById('shop-items-grid') as HTMLDivElement;
  private btnShopClose = document.getElementById('btn-shop-close') as HTMLButtonElement;

  private rosterOverlay = document.getElementById('roster-overlay') as HTMLDivElement;
  private rosterTitleEl = document.getElementById('roster-title') as HTMLHeadingElement;
  private rosterDescEl = document.getElementById('roster-desc') as HTMLParagraphElement;
  private rosterSummaryEl = document.getElementById('roster-summary') as HTMLDivElement;
  private rosterGrid = document.getElementById('roster-grid') as HTMLDivElement;
  private btnRoster = document.getElementById('btn-roster') as HTMLButtonElement;
  private btnRosterLabel = document.getElementById('btn-roster-label-text') as HTMLSpanElement;
  private rosterAlertDot = document.getElementById('roster-alert-dot') as HTMLSpanElement;
  private btnRosterClose = document.getElementById('btn-roster-close') as HTMLButtonElement;

  private understaffedBanner = document.getElementById('understaffed-banner') as HTMLDivElement;
  private understaffedText = document.getElementById('understaffed-text') as HTMLSpanElement;
  private btnUrgentRecruit = document.getElementById('btn-urgent-recruit') as HTMLButtonElement;

  private surveyOverlay = document.getElementById('survey-overlay') as HTMLDivElement;
  private surveyTitleEl = document.getElementById('survey-title') as HTMLHeadingElement;
  private surveySubtitleEl = document.getElementById('survey-subtitle') as HTMLParagraphElement;
  private surveyIssueBadge = document.getElementById('survey-issue-badge') as HTMLDivElement;
  private surveyListEl = document.getElementById('survey-list') as HTMLDivElement;
  private btnSurveyClose = document.getElementById('btn-survey-close') as HTMLButtonElement;

  // Seasonal Manga Awards Ceremony modal
  private awardsOverlay = document.getElementById('awards-overlay') as HTMLDivElement;
  private awardsConfettiEl = document.getElementById('awards-confetti') as HTMLDivElement;
  private awardsBannerEl = document.getElementById('awards-banner') as HTMLDivElement;
  private awardsTrophyIconEl = document.getElementById('awards-trophy-icon') as HTMLDivElement;
  private awardsTierNameEl = document.getElementById('awards-tier-name') as HTMLDivElement;
  private awardsTierSubEl = document.getElementById('awards-tier-sub') as HTMLParagraphElement;
  private awardsBreakdownEl = document.getElementById('awards-breakdown') as HTMLDivElement;
  private awardsWinnersHeaderEl = document.getElementById('awards-winners-header') as HTMLDivElement;
  private awardsWinnersListEl = document.getElementById('awards-winners-list') as HTMLDivElement;
  private awardsJudgeQuoteEl = document.getElementById('awards-judge-quote') as HTMLDivElement;
  private awardsPrizeLabelEl = document.getElementById('awards-prize-label') as HTMLDivElement;
  private awardsPrizeValEl = document.getElementById('awards-prize-val') as HTMLDivElement;
  private awardsRepLabelEl = document.getElementById('awards-rep-label') as HTMLDivElement;
  private awardsRepValEl = document.getElementById('awards-rep-val') as HTMLDivElement;
  private btnAwardsClaim = document.getElementById('btn-awards-claim') as HTMLButtonElement;

  // Title & End
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private titleBadgeEl = document.getElementById('title-badge') as HTMLDivElement;
  private titleHeadingEl = document.getElementById('title-heading') as HTMLHeadingElement;
  private titleSubtitleEl = document.getElementById('title-subtitle') as HTMLParagraphElement;
  private guide1Title = document.getElementById('guide-1-title') as HTMLElement;
  private guide1Desc = document.getElementById('guide-1-desc') as HTMLElement;
  private guide2Title = document.getElementById('guide-2-title') as HTMLElement;
  private guide2Desc = document.getElementById('guide-2-desc') as HTMLElement;
  private guide3Title = document.getElementById('guide-3-title') as HTMLElement;
  private guide3Desc = document.getElementById('guide-3-desc') as HTMLElement;
  private guide4Title = document.getElementById('guide-4-title') as HTMLElement;
  private guide4Desc = document.getElementById('guide-4-desc') as HTMLElement;
  private titleBest = document.getElementById('title-best') as HTMLDivElement;

  private endOverlay = document.getElementById('end-overlay') as HTMLDivElement;
  private endBadge = document.getElementById('end-badge') as HTMLDivElement;
  private endTitle = document.getElementById('end-title') as HTMLHeadingElement;
  private endSubtitle = document.getElementById('end-subtitle') as HTMLParagraphElement;
  private endLabelPub = document.getElementById('end-label-pub') as HTMLDivElement;
  private endLabelPages = document.getElementById('end-label-pages') as HTMLDivElement;
  private endLabelRep = document.getElementById('end-label-rep') as HTMLDivElement;
  private endLabelSalary = document.getElementById('end-label-salary') as HTMLDivElement;
  private endChapters = document.getElementById('end-chapters') as HTMLDivElement;
  private endPages = document.getElementById('end-pages') as HTMLDivElement;
  private endSalary = document.getElementById('end-salary') as HTMLDivElement;
  private endRank = document.getElementById('end-rank') as HTMLDivElement;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnNextDay = document.getElementById('btn-next-day') as HTMLButtonElement;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnPause = document.getElementById('btn-pause') as HTMLButtonElement;
  private btnJoystick = document.getElementById('btn-joystick') as HTMLButtonElement;
  private btnLang = document.getElementById('btn-lang') as HTMLButtonElement;
  private btnLangTitle = document.getElementById('btn-lang-title') as HTMLButtonElement;

  private joyEl = document.getElementById('virtual-joystick') as HTMLDivElement;
  private joyKnob = document.getElementById('joy-knob') as HTMLDivElement;

  private artistTags = new Map<string, ArtistTagEls>();
  private itemTags = new Map<ItemId, HTMLDivElement>();
  private doorTag: HTMLDivElement | null = null;
  private shopTags = new Map<ShopId, HTMLDivElement>();
  private toastTimer = 0;
  private impactTimer = 0;
  private speedlineTimer = 0;
  private tmpVec = new THREE.Vector3();

  private joyEnabled = true;
  private isCoarseTouch = false;
  private joyPointerId: number | null = null;
  public joyVec = { x: 0, y: 0 };

  private morePopoverOpen = false;
  private tasksDrawerOpen = false;
  private lastTasksSig = '';

  private onBuyItem: (id: ItemId) => void;
  private onSelectShop: (shopId: ShopId) => void;
  private onToggleStar: (index: number) => void;
  private onCoachArtist: (index: number) => void;
  private onRecruitArtist: (index: number) => void;
  private onFocusArtist: (index: number) => void;

  constructor(callbacks: {
    onStart: () => void;
    onCutsceneNext: () => void;
    onCutsceneSkip: () => void;
    onNextDay: () => void;
    onRetry: () => void;
    onResume: () => void;
    onTogglePause: () => void;
    onToggleMute: () => void;
    onCycleLang: () => void;
    onInteract: () => void;
    onNurture: () => void;
    onBrute: () => void;
    onJump: () => void;
    onBuyItem: (id: ItemId) => void;
    onSelectShop: (shopId: ShopId) => void;
    onCloseShop: () => void;
    onOpenRoster: () => void;
    onCloseRoster: () => void;
    onToggleStar: (index: number) => void;
    onCoachArtist: (index: number) => void;
    onRecruitArtist: (index: number) => void;
    onUrgentRecruit: () => void;
    onCloseSurvey: () => void;
    onClaimAwards: () => void;
    onFocusArtist: (index: number) => void;
  }) {
    this.onBuyItem = callbacks.onBuyItem;
    this.onSelectShop = callbacks.onSelectShop;
    this.onToggleStar = callbacks.onToggleStar;
    this.onCoachArtist = callbacks.onCoachArtist;
    this.onRecruitArtist = callbacks.onRecruitArtist;
    this.onFocusArtist = callbacks.onFocusArtist;

    this.btnStart.addEventListener('click', callbacks.onStart);
    this.btnCutsceneNext.addEventListener('click', callbacks.onCutsceneNext);
    this.btnCutsceneSkip.addEventListener('click', callbacks.onCutsceneSkip);
    this.btnNextDay.addEventListener('click', callbacks.onNextDay);
    this.btnRetry.addEventListener('click', callbacks.onRetry);
    this.btnResume.addEventListener('click', callbacks.onResume);
    this.btnPause.addEventListener('click', callbacks.onTogglePause);
    this.btnMute.addEventListener('click', callbacks.onToggleMute);
    this.btnLang.addEventListener('click', callbacks.onCycleLang);
    this.btnLangTitle.addEventListener('click', callbacks.onCycleLang);

    this.promptInteract.addEventListener('click', callbacks.onInteract);
    this.promptNurture.addEventListener('click', callbacks.onNurture);
    this.promptBrute.addEventListener('click', callbacks.onBrute);
    this.rageCardEl.addEventListener('click', callbacks.onBrute);

    this.thumbInteract.addEventListener('click', callbacks.onInteract);
    this.thumbNurture.addEventListener('click', callbacks.onNurture);
    this.thumbBrute.addEventListener('click', callbacks.onBrute);
    this.thumbJump.addEventListener('click', callbacks.onJump);

    this.btnShopClose.addEventListener('click', callbacks.onCloseShop);
    this.btnRoster.addEventListener('click', callbacks.onOpenRoster);
    this.btnRosterClose.addEventListener('click', callbacks.onCloseRoster);
    this.btnUrgentRecruit.addEventListener('click', callbacks.onUrgentRecruit);
    this.btnSurveyClose.addEventListener('click', callbacks.onCloseSurvey);
    this.btnAwardsClaim.addEventListener('click', callbacks.onClaimAwards);

    const toggleMore = (e: Event) => {
      e.stopPropagation();
      this.setMorePopoverOpen(!this.morePopoverOpen);
    };
    this.btnHudMore.addEventListener('click', toggleMore);
    this.pubSegEl.addEventListener('click', (e) => {
      if (window.innerWidth <= 900) {
        toggleMore(e);
      }
    });

    this.btnTasksToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setTasksDrawerOpen(!this.tasksDrawerOpen);
    });

    document.getElementById('game-canvas')?.addEventListener('pointerdown', () => {
      this.closeHudDrawers();
    });

    this.isCoarseTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasNativeTouchPad = this.isCoarseTouch && Boolean(window.pillowfort?.gamepad);
    this.joyEnabled = !hasNativeTouchPad;
    this.syncControlsVisibility(false);

    this.btnJoystick.addEventListener('click', () => {
      this.joyEnabled = !this.joyEnabled;
      const isPlaying =
        this.titleOverlay.classList.contains('hidden') &&
        this.endOverlay.classList.contains('hidden') &&
        this.cutsceneOverlay.classList.contains('hidden');
      this.syncControlsVisibility(isPlaying);
    });

    this.initVirtualJoystick();
    this.applyLanguage();
  }

  public setMorePopoverOpen(open: boolean): void {
    this.morePopoverOpen = open;
    this.hudMorePopover.classList.toggle('open', open);
    this.btnHudMore.classList.toggle('active', open);
    if (open && this.tasksDrawerOpen) {
      this.setTasksDrawerOpen(false);
    }
  }

  public setTasksDrawerOpen(open: boolean): void {
    this.tasksDrawerOpen = open;
    this.tasksDrawer.classList.toggle('open', open);
    this.btnTasksToggle.classList.toggle('open', open);
    this.tasksChevron.textContent = open ? '▴' : '▾';
    if (open && this.morePopoverOpen) {
      this.setMorePopoverOpen(false);
    }
  }

  public closeHudDrawers(): void {
    if (this.morePopoverOpen) this.setMorePopoverOpen(false);
    if (this.tasksDrawerOpen) this.setTasksDrawerOpen(false);
  }

  public applyLanguage(): void {
    const lang = getLang();
    document.documentElement.lang = getHtmlLang(lang);
    document.title = t('gameTitle', undefined, lang);

    const langLabel = getLangButtonLabel(lang);
    this.btnLang.textContent = langLabel;
    this.btnLangTitle.textContent = langLabel;

    // Title screen
    this.titleBadgeEl.textContent = t('titleBadge', undefined, lang);
    this.titleHeadingEl.textContent = t('gameTitle', undefined, lang);
    this.titleSubtitleEl.textContent = t('titleSubtitle', undefined, lang);
    this.guide1Title.textContent = t('guide1Title', undefined, lang);
    this.guide1Desc.textContent = t('guide1Desc', undefined, lang);
    this.guide2Title.textContent = t('guide2Title', undefined, lang);
    this.guide2Desc.textContent = t('guide2Desc', undefined, lang);
    this.guide3Title.textContent = t('guide3Title', undefined, lang);
    this.guide3Desc.textContent = t('guide3Desc', undefined, lang);
    this.guide4Title.textContent = t('guide4Title', undefined, lang);
    this.guide4Desc.textContent = t('guide4Desc', undefined, lang);
    this.btnStart.textContent = t('btnStart', undefined, lang);

    // HUD static labels
    this.timerLabelEl.textContent = t('hudTimerLabel', undefined, lang);
    this.salaryLabelEl.textContent = t('hudSalaryLabel', undefined, lang);
    this.btnRosterLabel.textContent = t('hudRosterBtn', undefined, lang).replace(/^⭐\s*/, '');
    this.btnRoster.title = t('hudRosterBtn', undefined, lang);
    this.btnTasksLabel.textContent = t('hudTasksBtn', undefined, lang);
    this.btnHudMore.title = t('hudMoreLabel', undefined, lang);
    this.heldPrefixEl.textContent = t('hudHeldPrefix', undefined, lang);
    this.rageCardEl.title = t('rageTooltip', undefined, lang);
    this.lastTasksSig = '';

    // Mobile action pad
    this.thumbNurtureLabel.textContent = t('thumbNurture', undefined, lang);
    this.thumbInteractLabel.textContent = t('thumbInteract', undefined, lang);
    this.thumbBruteLabel.textContent = t('thumbBrute', undefined, lang);
    this.thumbJumpLabel.textContent = t('thumbJump', undefined, lang);

    // Cutscene / Shop / Roster / Survey / Awards static headers & buttons
    this.btnCutsceneSkip.textContent = t('btnCutsceneSkip', undefined, lang);
    this.btnShopClose.textContent = t('btnShopClose', undefined, lang);
    this.rosterTitleEl.textContent = t('rosterTitle', undefined, lang);
    this.rosterDescEl.textContent = t('rosterDesc', undefined, lang);
    this.btnRosterClose.textContent = t('btnRosterClose', undefined, lang);
    this.surveyTitleEl.textContent = t('surveyTitle', undefined, lang);
    this.surveySubtitleEl.textContent = t('surveySubtitle', undefined, lang);
    this.btnSurveyClose.textContent = t('btnSurveyClose', undefined, lang);
    this.awardsWinnersHeaderEl.textContent = t('awardsWinnersHeader', undefined, lang);
    this.awardsPrizeLabelEl.textContent = t('awardsPrizeMoney', undefined, lang);
    this.awardsRepLabelEl.textContent = t('awardsRepBonus', undefined, lang);

    // End screen labels
    this.endLabelPub.textContent = t('endStatPub', undefined, lang);
    this.endLabelPages.textContent = t('endStatPages', undefined, lang);
    this.endLabelRep.textContent = t('endStatRep', undefined, lang);
    this.endLabelSalary.textContent = t('endStatSalary', undefined, lang);

    // Update existing world marker labels
    if (this.doorTag) {
      this.doorTag.textContent = t('doorTag', undefined, lang);
    }
    for (const [id, tag] of this.itemTags.entries()) {
      tag.textContent = `${ITEMS[id].emoji} ${getItemText(id, lang).name}`;
    }
  }

  private initVirtualJoystick(): void {
    const maxRadius = 32;

    const updateKnob = (clientX: number, clientY: number) => {
      const rect = this.joyEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      this.joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      this.joyVec.x = dx / maxRadius;
      this.joyVec.y = dy / maxRadius;
    };

    const resetKnob = () => {
      this.joyPointerId = null;
      this.joyKnob.style.transform = 'translate(0px, 0px)';
      this.joyVec.x = 0;
      this.joyVec.y = 0;
    };

    this.joyEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      this.joyEl.setPointerCapture(e.pointerId);
      updateKnob(e.clientX, e.clientY);
    });

    this.joyEl.addEventListener('pointermove', (e) => {
      if (this.joyPointerId !== e.pointerId) return;
      e.stopPropagation();
      updateKnob(e.clientX, e.clientY);
    });

    this.joyEl.addEventListener('pointerup', (e) => {
      if (this.joyPointerId !== e.pointerId) return;
      e.stopPropagation();
      resetKnob();
    });

    this.joyEl.addEventListener('pointercancel', resetKnob);
  }

  public syncControlsVisibility(playing: boolean): void {
    const showCustomControls = playing && this.joyEnabled;
    this.joyEl.classList.toggle('hidden', !showCustomControls);
    this.mobilePad.classList.toggle('hidden', !showCustomControls);
    this.btnJoystick.classList.toggle('active', this.joyEnabled);
    if (!showCustomControls) {
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      this.joyKnob.style.transform = 'translate(0px, 0px)';
    }
  }

  public setFireVignette(alpha: number, speedlineAlpha = 0): void {
    this.fireVignette.style.opacity = Math.max(0, Math.min(1, alpha)).toFixed(3);
    this.rageSpeedlines.style.opacity = Math.max(0, Math.min(1, speedlineAlpha)).toFixed(3);
  }

  public clearBurstFocus(): void {
    this.mangaFocusCanvas.style.opacity = '0';
    if (this.mangaFocusCtx) {
      this.mangaFocusCtx.clearRect(0, 0, this.mangaFocusCanvas.width, this.mangaFocusCanvas.height);
    }
    this.markersLayer.style.opacity = '1';
  }

  public updateBurstFocus(params: {
    active: boolean;
    intensity: number;
    kind: 'eruption' | 'burst_hit' | 'burst_fail';
    elapsed: number;
    duration: number;
    focusX: number;
    focusY: number;
    width: number;
    height: number;
  }): void {
    if (!params.active || params.intensity <= 0.01) {
      this.clearBurstFocus();
      return;
    }

    const { width: w, height: h, intensity, kind, elapsed, duration } = params;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(w * dpr));
    const targetH = Math.max(1, Math.round(h * dpr));
    if (this.mangaFocusCanvas.width !== targetW || this.mangaFocusCanvas.height !== targetH) {
      this.mangaFocusCanvas.width = targetW;
      this.mangaFocusCanvas.height = targetH;
    }

    const ctx = this.mangaFocusCtx;
    if (!ctx) return;

    this.mangaFocusCanvas.style.opacity = Math.min(1, intensity * 1.1).toFixed(3);
    this.markersLayer.style.opacity = Math.max(0.12, 1 - intensity * 0.88).toFixed(2);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Clamp focal center comfortably inside the viewport
    const cx = Math.max(w * 0.28, Math.min(w * 0.72, params.focusX));
    const cy = Math.max(h * 0.36, Math.min(h * 0.66, params.focusY));
    const minDim = Math.min(w, h);
    const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.08;
    const baseInnerR = minDim * (0.26 + (1 - intensity) * 0.08);
    const tNorm = Math.min(1, Math.max(0, elapsed / Math.max(0.01, duration)));

    // Stepped 24fps jitter seed for authentic animated manga 集中線 crackle
    const stepFrame = Math.floor(elapsed * 24);
    const hash = (i: number, salt: number): number => {
      const s = Math.sin(i * 127.1 + stepFrame * 31.7 + salt * 73.3) * 43758.5453;
      return s - Math.floor(s);
    };

    // High-contrast radial vignette framing the edges
    const edgeGrad = ctx.createRadialGradient(cx, cy, baseInnerR * 1.05, cx, cy, maxR * 0.92);
    if (kind === 'burst_hit') {
      edgeGrad.addColorStop(0, 'rgba(255, 243, 191, 0)');
      edgeGrad.addColorStop(0.65, `rgba(255, 160, 28, ${(0.16 * intensity).toFixed(3)})`);
      edgeGrad.addColorStop(1, `rgba(44, 29, 27, ${(0.48 * intensity).toFixed(3)})`);
    } else {
      edgeGrad.addColorStop(0, 'rgba(255, 80, 30, 0)');
      edgeGrad.addColorStop(0.62, `rgba(210, 32, 16, ${(0.2 * intensity).toFixed(3)})`);
      edgeGrad.addColorStop(1, `rgba(28, 14, 14, ${(0.56 * intensity).toFixed(3)})`);
    }
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, w, h);

    // 1. Primary crisp manga ink focus spikes (集中線)
    const spikeCount = w < 640 ? 78 : 104;
    for (let i = 0; i < spikeCount; i++) {
      const jitterAng = (hash(i, 1) - 0.5) * 0.036;
      const angle = (i / spikeCount) * Math.PI * 2 + jitterAng;
      const innerOffset = (hash(i, 2) - 0.25) * minDim * 0.12;
      const rIn = Math.max(minDim * 0.2, baseInnerR + innerOffset);

      // Vary spike thickness and color for dynamic comic contrast
      const rStyle = hash(i, 3);
      let halfWidth = 0.005 + hash(i, 4) * 0.015;
      let fill: string;
      if (rStyle < 0.56) {
        fill = `rgba(28, 16, 15, ${(0.88 * intensity).toFixed(3)})`;
      } else if (rStyle < 0.78) {
        halfWidth *= 0.65;
        fill = `rgba(255, 253, 248, ${(0.86 * intensity).toFixed(3)})`;
      } else if (kind === 'burst_hit') {
        halfWidth *= 0.85;
        fill = `rgba(255, 212, 59, ${(0.9 * intensity).toFixed(3)})`;
      } else {
        halfWidth *= 0.85;
        fill = `rgba(255, 72, 20, ${(0.86 * intensity).toFixed(3)})`;
      }

      const tipX = cx + Math.cos(angle) * rIn;
      const tipY = cy + Math.sin(angle) * rIn;
      const b1X = cx + Math.cos(angle - halfWidth) * maxR;
      const b1Y = cy + Math.sin(angle - halfWidth) * maxR;
      const b2X = cx + Math.cos(angle + halfWidth) * maxR;
      const b2Y = cy + Math.sin(angle + halfWidth) * maxR;

      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(b1X, b1Y);
      ctx.lineTo(b2X, b2Y);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Initial impact flash & jagged manga starburst ring (first ~0.28s)
    if (elapsed < 0.3) {
      const flashK = 1 - elapsed / 0.3;
      if (elapsed < 0.1) {
        const whiteAlpha = (1 - elapsed / 0.1) * 0.42;
        ctx.fillStyle = kind === 'burst_hit' ? `rgba(255, 248, 200, ${whiteAlpha.toFixed(3)})` : `rgba(255, 245, 240, ${whiteAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      const ringR = minDim * (0.2 + (1 - flashK) * 0.42);
      const pts = 24;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(stepFrame * 0.13);
      ctx.beginPath();
      for (let p = 0; p < pts; p++) {
        const a = (p / pts) * Math.PI * 2;
        const rad = p % 2 === 0 ? ringR * 1.24 : ringR * 0.82;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = Math.max(3, minDim * 0.01 * flashK);
      ctx.strokeStyle =
        kind === 'burst_hit'
          ? `rgba(255, 224, 102, ${(0.9 * flashK).toFixed(3)})`
          : `rgba(255, 87, 34, ${(0.9 * flashK).toFixed(3)})`;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Floating slanted manga onomatopoeia SFX stamps (kept clear of top HUD & bottom touch pads)
    const sfxText1 =
      kind === 'eruption'
        ? t('burstCanvasSfx1Eruption')
        : kind === 'burst_hit'
          ? t('burstCanvasSfx1Hit')
          : t('burstCanvasSfx1Fail');
    const sfxText2 =
      kind === 'eruption'
        ? t('burstCanvasSfx2Eruption')
        : kind === 'burst_hit'
          ? t('burstCanvasSfx2Hit')
          : t('burstCanvasSfx2Fail');

    const popScale = elapsed < 0.14 ? 0.65 + (elapsed / 0.14) * 0.45 : 1.0 + Math.sin(elapsed * 22) * 0.03;
    const sfxAlpha = Math.min(1, intensity * 1.15) * (tNorm > 0.82 ? Math.max(0, (1 - tNorm) / 0.18) : 1);
    if (sfxAlpha > 0.05) {
      const drawComicStamp = (
        label: string,
        x: number,
        y: number,
        rot: number,
        fontSize: number,
        fillTop: string,
        fillBot: string,
      ) => {
        ctx.save();
        ctx.globalAlpha = sfxAlpha;
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(popScale, popScale);
        ctx.font = `900 ${fontSize}px 'Bangers', 'LilitaOne', 'Noto Sans TC', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Hard offset ink shadow
        ctx.fillStyle = '#2c1d1b';
        ctx.fillText(label, 4, 4);

        // Thick ink outline
        ctx.lineWidth = Math.max(5, fontSize * 0.22);
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#2c1d1b';
        ctx.strokeText(label, 0, 0);

        // Crisp white inner rim + vivid gradient fill
        ctx.lineWidth = Math.max(2, fontSize * 0.08);
        ctx.strokeStyle = '#fffdf8';
        ctx.strokeText(label, 0, 0);

        const g = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
        g.addColorStop(0, fillTop);
        g.addColorStop(1, fillBot);
        ctx.fillStyle = g;
        ctx.fillText(label, 0, 0);
        ctx.restore();
      };

      const isCompact = w < 640 || h < 500;
      const f1 = isCompact ? Math.max(20, Math.round(minDim * 0.062)) : Math.max(28, Math.round(minDim * 0.058));
      const f2 = isCompact ? Math.max(18, Math.round(minDim * 0.054)) : Math.max(24, Math.round(minDim * 0.05));

      // Stamp 1: lower-left flank above mobile joystick zone
      const sx1 = isCompact ? w * 0.24 : w * 0.19;
      const sy1 = isCompact ? h * 0.62 : h * 0.63;
      // Stamp 2: right flank below top HUD & above mobile buttons
      const sx2 = isCompact ? w * 0.77 : w * 0.81;
      const sy2 = isCompact ? h * 0.43 : h * 0.45;

      if (kind === 'burst_hit') {
        drawComicStamp(sfxText1, sx1, sy1, -0.18, f1, '#fff9db', '#ffbe3b');
        drawComicStamp(sfxText2, sx2, sy2, 0.15, f2, '#ffe066', '#ff6b86');
      } else {
        drawComicStamp(sfxText1, sx1, sy1, -0.18, f1, '#ffe066', '#ff4d14');
        drawComicStamp(sfxText2, sx2, sy2, 0.16, f2, '#ff8787', '#c92a2a');
      }
    }

    ctx.restore();
  }

  public tickTimers(dt: number): void {
    if (this.speedlineTimer > 0) {
      this.speedlineTimer = Math.max(0, this.speedlineTimer - dt);
      if (this.speedlineTimer <= 0) {
        this.actionSpeedlines.classList.remove('active');
      }
    }
    if (this.impactTimer > 0) {
      this.impactTimer = Math.max(0, this.impactTimer - dt);
      if (this.impactTimer <= 0) {
        this.impactCallout.classList.remove('show', 'burst-mega');
      }
    }
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer <= 0) {
        this.toastEl.classList.remove('show');
      }
    }
  }

  public showImpact(
    text: string,
    variant: 'normal' | 'rage' | 'hit' | 'levelup' = 'normal',
    opts?: { kicker?: string; sfx?: string; mega?: boolean; durationMs?: number },
  ): void {
    this.impactCallout.textContent = text;
    const defaultSfx =
      variant === 'rage'
        ? 'ゴゴゴ!!'
        : variant === 'hit'
          ? 'キラッ✨'
          : variant === 'levelup'
            ? 'LEVEL UP!'
            : 'ドン!!';
    this.impactCallout.setAttribute('data-kicker', opts?.kicker ?? '★ MANGA SFX ★');
    this.impactCallout.setAttribute('data-sfx', opts?.sfx ?? defaultSfx);
    const classes = ['show'];
    if (variant !== 'normal') classes.push(variant);
    if (opts?.mega) classes.push('burst-mega');
    this.impactCallout.className = classes.join(' ');
    this.actionSpeedlines.classList.add('active');
    const speedMs = opts?.mega ? Math.max(950, (opts.durationMs ?? 1200) - 250) : 680;
    const calloutMs = opts?.durationMs ?? 1550;
    this.speedlineTimer = speedMs / 1000;
    this.impactTimer = calloutMs / 1000;
  }

  public setCutscene(active: boolean, step: number): void {
    this.cutsceneOverlay.classList.toggle('hidden', !active);
    if (!active) return;
    const idx = Math.max(0, Math.min(CUTSCENE_SVGS.length - 1, step));
    const beat = getCutsceneBeat(idx);
    this.cutsceneChapterEl.textContent = beat.chapter;
    this.cutsceneSpeakerEl.textContent = beat.speaker;
    this.cutsceneTextEl.textContent = beat.text;
    this.cutsceneArtEl.innerHTML = CUTSCENE_SVGS[idx];
    this.btnCutsceneNext.textContent = beat.btnText;
    const dots = this.cutsceneDotsEl.querySelectorAll('.cutscene-dot');
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  private restoreMarkersIfNoOverlay(): void {
    const anyOverlayOpen =
      !this.titleOverlay.classList.contains('hidden') ||
      !this.endOverlay.classList.contains('hidden') ||
      !this.shopOverlay.classList.contains('hidden') ||
      !this.rosterOverlay.classList.contains('hidden') ||
      !this.surveyOverlay.classList.contains('hidden') ||
      !this.awardsOverlay.classList.contains('hidden') ||
      !this.cutsceneOverlay.classList.contains('hidden');
    if (!anyOverlayOpen) {
      this.markersLayer.style.display = 'block';
    }
  }

  public openShop(shopId: ShopId, publisherLevel: number, salary: number, neededItems: Set<ItemId>): void {
    this.closeHudDrawers();
    this.shopOverlay.classList.remove('hidden');
    this.markersLayer.style.display = 'none';
    this.renderShopItems(shopId, publisherLevel, salary, neededItems);
  }

  public closeShop(): void {
    this.shopOverlay.classList.add('hidden');
    this.restoreMarkersIfNoOverlay();
  }

  public openRoster(
    artists: ArtistRuntime[],
    salary: number,
    maxStars: number,
    minArtistsRequired: number,
    hitChanceFn: (a: ArtistRuntime) => number,
  ): void {
    this.closeHudDrawers();
    this.rosterOverlay.classList.remove('hidden');
    this.markersLayer.style.display = 'none';
    this.renderRoster(artists, salary, maxStars, minArtistsRequired, hitChanceFn);
  }

  public closeRoster(): void {
    this.rosterOverlay.classList.add('hidden');
    this.restoreMarkersIfNoOverlay();
  }

  public openSurvey(result: ReaderSurveyResult): void {
    this.closeHudDrawers();
    this.surveyOverlay.classList.remove('hidden');
    this.markersLayer.style.display = 'none';
    this.renderSurvey(result);
  }

  public renderSurvey(result: ReaderSurveyResult): void {
    this.surveyIssueBadge.textContent = t('surveyBadge', { n: result.surveyNumber });
    this.surveyListEl.innerHTML = '';

    for (const entry of result.entries) {
      const isUp = entry.delta >= 0;
      const item = document.createElement('div');
      item.className = `survey-item ${isUp ? 'up' : 'down'}`;

      const top = document.createElement('div');
      top.className = 'survey-row-top';
      const nameEl = document.createElement('div');
      nameEl.className = 'survey-artist-name';
      nameEl.textContent = `${isUp ? '📈' : '📉'} ${getArtistText(entry.artistId).name}`;

      const chip = document.createElement('span');
      chip.className = `survey-delta-chip ${isUp ? 'up' : 'down'}`;
      const sign = isUp ? '+' : '';
      chip.textContent = t('surveyPotDelta', {
        old: entry.oldPotential.toFixed(1),
        new: entry.newPotential.toFixed(1),
        arrow: isUp ? '▲' : '▼',
        sign,
        delta: entry.delta.toFixed(1),
      });

      top.append(nameEl, chip);

      const comment = document.createElement('div');
      comment.className = 'survey-comment';
      comment.textContent = getSurveyComment(isUp, entry.commentIndex);

      item.append(top, comment);
      this.surveyListEl.appendChild(item);
    }
  }

  public closeSurvey(): void {
    this.surveyOverlay.classList.add('hidden');
    this.restoreMarkersIfNoOverlay();
  }

  public openAwards(result: SeasonAwardResult): void {
    this.awardsOverlay.classList.remove('hidden');
    this.markersLayer.style.display = 'none';
    this.populateConfetti();
    this.renderAwards(result);
  }

  private populateConfetti(): void {
    this.awardsConfettiEl.innerHTML = '';
    const colors = ['#ffe066', '#ff6b86', '#4ccfa1', '#5cc0ff', '#b197fc', '#ff922b'];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${(i * 3.6 + (i % 3) * 1.1) % 98}%`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDuration = `${2.2 + (i % 5) * 0.45}s`;
      piece.style.animationDelay = `${(i % 7) * 0.25}s`;
      this.awardsConfettiEl.appendChild(piece);
    }
  }

  public renderAwards(result: SeasonAwardResult): void {
    const tier = getAwardTierInfo(result.tierIndex);
    this.awardsBannerEl.textContent = t('awardsBanner', { season: result.seasonNumber });
    this.awardsTrophyIconEl.textContent = tier.icon;
    this.awardsTierNameEl.textContent = `${tier.icon} ${tier.name}`;
    this.awardsTierNameEl.style.backgroundColor = tier.color;
    this.awardsTierSubEl.textContent = tier.subtitle;
    this.awardsBreakdownEl.textContent = t('awardsScoreBreakdown', {
      lv: result.publisherLevel,
      avg: Math.round(result.avgAffection),
      hits: result.masterpiecesCount,
    });
    this.awardsWinnersHeaderEl.textContent = t('awardsWinnersHeader');

    this.awardsWinnersListEl.innerHTML = '';
    for (const w of result.winners) {
      const aText = getArtistText(w.artistId);
      const row = document.createElement('div');
      row.className = 'awards-winner-row';

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'awards-winner-title';
      title.textContent = `${w.isStar ? '⭐ ' : '📖 '}${aText.mangaTitle}`;
      const sub = document.createElement('div');
      sub.className = 'awards-winner-sub';
      sub.textContent = `${aText.name} · ❤️${Math.round(w.affection)} · ★${w.potential.toFixed(1)}`;
      left.append(title, sub);

      const chip = document.createElement('span');
      chip.className = 'personality-chip';
      chip.style.background = tier.color;
      chip.textContent = tier.badge;

      row.append(left, chip);
      this.awardsWinnersListEl.appendChild(row);
    }

    const lead = result.winners[0];
    if (lead) {
      const leadText = getArtistText(lead.artistId);
      this.awardsJudgeQuoteEl.textContent = getAwardJudgeQuote(
        result.tierIndex,
        leadText.name,
        leadText.mangaTitle,
      );
    }

    this.awardsPrizeLabelEl.textContent = t('awardsPrizeMoney');
    this.awardsPrizeValEl.textContent = `+${formatMoney(result.prizeMoney)}`;
    this.awardsRepLabelEl.textContent = t('awardsRepBonus');
    this.awardsRepValEl.textContent = `+${result.repBonus}`;
    this.btnAwardsClaim.textContent = t('awardsClaimBtn', { nextSeason: result.seasonNumber + 1 });
  }

  public closeAwards(): void {
    this.awardsOverlay.classList.add('hidden');
    this.awardsConfettiEl.innerHTML = '';
    this.restoreMarkersIfNoOverlay();
  }

  public renderRoster(
    artists: ArtistRuntime[],
    salary: number,
    maxStars: number,
    minArtistsRequired: number,
    hitChanceFn: (a: ArtistRuntime) => number,
  ): void {
    const aliveCount = artists.filter((a) => a.status !== 'left').length;
    const activeStars = artists.filter((a) => a.isStar && a.status !== 'left').length;
    const understaffed = aliveCount < minArtistsRequired;
    this.rosterSummaryEl.textContent = t('rosterSummary', {
      alive: aliveCount,
      min: minArtistsRequired,
      stars: activeStars,
      maxStars,
      money: formatMoney(salary),
    });
    this.rosterSummaryEl.style.background = understaffed ? '#ffc9c9' : '#ffe399';
    this.rosterGrid.innerHTML = '';

    artists.forEach((a, idx) => {
      const pCfg = PERSONALITIES[a.def.personality];
      const pText = getPersonalityText(a.def.personality);
      const aText = getArtistText(a.def.id);
      const card = document.createElement('div');
      const isLeft = a.status === 'left';
      card.className = `comic-card${a.isStar ? ' star-card' : ''}${isLeft ? ' left-card' : ''}`;

      const top = document.createElement('div');
      top.className = 'card-top';
      const title = document.createElement('div');
      title.className = 'card-title';
      title.textContent = `${a.isStar ? '⭐ ' : ''}${aText.name}`;
      const chip = document.createElement('span');
      chip.className = 'personality-chip';
      chip.style.background = pCfg.badgeColor;
      chip.textContent = isLeft ? t('rosterLeftBadge') : pText.label;
      top.append(title, chip);

      const desc = document.createElement('div');
      desc.className = 'card-desc';
      if (isLeft) {
        desc.textContent = understaffed ? t('rosterLeftUnderstaffed') : t('rosterLeftDesc');
      } else {
        const stars = '★'.repeat(Math.round(a.potential)) + '☆'.repeat(Math.max(0, 5 - Math.round(a.potential)));
        const hitPct = Math.round(hitChanceFn(a) * 100);
        const line1 = t('rosterStats', { stars, pot: a.potential.toFixed(1), hit: hitPct });
        const line2 = t('rosterAffection', { aff: Math.round(a.affection), desc: pText.desc });
        desc.innerHTML = `<span style="color:#9c4a00;">${aText.mangaTitle}</span><br>${line1}<br>${line2}`;
      }

      const bar = document.createElement('div');
      bar.className = 'affection-bar';
      const fill = document.createElement('div');
      fill.className = 'affection-fill';
      fill.style.width = `${isLeft ? 0 : Math.max(0, Math.min(100, a.affection))}%`;
      bar.appendChild(fill);

      const actions = document.createElement('div');
      actions.className = 'roster-actions';

      if (isLeft) {
        const emergencyFree = understaffed && salary < RECRUIT_COST;
        const btnRecruit = document.createElement('button');
        btnRecruit.type = 'button';
        btnRecruit.className = 'btn-comic';
        btnRecruit.style.background = emergencyFree ? '#ffe066' : 'var(--mint)';
        btnRecruit.disabled = !emergencyFree && salary < RECRUIT_COST;
        btnRecruit.textContent = emergencyFree
          ? t('rosterBtnFreeRecruit')
          : t('rosterBtnRecruit', { money: formatMoney(RECRUIT_COST) });
        btnRecruit.addEventListener('click', () => this.onRecruitArtist(idx));
        actions.appendChild(btnRecruit);
      } else {
        const btnStar = document.createElement('button');
        btnStar.type = 'button';
        btnStar.className = 'btn-comic';
        btnStar.style.background = a.isStar ? '#fff3bf' : '#fff';
        btnStar.style.borderColor = a.isStar ? '#e67700' : 'var(--ink)';
        btnStar.textContent = a.isStar ? t('rosterBtnUnstar') : t('rosterBtnStar');
        btnStar.addEventListener('click', () => this.onToggleStar(idx));

        const btnCoach = document.createElement('button');
        btnCoach.type = 'button';
        btnCoach.className = 'btn-comic';
        btnCoach.style.background = '#ffdeeb';
        btnCoach.disabled = salary < COACH_COST;
        btnCoach.textContent = t('rosterBtnCoach', { money: formatMoney(COACH_COST) });
        btnCoach.addEventListener('click', () => this.onCoachArtist(idx));

        actions.append(btnStar, btnCoach);
      }

      card.append(top, desc, bar, actions);
      this.rosterGrid.appendChild(card);
    });
  }

  public renderShopItems(shopId: ShopId, publisherLevel: number, salary: number, neededItems: Set<ItemId>): void {
    const activeShop = getShopDef(shopId);
    const activeShopText = getShopText(shopId);
    this.shopTitleEl.textContent = `${activeShop.emoji} ${activeShopText.name}`;
    this.shopSalaryEl.textContent = t('shopSalary', { money: formatMoney(salary) });

    this.shopTabsEl.innerHTML = '';
    for (const s of SHOPS) {
      const sText = getShopText(s.id);
      const unlocked = publisherLevel >= s.unlockLevel;
      const hasNeed = s.itemIds.some((id) => neededItems.has(id));
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `shop-tab${s.id === shopId ? ' active' : ''}${!unlocked ? ' locked' : ''}`;
      if (!unlocked) {
        tab.textContent = `🔒 ${sText.shortName} (Lv.${s.unlockLevel})`;
        tab.disabled = true;
      } else {
        tab.textContent = `${s.emoji} ${sText.shortName}${hasNeed ? ' ⭐' : ''}`;
        tab.addEventListener('click', () => this.onSelectShop(s.id));
      }
      this.shopTabsEl.appendChild(tab);
    }

    this.shopGrid.innerHTML = '';
    for (const id of activeShop.itemIds) {
      const def = ITEMS[id];
      const iText = getItemText(id);
      const canAfford = salary >= def.price;
      const isNeeded = neededItems.has(id);

      const card = document.createElement('div');
      card.className = 'comic-card';
      if (isNeeded) {
        card.style.borderColor = '#ff5e78';
        card.style.backgroundColor = '#fff5f8';
      }

      const top = document.createElement('div');
      top.className = 'card-top';
      const name = document.createElement('div');
      name.className = 'card-title';
      name.textContent = `${def.emoji} ${iText.name}`;
      const badge = document.createElement('span');
      badge.className = 'personality-chip';
      badge.textContent = isNeeded ? t('shopNeedBadge') : activeShopText.shortName;
      badge.style.background = isNeeded ? '#ffe399' : '#e5dcff';
      top.append(name, badge);

      const desc = document.createElement('div');
      desc.className = 'card-desc';
      desc.textContent = iText.desc;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-comic';
      btn.style.width = '100%';
      btn.style.background = canAfford ? 'var(--mint)' : '#e5dcd6';
      btn.disabled = !canAfford;
      btn.textContent = canAfford
        ? t('shopBuyBtn', { money: formatMoney(def.price) })
        : t('shopCantAfford', { money: formatMoney(def.price) });
      btn.addEventListener('click', () => this.onBuyItem(id));

      card.append(top, desc, btn);
      this.shopGrid.appendChild(card);
    }
  }

  public ensureWorldMarkers(artists: ArtistRuntime[]): void {
    for (const a of artists) {
      const pCfg = PERSONALITIES[a.def.personality];
      const pText = getPersonalityText(a.def.personality);
      const aText = getArtistText(a.def.id);
      const existing = this.artistTags.get(a.def.id);
      if (existing) {
        existing.nameEl.textContent = `${a.isStar ? '⭐' : ''}${aText.name}`;
        existing.personalityEl.textContent = pText.label;
        existing.personalityEl.style.background = pCfg.badgeColor;
        continue;
      }
      const root = document.createElement('div');
      root.className = 'artist-tag';

      const bubble = document.createElement('div');
      bubble.className = 'speech-bubble urgent';
      const speechText = document.createElement('span');
      const br = document.createElement('br');
      const needBadge = document.createElement('span');
      needBadge.className = 'speech-need';
      bubble.append(speechText, br, needBadge);

      const barCard = document.createElement('div');
      barCard.className = 'artist-bar-card';
      const nameRow = document.createElement('div');
      nameRow.className = 'artist-name-row';
      const nameEl = document.createElement('span');
      nameEl.textContent = `${a.isStar ? '⭐' : ''}${aText.name}`;
      const personalityEl = document.createElement('span');
      personalityEl.className = 'personality-chip';
      personalityEl.style.background = pCfg.badgeColor;
      personalityEl.textContent = pText.label;
      nameRow.append(nameEl, personalityEl);

      const metaEl = document.createElement('div');
      metaEl.className = 'artist-meta-row';
      metaEl.textContent = `❤️60 · ★★★`;

      const track = document.createElement('div');
      track.className = 'artist-prog-track';
      const fillEl = document.createElement('div');
      fillEl.className = 'artist-prog-fill';
      track.appendChild(fillEl);

      barCard.append(nameRow, metaEl, track);
      root.append(bubble, barCard);
      this.markersLayer.appendChild(root);

      this.artistTags.set(a.def.id, {
        root,
        bubble,
        speechText,
        needBadge,
        nameEl,
        personalityEl,
        metaEl,
        fillEl,
      });
    }

    for (const id of Object.keys(ITEMS) as ItemId[]) {
      if (ITEMS[id].source !== 'office') continue;
      if (this.itemTags.has(id)) continue;
      const tag = document.createElement('div');
      tag.className = 'item-tag';
      tag.textContent = `${ITEMS[id].emoji} ${getItemText(id).name}`;
      this.markersLayer.appendChild(tag);
      this.itemTags.set(id, tag);
    }

    if (!this.doorTag) {
      this.doorTag = document.createElement('div');
      this.doorTag.className = 'landmark-tag';
      this.doorTag.textContent = t('doorTag');
      this.markersLayer.appendChild(this.doorTag);
    }

    for (const s of SHOPS) {
      if (this.shopTags.has(s.id)) continue;
      const tag = document.createElement('div');
      tag.className = 'landmark-tag';
      tag.textContent = `${s.emoji} ${getShopText(s.id).shortName} [E]`;
      this.markersLayer.appendChild(tag);
      this.shopTags.set(s.id, tag);
    }
  }

  public setBestSummary(bestPages: number, bestRep: number, highestLevel: number): void {
    if (bestPages <= 0 && bestRep <= 0) {
      this.titleBest.textContent = '';
      return;
    }
    const pubText = getPublisherText(highestLevel);
    this.titleBest.textContent = t('bestSummary', { pub: pubText.name, rep: bestRep, pages: bestPages });
  }

  public showToast(msg: string): void {
    this.toastEl.textContent = msg;
    this.toastEl.classList.add('show');
    this.toastTimer = 2.8;
  }

  public setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  public setScreen(
    screen: GameScreen,
    stats: {
      publisherLevel: number;
      reputation: number;
      pages: number;
      salary: number;
      cutsceneActive?: boolean;
    },
  ): void {
    const inCutscene = Boolean(stats.cutsceneActive) && screen === 'playing';
    this.btnStart.setAttribute('data-gate', screen === 'title' ? 'ready' : 'started');
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    const showEnd = screen === 'paused' || screen === 'victory' || screen === 'gameover';
    this.endOverlay.classList.toggle('hidden', !showEnd);
    const hudLayer = document.getElementById('hud-layer');
    if (hudLayer) hudLayer.style.display = screen === 'title' || inCutscene ? 'none' : 'flex';
    this.markersLayer.style.display = screen === 'playing' && !inCutscene ? 'block' : 'none';
    this.syncControlsVisibility(screen === 'playing' && !inCutscene);
    if (screen !== 'playing' || inCutscene) {
      this.closeHudDrawers();
      this.closeShop();
      this.closeRoster();
      this.closeSurvey();
      this.closeAwards();
      this.clearBurstFocus();
      this.speedlineTimer = 0;
      this.impactTimer = 0;
      this.actionSpeedlines.classList.remove('active');
      this.impactCallout.classList.remove('show', 'burst-mega');
    }

    const pub = getPublisherInfo(stats.publisherLevel);
    const pubText = getPublisherText(stats.publisherLevel);

    if (screen === 'paused') {
      this.endBadge.textContent = t('pauseBadge');
      this.endTitle.textContent = t('pauseTitle');
      this.endSubtitle.textContent = t('pauseSubtitle');
      this.btnResume.style.display = 'inline-flex';
      this.btnResume.textContent = t('btnResume');
      this.btnNextDay.style.display = 'none';
      this.btnRetry.textContent = t('btnRestart');
    } else if (screen === 'victory') {
      this.endBadge.textContent = t('victoryBadge');
      this.endTitle.textContent = t('victoryTitle');
      this.endSubtitle.textContent = t('victorySubtitle');
      this.btnResume.style.display = 'none';
      this.btnNextDay.style.display = 'inline-flex';
      this.btnNextDay.textContent = t('btnEndless');
      this.btnRetry.textContent = t('btnReplayCabin');
    } else if (screen === 'gameover') {
      this.endBadge.textContent = t('gameoverBadge');
      this.endTitle.textContent = t('gameoverTitle');
      this.endSubtitle.textContent = t('gameoverSubtitle');
      this.btnResume.style.display = 'none';
      this.btnNextDay.style.display = 'none';
      this.btnRetry.textContent = t('btnRetry');
    }

    if (showEnd) {
      this.endChapters.textContent = `Lv.${pub.level} ${pubText.name}`;
      this.endPages.textContent = t('pagesUnit', { n: stats.pages });
      this.endSalary.textContent = `${stats.reputation}`;
      this.endRank.textContent = formatMoney(stats.salary);
    }
  }

  public updateHUD(params: {
    publisherLevel: number;
    reputation: number;
    dayLevel: number;
    chapters: number;
    totalChapters: number;
    seasonNumber: number;
    chaptersInSeason: number;
    chaptersPerSeason: number;
    aliveArtistCount: number;
    minArtistsRequired: number;
    timeRemaining: number;
    salary: number;
    rageMeter: number;
    isScaryGoblin: boolean;
    heldItem: ItemId | null;
    interactLabel: string | null;
    nurtureLabel: string | null;
    bruteLabel: string | null;
    bruteLocked?: boolean;
    hasRosterAlert: boolean;
    artists?: ArtistRuntime[];
  }): void {
    const pub = getPublisherInfo(params.publisherLevel);
    const pubText = getPublisherText(params.publisherLevel);
    const nextRep = getNextLevelRep(params.publisherLevel);
    const pubBadgeStr = `${pubText.badge} · ${t('hudMinArtists', { n: params.minArtistsRequired })}`;
    const levelEmoji = pubText.badge.split(' ')[0] || '🏚️';
    this.pubShortEl.textContent = `${levelEmoji} Lv.${pub.level}`;
    this.pubBadgeEl.textContent = pubBadgeStr;
    this.popPubEl.textContent = pubBadgeStr;
    if (nextRep !== null) {
      const prevRep = pub.minRep;
      const pct = Math.max(0, Math.min(100, ((params.reputation - prevRep) / (nextRep - prevRep)) * 100));
      const repStr = t('hudRep', { rep: params.reputation, next: nextRep });
      this.repTextEl.textContent = repStr;
      this.popRepEl.textContent = repStr;
      this.repFillEl.style.width = `${pct.toFixed(1)}%`;
      this.popRepFillEl.style.width = `${pct.toFixed(1)}%`;
    } else {
      const repMaxStr = t('hudRepMax', { rep: params.reputation });
      this.repTextEl.textContent = repMaxStr;
      this.popRepEl.textContent = repMaxStr;
      this.repFillEl.style.width = '100%';
      this.popRepFillEl.style.width = '100%';
    }

    this.dayLabelEl.textContent = t('hudDayLabel', { day: params.dayLevel });
    this.chaptersEl.textContent = t('hudChapters', { done: params.chapters, total: params.totalChapters });

    const seasonLabelStr = t('hudSeasonLabel', { season: params.seasonNumber });
    const seasonProgStr = t('hudSeasonProg', {
      done: params.chaptersInSeason,
      total: params.chaptersPerSeason,
    });
    this.seasonLabelEl.textContent = seasonLabelStr;
    this.popSeasonEl.textContent = seasonLabelStr;
    this.seasonProgEl.textContent = seasonProgStr;
    this.popSeasonProgEl.textContent = seasonProgStr;
    const seasonPct = Math.max(0, Math.min(100, (params.chaptersInSeason / Math.max(1, params.chaptersPerSeason)) * 100));
    this.seasonFillEl.style.width = `${seasonPct.toFixed(1)}%`;
    this.popSeasonFillEl.style.width = `${seasonPct.toFixed(1)}%`;

    this.timerEl.textContent = this.formatTime(params.timeRemaining);
    this.timerEl.classList.toggle('timer-warn', params.timeRemaining <= 30);
    this.salaryEl.textContent = formatMoney(params.salary);

    const understaffed = params.aliveArtistCount < params.minArtistsRequired;
    this.understaffedBanner.classList.toggle('show', understaffed);
    if (understaffed) {
      this.understaffedText.textContent = t('understaffedText', {
        lv: params.publisherLevel,
        min: params.minArtistsRequired,
        alive: params.aliveArtistCount,
      });
      const isFree = params.salary < RECRUIT_COST;
      this.btnUrgentRecruit.textContent = isFree
        ? t('btnUrgentFree')
        : t('btnUrgentPaid', { cost: formatMoney(RECRUIT_COST) });
    }

    const rage = Math.round(Math.max(0, Math.min(100, params.rageMeter)));
    this.rageFillEl.style.width = `${rage}%`;
    const isBurstReady = rage >= VOLUNTARY_BURST_MIN_RAGE;
    const isCritical = params.isScaryGoblin || rage >= RAGE_CRITICAL_THRESHOLD;
    this.rageCardEl.classList.toggle('ready', isBurstReady && !isCritical);
    this.rageCardEl.classList.toggle('critical', isCritical);
    this.thumbBrute.classList.toggle('ready', isBurstReady);

    if (params.isScaryGoblin) {
      this.goblinFaceEl.textContent = '👹';
      this.rageLabelEl.textContent = rage >= 100 ? t('rageNatural') : t('rageVoluntary');
      this.rageBadgeEl.textContent = rage >= 100 ? t('rageNaturalBadge') : t('rageVoluntaryBadge');
    } else if (rage >= RAGE_CRITICAL_THRESHOLD) {
      this.goblinFaceEl.textContent = '😡';
      this.rageLabelEl.textContent = t('rageCritical', { val: rage });
      this.rageBadgeEl.textContent = t('rageCriticalBadge');
    } else if (isBurstReady) {
      this.goblinFaceEl.textContent = '😤';
      this.rageLabelEl.textContent = t('rageReady', { val: rage });
      this.rageBadgeEl.textContent = t('rageReadyBadge');
    } else {
      this.goblinFaceEl.textContent = '😐';
      this.rageLabelEl.textContent = t('rageCalm', { val: rage });
      this.rageBadgeEl.textContent = t('rageCalmBadge');
    }

    this.rosterAlertDot.classList.toggle('show', params.hasRosterAlert || understaffed);

    if (params.artists) {
      this.updateArtistTasks(params.artists, params.heldItem);
    }

    if (params.heldItem) {
      const it = ITEMS[params.heldItem];
      this.heldEl.textContent = `${it.emoji} ${getItemText(params.heldItem).name}`;
    } else {
      this.heldEl.textContent = t('hudHeldEmpty');
    }

    if (params.interactLabel) {
      this.promptInteractText.textContent = params.interactLabel;
      this.promptInteract.classList.add('visible');
    } else {
      this.promptInteract.classList.remove('visible');
    }

    if (params.nurtureLabel) {
      this.promptNurtureText.textContent = params.nurtureLabel;
      this.promptNurture.classList.add('visible');
    } else {
      this.promptNurture.classList.remove('visible');
    }

    if (params.bruteLabel) {
      this.promptBruteText.textContent = params.bruteLabel;
      this.promptBrute.classList.add('visible');
      this.promptBrute.classList.toggle('locked', Boolean(params.bruteLocked));
    } else {
      this.promptBrute.classList.remove('visible');
      this.promptBrute.classList.remove('locked');
    }
  }

  private updateArtistTasks(artists: ArtistRuntime[], heldItem: ItemId | null): void {
    const pendingCount = artists.filter((a) => a.status === 'excuse' || a.status === 'left').length;
    this.tasksCountBadge.textContent = pendingCount > 0 ? String(pendingCount) : '✓';
    this.tasksCountBadge.classList.toggle('clear', pendingCount === 0);

    if (!this.tasksDrawerOpen) return;

    const lang = getLang();
    const sig =
      lang +
      '|' +
      (heldItem ?? '') +
      '|' +
      artists
        .map(
          (a) =>
            `${a.def.id}:${a.status}:${a.activeNeedItem}:${Math.floor(a.progress / 5)}:${Math.round(a.affection)}:${a.isStar ? 1 : 0}`,
        )
        .join(',');
    if (sig === this.lastTasksSig) return;
    this.lastTasksSig = sig;

    this.tasksDrawer.innerHTML = '';
    artists.forEach((a, idx) => {
      const aText = getArtistText(a.def.id, lang);
      const isMatch = a.status === 'excuse' && heldItem === a.activeNeedItem;

      const card = document.createElement('button');
      card.type = 'button';
      const statusClass = isMatch ? 'status-match' : `status-${a.status}`;
      card.className = `artist-task-card ${statusClass}`;

      const top = document.createElement('div');
      top.className = 'task-card-top';
      const nameEl = document.createElement('span');
      nameEl.className = 'task-card-name';
      nameEl.textContent = `${a.isStar ? '⭐' : ''}${aText.name}`;

      const chip = document.createElement('span');
      chip.className = `task-status-chip ${isMatch ? 'match' : a.status}`;
      if (isMatch) {
        chip.textContent = t('hudTaskDeliverNow', undefined, lang);
      } else if (a.status === 'excuse') {
        chip.textContent = t('hudTaskStatusExcuse', undefined, lang);
      } else if (a.status === 'tied') {
        chip.textContent = t('hudTaskStatusTied', { pct: Math.floor(a.progress) }, lang);
      } else if (a.status === 'done') {
        chip.textContent = t('hudTaskStatusDone', undefined, lang);
      } else {
        chip.textContent = t('hudTaskStatusLeft', undefined, lang);
      }
      top.append(nameEl, chip);

      const needEl = document.createElement('div');
      needEl.className = 'task-card-need';
      if (a.status === 'left') {
        needEl.textContent = t('hudTaskRecruit', undefined, lang);
      } else if (a.status === 'excuse') {
        const need = ITEMS[a.activeNeedItem];
        const needText = getItemText(a.activeNeedItem, lang);
        const shopTag = need.source === 'shop' ? ` (${formatMoney(need.price, lang)})` : '';
        needEl.textContent = `${need.emoji} ${needText.name}${shopTag}`;
      } else if (a.status === 'tied') {
        needEl.textContent = `✏️ ${t('hudTaskTapHint', undefined, lang)}`;
      } else {
        needEl.textContent = a.lastHitWork ? t('markerDoneHit', undefined, lang) : t('markerDoneNormal', undefined, lang);
      }

      const foot = document.createElement('div');
      foot.className = 'task-card-foot';
      const affIcon = a.affection < 30 ? '💔' : a.affection >= 75 ? '💖' : '❤️';
      const affSpan = document.createElement('span');
      affSpan.textContent = `${affIcon}${Math.round(a.affection)}`;
      const bar = document.createElement('div');
      bar.className = 'task-mini-bar';
      const fill = document.createElement('div');
      fill.className = `task-mini-fill${a.status === 'done' ? ' done' : ''}`;
      fill.style.width = `${Math.max(0, Math.min(100, a.progress)).toFixed(0)}%`;
      bar.appendChild(fill);
      foot.append(affSpan, bar);

      card.append(top, needEl, foot);
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setTasksDrawerOpen(false);
        this.onFocusArtist(idx);
      });
      this.tasksDrawer.appendChild(card);
    });
  }

  public updateWorldMarkers(
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
    artists: Array<{
      runtime: ArtistRuntime;
      worldAnchor: THREE.Vector3;
      distToPlayer: number;
    }>,
    itemSpawns: Array<{ id: ItemId; worldPos: THREE.Vector3; available: boolean }>,
    publisherLevel: number,
  ): void {
    const hudBottomY = this.hudTopEl ? this.hudTopEl.getBoundingClientRect().bottom : 84;
    const safeMinY = Math.max(height < 520 ? 78 : 96, Math.round(hudBottomY) + 12);

    for (const a of artists) {
      const els = this.artistTags.get(a.runtime.def.id);
      if (!els) continue;

      this.tmpVec.copy(a.worldAnchor).project(camera);
      if (this.tmpVec.z > 1 || this.tmpVec.z < -1) {
        els.root.style.opacity = '0';
        continue;
      }
      const x = (this.tmpVec.x * 0.5 + 0.5) * width;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * height;
      const tagH = els.root.offsetHeight || 86;
      const clampedY = Math.max(safeMinY + tagH, y);
      if (a.distToPlayer > 14.0 || x < 44 || x > width - 44 || y < safeMinY - 40 || y > height - 64) {
        els.root.style.opacity = '0';
        continue;
      }

      els.root.style.opacity = '1';
      els.root.style.left = `${x.toFixed(1)}px`;
      els.root.style.top = `${Math.min(height - 70, clampedY).toFixed(1)}px`;

      const rt = a.runtime;
      const aText = getArtistText(rt.def.id);
      const exText = getExcuseText(rt.activeExcuseId);
      els.nameEl.textContent = `${rt.isStar ? '⭐' : ''}${aText.name}`;
      els.personalityEl.textContent = getPersonalityText(rt.def.personality).label;
      const potStars = '★'.repeat(Math.round(rt.potential));
      if (rt.status === 'left') {
        els.metaEl.textContent = t('markerLeftMeta');
      } else {
        const affColor = rt.affection < 30 ? '💔' : rt.affection >= 75 ? '💖' : '❤️';
        const potBadge =
          rt.potentialDeltaTimer > 0
            ? rt.potentialDeltaFlash >= 0
              ? ` 📈+${rt.potentialDeltaFlash.toFixed(1)}`
              : ` 📉${rt.potentialDeltaFlash.toFixed(1)}`
            : '';
        els.metaEl.textContent = `${affColor}${Math.round(rt.affection)} · ${t('markerPotShort')}${rt.potential.toFixed(1)}${potStars}${potBadge}`;
      }

      const showBubble =
        a.distToPlayer < 4.5 ||
        rt.status === 'tied' ||
        rt.status === 'left' ||
        rt.speechTimer > 0 ||
        rt.ignoredTimer >= 16;
      els.root.classList.toggle('active', showBubble);
      els.bubble.style.display = showBubble ? 'block' : 'none';

      if (rt.status === 'left') {
        els.bubble.className = 'speech-bubble left';
        els.speechText.textContent = t('markerLeftSpeech');
        els.needBadge.style.display = 'inline-block';
        els.needBadge.className = 'speech-need warn-need';
        els.needBadge.textContent = t('markerLeftNeed');
      } else if (rt.status === 'excuse') {
        els.bubble.className = 'speech-bubble urgent';
        els.speechText.textContent = `「${exText.excuse}」`;
        const need = ITEMS[rt.activeNeedItem];
        const isShop = need.source === 'shop';
        els.needBadge.style.display = 'inline-block';
        if (rt.ignoredTimer >= 16 || rt.affection < 30) {
          els.needBadge.className = 'speech-need warn-need';
          els.needBadge.textContent = t('markerUrgentNeed', { hint: exText.solutionHint });
        } else {
          els.needBadge.className = isShop ? 'speech-need shop-need' : 'speech-need';
          const priceTag = isShop ? ` (${formatMoney(need.price)})` : '';
          els.needBadge.textContent = `💡 ${exText.solutionHint}${priceTag}`;
        }
      } else if (rt.status === 'tied') {
        els.bubble.className = 'speech-bubble tied';
        els.speechText.textContent = `「${exText.solvedQuote || aText.tiedQuote}」`;
        els.needBadge.style.display = 'inline-block';
        els.needBadge.className = 'speech-need';
        els.needBadge.textContent = t('markerTiedNeed', { pct: Math.floor(rt.progress) });
      } else {
        els.bubble.className = 'speech-bubble done';
        els.speechText.textContent = `「${rt.lastHitWork ? aText.hitQuote : aText.doneQuote}」`;
        els.needBadge.style.display = 'inline-block';
        els.needBadge.className = 'speech-need';
        els.needBadge.textContent = rt.lastHitWork ? t('markerDoneHit') : t('markerDoneNormal');
      }

      els.fillEl.style.width = `${Math.min(100, Math.max(0, rt.progress)).toFixed(1)}%`;
      els.fillEl.classList.toggle('done', rt.status === 'done');
    }

    for (const sp of itemSpawns) {
      const tag = this.itemTags.get(sp.id);
      if (!tag) continue;
      if (!sp.available) {
        tag.style.opacity = '0';
        continue;
      }
      this.tmpVec.copy(sp.worldPos).add(new THREE.Vector3(0, 1.25, 0)).project(camera);
      if (this.tmpVec.z > 1 || this.tmpVec.z < -1) {
        tag.style.opacity = '0';
        continue;
      }
      const x = (this.tmpVec.x * 0.5 + 0.5) * width;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * height;
      const itemMinY = height < 520 ? 96 : 108;
      if (x < 50 || x > width - 50 || y < itemMinY || y > height - 48) {
        tag.style.opacity = '0';
        continue;
      }
      tag.style.opacity = '1';
      tag.style.left = `${x.toFixed(1)}px`;
      tag.style.top = `${y.toFixed(1)}px`;
    }

    const projectLandmark = (el: HTMLDivElement | null, worldPos: THREE.Vector3, visible = true) => {
      if (!el) return;
      if (!visible) {
        el.style.opacity = '0';
        return;
      }
      this.tmpVec.copy(worldPos).project(camera);
      if (this.tmpVec.z > 1 || this.tmpVec.z < -1) {
        el.style.opacity = '0';
        return;
      }
      const x = (this.tmpVec.x * 0.5 + 0.5) * width;
      const y = (-this.tmpVec.y * 0.5 + 0.5) * height;
      const lmMinY = height < 520 ? 96 : 108;
      if (x < 80 || x > width - 80 || y < lmMinY || y > height - 48) {
        el.style.opacity = '0';
        return;
      }
      el.style.opacity = '1';
      el.style.left = `${x.toFixed(1)}px`;
      el.style.top = `${y.toFixed(1)}px`;
    };

    projectLandmark(this.doorTag, new THREE.Vector3(DOOR_WORLD_POS[0], 3.35, DOOR_WORLD_POS[2]), true);
    for (const s of SHOPS) {
      const tag = this.shopTags.get(s.id) ?? null;
      const unlocked = publisherLevel >= s.unlockLevel;
      const sText = getShopText(s.id);
      if (tag) {
        tag.textContent = unlocked
          ? `${s.emoji} ${sText.shortName} [E]`
          : `🚧 ${sText.shortName} (Lv.${s.unlockLevel})`;
      }
      projectLandmark(
        tag,
        new THREE.Vector3(s.stallPos[0], unlocked ? 2.65 : 1.9, s.stallPos[2]),
        true,
      );
    }
  }

  private formatTime(seconds: number): string {
    const s = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
}
