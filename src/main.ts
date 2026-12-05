import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import RAPIER from '@dimforge/rapier3d-compat';
import {
  ARTIST_ROSTER,
  CHAPTERS_PER_SEASON,
  COACH_COST,
  FULFILL_RAGE_GAIN,
  GAME_DURATION_SEC,
  IGNORE_PENALTY_FIRST_SEC,
  IGNORE_PENALTY_REPEAT_SEC,
  ITEMS,
  OFFICE_HALF_D,
  OFFICE_HALF_W,
  OUTDOOR_MAX_X,
  PERSONALITIES,
  PLAYER_SPAWN,
  RAGE_CRITICAL_THRESHOLD,
  RECRUIT_COST,
  SHOPS,
  STARTING_SALARY,
  SURVEY_COMMENTS_DOWN,
  SURVEY_COMMENTS_UP,
  SURVEY_INTERVAL_SEC,
  VOLUNTARY_BURST_MIN_RAGE,
  getNextLevelRep,
  getPublisherInfo,
  getPublisherLevelForRep,
  getShopDef,
  getUnlockedShops,
  pickQuirkyExcuse,
} from './config';
import { ArtistRig, FlameParticleSystem, GoblinRig, PaperParticleSystem, loadAllModels } from './entities';
import {
  cycleLang,
  formatMoney,
  getArtistText,
  getAwardTierInfo,
  getExcuseText,
  getItemText,
  getLang,
  getPublisherText,
  getShopText,
  getStrengthTitle,
  getSurveyComment,
  setLang,
  t,
} from './i18n';
import { loadSaveData, saveProgress, updateTouchGamepad } from './platform';
import { audio } from './audio';
import { GameUI } from './ui';
import { OfficeWorld, PLAYER_CENTER_OFFSET, buildOfficeWorld } from './world';
import type {
  ArtistDef,
  ArtistRuntime,
  AwardTierId,
  GameHandle,
  GameScreen,
  GameStateSnapshot,
  ItemId,
  LangCode,
  ReaderSurveyResult,
  SaveData,
  SeasonAwardResult,
  SeasonAwardWinner,
  ShopDef,
  ShopId,
  SurveyEntry,
} from './types';

