export type GameScreen = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';

export type LangCode = 'zh' | 'en' | 'ja';

export type ItemId =
  | 'coffee'
  | 'stylus'
  | 'duck'
  | 'tape'
  | 'energy'
  | 'matcha'
  | 'chips'
  | 'goldpen'
  | 'keycap'
  | 'eyemask'
  | 'cattoy'
  | 'crystal';

export type ShopId = 'convenience' | 'stationery' | 'oddity';

export type ArtistStatus = 'excuse' | 'tied' | 'done' | 'left';

export type ArtistPersonality = 'procrastinator' | 'sensitive' | 'hotblooded' | 'perfectionist';

export type AwardTierId = 'rookie' | 'buzz' | 'gold' | 'legend';

export interface PersonalityConfig {
  id: ArtistPersonality;
  label: string;
  badgeColor: string;
  desc: string;
  drawSpeedMult: number;
  rageGainMult: number;
  burstAffectionLoss: number;
  ignoreAffectionLoss: number;
  nurtureAffectionGain: number;
  hitWorkBonus: number;
}

export interface PublisherLevelDef {
  level: number;
  name: string;
  minRep: number;
  minArtists: number;
  maxArtists: number;
  badge: string;
  desc: string;
}

export interface ShopDef {
  id: ShopId;
  name: string;
  shortName: string;
  emoji: string;
  unlockLevel: number;
  stallPos: [number, number, number];
  stallRotY: number;
  interactPos: [number, number, number];
  signLine1: string;
  signLine2: string;
  signBg: string;
  signAccent: string;
  tintColor: number;
  ringColor: number;
  itemIds: ItemId[];
}

export interface ExcuseDef {
  id: string;
  excuse: string;
  solutionHint: string;
  solvedQuote: string;
  needItem: ItemId;
  minLevel: number;
  preferredPersonalities?: ArtistPersonality[];
}

export interface ItemDef {
  id: ItemId;
  name: string;
  emoji: string;
  modelFile: string;
  spawnPos: [number, number, number];
  stationName: string;
  glowColor: number;
  source: 'office' | 'shop';
  shopId?: ShopId;
  price: number;
  difficulty: 1 | 2 | 3;
  desc: string;
}

export interface ArtistDef {
  id: string;
  variant: 1 | 2 | 3 | 4;
  unlockLevel: number;
  name: string;
  personality: ArtistPersonality;
  basePotential: number; // 1..5
  excuse: string;
  hardExcuse: string;
  tiedQuote: string;
  doneQuote: string;
  hitQuote: string;
  needItem: ItemId;
  hardNeedItem: ItemId;
  requiredStrength: number;
  deskPos: [number, number, number];
  deskRotY: number;
  pagesReward: number;
  salaryReward: number;
  repReward: number;
  difficulty: 1 | 2 | 3;
}

export interface ArtistRuntime {
  def: ArtistDef;
  status: ArtistStatus;
  progress: number; // 0..100
  tiedDuration: number;
  methodUsed: 'item' | 'voluntary' | 'eruption' | null;
  speechTimer: number;
  affection: number; // 0..100
  potential: number; // 1.0..5.0
  isStar: boolean;
  ignoredTimer: number;
  ignoreWarnings: number;
  encourageCooldown: number;
  lastHitWork: boolean;
  activeNeedItem: ItemId;
  activeExcuseId: string;
  activeExcuse: string;
  activeSolutionHint: string;
  activeSolvedQuote: string;
  potentialDeltaFlash: number;
  potentialDeltaTimer: number;
}

export interface SurveyEntry {
  artistId: string;
  artistName: string;
  oldPotential: number;
  newPotential: number;
  delta: number;
  comment: string;
  commentIndex: number;
}

export interface ReaderSurveyResult {
  surveyNumber: number;
  entries: SurveyEntry[];
}

export interface SeasonAwardWinner {
  artistId: string;
  artistName: string;
  mangaTitle: string;
  affection: number;
  potential: number;
  isStar: boolean;
}

export interface SeasonAwardResult {
  seasonNumber: number;
  tierId: AwardTierId;
  tierIndex: number; // 0..3
  score: number;
  publisherLevel: number;
  avgAffection: number;
  maxAffection: number;
  masterpiecesCount: number;
  prizeMoney: number;
  repBonus: number;
  winners: SeasonAwardWinner[];
  claimed: boolean;
}

export interface SaveData {
  bestPages: number;
  bestReputation: number;
  highestPublisherLevel: number;
  fastestClearSec: number | null;
  clears: number;
  lang?: LangCode;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  lang: LangCode;
  cutsceneActive: boolean;
  cutsceneStep: number;
  score: number;
  chaptersCollected: number;
  totalChapters: number;
  seasonNumber: number;
  chaptersInSeason: number;
  chaptersPerSeason: number;
  seasonMasterpieces: number;
  totalAwardsWon: number;
  awardsOpen: boolean;
  lastAward: SeasonAwardResult | null;
  pages: number;
  salary: number;
  reputation: number;
  publisherLevel: number;
  publisherTitle: string;
  nextLevelRep: number | null;
  minArtistsRequired: number;
  aliveArtistCount: number;
  understaffed: boolean;
  unlockedShops: ShopId[];
  activeShopId: ShopId | null;
  surveyOpen: boolean;
  lastSurvey: ReaderSurveyResult | null;
  rageMeter: number;
  isScaryGoblin: boolean;
  burstEffectActive: boolean;
  cameraFov: number;
  dayLevel: number;
  shopOpen: boolean;
  rosterOpen: boolean;
  strengthLevel: number;
  strengthTitle: string;
  timeRemaining: number;
  heldItem: ItemId | null;
  heldItemName: string;
  player: { x: number; y: number; z: number };
  officeItemSpawns: Array<{ id: ItemId; x: number; z: number; available: boolean }>;
  artists: Array<{
    id: string;
    name: string;
    personality: ArtistPersonality;
    status: ArtistStatus;
    progress: number;
    affection: number;
    potential: number;
    isStar: boolean;
    needItem: ItemId;
    excuse: string;
    solutionHint: string;
  }>;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(skipCutscene?: boolean): void;
  nextCutsceneStep(): void;
  skipCutscene(): void;
  setLanguage(lang: LangCode): void;
  moveToArtist(index: number): void;
  moveToItem(itemId: ItemId): void;
  moveToShop(shopId?: ShopId): void;
  openShop(shopId?: ShopId): void;
  buyItem(itemId: ItemId): boolean;
  triggerBruteAtArtist(index: number): void;
  triggerVoluntaryBurst(
    index?: number,
    forceOutcome?: 'masterpiece' | 'affection_drop',
  ): 'masterpiece' | 'affection_drop' | null;
  triggerForcedEruption(index?: number): void;
  nurtureArtist(index: number): boolean;
  toggleStarArtist(index: number): boolean;
  recruitArtist(index: number): boolean;
  triggerReaderSurvey(): ReaderSurveyResult | null;
  dismissReaderSurvey(): void;
  triggerSeasonAwards(): SeasonAwardResult | null;
  claimSeasonAwards(): void;
  setPublisherLevelForTest(level: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          opts?: { intervalMs?: number; key?: string },
        ): () => void;
      };
      gamepad?: {
        setControls(controls: {
          dpad?: true | 'arrows' | 'wasd';
          a?: true | string | { label: string; key: string };
          b?: true | string | { label: string; key: string };
          x?: true | string | { label: string; key: string };
          y?: true | string | { label: string; key: string };
          look?: (dx: number, dy: number) => void;
          zoom?: true;
        } | null): void;
      };
    };
  }
}