async function bootstrap(): Promise<void> {
  const container = document.getElementById('game-container') as HTMLDivElement;
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf9ece4);
  scene.fog = new THREE.Fog(0xf9ece4, 28, 56);

  const camera = new THREE.PerspectiveCamera(52, container.clientWidth / Math.max(1, container.clientHeight), 0.1, 90);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());

  const handleResize = () => {
    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
  };
  handleResize();
  window.addEventListener('resize', handleResize);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());

  await RAPIER.init();
  const [models, saveDataInitial] = await Promise.all([loadAllModels(), loadSaveData()]);
  const saveData: SaveData = { ...saveDataInitial };
  if (saveData.lang === 'zh' || saveData.lang === 'en' || saveData.lang === 'ja') {
    setLang(saveData.lang);
  }

  const world: OfficeWorld = await buildOfficeWorld(scene, models);
  const goblin = new GoblinRig(models.goblin);
  scene.add(goblin.root);

  const paperSystem = new PaperParticleSystem();
  scene.add(paperSystem.group);

  const flameSystem = new FlameParticleSystem();
  scene.add(flameSystem.group);

  // Runtime state
  let screen: GameScreen = 'title';
  let cutsceneActive = false;
  let cutsceneStep = 0;
  let cutsceneTime = 0;
  let dayLevel = 1;
  let publisherLevel = 1;
  let reputation = 0;
  let achievedTopTier = false;
  let timeRemaining = GAME_DURATION_SEC;
  let strengthLevel = 1;
  let salary = STARTING_SALARY;
  let pages = 0;
  let score = 0;
  let rageMeter = 0;
  let eruptionTimer = 0;
  let heldItem: ItemId | null = null;
  let shopOpen = false;
  let activeShopId: ShopId = 'convenience';
  let rosterOpen = false;
  let surveyOpen = false;
  let surveyTimer = 0;
  let surveyCount = 0;
  let chaptersSinceSurvey = 0;
  let lastSurvey: ReaderSurveyResult | null = null;
  // Seasonal Manga Awards state
  let seasonNumber = 1;
  let chaptersInSeason = 0;
  let seasonMasterpieces = 0;
  let totalAwardsWon = 0;
  let awardsOpen = false;
  let lastAward: SeasonAwardResult | null = null;

  let officeShuffleTimer = 0;
  let elapsed = 0;

  let playerVelY = 0;
  let playerGrounded = true;
  let playerYaw = Math.PI;
  let playerSpeed = 0;
  let stepAudioTimer = 0;
  let camYaw = 0;
  let camPitch = 0.48;
  let camDist = 6.8;
  const DEFAULT_CAM_FOV = 52;
  let shakeTrauma = 0;
  let fireFlashAlpha = 0;

  type BurstCamKind = 'eruption' | 'burst_hit' | 'burst_fail';
  const thirdPersonCamPos = new THREE.Vector3(0, 4.5, 8.8);
  const burstCam = {
    active: false,
    kind: 'eruption' as BurstCamKind,
    elapsed: 0,
    duration: 1.5,
    blend: 0,
    intensity: 0,
    dutchAngle: 0,
    closeUpFov: 38,
    sideSign: 1,
    targetArtistPos: new THREE.Vector3(),
  };
  const tmpBurstPos = new THREE.Vector3();
  const tmpBurstLook = new THREE.Vector3();
  const tmpNormalLook = new THREE.Vector3();
  const tmpFinalLook = new THREE.Vector3();
  const tmpGoblinFocus = new THREE.Vector3();

  let moveTarget: THREE.Vector3 | null = null;
  let autoInteractOnArrive = false;
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  const assignQuirkyExcuse = (a: ArtistRuntime, level: number, preferShopChance = 0.48): void => {
    const ex = pickQuirkyExcuse(level, a.def.personality, a.activeExcuseId, preferShopChance);
    const exText = getExcuseText(ex.id);
    a.activeExcuseId = ex.id;
    a.activeExcuse = exText.excuse;
    a.activeNeedItem = ex.needItem;
    a.activeSolutionHint = exText.solutionHint;
    a.activeSolvedQuote = exText.solvedQuote;
  };

  const createArtistRuntime = (def: ArtistDef, level: number, preferShopChance = 0.45): ArtistRuntime => {
    const ex = pickQuirkyExcuse(level, def.personality, undefined, preferShopChance);
    const exText = getExcuseText(ex.id);
    return {
      def,
      status: 'excuse',
      progress: 0,
      tiedDuration: 0,
      methodUsed: null,
      speechTimer: 0,
      affection: 62,
      potential: def.basePotential,
      isStar: false,
      ignoredTimer: 0,
      ignoreWarnings: 0,
      encourageCooldown: 0,
      lastHitWork: false,
      activeNeedItem: ex.needItem,
      activeExcuseId: ex.id,
      activeExcuse: exText.excuse,
      activeSolutionHint: exText.solutionHint,
      activeSolvedQuote: exText.solvedQuote,
      potentialDeltaFlash: 0,
      potentialDeltaTimer: 0,
    };
  };

  let allArtists: ArtistRuntime[] = ARTIST_ROSTER.map((def, i) =>
    createArtistRuntime(def, 1, i === 0 ? 0.15 : 0.45),
  );
  const getActiveArtists = (): ArtistRuntime[] =>
    allArtists.filter((a) => a.def.unlockLevel <= publisherLevel);
  const getMinArtistsRequired = (): number => getPublisherInfo(publisherLevel).minArtists;
  const getMaxStars = (): number => (publisherLevel >= 3 ? 2 : 1);

  const computeHitChance = (a: ArtistRuntime): number => {
    const pCfg = PERSONALITIES[a.def.personality];
    const base = 0.06 + (a.affection / 100) * 0.46 + ((a.potential - 1) / 4) * 0.22 + pCfg.hitWorkBonus;
    const starBonus = a.isStar ? 0.16 : 0;
    const methodMod = a.methodUsed === 'voluntary' ? 0.12 : a.methodUsed === 'eruption' ? -0.2 : 0.08;
    return Math.max(0.04, Math.min(0.95, base + starBonus + methodMod));
  };

  // Input state
  const keys = new Set<string>();
  let justPressedJump = false;
  let justPressedInteract = false;
  let justPressedNurture = false;
  let justPressedBrute = false;
  let isDraggingCam = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerMovedDist = 0;

  const normalizeKey = (e: KeyboardEvent): string => {
    if (e.code === 'KeyE' || e.key.toUpperCase() === 'E') return 'KeyE';
    if (e.code === 'KeyF' || e.key.toUpperCase() === 'F') return 'KeyF';
    if (e.code === 'KeyG' || e.key.toUpperCase() === 'G') return 'KeyG';
    if (e.code === 'Space' || e.key === ' ') return 'Space';
    if (e.code === 'Enter' || e.key === 'Enter') return 'Enter';
    if (e.code === 'Escape' || e.key === 'Escape') return 'Escape';
    if (e.code === 'KeyW' || e.key.toUpperCase() === 'W') return 'KeyW';
    if (e.code === 'KeyA' || e.key.toUpperCase() === 'A') return 'KeyA';
    if (e.code === 'KeyS' || e.key.toUpperCase() === 'S') return 'KeyS';
    if (e.code === 'KeyD' || e.key.toUpperCase() === 'D') return 'KeyD';
    return e.code || e.key;
  };

  window.addEventListener('keydown', (e) => {
    const k = normalizeKey(e);
    if (!e.repeat) {
      if (cutsceneActive) {
        if (k === 'Escape') {
          skipCutscene();
          return;
        }
        if (k === 'Space' || k === 'Enter') {
          nextCutsceneStep();
          return;
        }
      }
      if (awardsOpen) {
        if (k === 'Escape' || k === 'Space' || k === 'Enter') {
          claimSeasonAwards();
          return;
        }
      }
      if (surveyOpen) {
        if (k === 'Escape' || k === 'Space' || k === 'Enter') {
          dismissReaderSurvey();
          return;
        }
      }
      if (k === 'Escape') {
        if (shopOpen) {
          closeShop();
          return;
        }
        if (rosterOpen) {
          closeRoster();
          return;
        }
      }
      if (k === 'Space') justPressedJump = true;
      if (k === 'KeyE') justPressedInteract = true;
      if (k === 'KeyG') justPressedNurture = true;
      if (k === 'KeyF') justPressedBrute = true;
    }
    keys.add(k);
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(normalizeKey(e));
  });

  canvas.addEventListener('pointerdown', (e) => {
    audio.unlockAndStartBgm();
    if (screen !== 'playing' || cutsceneActive || shopOpen || rosterOpen || surveyOpen || awardsOpen) return;
    isDraggingCam = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    pointerMovedDist = 0;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDraggingCam || screen !== 'playing' || shopOpen || rosterOpen || surveyOpen || awardsOpen) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    pointerMovedDist += Math.hypot(dx, dy);
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (pointerMovedDist > 7) {
      camYaw -= dx * 0.0065;
      camPitch = Math.max(0.22, Math.min(1.05, camPitch + dy * 0.005));
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDraggingCam) return;
    isDraggingCam = false;
    if (screen !== 'playing' || shopOpen || rosterOpen || surveyOpen || awardsOpen) return;

    if (pointerMovedDist <= 8 && e.button === 0) {
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(world.walkableMeshes, false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        const clampedX = Math.max(-OFFICE_HALF_W + 0.5, Math.min(OUTDOOR_MAX_X - 0.5, pt.x));
        const clampedZ = Math.max(-OFFICE_HALF_D + 0.5, Math.min(OFFICE_HALF_D - 0.5, pt.z));
        moveTarget = new THREE.Vector3(clampedX, 0, clampedZ);
        world.moveTargetRing.position.set(clampedX, 0.04, clampedZ);
        world.moveTargetRing.visible = true;

        const nearClickShop = world.shopNodes.some(
          (s) =>
            s.unlocked &&
            Math.hypot(clampedX - s.def.interactPos[0], clampedZ - s.def.interactPos[2]) < 2.4,
        );
        const nearClickItem = world.itemNodes.some(
          (n) => n.available && Math.hypot(clampedX - n.spawnPos.x, clampedZ - n.spawnPos.z) < 1.6,
        );
        const nearClickArtist = getActiveArtists().some(
          (a) => Math.hypot(clampedX - a.def.deskPos[0], clampedZ - a.def.deskPos[2]) < 2.1,
        );
        autoInteractOnArrive = nearClickShop || nearClickItem || nearClickArtist;
      }
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      camDist = Math.max(3.8, Math.min(11.0, camDist + e.deltaY * 0.004));
    },
    { passive: true },
  );

  function getNeededShopItems(): Set<ItemId> {
    const s = new Set<ItemId>();
    for (const a of getActiveArtists()) {
      if (a.status === 'excuse' && ITEMS[a.activeNeedItem].source === 'shop') {
        s.add(a.activeNeedItem);
      }
    }
    return s;
  }

  function applyLanguageToEverything(lang: LangCode): void {
    setLang(lang);
    saveData.lang = lang;
    void saveProgress(saveData);

    // Refresh cached localized strings on active artists
    for (const a of allArtists) {
      const exText = getExcuseText(a.activeExcuseId, lang);
      a.activeExcuse = exText.excuse;
      a.activeSolutionHint = exText.solutionHint;
      a.activeSolvedQuote = exText.solvedQuote;
    }

    world.setLanguage(lang);
    ui.applyLanguage();
    ui.setBestSummary(saveData.bestPages, saveData.bestReputation, saveData.highestPublisherLevel);
    ui.ensureWorldMarkers(getActiveArtists());

    if (cutsceneActive) ui.setCutscene(true, cutsceneStep);
    if (shopOpen) ui.renderShopItems(activeShopId, publisherLevel, salary, getNeededShopItems());
    if (rosterOpen) ui.renderRoster(getActiveArtists(), salary, getMaxStars(), getMinArtistsRequired(), computeHitChance);
    if (surveyOpen && lastSurvey) ui.renderSurvey(lastSurvey);
    if (awardsOpen && lastAward) ui.renderAwards(lastAward);
    if (screen !== 'playing') {
      ui.setScreen(screen, { publisherLevel, reputation, pages, salary, cutsceneActive });
    }
    updateTouchGamepad(
      screen === 'playing' && !cutsceneActive && !shopOpen && !rosterOpen && !surveyOpen && !awardsOpen,
      (dx, dy) => {
        camYaw -= dx * 0.007;
        camPitch = Math.max(0.22, Math.min(1.05, camPitch + dy * 0.005));
      },
    );
    updateCameraAndHUD();
  }

  function openShop(shopId?: ShopId): void {
    if (screen !== 'playing' || rosterOpen || surveyOpen || awardsOpen) return;
    const requested = shopId ?? activeShopId;
    const sDef = getShopDef(requested);
    activeShopId = publisherLevel >= sDef.unlockLevel ? sDef.id : 'convenience';
    shopOpen = true;
    moveTarget = null;
    world.moveTargetRing.visible = false;
    audio.play('button');
    ui.openShop(activeShopId, publisherLevel, salary, getNeededShopItems());
  }

  function selectShop(shopId: ShopId): void {
    const sDef = getShopDef(shopId);
    if (publisherLevel < sDef.unlockLevel) return;
    activeShopId = shopId;
    audio.play('button');
    if (shopOpen) {
      ui.renderShopItems(activeShopId, publisherLevel, salary, getNeededShopItems());
    }
  }

  function closeShop(): void {
    if (!shopOpen) return;
    shopOpen = false;
    ui.closeShop();
  }

  function openRoster(): void {
    if (screen !== 'playing' || surveyOpen || awardsOpen) return;
    closeShop();
    rosterOpen = true;
    moveTarget = null;
    world.moveTargetRing.visible = false;
    audio.play('button');
    ui.openRoster(getActiveArtists(), salary, getMaxStars(), getMinArtistsRequired(), computeHitChance);
  }

  function closeRoster(): void {
    if (!rosterOpen) return;
    rosterOpen = false;
    ui.closeRoster();
  }

  function dismissReaderSurvey(): void {
    if (!surveyOpen) return;
    surveyOpen = false;
    audio.play('button');
    ui.closeSurvey();
  }

  function triggerReaderSurvey(): ReaderSurveyResult | null {
    if (screen !== 'playing' || cutsceneActive || awardsOpen) return null;
    const alive = getActiveArtists().filter((a) => a.status !== 'left');
    if (alive.length === 0) return null;

    closeShop();
    closeRoster();

    const shuffled = [...alive];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const count = Math.min(shuffled.length, Math.max(1, Math.min(3, Math.ceil(shuffled.length * 0.65))));
    const picked = shuffled.slice(0, count);

    const entries: SurveyEntry[] = [];
    for (const a of picked) {
      const oldPot = Number(a.potential.toFixed(1));
      let goUp = Math.random() < 0.56;
      if (oldPot >= 4.9) goUp = false;
      else if (oldPot <= 1.2) goUp = true;

      const mag = goUp
        ? [0.2, 0.3, 0.4][Math.floor(Math.random() * 3)]
        : [0.2, 0.2, 0.3][Math.floor(Math.random() * 3)];
      const rawNew = goUp ? oldPot + mag : oldPot - mag;
      const newPot = Number(Math.max(1.0, Math.min(5.0, rawNew)).toFixed(1));
      const delta = Number((newPot - oldPot).toFixed(1));

      a.potential = newPot;
      a.potentialDeltaFlash = delta;
      a.potentialDeltaTimer = 9.0;

      const poolLen = delta >= 0 ? SURVEY_COMMENTS_UP.length : SURVEY_COMMENTS_DOWN.length;
      const commentIndex = Math.floor(Math.random() * poolLen);
      const comment = getSurveyComment(delta >= 0, commentIndex);
      entries.push({
        artistId: a.def.id,
        artistName: getArtistText(a.def.id).name,
        oldPotential: oldPot,
        newPotential: newPot,
        delta,
        comment,
        commentIndex,
      });

      const rigIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      if (rigIdx >= 0) {
        flameSystem.spawnSparkleBurst(
          world.artistRigs[rigIdx].getWorldAnchor(1.5),
          delta >= 0 ? 0x69db7c : 0xff8787,
          14,
        );
      }
    }

    surveyCount += 1;
    surveyTimer = 0;
    chaptersSinceSurvey = 0;
    const result: ReaderSurveyResult = {
      surveyNumber: surveyCount,
      entries,
    };
    lastSurvey = result;
    surveyOpen = true;
    moveTarget = null;
    world.moveTargetRing.visible = false;
    audio.play('powerup');
    ui.openSurvey(result);
    return result;
  }

  function triggerSeasonAwards(): SeasonAwardResult | null {
    if (screen !== 'playing' || cutsceneActive) return null;
    const active = getActiveArtists();
    const alive = active.filter((a) => a.status !== 'left');
    const pool = alive.length > 0 ? alive : active;
    if (pool.length === 0) return null;

    closeShop();
    closeRoster();
    if (surveyOpen) {
      surveyOpen = false;
      ui.closeSurvey();
    }

    const avgAffection = pool.reduce((sum, a) => sum + a.affection, 0) / pool.length;
    const maxAffection = Math.max(...pool.map((a) => a.affection));
    const awardScore = Math.round(
      publisherLevel * 22 + avgAffection * 0.55 + maxAffection * 0.25 + seasonMasterpieces * 18,
    );

    let tierIndex = 0;
    let tierId: AwardTierId = 'rookie';
    if (awardScore >= 155) {
      tierIndex = 3;
      tierId = 'legend';
    } else if (awardScore >= 120) {
      tierIndex = 2;
      tierId = 'gold';
    } else if (awardScore >= 85) {
      tierIndex = 1;
      tierId = 'buzz';
    }

    const basePrizeByTier = [120, 220, 360, 550];
    const levelMultByTier = [30, 45, 60, 80];
    const repByTier = [30, 55, 85, 120];

    const prizeMoney =
      basePrizeByTier[tierIndex] +
      publisherLevel * levelMultByTier[tierIndex] +
      seasonMasterpieces * 50;
    const repBonus = repByTier[tierIndex] + seasonMasterpieces * 12;

    // Pick top 1-2 winning artists ranked by affection + potential + star status
    const ranked = [...pool].sort((a, b) => {
      const scoreA = a.affection + a.potential * 12 + (a.isStar ? 18 : 0);
      const scoreB = b.affection + b.potential * 12 + (b.isStar ? 18 : 0);
      return scoreB - scoreA;
    });
    const winnerCount = pool.length >= 3 ? 2 : 1;
    const winners: SeasonAwardWinner[] = ranked.slice(0, winnerCount).map((a) => {
      const aText = getArtistText(a.def.id);
      return {
        artistId: a.def.id,
        artistName: aText.name,
        mangaTitle: aText.mangaTitle,
        affection: Math.round(a.affection),
        potential: Number(a.potential.toFixed(1)),
        isStar: a.isStar,
      };
    });

    const result: SeasonAwardResult = {
      seasonNumber,
      tierId,
      tierIndex,
      score: awardScore,
      publisherLevel,
      avgAffection: Number(avgAffection.toFixed(1)),
      maxAffection: Math.round(maxAffection),
      masterpiecesCount: seasonMasterpieces,
      prizeMoney,
      repBonus,
      winners,
      claimed: false,
    };

    lastAward = result;
    awardsOpen = true;
    moveTarget = null;
    world.moveTargetRing.visible = false;

    audio.play('win');
    audio.play('powerup');
    for (const w of winners) {
      const rigIdx = ARTIST_ROSTER.findIndex((d) => d.id === w.artistId);
      if (rigIdx >= 0) {
        flameSystem.spawnSparkleBurst(world.artistRigs[rigIdx].getWorldAnchor(1.6), 0xffd43b, 26);
      }
    }
    ui.showImpact(t('awardsImpact'), 'hit');
    ui.openAwards(result);
    return result;
  }

  function claimSeasonAwards(): void {
    if (!awardsOpen || !lastAward) return;
    const award = lastAward;
    awardsOpen = false;
    ui.closeAwards();

    if (!award.claimed) {
      award.claimed = true;
      salary += award.prizeMoney;
      reputation += award.repBonus;
      score += award.prizeMoney * 2 + award.repBonus * 6;
      totalAwardsWon += 1;
      seasonNumber += 1;
      chaptersInSeason = 0;
      seasonMasterpieces = 0;
      world.setAwardsWon(totalAwardsWon);

      audio.play('buy');
      const tier = getAwardTierInfo(award.tierIndex);
      ui.showToast(
        t('awardsToast', {
          season: award.seasonNumber,
          tier: tier.name,
          money: formatMoney(award.prizeMoney),
          rep: award.repBonus,
        }),
      );
      checkPublisherExpansion();
    }
  }

  function buyItem(id: ItemId): boolean {
    const def = ITEMS[id];
    if (!def || def.source !== 'shop') return false;
    const shopDef = def.shopId ? getShopDef(def.shopId) : SHOPS[0];
    if (publisherLevel < shopDef.unlockLevel) {
      audio.play('excuse');
      ui.showToast(t('toastShopLocked', { name: getShopText(shopDef.id).name, lv: shopDef.unlockLevel }));
      return false;
    }
    if (salary < def.price) {
      audio.play('excuse');
      ui.showToast(t('toastNotEnoughMoney', { diff: formatMoney(def.price - salary) }));
      return false;
    }
    salary -= def.price;
    setGoblinHeld(id);
    audio.play('buy');
    ui.showToast(t('toastBuySuccess', { emoji: def.emoji, name: getItemText(id).name }));
    closeShop();
    return true;
  }

  function toggleStarArtist(index: number): boolean {
    const active = getActiveArtists();
    const a = active[index];
    if (!a || a.status === 'left') return false;
    if (a.isStar) {
      a.isStar = false;
      audio.play('button');
    } else {
      const currentStars = active.filter((art) => art.isStar && art.status !== 'left').length;
      if (currentStars >= getMaxStars()) {
        const firstStar = active.find((art) => art.isStar);
        if (firstStar) firstStar.isStar = false;
      }
      a.isStar = true;
      audio.play('powerup');
      ui.showImpact(t('impactStar'), 'hit');
      ui.showToast(t('toastStar', { name: getArtistText(a.def.id).name }));
    }
    if (rosterOpen) ui.renderRoster(getActiveArtists(), salary, getMaxStars(), getMinArtistsRequired(), computeHitChance);
    return true;
  }

  function coachArtistByIndex(index: number): boolean {
    const active = getActiveArtists();
    const a = active[index];
    if (!a || a.status === 'left') return false;
    if (salary < COACH_COST) {
      audio.play('excuse');
      ui.showToast(t('toastCoachNoMoney', { cost: formatMoney(COACH_COST) }));
      return false;
    }
    salary -= COACH_COST;
    const pCfg = PERSONALITIES[a.def.personality];
    const affGain = pCfg.nurtureAffectionGain + (a.isStar ? 4 : 0) + 4;
    a.affection = Math.min(100, a.affection + affGain);
    a.potential = Math.min(5, Number((a.potential + 0.5).toFixed(2)));
    rageMeter = Math.max(0, rageMeter - 12);
    const rigIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
    if (rigIdx >= 0) {
      flameSystem.spawnSparkleBurst(world.artistRigs[rigIdx].getWorldAnchor(1.4), 0xff8ec6, 16);
    }
    audio.play('powerup');
    ui.showToast(t('toastCoachOk', { name: getArtistText(a.def.id).name, aff: affGain, pot: a.potential.toFixed(1) }));
    if (rosterOpen) ui.renderRoster(getActiveArtists(), salary, getMaxStars(), getMinArtistsRequired(), computeHitChance);
    return true;
  }

  function recruitArtistByIndex(index: number): boolean {
    const active = getActiveArtists();
    const a = active[index];
    if (!a || a.status !== 'left') return false;

    const aliveCount = active.filter((art) => art.status !== 'left').length;
    const understaffed = aliveCount < getMinArtistsRequired();
    const isEmergencyFree = understaffed && salary < RECRUIT_COST;

    if (!isEmergencyFree && salary < RECRUIT_COST) {
      audio.play('excuse');
      ui.showToast(t('toastRecruitNoMoney', { cost: formatMoney(RECRUIT_COST) }));
      return false;
    }
    if (!isEmergencyFree) {
      salary -= RECRUIT_COST;
    }

    const fresh = createArtistRuntime(a.def, publisherLevel, 0.45);
    fresh.affection = 65;
    fresh.potential = Math.min(5, a.def.basePotential + 0.2);
    const masterIdx = allArtists.findIndex((x) => x.def.id === a.def.id);
    if (masterIdx >= 0) {
      allArtists[masterIdx] = fresh;
    }
    audio.play('powerup');
    ui.showImpact(t('impactRecruit'), 'levelup');
    const aName = getArtistText(a.def.id).name;
    ui.showToast(isEmergencyFree ? t('toastRecruitFree', { name: aName }) : t('toastRecruitPaid', { name: aName }));
    ui.ensureWorldMarkers(getActiveArtists());
    if (rosterOpen) ui.renderRoster(getActiveArtists(), salary, getMaxStars(), getMinArtistsRequired(), computeHitChance);
    return true;
  }

  function urgentRecruitFirstVacant(): boolean {
    const active = getActiveArtists();
    const vacantIdx = active.findIndex((a) => a.status === 'left');
    if (vacantIdx < 0) return false;
    return recruitArtistByIndex(vacantIdx);
  }

  const ui = new GameUI({
    onStart: () => startNewRun(),
    onCutsceneNext: () => nextCutsceneStep(),
    onCutsceneSkip: () => skipCutscene(),
    onNextDay: () => continueEndlessFromVictory(),
    onRetry: () => startNewRun(),
    onResume: () => resumeGame(),
    onTogglePause: () => {
      audio.unlockAndStartBgm();
      audio.play('button');
      if (screen === 'playing' && !cutsceneActive && !awardsOpen) pauseGame();
      else if (screen === 'paused') resumeGame();
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      ui.setMuted(muted);
      if (!muted) audio.play('button');
    },
    onCycleLang: () => {
      audio.unlockAndStartBgm();
      audio.play('button');
      const next = cycleLang();
      applyLanguageToEverything(next);
    },
    onInteract: () => {
      audio.unlockAndStartBgm();
      justPressedInteract = true;
    },
    onNurture: () => {
      audio.unlockAndStartBgm();
      justPressedNurture = true;
    },
    onBrute: () => {
      audio.unlockAndStartBgm();
      justPressedBrute = true;
    },
    onJump: () => {
      audio.unlockAndStartBgm();
      justPressedJump = true;
    },
    onBuyItem: (id) => {
      audio.unlockAndStartBgm();
      buyItem(id);
    },
    onSelectShop: (shopId) => {
      audio.unlockAndStartBgm();
      selectShop(shopId);
    },
    onCloseShop: () => {
      audio.play('button');
      closeShop();
    },
    onOpenRoster: () => {
      audio.unlockAndStartBgm();
      if (rosterOpen) closeRoster();
      else openRoster();
    },
    onCloseRoster: () => {
      audio.play('button');
      closeRoster();
    },
    onToggleStar: (idx) => toggleStarArtist(idx),
    onCoachArtist: (idx) => coachArtistByIndex(idx),
    onRecruitArtist: (idx) => recruitArtistByIndex(idx),
    onUrgentRecruit: () => {
      audio.unlockAndStartBgm();
      urgentRecruitFirstVacant();
    },
    onCloseSurvey: () => dismissReaderSurvey(),
    onClaimAwards: () => claimSeasonAwards(),
    onFocusArtist: (idx) => {
      audio.unlockAndStartBgm();
      audio.play('button');
      const active = getActiveArtists();
      const target = active[idx];
      if (!target) return;
      if (target.status === 'left') {
        openRoster();
        return;
      }
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === target.def.id);
      if (masterIdx < 0) return;
      const ip = world.artistRigs[masterIdx].getInteractWorldPos();
      moveTarget = new THREE.Vector3(ip.x, 0, ip.z);
      world.moveTargetRing.position.set(ip.x, 0.05, ip.z);
      world.moveTargetRing.visible = true;
      target.speechTimer = 3.0;
    },
  });

  ui.ensureWorldMarkers(getActiveArtists());
  ui.setBestSummary(saveData.bestPages, saveData.bestReputation, saveData.highestPublisherLevel);

  const syncScreenUI = () => {
    ui.setScreen(screen, {
      publisherLevel,
      reputation,
      pages,
      salary,
      cutsceneActive,
    });
    ui.setCutscene(cutsceneActive, cutsceneStep);
    updateTouchGamepad(
      screen === 'playing' && !cutsceneActive && !shopOpen && !rosterOpen && !surveyOpen && !awardsOpen,
      (dx, dy) => {
        camYaw -= dx * 0.007;
        camPitch = Math.max(0.22, Math.min(1.05, camPitch + dy * 0.005));
      },
    );
  };

  function resetBurstEffects(): void {
    burstCam.active = false;
    burstCam.elapsed = 0;
    burstCam.blend = 0;
    burstCam.intensity = 0;
    if (camera.fov !== DEFAULT_CAM_FOV) {
      camera.fov = DEFAULT_CAM_FOV;
      camera.updateProjectionMatrix();
    }
    camera.up.set(0, 1, 0);
    ui.clearBurstFocus();
  }

  function startBurstCamera(kind: BurstCamKind, artistPos: THREE.Vector3, duration: number): void {
    const p = goblin.root.position;
    const rightX = Math.cos(playerYaw);
    const rightZ = -Math.sin(playerYaw);
    // Swing camera toward the open office center so walls/corners never obstruct
    const toCenterDot = -p.x * rightX + -p.z * rightZ;
    burstCam.active = true;
    burstCam.kind = kind;
    burstCam.elapsed = 0;
    burstCam.duration = duration;
    burstCam.blend = 0.08;
    burstCam.intensity = 1.0;
    burstCam.sideSign = toCenterDot >= 0 ? 1 : -1;
    burstCam.dutchAngle = (kind === 'burst_hit' ? -0.11 : 0.125) * burstCam.sideSign;
    burstCam.closeUpFov = kind === 'eruption' ? 40 : 42;
    burstCam.targetArtistPos.copy(artistPos);
  }

  function snapThirdPersonCamera(): void {
    const p = goblin.root.position;
    const horiz = Math.cos(camPitch) * camDist;
    const vert = Math.sin(camPitch) * camDist + 1.05;
    thirdPersonCamPos.set(
      p.x + Math.sin(camYaw) * horiz,
      p.y + vert,
      p.z + Math.cos(camYaw) * horiz,
    );
  }

  function finishCutscene(showIntroToast = true): void {
    if (!cutsceneActive) return;
    cutsceneActive = false;
    cutsceneStep = 0;
    world.teleportPlayer(PLAYER_SPAWN[0], PLAYER_SPAWN[1], PLAYER_SPAWN[2]);
    goblin.root.position.set(PLAYER_SPAWN[0], 0, PLAYER_SPAWN[2]);
    playerYaw = Math.PI;
    camYaw = 0;
    camPitch = 0.48;
    resetBurstEffects();
    snapThirdPersonCamera();
    ui.setCutscene(false, 0);
    syncScreenUI();
    if (showIntroToast) {
      ui.showImpact(t('impactStart'), 'levelup');
      ui.showToast(t('toastIntro'));
    }
  }

  function nextCutsceneStep(): void {
    if (!cutsceneActive) return;
    audio.unlockAndStartBgm();
    audio.play('button');
    if (cutsceneStep < 2) {
      cutsceneStep += 1;
      cutsceneTime = 0;
      if (cutsceneStep === 2) {
        goblin.triggerFlex();
        flameSystem.spawnSparkleBurst(goblin.root.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xffd43b, 18);
      }
      ui.setCutscene(true, cutsceneStep);
    } else {
      finishCutscene(true);
    }
  }

  function skipCutscene(): void {
    if (!cutsceneActive) return;
    audio.unlockAndStartBgm();
    audio.play('button');
    finishCutscene(true);
  }

  function startNewRun(skipIntro = false): void {
    audio.unlockAndStartBgm();
    audio.play('button');
    dayLevel = 1;
    publisherLevel = 1;
    reputation = 0;
    achievedTopTier = false;
    strengthLevel = 1;
    salary = STARTING_SALARY;
    pages = 0;
    score = 0;
    rageMeter = 0;
    eruptionTimer = 0;
    screen = 'playing';
    shopOpen = false;
    activeShopId = 'convenience';
    rosterOpen = false;
    surveyOpen = false;
    surveyTimer = 0;
    surveyCount = 0;
    chaptersSinceSurvey = 0;
    lastSurvey = null;
    seasonNumber = 1;
    chaptersInSeason = 0;
    seasonMasterpieces = 0;
    totalAwardsWon = 0;
    awardsOpen = false;
    lastAward = null;
    officeShuffleTimer = 0;
    ui.closeShop();
    ui.closeRoster();
    ui.closeSurvey();
    ui.closeAwards();
    timeRemaining = GAME_DURATION_SEC;

    heldItem = null;
    moveTarget = null;
    world.moveTargetRing.visible = false;
    playerVelY = 0;
    playerGrounded = true;
    playerYaw = -Math.PI * 0.55;
    camYaw = 0;
    camPitch = 0.48;
    shakeTrauma = 0;
    fireFlashAlpha = 0;
    ui.setFireVignette(0, 0);
    resetBurstEffects();

    world.resetItems();
    world.setPublisherLevel(1);
    world.setAwardsWon(0);
    goblin.setHeldItem(null);
    goblin.setRageExpression(false);
    goblin.applyStrengthImmediate(1);

    allArtists = ARTIST_ROSTER.map((def, i) => createArtistRuntime(def, 1, i === 0 ? 0.15 : 0.45));
    allArtists[0].isStar = true;
    ui.ensureWorldMarkers(getActiveArtists());

    if (skipIntro) {
      cutsceneActive = false;
      cutsceneStep = 0;
      playerYaw = Math.PI;
      world.teleportPlayer(PLAYER_SPAWN[0], PLAYER_SPAWN[1], PLAYER_SPAWN[2]);
      goblin.root.position.set(PLAYER_SPAWN[0], 0, PLAYER_SPAWN[2]);
      snapThirdPersonCamera();
      ui.setCutscene(false, 0);
      ui.showToast(t('toastSkipIntro'));
    } else {
      cutsceneActive = true;
      cutsceneStep = 0;
      cutsceneTime = 0;
      world.teleportPlayer(6.2, 0, 1.6);
      goblin.root.position.set(6.2, 0, 1.6);
      goblin.triggerFlex();
    }
    syncScreenUI();
  }

  function continueEndlessFromVictory(): void {
    if (screen !== 'victory') return;
    audio.play('button');
    screen = 'playing';
    advanceToNextIssue();
    syncScreenUI();
  }

  function pauseGame(): void {
    if (screen !== 'playing') return;
    closeShop();
    closeRoster();
    if (surveyOpen) {
      surveyOpen = false;
      ui.closeSurvey();
    }
    if (awardsOpen) {
      awardsOpen = false;
      ui.closeAwards();
    }
    resetBurstEffects();
    screen = 'paused';
    syncScreenUI();
  }

  function resumeGame(): void {
    if (screen !== 'paused') return;
    audio.play('button');
    screen = 'playing';
    syncScreenUI();
  }

  function finishRun(won: boolean): void {
    cutsceneActive = false;
    ui.setCutscene(false, 0);
    closeShop();
    closeRoster();
    if (surveyOpen) {
      surveyOpen = false;
      ui.closeSurvey();
    }
    if (awardsOpen) {
      awardsOpen = false;
      ui.closeAwards();
    }
    resetBurstEffects();
    screen = won ? 'victory' : 'gameover';
    audio.play(won ? 'win' : 'lose');
    const clearSec = GAME_DURATION_SEC - timeRemaining;
    if (pages > saveData.bestPages) saveData.bestPages = pages;
    if (reputation > saveData.bestReputation) saveData.bestReputation = reputation;
    if (publisherLevel > saveData.highestPublisherLevel) {
      saveData.highestPublisherLevel = publisherLevel;
    }
    if (won) {
      saveData.clears += 1;
      if (saveData.fastestClearSec === null || clearSec < saveData.fastestClearSec) {
        saveData.fastestClearSec = clearSec;
      }
    }
    void saveProgress(saveData);
    ui.setBestSummary(saveData.bestPages, saveData.bestReputation, saveData.highestPublisherLevel);
    syncScreenUI();
  }

  function setGoblinHeld(id: ItemId | null): void {
    heldItem = id;
    goblin.setHeldItem(id ? models.items[id] : null);
  }

  function applyPublisherLevel(newLevel: number, announce = true): void {
    const prevLevel = publisherLevel;
    publisherLevel = Math.max(1, Math.min(5, newLevel));
    strengthLevel = Math.min(5, publisherLevel);
    goblin.applyStrengthImmediate(strengthLevel);
    world.setPublisherLevel(publisherLevel);

    for (const a of allArtists) {
      if (a.def.unlockLevel > prevLevel && a.def.unlockLevel <= publisherLevel) {
        a.status = 'excuse';
        a.progress = 0;
        a.ignoredTimer = 0;
        assignQuirkyExcuse(a, publisherLevel, 0.55);
      }
    }
    ui.ensureWorldMarkers(getActiveArtists());

    if (announce && publisherLevel > prevLevel) {
      audio.play('powerup');
      const info = getPublisherInfo(publisherLevel);
      const pText = getPublisherText(publisherLevel);
      const newlyUnlockedShops = SHOPS.filter((s) => s.unlockLevel > prevLevel && s.unlockLevel <= publisherLevel);
      const shopMsg =
        newlyUnlockedShops.length > 0
          ? t('toastExpandShops', {
              list: newlyUnlockedShops.map((s) => `${s.emoji}${getShopText(s.id).name}`).join(' / '),
            })
          : '';
      ui.showImpact(t('impactExpand', { name: pText.name }), 'levelup');
      ui.showToast(t('toastExpand', { badge: pText.badge, min: info.minArtists, shops: shopMsg }));
    }
  }

  function checkPublisherExpansion(): void {
    const newLevel = getPublisherLevelForRep(reputation);
    if (newLevel > publisherLevel) {
      applyPublisherLevel(newLevel, true);

      if (publisherLevel >= 5 && !achievedTopTier) {
        achievedTopTier = true;
        score += 1000 + Math.round(timeRemaining * 5);
        finishRun(true);
      }
    }
  }

  function advanceToNextIssue(): void {
    dayLevel += 1;
    timeRemaining = Math.min(GAME_DURATION_SEC, timeRemaining + 100);
    world.randomizeAllOfficeItems();
    for (const a of allArtists) {
      if (a.status === 'left') continue;
      a.status = 'excuse';
      a.progress = 0;
      a.tiedDuration = 0;
      a.methodUsed = null;
      a.ignoredTimer = 0;
      a.ignoreWarnings = 0;
      a.lastHitWork = false;
      assignQuirkyExcuse(a, publisherLevel, 0.52);
    }
    ui.ensureWorldMarkers(getActiveArtists());
    ui.showImpact(t('impactNextIssue', { day: dayLevel }), 'normal');
    ui.showToast(t('toastNextIssue', { day: dayLevel }));
  }

  function completeArtistChapter(a: ArtistRuntime, rig: ArtistRig, forceHit?: boolean): void {
    a.status = 'done';
    a.progress = 100;

    const hitProb = computeHitChance(a);
    const isHit = forceHit !== undefined ? forceHit : Math.random() < hitProb;
    a.lastHitWork = isHit;

    const pageGain = Math.round(a.def.pagesReward * (isHit ? 1.8 : 1.0));
    const repGain = Math.round(a.def.repReward * (isHit ? 2.0 : 1.0) * (a.isStar ? 1.2 : 1.0));
    const earnedSalary = Math.round(
      (a.def.salaryReward + (a.methodUsed === 'item' ? 30 : a.methodUsed === 'voluntary' ? 50 : 0)) *
        (isHit ? 1.6 : 1.0),
    );

    pages += pageGain;
    reputation += repGain;
    salary += earnedSalary;
    score += pageGain * 10 + repGain * 4;
    chaptersSinceSurvey += 1;
    chaptersInSeason += 1;
    if (isHit) seasonMasterpieces += 1;

    audio.play('complete');
    paperSystem.spawnBurst(rig.getPaperSpawnWorldPos(), isHit ? 16 : 8);
    const aName = getArtistText(a.def.id).name;
    if (isHit) {
      flameSystem.spawnSparkleBurst(rig.getWorldAnchor(1.5), 0xffd43b, 26);
      if (forceHit === undefined) {
        ui.showImpact(t('impactHit'), 'hit');
        ui.showToast(t('toastHit', { name: aName, rep: repGain, money: formatMoney(earnedSalary) }));
      }
    } else {
      ui.showToast(t('toastDone', { name: aName, rep: repGain, money: formatMoney(earnedSalary) }));
    }

    checkPublisherExpansion();
    if (screen !== 'playing') return;

    const seasonReady = chaptersInSeason >= CHAPTERS_PER_SEASON;
    const remaining = getActiveArtists().filter((art) => art.status !== 'left');
    if (remaining.length > 0 && remaining.every((art) => art.status === 'done')) {
      reputation += 25;
      salary += 50;
      checkPublisherExpansion();
      if (screen !== 'playing') return;
      advanceToNextIssue();
      if (seasonReady) {
        triggerSeasonAwards();
      } else {
        triggerReaderSurvey();
      }
      return;
    }

    if (seasonReady) {
      triggerSeasonAwards();
      return;
    }

    if (chaptersSinceSurvey >= 2 && surveyTimer >= 16) {
      triggerReaderSurvey();
    }
  }

  function checkMinimumArtistsWarning(): void {
    const aliveCount = getActiveArtists().filter((art) => art.status !== 'left').length;
    const minReq = getMinArtistsRequired();
    if (aliveCount < minReq) {
      ui.showToast(t('toastUnderstaffed', { lv: publisherLevel, min: minReq, alive: aliveCount }));
    }
  }

  function applyAffectionDelta(a: ArtistRuntime, delta: number, reasonKey: string): void {
    if (a.status === 'left') return;
    a.affection = Math.max(0, Math.min(100, a.affection + delta));
    if (a.affection <= 0) {
      a.status = 'left';
      a.isStar = false;
      a.progress = 0;
      audio.play('lose');
      ui.showImpact(t('impactLeft'), 'rage');
      ui.showToast(t('toastLeft', { name: getArtistText(a.def.id).name, reason: t(reasonKey) }));
      checkMinimumArtistsWarning();
    }
  }

  function findNearbyTargets(): {
    nearShop: ShopDef | null;
    nearItem: typeof world.itemNodes[number] | null;
    nearArtist: { runtime: ArtistRuntime; rig: ArtistRig; dist: number; rosterIndex: number } | null;
  } {
    const p = world.playerBody.translation();

    let nearShop: ShopDef | null = null;
    let bestShopDist = 2.35;
    for (const s of world.shopNodes) {
      if (!s.unlocked) continue;
      const d = Math.hypot(p.x - s.def.interactPos[0], p.z - s.def.interactPos[2]);
      if (d < bestShopDist) {
        bestShopDist = d;
        nearShop = s.def;
      }
    }

    let nearItem: typeof world.itemNodes[number] | null = null;
    let bestItemDist = 1.85;
    for (const item of world.itemNodes) {
      if (!item.available) continue;
      const d = Math.hypot(p.x - item.spawnPos.x, p.z - item.spawnPos.z);
      if (d < bestItemDist) {
        bestItemDist = d;
        nearItem = item;
      }
    }

    let nearArtist: { runtime: ArtistRuntime; rig: ArtistRig; dist: number; rosterIndex: number } | null = null;
    let bestArtistDist = 2.55;
    const active = getActiveArtists();
    for (let i = 0; i < active.length; i++) {
      const a = active[i];
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      const rig = world.artistRigs[masterIdx];
      const ip = rig.getInteractWorldPos();
      const d = Math.hypot(p.x - ip.x, p.z - ip.z);
      const dDesk = Math.hypot(p.x - a.def.deskPos[0], p.z - a.def.deskPos[2]);
      const minD = Math.min(d, dDesk);
      if (minD < bestArtistDist) {
        bestArtistDist = minD;
        nearArtist = { runtime: a, rig, dist: minD, rosterIndex: i };
      }
    }

    return { nearShop, nearItem, nearArtist };
  }

  function fulfillArtistRequest(a: ArtistRuntime, rig: ArtistRig): void {
    a.status = 'tied';
    a.methodUsed = 'item';
    a.ignoredTimer = 0;
    a.progress = Math.max(a.progress, 10);

    const pCfg = PERSONALITIES[a.def.personality];
    const affGain = 12 + (a.isStar ? 4 : 0) + (pCfg.id === 'sensitive' ? 3 : 0);
    a.affection = Math.min(100, a.affection + affGain);

    const rageGain = Math.round(FULFILL_RAGE_GAIN * pCfg.rageGainMult);
    rageMeter = Math.min(100, rageMeter + rageGain);

    audio.play('tieup');
    flameSystem.spawnSparkleBurst(rig.getWorldAnchor(1.4), 0x6be6b6, 14);

    if (rageMeter >= 100) {
      triggerNaturalEruption(a);
    } else {
      ui.showImpact(t('impactFulfill'), 'normal');
      ui.showToast(t('toastFulfill', { name: getArtistText(a.def.id).name, aff: affGain, rage: rageGain }));
    }
  }

  function triggerNaturalEruption(targetArtist?: ArtistRuntime, targetIdx?: number): void {
    const active = getActiveArtists().filter((a) => a.status !== 'left');
    if (active.length === 0) return;

    const p = world.playerBody.translation();
    let chosen: ArtistRuntime | null = null;
    if (targetArtist && targetArtist.status !== 'left') {
      chosen = targetArtist;
    } else if (targetIdx !== undefined && active[targetIdx]) {
      chosen = active[targetIdx];
    } else {
      let bestDist = Infinity;
      for (const a of active) {
        const d = Math.hypot(p.x - a.def.deskPos[0], p.z - a.def.deskPos[2]);
        if (d < bestDist) {
          bestDist = d;
          chosen = a;
        }
      }
    }

    if (!chosen) return;
    const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === chosen!.def.id);
    const rig = world.artistRigs[masterIdx];
    const interactPos = rig.getInteractWorldPos();
    world.teleportPlayer(interactPos.x, 0, interactPos.z);
    moveTarget = null;
    world.moveTargetRing.visible = false;

    const artistAnchor = rig.getWorldAnchor(1.0);
    playerYaw = Math.atan2(chosen.def.deskPos[0] - interactPos.x, chosen.def.deskPos[2] - interactPos.z);
    goblin.root.position.set(interactPos.x, 0, interactPos.z);
    goblin.root.rotation.y = playerYaw;

    rageMeter = 100;
    eruptionTimer = 1.55;

    goblin.setRageExpression(true);
    goblin.triggerBruteSlam();
    audio.play('fire');
    audio.play('lose');
    flameSystem.spawnBruteBurst(rig.getWorldAnchor(0.5), goblin.root.position.clone());
    shakeTrauma = 1.0;
    fireFlashAlpha = 0.95;
    startBurstCamera('eruption', artistAnchor, 1.65);

    chosen.status = 'left';
    chosen.isStar = false;
    chosen.progress = 0;
    chosen.affection = 0;
    chosen.methodUsed = 'eruption';

    ui.showImpact(t('impactEruption'), 'rage', {
      kicker: t('burstKickerEruption'),
      sfx: t('burstSfxEruption'),
      mega: true,
      durationMs: 1650,
    });
    ui.showToast(t('toastEruption', { name: getArtistText(chosen.def.id).name }));
    checkMinimumArtistsWarning();
  }

  function triggerVoluntaryBurst(
    a: ArtistRuntime,
    rig: ArtistRig,
    forceOutcome?: 'masterpiece' | 'affection_drop',
  ): 'masterpiece' | 'affection_drop' | null {
    if (a.status === 'left' || a.status === 'done') {
      ui.showToast(t('toastBurstInvalid'));
      return null;
    }
    if (rageMeter < VOLUNTARY_BURST_MIN_RAGE) {
      ui.showToast(t('toastBurstNeedRage', { min: VOLUNTARY_BURST_MIN_RAGE }));
      return null;
    }

    const curPos = world.playerBody.translation();
    const artistAnchor = rig.getWorldAnchor(1.0);
    playerYaw = Math.atan2(a.def.deskPos[0] - curPos.x, a.def.deskPos[2] - curPos.z);
    goblin.root.position.set(curPos.x, curPos.y - PLAYER_CENTER_OFFSET, curPos.z);
    goblin.root.rotation.y = playerYaw;
    moveTarget = null;
    world.moveTargetRing.visible = false;

    rageMeter = 0;
    eruptionTimer = 1.05;
    goblin.setRageExpression(true);
    goblin.triggerBruteSlam();
    shakeTrauma = 0.85;

    const aName = getArtistText(a.def.id).name;
    const isMasterpiece = forceOutcome ? forceOutcome === 'masterpiece' : Math.random() < 0.5;
    startBurstCamera(isMasterpiece ? 'burst_hit' : 'burst_fail', artistAnchor, 1.2);

    if (isMasterpiece) {
      a.methodUsed = 'voluntary';
      a.ignoredTimer = 0;
      audio.play('powerup');
      fireFlashAlpha = 0.45;
      flameSystem.spawnSparkleBurst(rig.getWorldAnchor(1.3), 0xffd43b, 18);
      ui.showImpact(t('impactBurstHit'), 'hit', {
        kicker: t('burstKickerSelective'),
        sfx: t('burstSfxSelectiveHit'),
        mega: true,
        durationMs: 1450,
      });
      ui.showToast(t('toastBurstHit', { name: aName }));
      completeArtistChapter(a, rig, true);
      return 'masterpiece';
    } else {
      audio.play('fire');
      audio.play('excuse');
      flameSystem.spawnBruteBurst(rig.getWorldAnchor(0.5), goblin.root.position.clone());
      fireFlashAlpha = 0.72;
      const pCfg = PERSONALITIES[a.def.personality];
      const drop = Math.max(22, pCfg.burstAffectionLoss + 6);
      ui.showImpact(t('impactBurstFail'), 'rage', {
        kicker: t('burstKickerSelective'),
        sfx: t('burstSfxSelectiveFail'),
        mega: true,
        durationMs: 1450,
      });
      ui.showToast(t('toastBurstFail', { name: aName, drop }));
      applyAffectionDelta(a, -drop, 'reasonBurstFail');
      return 'affection_drop';
    }
  }

  function nurtureArtistDirect(a: ArtistRuntime, rig: ArtistRig): boolean {
    if (a.status === 'left') return false;
    const aName = getArtistText(a.def.id).name;
    if (a.encourageCooldown > 0) {
      ui.showToast(t('toastNurtureCd', { sec: Math.ceil(a.encourageCooldown), name: aName }));
      return false;
    }
    const pCfg = PERSONALITIES[a.def.personality];
    const affGain = pCfg.nurtureAffectionGain + (a.isStar ? 4 : 0);
    a.affection = Math.min(100, a.affection + affGain);
    a.potential = Math.min(5, Number((a.potential + (a.isStar ? 0.35 : 0.25)).toFixed(2)));
    a.ignoredTimer = Math.max(0, a.ignoredTimer - 10);
    a.encourageCooldown = 7.0;
    rageMeter = Math.max(0, rageMeter - 10);

    audio.play('powerup');
    flameSystem.spawnSparkleBurst(rig.getWorldAnchor(1.4), 0xff8ec6, 15);
    ui.showImpact(t('impactNurture'), 'hit');
    ui.showToast(t('toastNurtureOk', { name: aName, aff: affGain, pot: a.potential.toFixed(1) }));
    return true;
  }

  function handleActions(): void {
    if (cutsceneActive || shopOpen || rosterOpen || surveyOpen || awardsOpen || eruptionTimer > 0) {
      justPressedInteract = false;
      justPressedNurture = false;
      justPressedBrute = false;
      return;
    }

    const { nearShop, nearItem, nearArtist } = findNearbyTargets();

    if (justPressedInteract) {
      justPressedInteract = false;
      if (nearShop) {
        openShop(nearShop.id);
        return;
      }

      if (nearArtist) {
        const a = nearArtist.runtime;
        const aName = getArtistText(a.def.id).name;
        if (a.status === 'left') {
          recruitArtistByIndex(nearArtist.rosterIndex);
          return;
        }
        if (a.status === 'excuse') {
          if (heldItem === a.activeNeedItem) {
            setGoblinHeld(null);
            fulfillArtistRequest(a, nearArtist.rig);
            return;
          } else if (heldItem && ITEMS[heldItem].source === 'shop') {
            const gift = ITEMS[heldItem];
            const giftName = getItemText(heldItem).name;
            setGoblinHeld(null);
            a.affection = Math.min(100, a.affection + 18);
            a.potential = Math.min(5, Number((a.potential + 0.3).toFixed(2)));
            rageMeter = Math.max(0, rageMeter - 10);
            audio.play('powerup');
            flameSystem.spawnSparkleBurst(nearArtist.rig.getWorldAnchor(1.4), 0xffd43b, 14);
            ui.showToast(t('toastGiftOk', { emoji: gift.emoji, item: giftName, name: aName }));
            return;
          } else {
            a.speechTimer = 2.8;
            audio.play('excuse');
            const need = ITEMS[a.activeNeedItem];
            const needText = getItemText(a.activeNeedItem);
            const where =
              need.source === 'shop'
                ? t('whereShop', { station: needText.stationName, money: formatMoney(need.price) })
                : t('whereOffice');
            ui.showToast(`${aName}：${getExcuseText(a.activeExcuseId).solutionHint} (${where})`);
            return;
          }
        } else if (a.status === 'tied') {
          a.progress = Math.min(100, a.progress + 14);
          audio.play('scribble');
          const pos = nearArtist.rig.getPaperSpawnWorldPos();
          paperSystem.spawnBurst(pos, 3);
          return;
        } else if (a.status === 'done' && heldItem) {
          const giftName = getItemText(heldItem).name;
          setGoblinHeld(null);
          a.affection = Math.min(100, a.affection + 16);
          a.potential = Math.min(5, Number((a.potential + 0.35).toFixed(2)));
          rageMeter = Math.max(0, rageMeter - 10);
          audio.play('powerup');
          flameSystem.spawnSparkleBurst(nearArtist.rig.getWorldAnchor(1.4), 0xffd43b, 14);
          ui.showToast(t('toastRewardGiftOk', { name: aName, item: giftName }));
          return;
        }
      }

      if (nearItem) {
        const picked = nearItem.id;
        if (heldItem && heldItem !== picked) {
          const oldNode = world.itemNodes.find((n) => n.id === heldItem);
          if (oldNode) {
            oldNode.available = true;
            oldNode.respawnTimer = 0;
            oldNode.model.visible = true;
            oldNode.ring.visible = true;
          }
        }
        nearItem.available = false;
        nearItem.respawnTimer = 5.0;
        nearItem.model.visible = false;
        nearItem.ring.visible = false;
        setGoblinHeld(picked);
        audio.play('pickup');
        ui.showToast(t('toastPickup', { emoji: ITEMS[picked].emoji, name: getItemText(picked).name }));
      }
    }

    if (justPressedNurture) {
      justPressedNurture = false;
      if (nearArtist) {
        nurtureArtistDirect(nearArtist.runtime, nearArtist.rig);
      } else {
        openRoster();
      }
    }

    if (justPressedBrute) {
      justPressedBrute = false;
      if (rageMeter < VOLUNTARY_BURST_MIN_RAGE) {
        ui.showToast(t('toastBurstPromptNeed', { min: VOLUNTARY_BURST_MIN_RAGE }));
      } else if (nearArtist && (nearArtist.runtime.status === 'excuse' || nearArtist.runtime.status === 'tied')) {
        triggerVoluntaryBurst(nearArtist.runtime, nearArtist.rig);
      } else {
        ui.showToast(t('toastBurstReadyHint', { rage: Math.round(rageMeter) }));
      }
    }
  }

  function readMovementInput(): {
    moveWorldX: number;
    moveWorldZ: number;
    jump: boolean;
  } {
    let mx = 0;
    let mz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;

    if (Math.hypot(ui.joyVec.x, ui.joyVec.y) > 0.12) {
      mx += ui.joyVec.x;
      mz += ui.joyVec.y;
    }

    let jump = justPressedJump;
    justPressedJump = false;

    try {
      const gps = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const gp of gps) {
        if (!gp) continue;
        if (Math.abs(gp.axes[0]) > 0.2) mx += gp.axes[0];
        if (Math.abs(gp.axes[1]) > 0.2) mz += gp.axes[1];
        if (gp.axes.length > 2 && Math.abs(gp.axes[2]) > 0.25) {
          camYaw -= gp.axes[2] * 0.04;
        }
        if (gp.buttons[0]?.pressed) jump = true;
        if (gp.buttons[2]?.pressed) justPressedInteract = true;
        if (gp.buttons[1]?.pressed) justPressedBrute = true;
        if (gp.buttons[3]?.pressed) justPressedNurture = true;
      }
    } catch {
      // Ignore gamepad errors
    }

    const manualLen = Math.hypot(mx, mz);
    if (manualLen > 0.05) {
      moveTarget = null;
      world.moveTargetRing.visible = false;
      if (manualLen > 1) {
        mx /= manualLen;
        mz /= manualLen;
      }
      const sinY = Math.sin(camYaw);
      const cosY = Math.cos(camYaw);
      return {
        moveWorldX: mx * cosY + mz * sinY,
        moveWorldZ: -mx * sinY + mz * cosY,
        jump,
      };
    }

    if (moveTarget) {
      const cur = world.playerBody.translation();
      const dx = moveTarget.x - cur.x;
      const dz = moveTarget.z - cur.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.38) {
        moveTarget = null;
        world.moveTargetRing.visible = false;
        if (autoInteractOnArrive) {
          autoInteractOnArrive = false;
          justPressedInteract = true;
        }
        return { moveWorldX: 0, moveWorldZ: 0, jump };
      }
      return {
        moveWorldX: dx / dist,
        moveWorldZ: dz / dist,
        jump,
      };
    }

    return { moveWorldX: 0, moveWorldZ: 0, jump };
  }

  function stepSimulation(dt: number): void {
    elapsed += dt;

    for (const item of world.itemNodes) {
      if (!item.available) {
        item.respawnTimer -= dt;
        if (item.respawnTimer <= 0) {
          const moved = world.randomizeItemSpot(item);
          item.available = true;
          item.model.visible = true;
          item.ring.visible = true;
          flameSystem.spawnSparkleBurst(moved.pos.clone().add(new THREE.Vector3(0, 0.5, 0)), ITEMS[item.id].glowColor, 8);
        }
      } else {
        item.model.rotation.y += dt * 1.8;
        item.model.position.y = 0.48 + Math.sin(elapsed * 3.2 + item.spawnPos.x) * 0.08;
        item.ring.scale.setScalar(1 + Math.sin(elapsed * 4.0) * 0.08);
      }
    }

    for (const s of world.shopNodes) {
      if (!s.unlocked) continue;
      s.displayModels.forEach((m, idx) => {
        m.rotation.y += dt * 1.4;
        m.position.y = 1.28 + Math.sin(elapsed * 2.8 + idx) * 0.06;
      });
      s.zoneRing.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.06);
    }

    if (world.moveTargetRing.visible) {
      world.moveTargetRing.scale.setScalar(1 + Math.sin(elapsed * 9) * 0.14);
    }

    paperSystem.update(dt);
    flameSystem.update(dt);
    ui.tickTimers(dt);

    if (shakeTrauma > 0) {
      shakeTrauma = Math.max(0, shakeTrauma - dt * 2.1);
    }
    if (fireFlashAlpha > 0) {
      fireFlashAlpha = Math.max(0, fireFlashAlpha - dt * 1.3);
    }

    const activeArtists = getActiveArtists();

    if (screen !== 'playing') {
      const pt = world.playerBody.translation();
      goblin.root.position.set(pt.x, pt.y - PLAYER_CENTER_OFFSET, pt.z);
      goblin.root.rotation.y = playerYaw;
      goblin.setRageExpression(false);
      goblin.update(dt, 0, true, strengthLevel, elapsed);
      for (const a of activeArtists) {
        const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
        world.artistRigs[masterIdx].update(dt, a, false, elapsed);
      }
      ui.setFireVignette(0, 0);
      ui.clearBurstFocus();
      return;
    }

    if (cutsceneActive) {
      cutsceneTime += dt;
      const curPos = world.playerBody.translation();
      let targetX = 0.0;
      let targetZ = 3.2;
      let moveSpd = 0;

      if (cutsceneStep === 0) {
        const tEase = Math.min(1, cutsceneTime / 1.9);
        const ease = 1 - Math.pow(1 - tEase, 3);
        targetX = 6.2 * (1 - ease);
        targetZ = 1.6 + 1.6 * ease;
        moveSpd = tEase < 0.96 ? 3.2 : 0;
        playerYaw = tEase < 0.96 ? -Math.PI * 0.65 : Math.PI * 0.9;
      } else if (cutsceneStep === 1) {
        targetX = 0;
        targetZ = 3.2;
        playerYaw = Math.PI;
      } else {
        targetX = PLAYER_SPAWN[0];
        targetZ = PLAYER_SPAWN[2];
        const dist = Math.hypot(targetX - curPos.x, targetZ - curPos.z);
        moveSpd = dist > 0.08 ? 2.5 : 0;
        playerYaw = Math.PI;
      }

      const nextX = THREE.MathUtils.lerp(curPos.x, targetX, Math.min(1, dt * 4.5));
      const nextZ = THREE.MathUtils.lerp(curPos.z, targetZ, Math.min(1, dt * 4.5));
      world.teleportPlayer(nextX, 0, nextZ);
      goblin.root.position.set(nextX, 0, nextZ);
      goblin.root.rotation.y = playerYaw;
      goblin.setRageExpression(false);
      goblin.update(dt, moveSpd, true, strengthLevel, elapsed);

      for (const a of activeArtists) {
        const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
        world.artistRigs[masterIdx].update(dt, a, true, elapsed);
      }
      ui.setFireVignette(0, 0);
      ui.clearBurstFocus();
      return;
    }

    if (eruptionTimer > 0) {
      eruptionTimer = Math.max(0, eruptionTimer - dt);
      if (eruptionTimer <= 0) {
        rageMeter = 0;
        goblin.setRageExpression(false);
        const aliveCount = getActiveArtists().filter((art) => art.status !== 'left').length;
        if (aliveCount < getMinArtistsRequired()) {
          checkMinimumArtistsWarning();
        } else {
          ui.showToast(t('toastCalmBack'));
        }
      }
    }

    if (burstCam.active) {
      burstCam.elapsed += dt;
      if (burstCam.elapsed >= burstCam.duration) {
        burstCam.active = false;
        burstCam.blend = 0;
        burstCam.intensity = 0;
      } else {
        const snapInDur = burstCam.kind === 'eruption' ? 0.16 : 0.14;
        const returnDur = burstCam.kind === 'eruption' ? 0.38 : 0.32;
        const holdEnd = burstCam.duration - returnDur;
        if (burstCam.elapsed < snapInDur) {
          const u = burstCam.elapsed / snapInDur;
          const easeOut = 1 - Math.pow(1 - u, 3);
          burstCam.blend = easeOut;
          burstCam.intensity = Math.min(1, 0.35 + 0.65 * easeOut);
        } else if (burstCam.elapsed < holdEnd) {
          burstCam.blend = 1;
          burstCam.intensity = 1;
        } else {
          const u = (burstCam.elapsed - holdEnd) / returnDur;
          const easeInOut = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          burstCam.blend = 1 - easeInOut;
          burstCam.intensity = Math.max(0, 1 - easeInOut);
        }
      }
    }

    const modalPaused = shopOpen || rosterOpen || surveyOpen || awardsOpen;
    if (!modalPaused) {
      timeRemaining = Math.max(0, timeRemaining - dt);
      if (timeRemaining <= 0) {
        finishRun(false);
        return;
      }

      surveyTimer += dt;
      if (surveyTimer >= SURVEY_INTERVAL_SEC && eruptionTimer <= 0) {
        triggerReaderSurvey();
        return;
      }

      officeShuffleTimer += dt;
      if (officeShuffleTimer >= 24) {
        officeShuffleTimer = 0;
        const pPos = world.playerBody.translation();
        const candidates = world.itemNodes.filter(
          (n) => n.available && Math.hypot(pPos.x - n.spawnPos.x, pPos.z - n.spawnPos.z) > 2.4,
        );
        if (candidates.length > 0) {
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          const moved = world.randomizeItemSpot(picked);
          flameSystem.spawnSparkleBurst(moved.pos.clone().add(new THREE.Vector3(0, 0.5, 0)), ITEMS[picked.id].glowColor, 10);
          ui.showToast(
            t('toastItemMoved', {
              emoji: ITEMS[picked.id].emoji,
              item: getItemText(picked.id).name,
              spot: moved.label,
            }),
          );
        }
      }
    }

    handleActions();

    let moveWorldX = 0;
    let moveWorldZ = 0;
    let jump = false;
    if (!modalPaused && eruptionTimer <= 0) {
      const inp = readMovementInput();
      moveWorldX = inp.moveWorldX;
      moveWorldZ = inp.moveWorldZ;
      jump = inp.jump;
    }

    const moveSpeed = 5.6 + (publisherLevel - 1) * 0.25;
    const vx = moveWorldX * moveSpeed;
    const vz = moveWorldZ * moveSpeed;
    playerSpeed = Math.hypot(vx, vz);

    if (playerSpeed > 0.2) {
      const targetYaw = Math.atan2(vx, vz);
      let diff = targetYaw - playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerYaw += diff * Math.min(1, dt * 12);

      if (playerGrounded) {
        stepAudioTimer -= dt;
        if (stepAudioTimer <= 0) {
          audio.play('step');
          stepAudioTimer = 0.28;
        }
      }
    }

    if (jump && playerGrounded) {
      playerVelY = 7.4;
      playerGrounded = false;
      audio.play('jump');
    }

    playerVelY -= 21.0 * dt;
    const desired = { x: vx * dt, y: playerVelY * dt, z: vz * dt };

    world.charController.computeColliderMovement(world.playerCollider, desired);
    const corrected = world.charController.computedMovement();
    playerGrounded = world.charController.computedGrounded();
    if (playerGrounded && playerVelY < 0) {
      playerVelY = -0.5;
    }

    const cur = world.playerBody.translation();
    const nx = Math.max(-OFFICE_HALF_W + 0.45, Math.min(OUTDOOR_MAX_X - 0.45, cur.x + corrected.x));
    const ny = Math.max(PLAYER_CENTER_OFFSET, cur.y + corrected.y);
    const nz = Math.max(-OFFICE_HALF_D + 0.45, Math.min(OFFICE_HALF_D - 0.45, cur.z + corrected.z));

    world.playerBody.setNextKinematicTranslation({ x: nx, y: ny, z: nz });
    world.physicsWorld.step();

    const finalPos = world.playerBody.translation();
    goblin.root.position.set(finalPos.x, finalPos.y - PLAYER_CENTER_OFFSET, finalPos.z);
    goblin.root.rotation.y = playerYaw;

    // Smoothly track desired third-person orbit camera even during close-up bursts
    const horiz = Math.cos(camPitch) * camDist;
    const vert = Math.sin(camPitch) * camDist + 1.05;
    const desiredCamX = goblin.root.position.x + Math.sin(camYaw) * horiz;
    const desiredCamZ = goblin.root.position.z + Math.cos(camYaw) * horiz;
    const desiredCamY = goblin.root.position.y + vert;
    const camFollowAlpha = 1 - Math.exp(-9.0 * dt);
    thirdPersonCamPos.lerp(new THREE.Vector3(desiredCamX, desiredCamY, desiredCamZ), camFollowAlpha);

    const isScary = eruptionTimer > 0 || rageMeter >= RAGE_CRITICAL_THRESHOLD;
    goblin.setRageExpression(isScary);
    goblin.update(dt, playerSpeed, playerGrounded, strengthLevel, elapsed);

    const speedlineAlpha = burstCam.active
      ? 0.22 * (1 - burstCam.intensity)
      : eruptionTimer > 0
        ? 0.85
        : rageMeter >= RAGE_CRITICAL_THRESHOLD
          ? ((rageMeter - RAGE_CRITICAL_THRESHOLD) / (100 - RAGE_CRITICAL_THRESHOLD)) * 0.55
          : 0;
    ui.setFireVignette(fireFlashAlpha, speedlineAlpha);

    if (goblin.isRaging() && Math.random() < dt * 20) {
      flameSystem.spawnFlameEmber(goblin.getClubTipWorldPos(), 0.48);
    }

    for (const a of activeArtists) {
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      const rig = world.artistRigs[masterIdx];
      const pCfg = PERSONALITIES[a.def.personality];

      if (a.speechTimer > 0) a.speechTimer = Math.max(0, a.speechTimer - dt);
      if (a.encourageCooldown > 0) a.encourageCooldown = Math.max(0, a.encourageCooldown - dt);
      if (a.potentialDeltaTimer > 0) a.potentialDeltaTimer = Math.max(0, a.potentialDeltaTimer - dt);

      const d = Math.hypot(finalPos.x - a.def.deskPos[0], finalPos.z - a.def.deskPos[2]);

      if (!modalPaused && a.status === 'excuse') {
        a.ignoredTimer += dt;

        const nextThreshold =
          a.ignoreWarnings === 0
            ? IGNORE_PENALTY_FIRST_SEC
            : IGNORE_PENALTY_FIRST_SEC + a.ignoreWarnings * IGNORE_PENALTY_REPEAT_SEC;
        if (a.ignoredTimer >= nextThreshold) {
          a.ignoreWarnings += 1;
          if (Math.random() < 0.85) {
            ui.showToast(t('toastIgnored', { name: getArtistText(a.def.id).name, loss: pCfg.ignoreAffectionLoss }));
            applyAffectionDelta(a, -pCfg.ignoreAffectionLoss, 'reasonIgnored');
            if (screen !== 'playing') return;
          }
        }
      } else if (!modalPaused && a.status === 'tied') {
        a.tiedDuration += dt;
        const affMult = 0.85 + (a.affection / 100) * 0.45;
        const baseSpd = a.methodUsed === 'item' ? 28 : 25;
        const speedPerSec = baseSpd * pCfg.drawSpeedMult * affMult;
        a.progress = Math.min(100, a.progress + speedPerSec * dt);
        audio.play('scribble');
        if (Math.floor((a.tiedDuration - dt) * 6) !== Math.floor(a.tiedDuration * 6)) {
          paperSystem.spawnBurst(rig.getPaperSpawnWorldPos(), 2);
        }
        if (a.progress >= 100) {
          completeArtistChapter(a, rig);
          if (screen !== 'playing') return;
        }
      }

      rig.update(dt, a, d < 3.6, elapsed);
    }
  }

  function updateCameraAndHUD(): void {
    const p = goblin.root.position;
    const viewW = Math.max(320, container.clientWidth);
    const viewH = Math.max(240, container.clientHeight);

    if (screen === 'title') {
      if (camera.fov !== DEFAULT_CAM_FOV) {
        camera.fov = DEFAULT_CAM_FOV;
        camera.updateProjectionMatrix();
      }
      camera.up.set(0, 1, 0);
      const orbit = Math.sin(elapsed * 0.25) * 0.35;
      camera.position.set(Math.sin(orbit) * 6.8, 4.5, 8.8);
      camera.lookAt(0.4, 1.05, -0.5);
      ui.clearBurstFocus();
    } else if (cutsceneActive) {
      if (camera.fov !== DEFAULT_CAM_FOV) {
        camera.fov = DEFAULT_CAM_FOV;
        camera.updateProjectionMatrix();
      }
      camera.up.set(0, 1, 0);
      if (cutsceneStep === 0) {
        const targetCam = new THREE.Vector3(p.x - 1.2, 2.35, p.z + 3.6);
        camera.position.lerp(targetCam, 0.08);
        camera.lookAt(p.x, 1.05, p.z - 0.3);
      } else if (cutsceneStep === 1) {
        const panX = Math.sin(cutsceneTime * 0.7) * 1.4;
        const targetCam = new THREE.Vector3(panX, 3.1, 3.2);
        camera.position.lerp(targetCam, 0.08);
        camera.lookAt(panX * 0.4, 1.15, -2.0);
      } else {
        const targetCam = new THREE.Vector3(p.x + 2.2, 2.6, p.z + 3.8);
        camera.position.lerp(targetCam, 0.08);
        camera.lookAt(p.x, 1.0, p.z - 0.8);
      }
      ui.clearBurstFocus();
    } else {
      const horiz = Math.cos(camPitch) * camDist;
      const vert = Math.sin(camPitch) * camDist + 1.05;
      const targetCamX = p.x + Math.sin(camYaw) * horiz;
      const targetCamZ = p.z + Math.cos(camYaw) * horiz;
      const targetCamY = p.y + vert;

      // Ensure immediate tracking if thirdPersonCamPos drifted far (e.g., teleported via debug handle)
      if (thirdPersonCamPos.distanceToSquared(new THREE.Vector3(targetCamX, targetCamY, targetCamZ)) > 25) {
        thirdPersonCamPos.set(targetCamX, targetCamY, targetCamZ);
      }

      let shakeX = 0;
      let shakeY = 0;
      let shakeRoll = 0;
      if (shakeTrauma > 0) {
        const mag = shakeTrauma * shakeTrauma * (burstCam.active ? 0.2 : 0.36);
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
        shakeRoll = (Math.random() - 0.5) * shakeTrauma * shakeTrauma * 0.05;
      }

      tmpNormalLook.set(p.x + shakeX, p.y + 0.95 + shakeY, p.z - 0.3);

      const modalBlockingBurst = shopOpen || rosterOpen || surveyOpen || awardsOpen;
      if (burstCam.active && burstCam.blend > 0.001 && !modalBlockingBurst) {
        const fwdX = Math.sin(playerYaw);
        const fwdZ = Math.cos(playerYaw);
        const rightX = Math.cos(playerYaw);
        const rightZ = -Math.sin(playerYaw);
        const push = burstCam.duration > 0 ? Math.min(1, burstCam.elapsed / burstCam.duration) : 0;

        const fwdOffset = THREE.MathUtils.lerp(1.35, 1.12, push);
        const sideOffset = THREE.MathUtils.lerp(2.25, 1.98, push) * burstCam.sideSign;
        let cx = p.x + fwdX * fwdOffset + rightX * sideOffset;
        let cz = p.z + fwdZ * fwdOffset + rightZ * sideOffset;
        if (p.x < OFFICE_HALF_W) {
          cx = Math.max(-OFFICE_HALF_W + 0.65, Math.min(OFFICE_HALF_W - 0.65, cx));
          cz = Math.max(-OFFICE_HALF_D + 0.65, Math.min(OFFICE_HALF_D - 0.65, cz));
        } else {
          cx = Math.max(OFFICE_HALF_W - 0.5, Math.min(OUTDOOR_MAX_X - 0.65, cx));
          cz = Math.max(-OFFICE_HALF_D + 0.65, Math.min(OFFICE_HALF_D - 0.65, cz));
        }
        const cy = p.y + THREE.MathUtils.lerp(1.52, 1.38, push);
        tmpBurstPos.set(cx, cy, cz);

        tmpBurstLook.set(
          p.x + (burstCam.targetArtistPos.x - p.x) * 0.1 + shakeX,
          p.y + 1.02 + shakeY,
          p.z + (burstCam.targetArtistPos.z - p.z) * 0.1,
        );

        const b = burstCam.blend;
        camera.position.lerpVectors(thirdPersonCamPos, tmpBurstPos, b);
        tmpFinalLook.lerpVectors(tmpNormalLook, tmpBurstLook, b);

        const targetFov = THREE.MathUtils.lerp(
          DEFAULT_CAM_FOV,
          burstCam.closeUpFov - push * 2.5,
          b,
        );
        if (Math.abs(camera.fov - targetFov) > 0.01) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }

        camera.up.set(0, 1, 0);
        camera.lookAt(tmpFinalLook);
        const roll = burstCam.dutchAngle * b + shakeRoll;
        if (Math.abs(roll) > 0.0001) {
          camera.rotateZ(roll);
        }
        camera.updateMatrixWorld();

        tmpGoblinFocus.set(p.x, p.y + 1.02, p.z).project(camera);
        const fx = (tmpGoblinFocus.x * 0.5 + 0.5) * viewW;
        const fy = (-tmpGoblinFocus.y * 0.5 + 0.5) * viewH;
        ui.updateBurstFocus({
          active: true,
          intensity: burstCam.intensity,
          kind: burstCam.kind,
          elapsed: burstCam.elapsed,
          duration: burstCam.duration,
          focusX: Number.isFinite(fx) ? fx : viewW * 0.5,
          focusY: Number.isFinite(fy) ? fy : viewH * 0.5,
          width: viewW,
          height: viewH,
        });
      } else {
        camera.position.copy(thirdPersonCamPos);
        if (Math.abs(camera.fov - DEFAULT_CAM_FOV) > 0.01) {
          camera.fov = DEFAULT_CAM_FOV;
          camera.updateProjectionMatrix();
        }
        camera.up.set(0, 1, 0);
        camera.lookAt(tmpNormalLook);
        if (Math.abs(shakeRoll) > 0.0001) {
          camera.rotateZ(shakeRoll);
        }
        ui.clearBurstFocus();
      }
    }

    const active = getActiveArtists();
    const alive = active.filter((a) => a.status !== 'left');
    const chapters = alive.filter((a) => a.status === 'done').length;
    const minArtistsRequired = getMinArtistsRequired();
    const { nearShop, nearItem, nearArtist } = findNearbyTargets();

    let interactLabel: string | null = null;
    let nurtureLabel: string | null = null;
    let bruteLabel: string | null = null;
    let bruteLocked = false;

    if (screen === 'playing' && !cutsceneActive && !shopOpen && !rosterOpen && !surveyOpen && !awardsOpen) {
      if (nearShop) {
        interactLabel = t('promptShop', { emoji: nearShop.emoji, name: getShopText(nearShop.id).name });
      } else if (nearArtist) {
        const a = nearArtist.runtime;
        const aName = getArtistText(a.def.id).name;
        if (a.status === 'left') {
          const freeSub = alive.length < minArtistsRequired && salary < RECRUIT_COST;
          interactLabel = freeSub
            ? t('promptRecruitFree')
            : t('promptRecruitPaid', { money: formatMoney(RECRUIT_COST) });
        } else {
          nurtureLabel =
            a.encourageCooldown > 0
              ? t('promptNurtureCd', { sec: Math.ceil(a.encourageCooldown) })
              : t('promptNurture', { name: aName });
          if (a.status === 'excuse' || a.status === 'tied') {
            if (rageMeter >= VOLUNTARY_BURST_MIN_RAGE) {
              bruteLabel = t('promptBruteReady');
              bruteLocked = false;
            } else {
              bruteLabel = t('promptBruteLocked', { min: VOLUNTARY_BURST_MIN_RAGE });
              bruteLocked = true;
            }
          }
          if (a.status === 'excuse') {
            const need = ITEMS[a.activeNeedItem];
            const needName = getItemText(a.activeNeedItem).name;
            if (heldItem === a.activeNeedItem) {
              interactLabel = t('promptDeliver', { emoji: need.emoji, name: needName });
            } else if (heldItem && ITEMS[heldItem].source === 'shop') {
              interactLabel = t('promptGift', { emoji: ITEMS[heldItem].emoji });
            } else {
              interactLabel = t('promptNag', { emoji: need.emoji, name: needName });
            }
          } else if (a.status === 'tied') {
            interactLabel = t('promptRush');
          } else if (a.status === 'done' && heldItem) {
            interactLabel = t('promptRewardGift');
          }
        }
      } else if (nearItem) {
        interactLabel = t('promptPickup', { emoji: ITEMS[nearItem.id].emoji, name: getItemText(nearItem.id).name });
      }
    }

    const hasRosterAlert = active.some((a) => a.status === 'left' || a.affection < 30);

    ui.updateHUD({
      publisherLevel,
      reputation,
      dayLevel,
      chapters,
      totalChapters: Math.max(1, alive.length),
      seasonNumber,
      chaptersInSeason,
      chaptersPerSeason: CHAPTERS_PER_SEASON,
      aliveArtistCount: alive.length,
      minArtistsRequired,
      timeRemaining,
      salary,
      rageMeter,
      isScaryGoblin: eruptionTimer > 0 || rageMeter >= RAGE_CRITICAL_THRESHOLD,
      heldItem,
      interactLabel,
      nurtureLabel,
      bruteLabel,
      bruteLocked,
      hasRosterAlert,
      artists: active,
    });

    if (screen === 'playing' && !cutsceneActive) {
      ui.updateWorldMarkers(
        camera,
        viewW,
        viewH,
        active.map((runtime) => {
          const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === runtime.def.id);
          const rig = world.artistRigs[masterIdx];
          const d = Math.hypot(p.x - runtime.def.deskPos[0], p.z - runtime.def.deskPos[2]);
          return { runtime, worldAnchor: rig.getWorldAnchor(1.85), distToPlayer: d };
        }),
        world.itemNodes.map((n) => ({ id: n.id, worldPos: n.spawnPos, available: n.available })),
        publisherLevel,
      );
    }
  }

  const gameHandle: GameHandle = {
    get state(): GameStateSnapshot {
      const p = goblin.root.position;
      const active = getActiveArtists();
      const alive = active.filter((a) => a.status !== 'left');
      const minArtistsRequired = getMinArtistsRequired();
      return {
        screen: screen === 'victory' ? 'gameover' : screen,
        lang: getLang(),
        cutsceneActive,
        cutsceneStep,
        score,
        chaptersCollected: alive.filter((a) => a.status === 'done').length,
        totalChapters: alive.length,
        seasonNumber,
        chaptersInSeason,
        chaptersPerSeason: CHAPTERS_PER_SEASON,
        seasonMasterpieces,
        totalAwardsWon,
        awardsOpen,
        lastAward,
        pages,
        salary,
        reputation,
        publisherLevel,
        publisherTitle: getPublisherText(publisherLevel).name,
        nextLevelRep: getNextLevelRep(publisherLevel),
        minArtistsRequired,
        aliveArtistCount: alive.length,
        understaffed: alive.length < minArtistsRequired,
        unlockedShops: getUnlockedShops(publisherLevel).map((s) => s.id),
        activeShopId: shopOpen ? activeShopId : null,
        surveyOpen,
        lastSurvey,
        rageMeter: Number(rageMeter.toFixed(1)),
        isScaryGoblin: goblin.isScaryMode(),
        burstEffectActive: burstCam.active && burstCam.intensity > 0.05,
        cameraFov: Number(camera.fov.toFixed(1)),
        dayLevel,
        shopOpen,
        rosterOpen,
        strengthLevel,
        strengthTitle: getStrengthTitle(strengthLevel),
        timeRemaining: Number(timeRemaining.toFixed(2)),
        heldItem,
        heldItemName: heldItem ? getItemText(heldItem).name : t('hudHeldEmpty'),
        player: {
          x: Number(p.x.toFixed(2)),
          y: Number(p.y.toFixed(2)),
          z: Number(p.z.toFixed(2)),
        },
        officeItemSpawns: world.itemNodes.map((n) => ({
          id: n.id,
          x: Number(n.spawnPos.x.toFixed(2)),
          z: Number(n.spawnPos.z.toFixed(2)),
          available: n.available,
        })),
        artists: active.map((a) => ({
          id: a.def.id,
          name: getArtistText(a.def.id).name,
          personality: a.def.personality,
          status: a.status,
          progress: Math.round(a.progress),
          affection: Math.round(a.affection),
          potential: Number(a.potential.toFixed(1)),
          isStar: a.isStar,
          needItem: a.activeNeedItem,
          excuse: getExcuseText(a.activeExcuseId).excuse,
          solutionHint: getExcuseText(a.activeExcuseId).solutionHint,
        })),
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = 1 / 60;
      for (let i = 0; i < steps; i++) {
        stepSimulation(dt);
      }
      updateCameraAndHUD();
      composer.render();
    },
    pause: pauseGame,
    resume: resumeGame,
    startGame(skipIntro = false) {
      startNewRun(skipIntro);
    },
    nextCutsceneStep,
    skipCutscene,
    setLanguage(lang: LangCode) {
      applyLanguageToEverything(lang);
    },
    moveToArtist(index: number) {
      const active = getActiveArtists();
      const a = active[Math.max(0, Math.min(active.length - 1, index))];
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      const rig = world.artistRigs[masterIdx];
      const pos = rig.getInteractWorldPos();
      world.teleportPlayer(pos.x, 0, pos.z);
    },
    moveToItem(itemId: ItemId) {
      const node = world.itemNodes.find((n) => n.id === itemId);
      if (node) {
        world.teleportPlayer(node.spawnPos.x, 0, node.spawnPos.z + 0.8);
        return;
      }
      const item = ITEMS[itemId];
      if (!item) return;
      world.teleportPlayer(item.spawnPos[0], 0, item.spawnPos[2] + 0.8);
    },
    moveToShop(shopId: ShopId = 'convenience') {
      const sDef = getShopDef(shopId);
      world.teleportPlayer(sDef.interactPos[0], 0, sDef.interactPos[2] + 0.25);
    },
    openShop,
    buyItem,
    triggerBruteAtArtist(index: number) {
      const active = getActiveArtists();
      const idx = Math.max(0, Math.min(active.length - 1, index));
      const a = active[idx];
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      const rig = world.artistRigs[masterIdx];
      const pos = rig.getInteractWorldPos();
      world.teleportPlayer(pos.x, 0, pos.z);
      if (rageMeter < VOLUNTARY_BURST_MIN_RAGE) {
        rageMeter = VOLUNTARY_BURST_MIN_RAGE;
      }
      triggerVoluntaryBurst(a, rig);
    },
    triggerVoluntaryBurst(index = 0, forceOutcome?: 'masterpiece' | 'affection_drop') {
      const active = getActiveArtists();
      const idx = Math.max(0, Math.min(active.length - 1, index));
      const a = active[idx];
      if (!a) return null;
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      const rig = world.artistRigs[masterIdx];
      const pos = rig.getInteractWorldPos();
      world.teleportPlayer(pos.x, 0, pos.z);
      return triggerVoluntaryBurst(a, rig, forceOutcome);
    },
    triggerForcedEruption(index?: number) {
      triggerNaturalEruption(undefined, index);
    },
    nurtureArtist(index: number) {
      const active = getActiveArtists();
      const a = active[index];
      if (!a) return false;
      const masterIdx = ARTIST_ROSTER.findIndex((d) => d.id === a.def.id);
      return nurtureArtistDirect(a, world.artistRigs[masterIdx]);
    },
    toggleStarArtist(index: number) {
      return toggleStarArtist(index);
    },
    recruitArtist(index: number) {
      return recruitArtistByIndex(index);
    },
    triggerReaderSurvey,
    dismissReaderSurvey,
    triggerSeasonAwards,
    claimSeasonAwards,
    setPublisherLevelForTest(level: number) {
      const target = Math.max(1, Math.min(5, level));
      reputation = Math.max(reputation, getPublisherInfo(target).minRep);
      applyPublisherLevel(target, true);
      updateCameraAndHUD();
    },
  };
  window.game = gameHandle;

  syncScreenUI();
  stepSimulation(0.016);
  updateCameraAndHUD();

  const timer = new THREE.Timer();
  function animate(now: number): void {
    requestAnimationFrame(animate);
    timer.update(now);
    const dt = Math.min(0.05, Math.max(0.001, timer.getDelta()));
    stepSimulation(dt);
    updateCameraAndHUD();
    composer.render();
  }
  requestAnimationFrame(animate);
}

void bootstrap();
