import type { ArtistPersonality, AwardTierId, ItemId, LangCode, ShopId } from './types';

let currentLang: LangCode = 'zh';

export function getLang(): LangCode {
  return currentLang;
}

export function setLang(lang: LangCode): void {
  currentLang = lang;
}

export function cycleLang(): LangCode {
  if (currentLang === 'zh') currentLang = 'en';
  else if (currentLang === 'en') currentLang = 'ja';
  else currentLang = 'zh';
  return currentLang;
}

export function getLangButtonLabel(lang: LangCode = currentLang): string {
  if (lang === 'en') return '🌐 EN';
  if (lang === 'ja') return '🌐 日本語';
  return '🌐 中文';
}

export function getHtmlLang(lang: LangCode = currentLang): string {
  if (lang === 'en') return 'en';
  if (lang === 'ja') return 'ja';
  return 'zh-Hant';
}

export function formatMoney(amount: number, lang: LangCode = currentLang): string {
  if (lang === 'en') return `$${amount}`;
  if (lang === 'ja') return `${amount}円`;
  return `${amount}元`;
}

type LangDict = Record<string, string>;

const UI_STRINGS: Record<LangCode, LangDict> = {
  zh: {
    gameTitle: '催稿狂魔哥布林',
    titleBadge: '漫畫編輯部經營 × 3D 動作催稿',
    titleSubtitle:
      '滿懷熱誠的新人綠皮編輯入職！從「簡陋小屋」起步，滿足漫畫家要求、巧用「選擇性爆發」，一起創作傳奇神作並邁向「一流出版社」！',
    guide1Title: '🏚️ 小屋邁向一流',
    guide1Desc: '完成原稿累積聲望，升級空間裝潢並解鎖更多漫畫家！',
    guide2Title: '🔥 要求累積爆發值',
    guide2Desc: '滿足漫畫家要求會累積爆發值！滿 100% 自然爆發會罵走老師！',
    guide3Title: '⚡ 選擇性爆發 50/50',
    guide3Desc: '爆發值 ≥25% 可主動發動：50% 催生神作 / 50% 好感大降！',
    guide4Title: '🏆 每季漫畫大賞',
    guide4Desc: '每季結算依出版社等級與好感度頒獎，贏得豐厚獎金與榮耀！',
    btnStart: '開始經營出版社！',
    bestSummary: '🏆 最高紀錄：{pub} · 聲望 {rep} · 累計 {pages} 頁',
    hudRep: '聲望 {rep} / {next}',
    hudRepMax: '👑 滿級聲望 {rep}',
    hudMinArtists: '最低{n}人',
    hudDayLabel: '第 {day} 期 · 原稿',
    hudChapters: '{done} / {total} 話',
    hudSeasonLabel: '🏆 第 {season} 季大賞',
    hudSeasonProg: '{done} / {total} 話',
    hudTimerLabel: '截稿倒數',
    hudSalaryLabel: '💰 資金',
    hudRosterBtn: '⭐ 漫畫家',
    hudTasksBtn: '📋 任務',
    hudTasksEmpty: '全數趕稿中！',
    hudTaskStatusExcuse: '拖稿',
    hudTaskStatusTied: '趕稿 {pct}%',
    hudTaskStatusDone: '已交稿',
    hudTaskStatusLeft: '已離職',
    hudTaskRecruit: '📣 招募新人',
    hudTaskDeliverNow: '✨ 立即交付！',
    hudTaskTapHint: '點擊前往',
    hudMoreLabel: '設定與進度',
    hudHeldPrefix: '🎒 手持：',
    hudHeldEmpty: '空手',
    rageTooltip: '點擊或按 [F] 對附近漫畫家發動選擇性爆發 (50/50)',
    rageNatural: '自然爆發!! 失控中!',
    rageNaturalBadge: '💢 自然爆發!',
    rageVoluntary: '選擇性爆發!!',
    rageVoluntaryBadge: '⚡ 選擇性爆發!',
    rageCritical: '臨界危險! 爆發值 {val}%',
    rageCriticalBadge: '⚠️ 快點選擇爆發!',
    rageReady: '可選擇爆發 · {val}%',
    rageReadyBadge: '⚡ 50/50爆發就緒',
    rageCalm: '普通哥布林 · 爆發值 {val}%',
    rageCalmBadge: '⚡ 50/50爆發',
    understaffedText: '⚠️ 人手不足！Lv.{lv} 至少需 {min} 位漫畫家（目前 {alive}/{min}）',
    btnUrgentFree: '📣 緊急補助補員 (免費)',
    btnUrgentPaid: '📣 緊急招募 ({cost})',
    thumbNurture: '培養',
    thumbInteract: '互動',
    thumbBrute: '爆發',
    thumbJump: '跳躍',
    btnCutsceneSkip: '跳過 ⏭',
    shopSalary: '💰 目前資金：{money}',
    btnShopClose: '離開商店街',
    shopNeedBadge: '⭐ 老師急需',
    shopBuyBtn: '購買 ({money})',
    shopCantAfford: '資金不足 ({money})',
    rosterTitle: '⭐ 漫畫家團隊培養',
    rosterSummary: '👥 人數 {alive}/{min} · ⭐主力 {stars}/{maxStars} · 💰{money}',
    rosterDesc:
      '各等級有最低漫畫家人數（如 Lv.4 不可少於 4 人）！提升好感度與潛力值、指派⭐主力漫畫家，交稿時大幅提高「神作誕生!!」機率！',
    btnRosterClose: '回到辦公室',
    rosterLeftBadge: '已離職',
    rosterLeftUnderstaffed: '⚠️ 目前團隊低於本等級最低人數！請立即招募替補漫畫家！',
    rosterLeftDesc: '因好感度過低或爆發失控離開了出版社…可招募新漫畫家！',
    rosterStats: '潛力 {stars} ({pot}) · 神作率 {hit}%',
    rosterAffection: '好感度 {aff}/100 · {desc}',
    rosterBtnFreeRecruit: '📣 緊急補助招募 (免費!)',
    rosterBtnRecruit: '📣 招募新人 ({money})',
    rosterBtnUnstar: '👑 已是主力 (卸下)',
    rosterBtnStar: '⭐ 設為主力',
    rosterBtnCoach: '💖 特訓 ({money})',
    surveyTitle: '📊 週刊讀者調查結果',
    surveyBadge: '第 {n} 次讀者問卷',
    surveySubtitle: '最新一期讀者回函出爐！根據讀者熱議評價，部分漫畫家的潛力值產生了微幅波動：',
    surveyPotDelta: '潛力 {old} → {new} ({arrow}{sign}{delta})',
    btnSurveyClose: '收到！繼續催稿 ▶',
    // Seasonal Awards Ceremony
    awardsBanner: '🏆 第 {season} 季 · 漫畫大賞頒獎典禮',
    awardsTitle: '漫畫大賞頒獎典禮！',
    awardsScoreBreakdown: '出版社 Lv.{lv} · 平均好感 {avg} · 本季神作 {hits} 部',
    awardsWinnersHeader: '🏅 本季得獎代表作',
    awardsPrizeMoney: '💰 榮譽獎金',
    awardsRepBonus: '🌟 聲望獎勵',
    awardsClaimBtn: '🎉 領取獎金！邁向第 {nextSeason} 季 ▶',
    awardsToast: '🏆 第 {season} 季【{tier}】頒獎完成！獲得獎金 +{money} · 聲望 +{rep}！',
    awardsImpact: '漫畫大賞!!',
    // End screens
    pauseBadge: '中場休息',
    pauseTitle: '遊戲暫停',
    pauseSubtitle: '深呼吸一下，小心爆發值別滿出來囉！',
    btnResume: '繼續催稿',
    btnRestart: '重新開始',
    victoryBadge: '👑 目標達成！一流出版社誕生！',
    victoryTitle: '一流出版社！',
    victorySubtitle: '從破舊小屋白手起家，你與王牌漫畫家團隊締造了出版界的傳說！',
    btnEndless: '繼續經營傳奇社團',
    btnReplayCabin: '從小屋重玩',
    gameoverBadge: '經營危機',
    gameoverTitle: '出版社關門啦！',
    gameoverSubtitle: '沒趕上截稿死線或漫畫家全數離職了…重新振作再出發吧！',
    btnRetry: '重整旗鼓！',
    endStatPub: '出版社規模',
    endStatPages: '總完成頁數',
    endStatRep: '累積聲望',
    endStatSalary: '剩餘資金',
    pagesUnit: '{n} 頁',
    // World markers & prompts
    doorTag: '🚪 外出 ➔ 商店街',
    markerLeftMeta: '💔 已離職 · 可招募',
    markerPotShort: '潛',
    markerLeftSpeech: '「受不了啦…我要去別家出版社！」',
    markerLeftNeed: '📣 靠近按 [E] 招募新人',
    markerUrgentNeed: '⚠️ 快解！{hint}',
    markerTiedNeed: '✏️ 趕稿中 {pct}%',
    markerDoneHit: '🌟 出色神作誕生!!',
    markerDoneNormal: '✅ 本期已交稿',
    promptShop: '逛 {emoji} {name}',
    promptRecruitFree: '📣 緊急補助招募 (免費)',
    promptRecruitPaid: '招募新人 ({money})',
    promptNurtureCd: '鼓勵冷卻 {sec}s',
    promptNurture: '💖 鼓勵培養 {name}',
    promptBruteReady: '⚡ 選擇性爆發 (50/50神作!)',
    promptBruteLocked: '⚡ 選擇性爆發 (需{min}%)',
    promptDeliver: '交付 {emoji}{name}！',
    promptGift: '贈送 {emoji} (+好感)',
    promptNag: '催稿 (需 {emoji}{name})',
    promptRush: '督促加快 (+進度)',
    promptRewardGift: '贈禮慰勞 (+好感)',
    promptPickup: '撿取 {emoji}{name}',
    // Toasts & Impacts
    toastShopLocked: '🔒 {name} 需要出版社 Lv.{lv} 才會開張！',
    toastNotEnoughMoney: '💰 資金不夠！還差 {diff}',
    toastBuySuccess: '🛍️ 購買成功！獲得 {emoji} {name}',
    impactStar: '主力王牌!!',
    toastStar: '⭐ {name} 成為主力漫畫家！神作機率大幅提升！',
    toastCoachNoMoney: '💰 資金不足！特訓需要 {cost}',
    toastCoachOk: '💖 特訓 {name}！好感 +{aff} · 潛力提升至 {pot}',
    toastRecruitNoMoney: '💰 資金不足！招募新人需要 {cost}',
    impactRecruit: '新人報到!!',
    toastRecruitFree: '📣 緊急社團補助！免費招募替補漫畫家接手 {name} 的空位！',
    toastRecruitPaid: '📣 新漫畫家加入了 {name} 的空位！',
    impactStart: '連載開始!!',
    toastIntro: '🏚️ 開工！完成漫畫家要求會累積爆發值，滿100%自然爆發會罵走老師，≥25%可發動【選擇性爆發】！',
    toastSkipIntro: '🏚️ Lv.1 簡陋小屋開張！滿足要求累積爆發值，邁向一流出版社！',
    impactExpand: '擴張!! {name}',
    toastExpand: '🎉 出版社升級為 {badge}（最低需 {min} 人）！{shops}',
    toastExpandShops: ' 門外新商店開張：{list}！',
    impactNextIssue: '第 {day} 期開工!!',
    toastNextIssue: '📰 第 {day} 期連載開始！時間 +100秒，辦公室道具已隨機刷新！',
    impactHit: '神作誕生!!',
    toastHit: '🌟 {name} 畫出出色神作！聲望 +{rep} · 資金 +{money}',
    toastDone: '✅ {name} 交稿！聲望 +{rep} · 資金 +{money}',
    toastUnderstaffed: '⚠️ 編制不足！Lv.{lv} 不可少於 {min} 位漫畫家（目前 {alive}/{min}），請點擊【緊急招募】補員！',
    impactLeft: '離職出走!!',
    toastLeft: '💔 {name}（{reason}）好感度歸零，憤而離職了！',
    reasonIgnored: '被無視請求太久',
    reasonBurstFail: '選擇性爆發失手被兇',
    impactFulfill: '催稿成功!!',
    toastFulfill: '✨ 解決 {name} 的奇葩藉口！好感 +{aff} · 爆發值 +{rage}%',
    impactEruption: '自然爆發!! 罵走老師!!',
    toastEruption: '👹 爆發值滿 100% 自然怒氣爆發！！失控把 {name} 罵走了！！',
    toastBurstInvalid: '⚠️ 選擇性爆發需針對「拖稿中」或「趕稿中」的漫畫家！',
    toastBurstNeedRage: '⚡ 爆發值需達 {min}% 以上才能發動【選擇性爆發】！',
    impactBurstHit: '選擇性爆發!! 催生神作!!',
    toastBurstHit: '🌟 50/50 奇蹟命中！！選擇性爆發催生出 {name} 的傳說神作！！',
    impactBurstFail: '爆發失手!! 好感度下降!!',
    toastBurstFail: '💢 50/50 選擇性爆發失手！{name} 嚇到了，好感度下降 -{drop}！',
    burstKickerEruption: '💢 怒氣爆發!!',
    burstKickerSelective: '⚡ 強制催稿!!',
    burstSfxEruption: 'ドカーン!!',
    burstSfxSelectiveHit: 'ドドン!!',
    burstSfxSelectiveFail: 'ガーン!!',
    burstCanvasSfx1Eruption: '怒氣爆發!!',
    burstCanvasSfx2Eruption: 'ゴゴゴゴ!!',
    burstCanvasSfx1Hit: '強制催稿!!',
    burstCanvasSfx2Hit: '神作覺醒!!',
    burstCanvasSfx1Fail: '強制催稿!!',
    burstCanvasSfx2Fail: '壓力爆表!!',
    toastNurtureCd: '⏳ 稍等 {sec} 秒後再鼓勵 {name}',
    impactNurture: '好感UP♥',
    toastNurtureOk: '💖 溫柔鼓勵 {name}！好感 +{aff} · 潛力 {pot}',
    toastGiftOk: '🎁 贈送 {emoji}{item} 給 {name}！好感 +18',
    toastRewardGiftOk: '🎁 慰勞 {name}（{item}）！好感 +16 · 潛力提升',
    whereShop: '門外{station} ({money})',
    whereOffice: '辦公室內隨機出現',
    toastPickup: '🎒 獲得：{emoji} {name}',
    toastBurstPromptNeed: '⚡ 爆發值需達 {min}% 才能發動【選擇性爆發】！先滿足漫畫家要求累積吧！',
    toastBurstReadyHint: '⚡ 爆發值已就緒 ({rage}%)！靠近漫畫家按 [F] 發動 50/50 選擇性爆發！',
    toastCalmBack: '😮‍💨 恢復成平和的普通哥布林了…',
    toastItemMoved: '✨ {emoji}{item} 隨機出現在「{spot}」！',
    toastIgnored: '⚠️ 拖太久啦！{name} 不滿意，好感 -{loss}',
    // 3D Signs
    cabinSign1: '簡陋小屋時期',
    cabinSign2: '累積聲望擴建出版社！',
    topSign1: '👑 一流漫畫出版社',
    topSign2: '業界傳說殿堂 · 暢銷神作搖籃',
    shopLockedSub: '出版社 Lv.{lv} 開張！',
    corkboardHeader: '📌 編輯部精選原稿＆分鏡牆',
    awardPlaqueTitle: '第{n}季 漫畫大賞',
  },
  en: {
    gameTitle: 'Deadline Goblin',
    titleBadge: 'Manga Studio Sim × 3D Deadline Action',
    titleSubtitle:
      'Step into your first day as an ambitious green-skinned editor! Grow from a Tiny Cabin to a Top-Tier Publisher by solving quirky artist excuses and risking 50/50 Selective Bursts!',
    guide1Title: '🏚️ Cabin to Empire',
    guide1Desc: 'Deliver chapters to earn Rep, expand the office, and unlock new artists!',
    guide2Title: '🔥 Requests Build Rage',
    guide2Desc: 'Helping artists fills Rage! At 100%, a Natural Eruption drives an artist away!',
    guide3Title: '⚡ 50/50 Selective Burst',
    guide3Desc: 'At ≥25% Rage, trigger a burst: 50% instant Masterpiece / 50% Affection drop!',
    guide4Title: '🏆 Seasonal Manga Awards',
    guide4Desc: 'Win trophies & big bonuses each season based on Publisher Rank & Affection!',
    btnStart: 'Open the Studio!',
    bestSummary: '🏆 Best: {pub} · Rep {rep} · {pages} Pages',
    hudRep: 'Rep {rep} / {next}',
    hudRepMax: '👑 MAX Rep {rep}',
    hudMinArtists: 'Min {n}',
    hudDayLabel: 'Issue #{day} · Pages',
    hudChapters: '{done} / {total} Ch',
    hudSeasonLabel: '🏆 Season {season} Awards',
    hudSeasonProg: '{done} / {total} Ch',
    hudTimerLabel: 'Deadline',
    hudSalaryLabel: '💰 Funds',
    hudRosterBtn: '⭐ Artists',
    hudTasksBtn: '📋 Tasks',
    hudTasksEmpty: 'All drawing!',
    hudTaskStatusExcuse: 'Stalling',
    hudTaskStatusTied: 'Drawing {pct}%',
    hudTaskStatusDone: 'Done',
    hudTaskStatusLeft: 'Quit',
    hudTaskRecruit: '📣 Recruit',
    hudTaskDeliverNow: '✨ Deliver Now!',
    hudTaskTapHint: 'Tap to go',
    hudMoreLabel: 'Menu & Progress',
    hudHeldPrefix: '🎒 Held: ',
    hudHeldEmpty: 'Empty',
    rageTooltip: 'Click or press [F] near an artist for 50/50 Selective Burst',
    rageNatural: 'ERUPTION!! Out of Control!',
    rageNaturalBadge: '💢 ERUPTION!',
    rageVoluntary: 'SELECTIVE BURST!!',
    rageVoluntaryBadge: '⚡ BURSTING!',
    rageCritical: 'DANGER! Rage {val}%',
    rageCriticalBadge: '⚠️ BURST NOW!',
    rageReady: 'Burst Ready · {val}%',
    rageReadyBadge: '⚡ 50/50 READY',
    rageCalm: 'Calm Goblin · Rage {val}%',
    rageCalmBadge: '⚡ 50/50 Burst',
    understaffedText: '⚠️ Understaffed! Lv.{lv} needs {min}+ artists (Now {alive}/{min})',
    btnUrgentFree: '📣 Emergency Hire (FREE)',
    btnUrgentPaid: '📣 Quick Hire ({cost})',
    thumbNurture: 'Cheer',
    thumbInteract: 'Act',
    thumbBrute: 'Burst',
    thumbJump: 'Jump',
    btnCutsceneSkip: 'Skip ⏭',
    shopSalary: '💰 Funds: {money}',
    btnShopClose: 'Leave Shops',
    shopNeedBadge: '⭐ Needed!',
    shopBuyBtn: 'Buy ({money})',
    shopCantAfford: 'Need {money}',
    rosterTitle: '⭐ Artist Roster & Coaching',
    rosterSummary: '👥 Staff {alive}/{min} · ⭐Stars {stars}/{maxStars} · 💰{money}',
    rosterDesc:
      'Each rank requires a minimum staff count! Raise Affection & Potential and assign ⭐Star Artists to boost Masterpiece odds!',
    btnRosterClose: 'Back to Office',
    rosterLeftBadge: 'Quit',
    rosterLeftUnderstaffed: '⚠️ Below minimum staff for this rank! Recruit a replacement now!',
    rosterLeftDesc: 'Left the studio due to low affection or an eruption… Recruit a new artist!',
    rosterStats: 'Pot {stars} ({pot}) · Hit {hit}%',
    rosterAffection: 'Affection {aff}/100 · {desc}',
    rosterBtnFreeRecruit: '📣 Emergency Grant (FREE!)',
    rosterBtnRecruit: '📣 Recruit ({money})',
    rosterBtnUnstar: '👑 Star Artist (Remove)',
    rosterBtnStar: '⭐ Set as Star',
    rosterBtnCoach: '💖 Coach ({money})',
    surveyTitle: '📊 Weekly Reader Survey',
    surveyBadge: 'Survey #{n}',
    surveySubtitle: 'Fresh reader postcards are in! Audience buzz shifted some artists’ Potential:',
    surveyPotDelta: 'Pot {old} → {new} ({arrow}{sign}{delta})',
    btnSurveyClose: 'Got It! Keep Going ▶',
    // Seasonal Awards Ceremony
    awardsBanner: '🏆 Season {season} · Manga Awards Ceremony',
    awardsTitle: 'Seasonal Manga Awards!',
    awardsScoreBreakdown: 'Publisher Lv.{lv} · Avg Affection {avg} · Masterpieces: {hits}',
    awardsWinnersHeader: '🏅 Winning Series This Season',
    awardsPrizeMoney: '💰 Prize Money',
    awardsRepBonus: '🌟 Rep Bonus',
    awardsClaimBtn: '🎉 Claim Prize & Start Season {nextSeason} ▶',
    awardsToast: '🏆 Season {season} [{tier}]! Prize +{money} · Rep +{rep}!',
    awardsImpact: 'MANGA AWARDS!!',
    // End screens
    pauseBadge: 'Coffee Break',
    pauseTitle: 'Paused',
    pauseSubtitle: 'Take a deep breath and keep that Rage meter under 100%!',
    btnResume: 'Resume',
    btnRestart: 'Restart',
    victoryBadge: '👑 Goal Reached! Top-Tier Publisher!',
    victoryTitle: 'Top-Tier Publisher!',
    victorySubtitle: 'From a humble cabin to an industry legend — your manga empire shines!',
    btnEndless: 'Continue Endless Mode',
    btnReplayCabin: 'New Run from Cabin',
    gameoverBadge: 'Studio Crisis',
    gameoverTitle: 'Studio Closed!',
    gameoverSubtitle: 'Missed the deadline or lost all artists… Dust off and try again!',
    btnRetry: 'Try Again!',
    endStatPub: 'Studio Rank',
    endStatPages: 'Total Pages',
    endStatRep: 'Reputation',
    endStatSalary: 'Funds Left',
    pagesUnit: '{n} pp',
    // World markers & prompts
    doorTag: '🚪 Outside ➔ Shops',
    markerLeftMeta: '💔 Quit · Recruitable',
    markerPotShort: 'Pot',
    markerLeftSpeech: '"I can\'t take this… I\'m leaving for another publisher!"',
    markerLeftNeed: '📣 Press [E] to Recruit',
    markerUrgentNeed: '⚠️ Hurry! {hint}',
    markerTiedNeed: '✏️ Drawing {pct}%',
    markerDoneHit: '🌟 MASTERPIECE!!',
    markerDoneNormal: '✅ Chapter Done',
    promptShop: 'Shop {emoji} {name}',
    promptRecruitFree: '📣 Emergency Hire (FREE)',
    promptRecruitPaid: 'Recruit Artist ({money})',
    promptNurtureCd: 'Cheer CD {sec}s',
    promptNurture: '💖 Cheer {name}',
    promptBruteReady: '⚡ Selective Burst (50/50 Hit!)',
    promptBruteLocked: '⚡ Selective Burst ({min}% Rage)',
    promptDeliver: 'Give {emoji}{name}!',
    promptGift: 'Gift {emoji} (+Affection)',
    promptNag: 'Check ({emoji}{name})',
    promptRush: 'Speed Up (+Progress)',
    promptRewardGift: 'Treat Artist (+Affection)',
    promptPickup: 'Pick Up {emoji}{name}',
    // Toasts & Impacts
    toastShopLocked: '🔒 {name} unlocks at Publisher Lv.{lv}!',
    toastNotEnoughMoney: '💰 Not enough funds! Need {diff} more',
    toastBuySuccess: '🛍️ Bought {emoji} {name}!',
    impactStar: 'STAR ACE!!',
    toastStar: '⭐ {name} is now a Star Artist! Masterpiece odds boosted!',
    toastCoachNoMoney: '💰 Not enough funds! Coaching costs {cost}',
    toastCoachOk: '💖 Coached {name}! Affection +{aff} · Potential {pot}',
    toastRecruitNoMoney: '💰 Not enough funds! Recruiting costs {cost}',
    impactRecruit: 'NEW HIRE!!',
    toastRecruitFree: '📣 Emergency grant! Hired a free replacement for {name}!',
    toastRecruitPaid: '📣 A new artist joined {name}\'s desk!',
    impactStart: 'LET\'S PUBLISH!!',
    toastIntro: '🏚️ Shift start! Helping artists builds Rage—at 100% you erupt! Use 50/50 Burst at ≥25%!',
    toastSkipIntro: '🏚️ Lv.1 Tiny Cabin open! Fulfill requests and grow into a Top-Tier Publisher!',
    impactExpand: 'EXPANDED!! {name}',
    toastExpand: '🎉 Studio upgraded to {badge} (Min {min} staff)!{shops}',
    toastExpandShops: ' New shop open: {list}!',
    impactNextIssue: 'ISSUE #{day}!!',
    toastNextIssue: '📰 Issue #{day} started! +100s deadline & office items reshuffled!',
    impactHit: 'MASTERPIECE!!',
    toastHit: '🌟 {name} drew a MASTERPIECE! Rep +{rep} · Funds +{money}',
    toastDone: '✅ {name} submitted! Rep +{rep} · Funds +{money}',
    toastUnderstaffed: '⚠️ Understaffed! Lv.{lv} needs {min}+ artists ({alive}/{min}). Click Quick Hire!',
    impactLeft: 'ARTIST QUIT!!',
    toastLeft: '💔 {name} ({reason}) hit 0 affection and walked out!',
    reasonIgnored: 'ignored too long',
    reasonBurstFail: 'scared by failed burst',
    impactFulfill: 'EXCUSE SOLVED!!',
    toastFulfill: '✨ Solved {name}\'s excuse! Affection +{aff} · Rage +{rage}%',
    impactEruption: 'ERUPTION!! ARTIST FLED!!',
    toastEruption: '👹 100% Rage Natural Eruption!! You scolded {name} right out the door!!',
    toastBurstInvalid: '⚠️ Selective Burst only works on slacking or drawing artists!',
    toastBurstNeedRage: '⚡ Need at least {min}% Rage for Selective Burst!',
    impactBurstHit: 'BURST MIRACLE!!',
    toastBurstHit: '🌟 50/50 MIRACLE!! Selective Burst forged {name}\'s Masterpiece!!',
    impactBurstFail: 'BURST BACKFIRED!!',
    toastBurstFail: '💢 50/50 Burst backfired! {name} panicked: Affection -{drop}!',
    burstKickerEruption: '💢 RAGE ERUPTION!!',
    burstKickerSelective: '⚡ FORCED CRUNCH!!',
    burstSfxEruption: 'KABOOM!!',
    burstSfxSelectiveHit: 'BAM!!',
    burstSfxSelectiveFail: 'CRACK!!',
    burstCanvasSfx1Eruption: 'RAGE BURST!!',
    burstCanvasSfx2Eruption: 'RUMBLE!!',
    burstCanvasSfx1Hit: 'CRUNCH TIME!!',
    burstCanvasSfx2Hit: 'GENIUS!!',
    burstCanvasSfx1Fail: 'CRUNCH TIME!!',
    burstCanvasSfx2Fail: 'PANIC!!',
    toastNurtureCd: '⏳ Wait {sec}s before cheering {name} again',
    impactNurture: 'AFFECTION UP♥',
    toastNurtureOk: '💖 Cheered {name}! Affection +{aff} · Potential {pot}',
    toastGiftOk: '🎁 Gifted {emoji}{item} to {name}! Affection +18',
    toastRewardGiftOk: '🎁 Treated {name} with {item}! Affection +16 · Potential up',
    whereShop: 'Outside {station} ({money})',
    whereOffice: 'Random spot in office',
    toastPickup: '🎒 Picked up: {emoji} {name}',
    toastBurstPromptNeed: '⚡ Need {min}% Rage for Selective Burst! Help artists to build Rage!',
    toastBurstReadyHint: '⚡ Burst Ready ({rage}%)! Press [F] near an artist for 50/50 Burst!',
    toastCalmBack: '😮‍💨 Cooled down back to a peaceful Goblin…',
    toastItemMoved: '✨ {emoji}{item} appeared at "{spot}"!',
    toastIgnored: '⚠️ Too slow! {name} is upset: Affection -{loss}',
    // 3D Signs
    cabinSign1: 'TINY CABIN ERA',
    cabinSign2: 'Earn Rep to Expand!',
    topSign1: '👑 TOP-TIER PUBLISHER',
    topSign2: 'Hall of Legends · Hit Factory',
    shopLockedSub: 'Opens at Studio Lv.{lv}!',
    corkboardHeader: '📌 EDITORIAL STORYBOARD & ROUGHS',
    awardPlaqueTitle: 'S{n} MANGA AWARD',
  },
  ja: {
    gameTitle: '締切ゴブリン編集部',
    titleBadge: '漫画編集部経営 × 3D 催促アクション',
    titleSubtitle:
      '夢いっぱいの新人緑肌編集者が入社！「ボロ小屋」からスタートし、漫画家の珍言い訳を解決＆「選択バースト」を駆使して「一流出版社」を目指そう！',
    guide1Title: '🏚️ ボロ小屋から一流へ',
    guide1Desc: '原稿を完成させて名声を稼ぎ、オフィスを拡張して新作家を解放！',
    guide2Title: '🔥 要求解決でバースト蓄積',
    guide2Desc: '言い訳を解決するとバースト値が上昇！100%の自然爆発で作家が逃亡！',
    guide3Title: '⚡ 選択バースト 50/50',
    guide3Desc: '25%以上で任意発動：50%で神作誕生 / 50%で好感度ダウン！',
    guide4Title: '🏆 季刊マンガ大賞',
    guide4Desc: '毎シーズン決算で出版社ランクと好感度に応じ賞金＆栄誉を授与！',
    btnStart: '編集部スタート！',
    bestSummary: '🏆 最高記録：{pub} · 名声 {rep} · 累計 {pages} 頁',
    hudRep: '名声 {rep} / {next}',
    hudRepMax: '👑 MAX名声 {rep}',
    hudMinArtists: '最低{n}名',
    hudDayLabel: '第 {day} 号 · 原稿',
    hudChapters: '{done} / {total} 話',
    hudSeasonLabel: '🏆 第{season}期 マンガ大賞',
    hudSeasonProg: '{done} / {total} 話',
    hudTimerLabel: '締切まで',
    hudSalaryLabel: '💰 資金',
    hudRosterBtn: '⭐ 漫画家',
    hudTasksBtn: '📋 タスク',
    hudTasksEmpty: '全員執筆中！',
    hudTaskStatusExcuse: '言い訳中',
    hudTaskStatusTied: '執筆 {pct}%',
    hudTaskStatusDone: '入稿済',
    hudTaskStatusLeft: '離職',
    hudTaskRecruit: '📣 新人採用',
    hudTaskDeliverNow: '✨ 今すぐ渡す！',
    hudTaskTapHint: 'タップで移動',
    hudMoreLabel: '設定・進捗',
    hudHeldPrefix: '🎒 所持：',
    hudHeldEmpty: 'なし',
    rageTooltip: 'クリックまたは [F] で近くの漫画家に選択バースト (50/50)',
    rageNatural: '自然爆発!! 暴走中!',
    rageNaturalBadge: '💢 自然爆発!',
    rageVoluntary: '選択バースト!!',
    rageVoluntaryBadge: '⚡ バースト中!',
    rageCritical: '危険!! バースト {val}%',
    rageCriticalBadge: '⚠️ 今すぐ選択発動!',
    rageReady: '選択バースト可 · {val}%',
    rageReadyBadge: '⚡ 50/50発動OK',
    rageCalm: '平常ゴブリン · 怒り {val}%',
    rageCalmBadge: '⚡ 50/50バースト',
    understaffedText: '⚠️ 人手不足！Lv.{lv}は最低{min}名必要（現在 {alive}/{min}）',
    btnUrgentFree: '📣 緊急補助採用 (無料)',
    btnUrgentPaid: '📣 緊急採用 ({cost})',
    thumbNurture: '応援',
    thumbInteract: '話す',
    thumbBrute: '爆発',
    thumbJump: '跳ぶ',
    btnCutsceneSkip: 'スキップ ⏭',
    shopSalary: '💰 所持資金：{money}',
    btnShopClose: '商店街を出る',
    shopNeedBadge: '⭐ 先生急募',
    shopBuyBtn: '購入 ({money})',
    shopCantAfford: '資金不足 ({money})',
    rosterTitle: '⭐ 漫画家チーム育成',
    rosterSummary: '👥 人数 {alive}/{min} · ⭐看板 {stars}/{maxStars} · 💰{money}',
    rosterDesc:
      'ランクごとに最低人数が必要！好感度とポテンシャルを上げ、⭐看板作家を指定すると「神作誕生!!」確率が大幅アップ！',
    btnRosterClose: '編集部へ戻る',
    rosterLeftBadge: '離脱済',
    rosterLeftUnderstaffed: '⚠️ 最低人数を下回っています！今すぐ代わりの漫画家を採用！',
    rosterLeftDesc: '好感度低下や自然爆発で移籍してしまいました…新人を採用できます！',
    rosterStats: '素質 {stars} ({pot}) · 神作率 {hit}%',
    rosterAffection: '好感度 {aff}/100 · {desc}',
    rosterBtnFreeRecruit: '📣 緊急補助採用 (無料!)',
    rosterBtnRecruit: '📣 新人採用 ({money})',
    rosterBtnUnstar: '👑 看板作家 (解除)',
    rosterBtnStar: '⭐ 看板に指定',
    rosterBtnCoach: '💖 特訓 ({money})',
    surveyTitle: '📊 週刊読者アンケート結果',
    surveyBadge: '第 {n} 回アンケート',
    surveySubtitle: '最新号の読者ハガキが集計完了！反響により漫画家の素質が変動しました：',
    surveyPotDelta: '素質 {old} → {new} ({arrow}{sign}{delta})',
    btnSurveyClose: '了解！催促再開 ▶',
    // Seasonal Awards Ceremony
    awardsBanner: '🏆 第{season}期 · マンガ大賞 授賞式',
    awardsTitle: '季刊マンガ大賞 授賞式！',
    awardsScoreBreakdown: '出版社 Lv.{lv} · 平均好感 {avg} · 今期の神作 {hits} 本',
    awardsWinnersHeader: '🏅 今期の受賞作品',
    awardsPrizeMoney: '💰 賞金ボーナス',
    awardsRepBonus: '🌟 名声ボーナス',
    awardsClaimBtn: '🎉 賞金を受け取り第{nextSeason}期へ ▶',
    awardsToast: '🏆 第{season}期【{tier}】受賞！賞金 +{money} · 名声 +{rep}！',
    awardsImpact: 'マンガ大賞!!',
    // End screens
    pauseBadge: 'ひと休み',
    pauseTitle: '一時停止',
    pauseSubtitle: '深呼吸して、バースト値が100%にならないよう注意しよう！',
    btnResume: '編集に戻る',
    btnRestart: '最初から',
    victoryBadge: '👑 目標達成！一流出版社が誕生！',
    victoryTitle: '一流出版社！',
    victorySubtitle: 'ボロ小屋から成り上がり、最高の漫画家たちと伝説を築き上げた！',
    btnEndless: 'エンドレス経営を続ける',
    btnReplayCabin: 'ボロ小屋から再挑戦',
    gameoverBadge: '経営危機',
    gameoverTitle: '出版社が閉業…！',
    gameoverSubtitle: '締切オーバーか作家が全員離脱してしまいました…もう一度挑戦しよう！',
    btnRetry: 'リベンジする！',
    endStatPub: '出版社ランク',
    endStatPages: '合計完成頁',
    endStatRep: '累計名声',
    endStatSalary: '残り資金',
    pagesUnit: '{n} 頁',
    // World markers & prompts
    doorTag: '🚪 外へ ➔ 商店街',
    markerLeftMeta: '💔 離脱済 · 採用可',
    markerPotShort: '素',
    markerLeftSpeech: '「もう限界…別の出版社へ移籍します！」',
    markerLeftNeed: '📣 近づいて [E] で新人採用',
    markerUrgentNeed: '⚠️ 急いで！{hint}',
    markerTiedNeed: '✏️ 執筆中 {pct}%',
    markerDoneHit: '🌟 伝説の神作誕生!!',
    markerDoneNormal: '✅ 今号脱稿！',
    promptShop: '入店 {emoji} {name}',
    promptRecruitFree: '📣 緊急補助採用 (無料)',
    promptRecruitPaid: '新人採用 ({money})',
    promptNurtureCd: '応援待機 {sec}s',
    promptNurture: '💖 {name}を応援',
    promptBruteReady: '⚡ 選択バースト (50/50神作!)',
    promptBruteLocked: '⚡ 選択バースト ({min}%必要)',
    promptDeliver: '{emoji}{name}を渡す！',
    promptGift: '{emoji}を差し入れ (+好感)',
    promptNag: '催促 ({emoji}{name}必要)',
    promptRush: 'ペースアップ (+進捗)',
    promptRewardGift: '労いギフト (+好感)',
    promptPickup: '{emoji}{name}を拾う',
    // Toasts & Impacts
    toastShopLocked: '🔒 {name}は出版社 Lv.{lv} でオープンします！',
    toastNotEnoughMoney: '💰 資金不足！あと {diff} 足りません',
    toastBuySuccess: '🛍️ 購入完了！{emoji} {name}をゲット',
    impactStar: '看板エース!!',
    toastStar: '⭐ {name}が看板作家に！神作率が大幅アップ！',
    toastCoachNoMoney: '💰 資金不足！特訓には {cost} 必要です',
    toastCoachOk: '💖 {name}を特訓！好感 +{aff} · 素質 {pot}',
    toastRecruitNoMoney: '💰 資金不足！採用には {cost} 必要です',
    impactRecruit: '新人着任!!',
    toastRecruitFree: '📣 緊急補助！{name}の席に無料で新人を採用しました！',
    toastRecruitPaid: '📣 {name}の席に新しい漫画家が加入しました！',
    impactStart: '連載開始!!',
    toastIntro: '🏚️ 業務開始！言い訳解決で怒りが溜まり100%で自然爆発！25%以上で【選択バースト】を狙おう！',
    toastSkipIntro: '🏚️ Lv.1 ボロ小屋オープン！要求を叶えて一流出版社を目指そう！',
    impactExpand: '社屋拡張!! {name}',
    toastExpand: '🎉 出版社が {badge} に昇格（最低{min}名）！{shops}',
    toastExpandShops: ' 商店街に新店舗：{list}！',
    impactNextIssue: '第{day}号 始動!!',
    toastNextIssue: '📰 第{day}号スタート！締切+100秒＆社内アイテムを再配置！',
    impactHit: '神作誕生!!',
    toastHit: '🌟 {name}が神作を描き上げた！名声 +{rep} · 資金 +{money}',
    toastDone: '✅ {name}が脱稿！名声 +{rep} · 資金 +{money}',
    toastUnderstaffed: '⚠️ 人手不足！Lv.{lv}は最低{min}名必要（現在 {alive}/{min}）！緊急採用しよう！',
    impactLeft: '移籍離脱!!',
    toastLeft: '💔 {name}（{reason}）の好感度が0になり離脱しました！',
    reasonIgnored: '放置されすぎた',
    reasonBurstFail: '選択バースト失敗で萎縮',
    impactFulfill: '言い訳解決!!',
    toastFulfill: '✨ {name}の珍言い訳を解決！好感 +{aff} · 怒り +{rage}%',
    impactEruption: '自然爆発!! 作家逃亡!!',
    toastEruption: '👹 怒り100%自然爆発！！{name}を怒鳴り飛ばしてしまった！！',
    toastBurstInvalid: '⚠️ 選択バーストはサボり中か執筆中の作家にのみ有効！',
    toastBurstNeedRage: '⚡ 【選択バースト】にはバースト値 {min}% 以上が必要！',
    impactBurstHit: '奇跡の神作!!',
    toastBurstHit: '🌟 50/50 奇跡命中！！選択バーストで{name}の神作が誕生！！',
    impactBurstFail: 'バースト失敗!!',
    toastBurstFail: '💢 50/50 失敗！{name}が怯えて好感度 -{drop}！',
    burstKickerEruption: '💢 怒り大爆発!!',
    burstKickerSelective: '⚡ 強制催促!!',
    burstSfxEruption: 'ドカーン!!',
    burstSfxSelectiveHit: 'ドドン!!',
    burstSfxSelectiveFail: 'ガーン!!',
    burstCanvasSfx1Eruption: '怒り爆発!!',
    burstCanvasSfx2Eruption: 'ゴゴゴゴ!!',
    burstCanvasSfx1Hit: '強制催促!!',
    burstCanvasSfx2Hit: '神作覚醒!!',
    burstCanvasSfx1Fail: '強制催促!!',
    burstCanvasSfx2Fail: '戦慄!!',
    toastNurtureCd: '⏳ あと {sec} 秒後に{name}を応援できます',
    impactNurture: '好感度UP♥',
    toastNurtureOk: '💖 {name}を優しく応援！好感 +{aff} · 素質 {pot}',
    toastGiftOk: '🎁 {name}に{emoji}{item}を差し入れ！好感 +18',
    toastRewardGiftOk: '🎁 {name}に{item}で労い！好感 +16 · 素質UP',
    whereShop: '外の{station} ({money})',
    whereOffice: 'オフィス内にランダム出現',
    toastPickup: '🎒 入手：{emoji} {name}',
    toastBurstPromptNeed: '⚡ 【選択バースト】は {min}% から！まずは作家の要求を叶えよう！',
    toastBurstReadyHint: '⚡ バースト準備完了 ({rage}%)！作家の近くで [F] 50/50発動！',
    toastCalmBack: '😮‍💨 穏やかな平常ゴブリンに戻った…',
    toastItemMoved: '✨ {emoji}{item}が「{spot}」に出現！',
    toastIgnored: '⚠️ 放置しすぎ！{name}が不満で好感 -{loss}',
    // 3D Signs
    cabinSign1: 'ボロ小屋時代',
    cabinSign2: '名声を稼いで社屋拡張！',
    topSign1: '👑 一流漫画出版社',
    topSign2: '業界の伝説殿堂 · 神作の揺籃',
    shopLockedSub: '出版社 Lv.{lv} で開店！',
    corkboardHeader: '📌 編集部イチオシ原稿＆ネーム壁',
    awardPlaqueTitle: '第{n}期 マンガ大賞',
  },
};

export function t(key: string, vars?: Record<string, string | number>, lang: LangCode = currentLang): string {
  const dict = UI_STRINGS[lang] ?? UI_STRINGS.zh;
  let str = dict[key] ?? UI_STRINGS.zh[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

const PUBLISHER_TEXT: Record<LangCode, Array<{ name: string; badge: string; desc: string }>> = {
  zh: [
    { level: 1, name: '簡陋小屋', badge: '🏚️ Lv.1 簡陋小屋', desc: '只有兩張書桌的破舊小屋（最低需 1 位漫畫家），門外有 24H 便利店！' },
    { level: 2, name: '新興工作室', badge: '🏡 Lv.2 新興工作室', desc: '解鎖第 3 位漫畫家「阿宅健太」（最低需 2 人），門外新開【匠人漫畫文具店】！' },
    { level: 3, name: '人氣編輯部', badge: '🏢 Lv.3 人氣編輯部', desc: '解鎖第 4 位漫畫家「貓奴美咲」（最低需 3 人），門外新開【奇葩靈感雜貨鋪】！' },
    { level: 4, name: '黃金雜誌社', badge: '🌟 Lv.4 黃金雜誌社', desc: '解鎖第 5 位王牌新人「新星阿誠」（最低需 4 人），可培養 2 位主力！' },
    { level: 5, name: '一流出版社', badge: '👑 Lv.5 一流出版社', desc: '業界傳奇殿堂（最低需 5 位全員到齊）！豪華裝潢與頂尖漫畫家團隊大集結！' },
  ].map(({ name, badge, desc }) => ({ name, badge, desc })),
  en: [
    { name: 'Tiny Cabin', badge: '🏚️ Lv.1 Tiny Cabin', desc: 'A humble two-desk hut (min 1 artist) with a 24H Convenience Store outside!' },
    { name: 'Indie Studio', badge: '🏡 Lv.2 Indie Studio', desc: 'Unlocks Kenta (min 2 artists) and opens the Artisan Stationery Shop outside!' },
    { name: 'Hit Editorial', badge: '🏢 Lv.3 Hit Editorial', desc: 'Unlocks Misaki (min 3 artists) and opens the Oddity Muse Shop outside!' },
    { name: 'Golden Magazine', badge: '🌟 Lv.4 Golden Magazine', desc: 'Unlocks Rookie Ace Makoto (min 4 artists) and allows 2 Star Artists!' },
    { name: 'Top-Tier Publisher', badge: '👑 Lv.5 Top-Tier Publisher', desc: 'Industry Hall of Fame (all 5 artists)! Luxury decor and an all-star roster!' },
  ],
  ja: [
    { name: 'ボロ小屋', badge: '🏚️ Lv.1 ボロ小屋', desc: '机が2つだけの小さな小屋（最低1名）。外には24Hコンビニあり！' },
    { name: '新興スタジオ', badge: '🏡 Lv.2 新興スタジオ', desc: '3人目の漫画家「オタク健太」解放（最低2名）＆【匠の漫画文具店】開店！' },
    { name: '人気編集部', badge: '🏢 Lv.3 人気編集部', desc: '4人目の漫画家「猫好き美咲」解放（最低3名）＆【珍霊感雑貨店】開店！' },
    { name: '黄金マガジン社', badge: '🌟 Lv.4 黄金マガジン社', desc: '5人目の超新星「ルーキー誠」解放（最低4名）、看板作家2名指定可！' },
    { name: '一流出版社', badge: '👑 Lv.5 一流出版社', desc: '業界伝説の殿堂（全員5名）！豪華内装と最強の漫画家チームが集結！' },
  ],
};

export function getPublisherText(level: number, lang: LangCode = currentLang): { name: string; badge: string; desc: string } {
  const list = PUBLISHER_TEXT[lang] ?? PUBLISHER_TEXT.zh;
  return list[Math.max(0, Math.min(list.length - 1, level - 1))];
}

const STRENGTH_TITLES: Record<LangCode, string[]> = {
  zh: ['和平實習編輯', '熱血催稿編輯', '資深總編助手', '王牌編輯主任', '傳奇出版總編'],
  en: ['Intern Editor', 'Fired-Up Editor', 'Senior Sub-Editor', 'Ace Managing Editor', 'Legendary Chief Editor'],
  ja: ['見習い編集者', '熱血催促編集', 'ベテラン副編', 'エース編集主任', '伝説の大編集長'],
};

export function getStrengthTitle(level: number, lang: LangCode = currentLang): string {
  const list = STRENGTH_TITLES[lang] ?? STRENGTH_TITLES.zh;
  return list[Math.max(0, Math.min(list.length - 1, level - 1))];
}

const PERSONALITY_TEXT: Record<LangCode, Record<ArtistPersonality, { label: string; desc: string }>> = {
  zh: {
    procrastinator: { label: '拖延症', desc: '交稿速度偏慢，拖久容易讓編輯火氣飆升' },
    sensitive: { label: '玻璃心', desc: '被發火爆發時好感度大跌，但細心鼓勵好感飆升超快！' },
    hotblooded: { label: '熱血派', desc: '爆肝手速最快，比較耐罵，高好感容易畫出熱血神作！' },
    perfectionist: { label: '完美主義', desc: '作畫較慢但潛力高，高好感時神作爆發率最高！' },
  },
  en: {
    procrastinator: { label: 'Slacker', desc: 'Draws slower and easily spikes your Rage meter' },
    sensitive: { label: 'Sensitive', desc: 'Hates bursts, but cheers boost Affection super fast!' },
    hotblooded: { label: 'Hot-Blooded', desc: 'Fastest drawing speed, tough nerves, shonen hit potential!' },
    perfectionist: { label: 'Perfectionist', desc: 'Slower pace, but highest Masterpiece rate at high Affection!' },
  },
  ja: {
    procrastinator: { label: '先延ばし癖', desc: '執筆が遅めで、編集者のバースト値が溜まりやすい' },
    sensitive: { label: 'ガラスの心', desc: '怒られると好感度急落だが、応援すると爆上がり！' },
    hotblooded: { label: '熱血派', desc: '作画スピード最速＆打たれ強い！高好感で神作連発！' },
    perfectionist: { label: '完璧主義', desc: 'じっくり描く高素質タイプ。高好感時の神作率が最高！' },
  },
};

export function getPersonalityText(id: ArtistPersonality, lang: LangCode = currentLang): { label: string; desc: string } {
  return (PERSONALITY_TEXT[lang] ?? PERSONALITY_TEXT.zh)[id];
}

const SHOP_TEXT: Record<LangCode, Record<ShopId, { name: string; shortName: string; signLine1: string; signLine2: string }>> = {
  zh: {
    convenience: { name: '24H 催稿便利店', shortName: '24H 便利店', signLine1: '24H 催稿便利店', signLine2: '能量飲 · 抹茶 · 獵奇零食' },
    stationery: { name: '匠人漫畫文具店', shortName: '漫畫文具店', signLine1: '匠人漫畫文具店', signLine2: '黃金筆 · 機械鍵帽 · 眼罩' },
    oddity: { name: '奇葩靈感雜貨鋪', shortName: '奇葩雜貨鋪', signLine1: '奇葩靈感雜貨鋪', signLine2: '逗貓棒 · 開光水晶球' },
  },
  en: {
    convenience: { name: '24H Deadline Mart', shortName: '24H Mart', signLine1: '24H DEADLINE MART', signLine2: 'Energy · Matcha · Quirky Chips' },
    stationery: { name: 'Artisan Manga Shop', shortName: 'Stationery', signLine1: 'ARTISAN MANGA SHOP', signLine2: 'Gold Pen · Keycap · Eye Mask' },
    oddity: { name: 'Oddity Muse Curios', shortName: 'Oddity Shop', signLine1: 'ODDITY MUSE CURIOS', signLine2: 'Cat Wand · Mystic Crystal' },
  },
  ja: {
    convenience: { name: '24H 催促コンビニ', shortName: '24Hコンビニ', signLine1: '24H 催促コンビニ', signLine2: 'エナドリ · 抹茶 · 珍スナック' },
    stationery: { name: '匠の漫画文具店', shortName: '漫画文具店', signLine1: '匠の漫画文具店', signLine2: '黄金ペン · キーキャップ · アイマスク' },
    oddity: { name: '珍霊感雑貨店', shortName: '珍雑貨店', signLine1: '珍霊感雑貨店', signLine2: '猫じゃらし · 開運水晶玉' },
  },
};

export function getShopText(id: ShopId, lang: LangCode = currentLang) {
  return (SHOP_TEXT[lang] ?? SHOP_TEXT.zh)[id];
}

const ITEM_TEXT: Record<LangCode, Record<ItemId, { name: string; stationName: string; desc: string }>> = {
  zh: {
    coffee: { name: '冰美式咖啡', stationName: '辦公室隨機處', desc: '免費暢飲的提神冰美式，專治腦袋藍畫面當機' },
    stylus: { name: '備用繪圖筆', stationName: '辦公室隨機處', desc: '緊急救援用的繪圖筆，從異次元找回來的備品' },
    duck: { name: '靈感橡皮鴨', stationName: '辦公室隨機處', desc: '對著它念台詞與解說劇情，分鏡卡關瞬間打通！' },
    tape: { name: '萬能電工膠帶', stationName: '辦公室隨機處', desc: '繪圖板閃爍、椅子嘎吱響，貼一圈什麼都能修！' },
    energy: { name: '限定特濃能量飲', stationName: '24H 便利店', desc: '超商限定超濃縮能量飲，瞬間開啟熱血爆肝二檔！' },
    matcha: { name: '手刷抹茶歐蕾', stationName: '24H 便利店', desc: '街角職人現泡抹茶，撫平浮躁與玻璃心的療癒神飲！' },
    chips: { name: '香菜口味洋芋片', stationName: '24H 便利店', desc: '半夜限定獵奇零嘴，一口下去反派表情靈感狂湧！' },
    goldpen: { name: '傳說黃金沾水筆', stationName: '漫畫文具店', desc: '畫起來自帶金光的傳說級沾水筆，專治線條強迫症！' },
    keycap: { name: '靜音機械鍵帽', stationName: '漫畫文具店', desc: '拯救彈飛的 Ctrl+Z 鍵！清脆手感讓修圖效率翻倍！' },
    eyemask: { name: '溫熱蒸汽眼罩', stationName: '漫畫文具店', desc: '舒緩爆肝盯螢幕的酸澀雙眼，再也不把主角畫成馬鈴薯！' },
    cattoy: { name: '豪華羽毛逗貓棒', stationName: '奇葩雜貨鋪', desc: '頂級手工羽毛逗貓棒，瞬間把壓在原稿上的貓主子引開！' },
    crystal: { name: '開光靈感水晶球', stationName: '奇葩雜貨鋪', desc: '驅散水星逆行與存在主義危機，強行召喚離家出走的靈感之神！' },
  },
  en: {
    coffee: { name: 'Iced Americano', stationName: 'Office Floor', desc: 'Free icy caffeine boost to reboot blue-screened artist brains.' },
    stylus: { name: 'Spare Stylus', stationName: 'Office Floor', desc: 'Emergency backup pen rescued from the under-desk void.' },
    duck: { name: 'Muse Rubber Duck', stationName: 'Office Floor', desc: 'Explain your plot holes to this wise duck to unblock storyboards!' },
    tape: { name: 'Omni Duct Tape', stationName: 'Office Floor', desc: 'Flickering tablet or squeaky chair? One wrap fixes everything!' },
    energy: { name: 'Hyper Energy Can', stationName: '24H Mart', desc: 'Ultra-concentrated convenience store fuel for shonen overdrive!' },
    matcha: { name: 'Whisked Matcha', stationName: '24H Mart', desc: 'Soothing artisan matcha latte that calms sensitive nerves.' },
    chips: { name: 'Cilantro Chips', stationName: '24H Mart', desc: 'Bizarre midnight snack that sparks peak villain facial expressions!' },
    goldpen: { name: 'Golden Dip Pen', stationName: 'Stationery', desc: 'Legendary glowing nib that satisfies even perfectionist inkers!' },
    keycap: { name: 'Silent Keycap', stationName: 'Stationery', desc: 'Replaces popped-off Ctrl+Z keys for lightning-fast revisions!' },
    eyemask: { name: 'Steam Eye Mask', stationName: 'Stationery', desc: 'Soothes tired eyes so the hero stops looking like a potato!' },
    cattoy: { name: 'Feather Cat Wand', stationName: 'Oddity Shop', desc: 'Deluxe feather wand to lure the bossy cat off the manuscript!' },
    crystal: { name: 'Muse Crystal Orb', stationName: 'Oddity Shop', desc: 'Banishes Mercury retrograde and summons runaway inspiration!' },
  },
  ja: {
    coffee: { name: 'アイスコーヒー', stationName: 'オフィス内', desc: '無料飲み放題の覚醒コーヒー。脳のブルースクリーンに特効！' },
    stylus: { name: '予備スタイラス', stationName: 'オフィス内', desc: '机の下の異次元から回収した緊急用ペン。' },
    duck: { name: '霊感アヒルちゃん', stationName: 'オフィス内', desc: 'セリフや設定を語りかけるとネーム詰まりが一瞬で解消！' },
    tape: { name: '万能ガムテープ', stationName: 'オフィス内', desc: '液タブのチラつきも椅子のギシギシも一巻きで完全修復！' },
    energy: { name: '特濃エナジードリンク', stationName: '24Hコンビニ', desc: 'コンビニ限定の超濃縮燃料。熱血作画ギア2を即起動！' },
    matcha: { name: '手点て抹茶ラテ', stationName: '24Hコンビニ', desc: '繊細な心と焦りを癒やす職人仕立ての至高の一杯！' },
    chips: { name: 'パクチーポテチ', stationName: '24Hコンビニ', desc: '深夜限定の珍スナック。一口で悪役の顔芸アイデアが爆発！' },
    goldpen: { name: '伝説の黄金Gペン', stationName: '漫画文具店', desc: '描くだけで金色のオーラを放つ伝説のペン先！' },
    keycap: { name: '静音キーキャップ', stationName: '漫画文具店', desc: '吹き飛んだCtrl+Zキーを救済！修正効率が倍増！' },
    eyemask: { name: 'ホットアイマスク', stationName: '漫画文具店', desc: '疲れた目をじんわり癒やし、主人公のじゃがいも化を防止！' },
    cattoy: { name: '豪華羽根猫じゃらし', stationName: '珍雑貨店', desc: '原稿の上で眠る猫様を一瞬で誘導する最高級アイテム！' },
    crystal: { name: '開運霊感水晶玉', stationName: '珍雑貨店', desc: '水星逆行を打ち払い、家出したアイデアの神を強制召喚！' },
  },
};

export function getItemText(id: ItemId, lang: LangCode = currentLang) {
  return (ITEM_TEXT[lang] ?? ITEM_TEXT.zh)[id];
}

const ARTIST_TEXT: Record<
  LangCode,
  Record<string, { name: string; mangaTitle: string; tiedQuote: string; doneQuote: string; hitQuote: string }>
> = {
  zh: {
    night_owl: {
      name: '小夜老師',
      mangaTitle: '《關於我轉生變成截稿日這檔事》',
      tiedQuote: '好喝！有幹勁了，我立刻趕稿！',
      doneQuote: '呼…這話終於畫完啦！',
      hitQuote: '靈感大爆發！！這回絕對登上人氣榜首！',
    },
    scatterbrain: {
      name: '迷糊桃子',
      mangaTitle: '《霸道主編與我的百頁草稿》',
      tiedQuote: '謝謝編輯！我會溫柔又認真畫完的！',
      doneQuote: '交稿成功～心情好好喔！',
      hitQuote: '太幸福了！！這篇愛情喜劇一定大賣！',
    },
    slacker: {
      name: '阿宅健太',
      mangaTitle: '《社畜哥布林的異世界催稿錄》',
      tiedQuote: '喔喔喔！！燃起來了，手速全開！',
      doneQuote: '熱血交稿完成！下一話更精彩！',
      hitQuote: '必殺神回完成！！銷量準備破百萬啦！！',
    },
    cat_lover: {
      name: '貓奴美咲',
      mangaTitle: '《貓主子踩壞了我的神回分鏡》',
      tiedQuote: '主子去玩逗貓棒了…細修作畫模式啟動！',
      doneQuote: '完美無瑕的原稿完成！',
      hitQuote: '每一格都是藝術！！絕對的年度神作！！',
    },
    rookie_ace: {
      name: '新星阿誠',
      mangaTitle: '《今天也在休刊的邊緣試探》',
      tiedQuote: '這支筆太神啦！！筆尖在發光！！',
      doneQuote: '超燃交稿！感謝總編栽培！',
      hitQuote: '世代神作誕生！！全社準備開香檳慶祝！！',
    },
  },
  en: {
    night_owl: {
      name: 'Sensei Yoru',
      mangaTitle: '"That Time I Reincarnated as a Deadline"',
      tiedQuote: 'Refreshing! Energy restored, drawing now!',
      doneQuote: 'Phew… chapter finally finished!',
      hitQuote: 'Pure inspiration!! Straight to #1 on the charts!',
    },
    scatterbrain: {
      name: 'Momo-chan',
      mangaTitle: '"Bossy Editor & My 100-Page Draft"',
      tiedQuote: 'Thanks, Editor! I’ll ink this with care!',
      doneQuote: 'Submitted! Feeling super happy today!',
      hitQuote: 'So heartwarming!! This rom-com is a smash hit!',
    },
    slacker: {
      name: 'Otaku Kenta',
      mangaTitle: '"Goblin Editor\'s Isekai Chasing Log"',
      tiedQuote: 'WHOA!! I’m fired up! Maximum pen speed!',
      doneQuote: 'Hot-blooded chapter done! Next one’s bigger!',
      hitQuote: 'ULTIMATE CHAPTER!! One million copies incoming!!',
    },
    cat_lover: {
      name: 'Cat-Mom Misaki',
      mangaTitle: '"My Cat Stepped on the Climax Panel"',
      tiedQuote: 'Kitty is distracted… Precision inking mode ON!',
      doneQuote: 'Flawless manuscript complete!',
      hitQuote: 'Every panel is fine art!! Manga of the Year!!',
    },
    rookie_ace: {
      name: 'Rookie Makoto',
      mangaTitle: '"Flirting with Hiatus Again Today"',
      tiedQuote: 'This pen is glowing!! Let’s make history!!',
      doneQuote: 'Blazing delivery! Thanks for believing in me!',
      hitQuote: 'A GENERATIONAL MASTERPIECE!! Pop the champagne!!',
    },
  },
  ja: {
    night_owl: {
      name: '夜ふかし先生',
      mangaTitle: '『転生したら締切日だった件』',
      tiedQuote: 'うまい！やる気復活、今すぐ描くぞ！',
      doneQuote: 'ふぅ…今週分なんとか脱稿した！',
      hitQuote: '神が降りた！！絶対アンケート1位間違いなし！',
    },
    scatterbrain: {
      name: 'ドジっ子桃子',
      mangaTitle: '『ドS編集長と百ページのネーム』',
      tiedQuote: '編集さんありがとう！丁寧に仕上げますね！',
      doneQuote: '脱稿完了～気分スッキリです♪',
      hitQuote: '幸せすぎる！！このラブコメ絶対ヒットします！',
    },
    slacker: {
      name: 'オタク健太',
      mangaTitle: '『社畜ゴブリンの異世界催促録』',
      tiedQuote: 'うおおお！！燃えてきた、作画全開だぜ！',
      doneQuote: '熱血脱稿！次号はもっとヤバいぞ！',
      hitQuote: '必殺の神回完成！！累計百万部まっしぐら！！',
    },
    cat_lover: {
      name: '猫好き美咲',
      mangaTitle: '『猫様が神回の原稿を踏んだ件』',
      tiedQuote: '猫様が遊んでる隙に…超精密作画モード起動！',
      doneQuote: '完璧な原稿が完成しました！',
      hitQuote: '全コマが芸術作品！！間違いなく年間大賞！！',
    },
    rookie_ace: {
      name: 'ルーキー誠',
      mangaTitle: '『今日も休載ギリギリ生活』',
      tiedQuote: 'このペン凄すぎる！！ペン先が光ってる！！',
      doneQuote: '爆速脱稿！編集長のご指導のおかげです！',
      hitQuote: '時代を変える傑作誕生！！祝杯の準備を！！',
    },
  },
};

export function getArtistText(id: string, lang: LangCode = currentLang) {
  const map = ARTIST_TEXT[lang] ?? ARTIST_TEXT.zh;
  return map[id] ?? map.night_owl;
}

const EXCUSE_TEXT: Record<LangCode, Record<string, { excuse: string; solutionHint: string; solvedQuote: string }>> = {
  zh: {
    coffee_bsod: { excuse: '腦袋出現藍畫面當機了！快給我冰美式咖啡強制重開機！', solutionHint: '找辦公室的 🧊☕冰美式咖啡', solvedQuote: '咕嚕咕嚕…系統重開成功！手速回來了！' },
    coffee_sleepy: { excuse: '眼皮比截稿日還重…沒冰美式我會直接睡死在原稿上！', solutionHint: '找辦公室的 🧊☕冰美式咖啡', solvedQuote: '醒了醒了！這回直接爆肝畫完！' },
    stylus_blackhole: { excuse: '繪圖筆被桌底異次元黑洞吸走了！總不能用手指沾墨水吧？', solutionHint: '找辦公室的 ✏️備用繪圖筆', solvedQuote: '得救了！有筆就能把名場面畫出來！' },
    stylus_blunt: { excuse: '筆尖磨成圓頭了，現在畫出來的線比我的拖稿紀錄還粗！', solutionHint: '找辦公室的 ✏️備用繪圖筆', solvedQuote: '新筆超順手！線條銳利度 MAX！' },
    duck_plot: { excuse: '主角為什麼要黑化我卡關三小時！快拿靈感橡皮鴨讓我對著它講台詞！', solutionHint: '找辦公室的 🦆💡靈感橡皮鴨 陪練台詞', solvedQuote: '嘎嘎！跟鴨子聊完瞬間想通反轉劇情了！' },
    duck_philosophy: { excuse: '分鏡節奏全卡死！我急需跟靈感橡皮鴨進行一場深度哲學對談！', solutionHint: '找辦公室的 🦆💡靈感橡皮鴨 解開分鏡心結', solvedQuote: '橡皮鴨眼神充滿智慧…我悟了！！' },
    tape_tablet: { excuse: '繪圖板接觸不良一直閃爍！快找萬能膠帶把它跟我的靈魂一起黏牢！', solutionHint: '找辦公室的 🩹🔧萬能電工膠帶 固定繪圖板', solvedQuote: '貼上膠帶居然真的不閃了！科學奇蹟！' },
    tape_chair: { excuse: '椅子一直嘎吱響害我節奏全亂！快用萬能膠帶幫我封印它！', solutionHint: '找辦公室的 🩹🔧萬能電工膠帶 封印椅子', solvedQuote: '世界安靜了！現在進入無我畫稿境界！' },
    energy_shonen: { excuse: '熱血打鬥回少了靈魂！去便利店買限定特濃能量飲幫我開二檔！', solutionHint: '去 🏪24H便利店 買 ⚡🥫限定特濃能量飲', solvedQuote: '喔喔喔！！腎上腺素狂飆，筆尖冒煙啦！' },
    energy_overclock: { excuse: '手速跟不上腦洞了！急需便利店的限定特濃能量飲超頻！', solutionHint: '去 🏪24H便利店 買 ⚡🥫限定特濃能量飲', solvedQuote: '超頻啟動！！一秒三格不是夢！' },
    matcha_zen: { excuse: '心浮氣躁畫不出戀愛泡泡！快去便利店買手刷抹茶歐蕾淨化心靈！', solutionHint: '去 🏪24H便利店 買 🍵✨手刷抹茶歐蕾', solvedQuote: '好香好療癒～戀愛少女心大爆發！' },
    chips_cilantro: { excuse: '半夜突然超想吃獵奇零食！沒有香菜口味洋芋片我畫不出反派的邪惡臉！', solutionHint: '去 🏪24H便利店 買 🌿🥔香菜口味洋芋片', solvedQuote: '唔哇這衝擊味蕾的味道！反派顏藝完美還原！' },
    chips_midnight: { excuse: '嘴巴好寂寞想嚼脆脆的怪東西！快去便利店買香菜洋芋片救我！', solutionHint: '去 🏪24H便利店 買 🌿🥔香菜口味洋芋片', solvedQuote: '卡滋卡滋！靈感隨著香菜味衝上腦門啦！' },
    goldpen_climax: { excuse: '這話是世紀大高潮，沒用文具店的傳說黃金沾水筆根本對不起讀者！', solutionHint: '去 ✏️漫畫文具店 買 🖊️👑傳說黃金沾水筆', solvedQuote: '這支筆在發光！！每一條網線都是藝術品！' },
    keycap_ctrlz: { excuse: 'Ctrl+Z 鍵被我按到彈飛進虛空了！快去文具店買靜音機械鍵帽救命！', solutionHint: '去 ✏️漫畫文具店 買 ⌨️✨靜音機械鍵帽 修鍵盤', solvedQuote: '喀哒喀哒！我的復原鍵復活了！安心狂畫！' },
    keycap_shortcut: { excuse: '快捷鍵卡死讓我沒辦法縮放畫布！急需文具店的靜音機械鍵帽！', solutionHint: '去 ✏️漫畫文具店 買 ⌨️✨靜音機械鍵帽', solvedQuote: '這鍵帽手感太神啦！修圖速度直接起飛！' },
    eyemask_samba: { excuse: '連續盯螢幕十二小時，我已經看到分鏡在跳森巴舞了…快買蒸汽眼罩！', solutionHint: '去 ✏️漫畫文具店 買 😴♨️溫熱蒸汽眼罩 護眼', solvedQuote: '呼～眼睛瞬間復活！分鏡乖乖站好啦！' },
    eyemask_potato: { excuse: '眼睛酸到把男主角畫成馬鈴薯了！快去文具店買溫熱蒸汽眼罩！', solutionHint: '去 ✏️漫畫文具店 買 😴♨️溫熱蒸汽眼罩', solvedQuote: '溫熱超舒服！男主角終於變回帥哥了！' },
    cattoy_boss: { excuse: '貓主子霸佔原稿當睡墊，敢趕牠我就會被抓花！快去奇葩雜貨鋪買逗貓棒！', solutionHint: '去 🔮奇葩雜貨鋪 買 🪶🐱豪華羽毛逗貓棒 調虎離山', solvedQuote: '主子去追羽毛了！趁現在極速完稿！' },
    crystal_mercury: { excuse: '今天水星逆行害我陷入存在主義危機…快去奇葩雜貨鋪買開光水晶球驅邪！', solutionHint: '去 🔮奇葩雜貨鋪 買 🔮⚡開光靈感水晶球 破除水逆', solvedQuote: '水晶球指示我下一格要畫大爆炸！太準啦！' },
    crystal_muse: { excuse: '靈感之神離家出走了！快去奇葩雜貨鋪買開光靈感水晶球把祂召喚回來！', solutionHint: '去 🔮奇葩雜貨鋪 買 🔮⚡開光靈感水晶球 召喚靈感', solvedQuote: '靈感之神降臨！！這回劇情直接封神！' },
  },
  en: {
    coffee_bsod: { excuse: 'My brain hit a blue screen! Get me an Iced Americano to force-reboot!', solutionHint: 'Find 🧊☕Iced Americano in office', solvedQuote: 'Gulp… System rebooted! Hand speed is back!' },
    coffee_sleepy: { excuse: 'My eyelids weigh more than the deadline… Iced Americano or I pass out!', solutionHint: 'Find 🧊☕Iced Americano in office', solvedQuote: 'Wide awake! Finishing this chapter in one sprint!' },
    stylus_blackhole: { excuse: 'The under-desk black hole ate my stylus! I can’t ink with my finger!', solutionHint: 'Find ✏️Spare Stylus in office', solvedQuote: 'Saved! Time to draw that legendary spread!' },
    stylus_blunt: { excuse: 'My nib is worn flat—my lines are thicker than my hiatus record!', solutionHint: 'Find ✏️Spare Stylus in office', solvedQuote: 'Crisp new nib! Line art sharpness MAX!' },
    duck_plot: { excuse: 'Stuck for 3 hours on the hero’s plot twist! Bring the Muse Rubber Duck!', solutionHint: 'Find 🦆💡Muse Rubber Duck in office', solvedQuote: 'Quack! Talking to the duck unlocked the whole twist!' },
    duck_philosophy: { excuse: 'Storyboard pacing is jammed! I need a deep chat with the Rubber Duck!', solutionHint: 'Find 🦆💡Muse Rubber Duck in office', solvedQuote: 'Such wisdom in those plastic eyes… I get it now!' },
    tape_tablet: { excuse: 'My tablet keeps flickering! Grab Omni Duct Tape to tape my soul together!', solutionHint: 'Find 🩹🔧Omni Duct Tape in office', solvedQuote: 'It actually stopped flickering! Pure science!' },
    tape_chair: { excuse: 'My squeaky chair is ruining my rhythm! Seal it with Duct Tape!', solutionHint: 'Find 🩹🔧Omni Duct Tape in office', solvedQuote: 'Sweet silence! Entering zen drawing mode!' },
    energy_shonen: { excuse: 'This fight scene lacks soul! Buy a Hyper Energy Can at the 24H Mart!', solutionHint: 'Buy ⚡🥫Hyper Energy at 🏪24H Mart', solvedQuote: 'WHOA!! Adrenaline surging—my pen is smoking!' },
    energy_overclock: { excuse: 'My hand can’t keep up with my brain! Need Hyper Energy to overclock!', solutionHint: 'Buy ⚡🥫Hyper Energy at 🏪24H Mart', solvedQuote: 'OVERCLOCKED!! Three panels per second!' },
    matcha_zen: { excuse: 'Too jittery to draw romance sparkles! Buy Whisked Matcha at 24H Mart!', solutionHint: 'Buy 🍵✨Whisked Matcha at 🏪24H Mart', solvedQuote: 'So fragrant and calming~ Shoujo bubbles overflowing!' },
    chips_cilantro: { excuse: 'Craving weird snacks! Without Cilantro Chips I can’t draw the villain’s sneer!', solutionHint: 'Buy 🌿🥔Cilantro Chips at 🏪24H Mart', solvedQuote: 'Whoa, what a wild flavor! Villain face nailed!' },
    chips_midnight: { excuse: 'Need something weirdly crunchy! Grab Cilantro Chips from 24H Mart!', solutionHint: 'Buy 🌿🥔Cilantro Chips at 🏪24H Mart', solvedQuote: 'Crunch crunch! Bizarre inspiration unlocked!' },
    goldpen_climax: { excuse: 'It’s the climax chapter! Only the Golden Dip Pen from Stationery will do!', solutionHint: 'Buy 🖊️👑Golden Dip Pen at ✏️Stationery', solvedQuote: 'It glows!! Every screentone is a masterpiece!' },
    keycap_ctrlz: { excuse: 'My Ctrl+Z key flew into the void! Buy a Silent Keycap at Stationery!', solutionHint: 'Buy ⌨️✨Silent Keycap at ✏️Stationery', solvedQuote: 'Clickity-clack! Undo is alive again!' },
    keycap_shortcut: { excuse: 'My zoom shortcut is jammed! Need a Silent Keycap from Stationery!', solutionHint: 'Buy ⌨️✨Silent Keycap at ✏️Stationery', solvedQuote: 'Silky smooth keycap! Editing speed doubled!' },
    eyemask_samba: { excuse: '12 hours on screen—the panels are dancing salsa! Get a Steam Eye Mask!', solutionHint: 'Buy 😴♨️Steam Eye Mask at ✏️Stationery', solvedQuote: 'Ahh~ Eyes refreshed! The panels stopped dancing!' },
    eyemask_potato: { excuse: 'My eyes are so sore I drew the hero as a potato! Need a Steam Eye Mask!', solutionHint: 'Buy 😴♨️Steam Eye Mask at ✏️Stationery', solvedQuote: 'So warm! The hero is handsome again!' },
    cattoy_boss: { excuse: 'My cat claimed the manuscript as a bed! Buy a Feather Cat Wand at Oddity Shop!', solutionHint: 'Buy 🪶🐱Cat Wand at 🔮Oddity Shop', solvedQuote: 'Kitty’s chasing feathers! Speed-inking now!' },
    crystal_mercury: { excuse: 'Mercury is in retrograde! Buy a Muse Crystal Orb at Oddity Shop!', solutionHint: 'Buy 🔮⚡Crystal Orb at 🔮Oddity Shop', solvedQuote: 'The orb says next panel needs a giant explosion!' },
    crystal_muse: { excuse: 'The God of Inspiration ran away! Summon them with the Muse Crystal Orb!', solutionHint: 'Buy 🔮⚡Crystal Orb at 🔮Oddity Shop', solvedQuote: 'Inspiration descended!! This plot is legendary!' },
  },
  ja: {
    coffee_bsod: { excuse: '脳がブルースクリーンで停止！アイスコーヒーで強制再起動させて！', solutionHint: '社内の 🧊☕アイスコーヒー を探す', solvedQuote: 'ゴクゴク…再起動完了！作画速度復活！' },
    coffee_sleepy: { excuse: 'まぶたが締切より重い…アイスコーヒーがないと原稿で寝落ちする！', solutionHint: '社内の 🧊☕アイスコーヒー を探す', solvedQuote: '目が覚めた！このまま一気に描き切るぞ！' },
    stylus_blackhole: { excuse: 'ペンが机の下のブラックホールに吸われた！指で描くわけには…！', solutionHint: '社内の ✏️予備スタイラス を探す', solvedQuote: '助かった！これで名シーンが描ける！' },
    stylus_blunt: { excuse: 'ペン先が丸まって、私の遅刻歴より線が太くなっちゃった！', solutionHint: '社内の ✏️予備スタイラス を探す', solvedQuote: '新品最高！線のキレがMAXだ！' },
    duck_plot: { excuse: '主人公闇落ちの理由で3時間詰まった！霊感アヒルに相談させて！', solutionHint: '社内の 🦆💡霊感アヒルちゃん を探す', solvedQuote: 'ガーガー！アヒルと話したら神展開を思いついた！' },
    duck_philosophy: { excuse: 'コマ割りが完全に詰んだ！アヒルと深い哲学対談が必要だ！', solutionHint: '社内の 🦆💡霊感アヒルちゃん を探す', solvedQuote: 'アヒルの瞳に宿る知恵…悟ったぞ！！' },
    tape_tablet: { excuse: '液タブが接触不良でチラつく！万能ガムテープで魂ごと固定して！', solutionHint: '社内の 🩹🔧万能ガムテープ を探す', solvedQuote: '貼ったら本当に直った！科学の奇跡！' },
    tape_chair: { excuse: '椅子がギシギシ鳴って集中できない！ガムテープで封印して！', solutionHint: '社内の 🩹🔧万能ガムテープ を探す', solvedQuote: '静寂が訪れた！無我の執筆ゾーン突入！' },
    energy_shonen: { excuse: '熱いバトル回に魂が足りない！コンビニで特濃エナドリ買ってきて！', solutionHint: '🏪24Hコンビニ で ⚡🥫特濃エナドリ 購入', solvedQuote: 'うおおお！！アドレナリン全開、ペン先から煙が！' },
    energy_overclock: { excuse: '脳の閃きに手が追いつかない！コンビニの特濃エナドリで加速だ！', solutionHint: '🏪24Hコンビニ で ⚡🥫特濃エナドリ 購入', solvedQuote: 'オーバークロック起動！！1秒3コマだ！' },
    matcha_zen: { excuse: '焦って胸キュンが描けない…コンビニの手点て抹茶ラテで癒やして！', solutionHint: '🏪24Hコンビニ で 🍵✨手点て抹茶ラテ 購入', solvedQuote: 'いい香り～♪ 乙女心全開で描けます！' },
    chips_cilantro: { excuse: '深夜に珍菓子が食べたい！パクチーポテチがないと悪役の顔が描けない！', solutionHint: '🏪24Hコンビニ で 🌿🥔パクチーポテチ 購入', solvedQuote: 'うわっ強烈な味！悪役の顔芸が完璧に降臨！' },
    chips_midnight: { excuse: '口が寂しい！コンビニでサクサクのパクチーポテチ買ってきて！', solutionHint: '🏪24Hコンビニ で 🌿🥔パクチーポテチ 購入', solvedQuote: 'バリボリ！刺激と一緒にアイデア爆発！' },
    goldpen_climax: { excuse: '世紀のクライマックス回！文具店の伝説の黄金Gペンじゃないと無理！', solutionHint: '✏️漫画文具店 で 🖊️👑黄金Gペン 購入', solvedQuote: 'ペンが輝いてる！！一線一線が芸術品だ！' },
    keycap_ctrlz: { excuse: 'Ctrl+Zキーが連打で虚空へ飛んだ！文具店で静音キーキャップ買って！', solutionHint: '✏️漫画文具店 で ⌨️✨キーキャップ 購入', solvedQuote: 'カタカタ！やり直しキー復活！安心して描ける！' },
    keycap_shortcut: { excuse: 'ショートカットが固まった！文具店の静音キーキャップが必要だ！', solutionHint: '✏️漫画文具店 で ⌨️✨キーキャップ 購入', solvedQuote: '打鍵感神すぎ！修正スピード爆上がり！' },
    eyemask_samba: { excuse: '12時間ぶっ通しでコマがサンバ踊ってる…文具店でアイマスク買って！', solutionHint: '✏️漫画文具店 で 😴♨️アイマスク 購入', solvedQuote: 'ふぅ～目が復活！コマが大人しく並んだよ！' },
    eyemask_potato: { excuse: '目が霞んでイケメン主人公がじゃがいもに！ホットアイマスク急募！', solutionHint: '✏️漫画文具店 で 😴♨️アイマスク 購入', solvedQuote: 'ぽかぽか最高！主人公がイケメンに戻った！' },
    cattoy_boss: { excuse: '猫様が原稿の上で爆睡中！珍雑貨店で豪華羽根猫じゃらし買ってきて！', solutionHint: '🔮珍雑貨店 で 🪶🐱猫じゃらし 購入', solvedQuote: '猫様が羽根に夢中！今のうちに爆速脱稿！' },
    crystal_mercury: { excuse: '今日は水星逆行でスランプ…珍雑貨店の開運水晶玉で厄払いして！', solutionHint: '🔮珍雑貨店 で 🔮⚡霊感水晶玉 購入', solvedQuote: '水晶が次のコマは大爆発だと告げている！' },
    crystal_muse: { excuse: 'アイデアの神が家出した！珍雑貨店の開運霊感水晶玉で召喚して！', solutionHint: '🔮珍雑貨店 で 🔮⚡霊感水晶玉 購入', solvedQuote: '神が降臨した！！今号は歴史に残るぞ！' },
  },
};

export function getExcuseText(id: string, lang: LangCode = currentLang) {
  const map = EXCUSE_TEXT[lang] ?? EXCUSE_TEXT.zh;
  return map[id] ?? map.coffee_bsod;
}

const SPOT_LABELS: Record<LangCode, string[]> = {
  zh: ['咖啡吧台旁', '西側備品架', '冰箱休息區', '中央地毯左側', '中央地毯右側', '編輯部走道中', '漫畫書牆邊', '貓咪角落旁', '南側窗台邊', '入口迎賓區', '大門走道旁'],
  en: ['Coffee Bar', 'West Supply Rack', 'Fridge Lounge', 'Left of Rug', 'Right of Rug', 'Editorial Aisle', 'Manga Bookshelf', 'Cat Corner', 'South Window', 'Welcome Entry', 'Doorway Hall'],
  ja: ['コーヒーバー横', '西側の備品棚', '冷蔵庫エリア', '中央ラグ左側', '中央ラグ右側', '編集部通路', '漫画本棚の横', '猫コーナー横', '南側窓辺', 'エントランス', '出入口通路'],
};

export function getSpotLabel(index: number, lang: LangCode = currentLang): string {
  const list = SPOT_LABELS[lang] ?? SPOT_LABELS.zh;
  return list[index % list.length];
}

const SURVEY_UP: Record<LangCode, string[]> = {
  zh: [
    '讀者熱議：「這回分鏡太神啦！敲碗動畫化！」',
    '問卷人氣急升：「反派角色意外超有魅力！」',
    '編輯部回函爆滿：「笑到噴茶，每週必追！」',
    '書店店長推薦：「新單行本一上架就被搶光！」',
    '網路討論度破表：「這神轉折我雞皮疙瘩掉滿地！」',
  ],
  en: [
    'Readers buzz: "Insane paneling this week! Anime when?!"',
    'Poll surging: "The villain is unexpectedly charismatic!"',
    'Mailbox flooded: "Laughed out loud—must-read every issue!"',
    'Bookstore pick: "Volume flew off the shelves on day one!"',
    'Trending online: "That plot twist gave me literal chills!"',
  ],
  ja: [
    '読者熱狂：「今週のコマ割り神すぎ！アニメ化希望！」',
    '人気急上昇：「悪役キャラが意外とかっこいい！」',
    'ハガキ殺到：「お茶吹くほど笑った、毎週楽しみ！」',
    '書店員推し：「新刊コミックスが初日で完売！」',
    'SNSトレンド入り：「あのどんでん返し鳥肌立った！」',
  ],
};

const SURVEY_DOWN: Record<LangCode, string[]> = {
  zh: [
    '讀者吐槽：「這回拖戲太嚴重，主角走了三頁還沒出門…」',
    '問卷微幅下滑：「背景留白太多，以為印壞了！」',
    '讀者疑惑：「伏筆埋太深，連作者都忘記了吧？」',
    '試閱回饋：「角色臉型跟上一話長得不太一樣喔！」',
    '網路熱議：「這回節奏有點趕，希望老師多休息！」',
  ],
  en: [
    'Reader roast: "Pacing dragged—hero took 3 pages to open a door…"',
    'Slight dip: "So much white background I thought it misprinted!"',
    'Confused fan: "Did the author forget their own foreshadowing?"',
    'Feedback: "The hero’s chin changed shape since last week!"',
    'Forum chatter: "Felt a bit rushed—hope Sensei gets some rest!"',
  ],
  ja: [
    '読者ツッコミ：「引き伸ばしすぎ！玄関出るだけで3ページ…」',
    'やや下降：「背景が真っ白すぎて印刷ミスかと思った！」',
    '読者の疑問：「伏線が深すぎて先生も忘れてない？」',
    'アンケート：「前号とキャラの輪郭が微妙に違う気が…」',
    'ネット反響：「少し駆け足気味？先生ちゃんと休んで！」',
  ],
};

export function getSurveyComment(isUp: boolean, index: number, lang: LangCode = currentLang): string {
  const list = isUp ? (SURVEY_UP[lang] ?? SURVEY_UP.zh) : (SURVEY_DOWN[lang] ?? SURVEY_DOWN.zh);
  return list[index % list.length];
}

export interface PosterTextData {
  title: string;
  subtitle: string;
  tag: string;
  author: string;
}

const WALL_POSTERS: Record<LangCode, PosterTextData[]> = {
  zh: [
    { title: '關於我轉生變成截稿日這檔事', subtitle: '絕讚連載中！', tag: 'NEW!', author: '小夜老師' },
    { title: '霸道主編與我的百頁草稿', subtitle: '單行本第1卷熱賣', tag: '人氣TOP', author: '迷糊桃子' },
    { title: '社畜哥布林的異世界催稿錄', subtitle: '累計突破50萬部！', tag: '熱血必看', author: '阿宅健太' },
    { title: '今天也在休刊的邊緣試探', subtitle: '編輯部推薦神作', tag: '話題作', author: '新星阿誠' },
    { title: '貓主子踩壞了我的神回分鏡', subtitle: '療癒貓咪日常系', tag: '萌翻天', author: '貓奴美咲' },
    { title: '咖啡因攝取過量勇者傳說', subtitle: '爆肝劇場版決定!?', tag: '超燃!', author: '阿宅健太' },
    { title: 'Ctrl+Z 鍵的奇幻漂流', subtitle: '修圖地獄大冒險', tag: '爆笑!', author: '小夜老師' },
    { title: '拖稿王與他的快樂藉口們', subtitle: '週刊人氣票選No.1', tag: '殿堂級', author: '全體老師' },
  ],
  en: [
    { title: 'Reincarnated as a Deadline', subtitle: 'NOW SERIALIZING!', tag: 'NEW!', author: 'Sensei Yoru' },
    { title: 'Bossy Editor & 100-Page Draft', subtitle: 'VOL. 1 OUT NOW!', tag: 'HOT!', author: 'Momo-chan' },
    { title: 'Goblin Editor Isekai Log', subtitle: '500K COPIES SOLD!', tag: 'HIT!', author: 'Otaku Kenta' },
    { title: 'Flirting with Hiatus Today', subtitle: 'EDITORS\' PICK!', tag: 'BUZZ', author: 'Rookie Makoto' },
    { title: 'My Cat Stepped on the Climax', subtitle: 'COZY CAT COMEDY', tag: 'CUTE!', author: 'Cat-Mom Misaki' },
    { title: 'Over-Caffeinated Hero Saga', subtitle: 'ANIME GREENLIT?!', tag: 'EPIC!', author: 'Otaku Kenta' },
    { title: 'Odyssey of the Ctrl+Z Key', subtitle: 'REVISION FANTASY', tag: 'LOL!', author: 'Sensei Yoru' },
    { title: 'Slacker King & Wild Excuses', subtitle: '#1 READER POLL', tag: 'LEGEND', author: 'All-Stars' },
  ],
  ja: [
    { title: '転生したら締切日だった件', subtitle: '絶賛連載中！', tag: '新連載', author: '夜ふかし先生' },
    { title: 'ドS編集長と百ページのネーム', subtitle: '第1巻バカ売れ中！', tag: '大人気', author: 'ドジっ子桃子' },
    { title: '社畜ゴブリンの異世界催促録', subtitle: '累計50万部突破！', tag: '熱血!', author: 'オタク健太' },
    { title: '今日も休載ギリギリ生活', subtitle: '編集部イチオシ！', tag: '話題作', author: 'ルーキー誠' },
    { title: '猫様が神回の原稿を踏んだ件', subtitle: '癒やし猫コメディ', tag: '萌え!', author: '猫好き美咲' },
    { title: 'カフェイン過剰勇者伝説', subtitle: '劇場版アニメ化!?', tag: '超燃!', author: 'オタク健太' },
    { title: 'Ctrl+Zキーの不思議な冒険', subtitle: '修羅場ファンタジー', tag: '爆笑!', author: '夜ふかし先生' },
    { title: '締切破り王と愉快な言い訳', subtitle: '読者投票ぶっちぎり1位', tag: '殿堂', author: '編集部一同' },
  ],
};

export function getPosterData(index: number, lang: LangCode = currentLang): PosterTextData {
  const list = WALL_POSTERS[lang] ?? WALL_POSTERS.zh;
  return list[index % list.length];
}

export interface AwardTierText {
  id: AwardTierId;
  icon: string;
  name: string;
  badge: string;
  subtitle: string;
  color: string;
}

const AWARD_TIERS: Record<LangCode, AwardTierText[]> = {
  zh: [
    { id: 'rookie', icon: '🥉', name: '新銳潛力賞', badge: 'RISING STAR', subtitle: '小試身手！評審對你們的創意潛力充滿期待！', color: '#ffd8a8' },
    { id: 'buzz', icon: '🥈', name: '話題人氣賞', badge: 'BUZZ HIT', subtitle: '全網熱議！讀者們每週都在敲碗催更新！', color: '#a5d8ff' },
    { id: 'gold', icon: '🥇', name: '年度金賞', badge: 'GOLD PRIZE', subtitle: '口碑與銷量雙收！出版社名聲響徹漫畫界！', color: '#ffe066' },
    { id: 'legend', icon: '🏆', name: '傳說殿堂大賞', badge: 'GRAND LEGEND', subtitle: '載入漫畫史冊的至高榮耀！全場起立鼓掌致敬！', color: '#ffec99' },
  ],
  en: [
    { id: 'rookie', icon: '🥉', name: 'Rising Talent Award', badge: 'RISING STAR', subtitle: 'A promising debut! Judges love your studio’s fresh energy!', color: '#ffd8a8' },
    { id: 'buzz', icon: '🥈', name: 'Buzz & Popularity Award', badge: 'BUZZ HIT', subtitle: 'Trending everywhere! Fans can’t wait for the next issue!', color: '#a5d8ff' },
    { id: 'gold', icon: '🥇', name: 'Annual Gold Award', badge: 'GOLD PRIZE', subtitle: 'Critical acclaim & huge sales! Your studio leads the industry!', color: '#ffe066' },
    { id: 'legend', icon: '🏆', name: 'Grand Legend Hall Award', badge: 'GRAND LEGEND', subtitle: 'Standing ovation! A timeless triumph in manga history!', color: '#ffec99' },
  ],
  ja: [
    { id: 'rookie', icon: '🥉', name: '新人ポテンシャル賞', badge: 'RISING STAR', subtitle: '将来性バツグン！審査員が熱い視線を送っています！', color: '#ffd8a8' },
    { id: 'buzz', icon: '🥈', name: '話題の人気賞', badge: 'BUZZ HIT', subtitle: 'SNSで大バズり！毎週の更新を待つ読者が急増中！', color: '#a5d8ff' },
    { id: 'gold', icon: '🥇', name: '年間ゴールド賞', badge: 'GOLD PRIZE', subtitle: '評価も売上も絶好調！出版社としての格が急上昇！', color: '#ffe066' },
    { id: 'legend', icon: '🏆', name: '伝説の殿堂大賞', badge: 'GRAND LEGEND', subtitle: '漫画史に刻まれる最高栄誉！会場中がスタンディングオベーション！', color: '#ffec99' },
  ],
};

export function getAwardTierInfo(tierIndex: number, lang: LangCode = currentLang): AwardTierText {
  const list = AWARD_TIERS[lang] ?? AWARD_TIERS.zh;
  return list[Math.max(0, Math.min(list.length - 1, tierIndex))];
}

export function getAwardJudgeQuote(
  tierIndex: number,
  artistName: string,
  mangaTitle: string,
  lang: LangCode = currentLang,
): string {
  if (lang === 'en') {
    const quotes = [
      `Judges: "${artistName}'s ${mangaTitle} has quirky charm—keep nurturing this talent!"`,
      `Judges: "${artistName} dominated reader buzz all season with ${mangaTitle}!"`,
      `Judges: "Brilliant teamwork! ${artistName}'s ${mangaTitle} is a true Golden-tier hit!"`,
      `Judges: "Unanimous Grand Prize! ${artistName}'s ${mangaTitle} will be remembered forever!"`,
    ];
    return quotes[Math.max(0, Math.min(3, tierIndex))];
  }
  if (lang === 'ja') {
    const quotes = [
      `審査員評：「${artistName}の${mangaTitle}は独特の味があり今後の伸びしろ抜群！」`,
      `審査員評：「${artistName}の${mangaTitle}が今期の読者アンケートを席巻しました！」`,
      `審査員評：「編集との絆が光る！${artistName}の${mangaTitle}は文句なしの金賞！」`,
      `審査員評：「満場一致の殿堂大賞！${artistName}の${mangaTitle}は永遠の名作です！」`,
    ];
    return quotes[Math.max(0, Math.min(3, tierIndex))];
  }
  const quotes = [
    `評審講評：「${artistName}的${mangaTitle}創意十足，期待下季大爆發！」`,
    `評審講評：「${artistName}的${mangaTitle}話題度爆棚，讀者一致好評！」`,
    `評審講評：「編輯與作家默契滿分！${artistName}的${mangaTitle}實至名歸奪金！」`,
    `評審講評：「全票通過傳說殿堂大賞！${artistName}的${mangaTitle}已成不朽神話！」`,
  ];
  return quotes[Math.max(0, Math.min(3, tierIndex))];
}

const CUTSCENE_TEXT: Record<LangCode, Array<{ chapter: string; speaker: string; text: string; btnText: string }>> = {
  zh: [
    {
      chapter: '📖 序章 · 滿懷希望的新人報到',
      speaker: '🌱 新人哥布林編輯',
      text: '「太棒了！今天終於正式加入夢想中的漫畫出版社！雖然目前只是間簡陋小屋，但我心中燃燒著滿滿的熱情與希望！」',
      btnText: '繼續 ▶',
    },
    {
      chapter: '📖 序章 · 與老師們並肩作戰',
      speaker: '🌱 新人哥布林編輯',
      text: '「我超愛漫畫！真希望能和各位才華洋溢的漫畫家老師成為好夥伴，一起解決難題、創作出奪下漫畫大賞的偉大作品！」',
      btnText: '繼續 ▶',
    },
    {
      chapter: '📖 序章 · 編輯的覺悟與爆發值',
      speaker: '🌱 新人哥布林編輯',
      text: '「滿足老師要求會累積爆發值，滿 100% 自然爆發可是會把老師罵走的！抓準時機用『選擇性爆發』拚 50/50 催生神作吧！」',
      btnText: '開始工作！🔥',
    },
  ],
  en: [
    {
      chapter: '📖 Prologue · First Day on the Job',
      speaker: '🌱 Rookie Goblin Editor',
      text: '"Hooray! My first day at my dream manga studio! It’s just a tiny cabin right now, but my heart is burning with passion!"',
      btnText: 'Next ▶',
    },
    {
      chapter: '📖 Prologue · Partnering with Artists',
      speaker: '🌱 Rookie Goblin Editor',
      text: '"I love manga! Let’s solve our quirky artists’ wild excuses together and win the Seasonal Manga Awards!"',
      btnText: 'Next ▶',
    },
    {
      chapter: '📖 Prologue · Watch the Rage Meter',
      speaker: '🌱 Rookie Goblin Editor',
      text: '"Helping artists builds Rage—at 100% you’ll erupt and scare them away! Trigger a 50/50 Selective Burst at ≥25% to spark a Masterpiece!"',
      btnText: 'Let\'s Work! 🔥',
    },
  ],
  ja: [
    {
      chapter: '📖 序章 · 希望に満ちた新人入社',
      speaker: '🌱 新人ゴブリン編集者',
      text: '「やったー！今日から念願の漫画出版社に配属だ！まだボロ小屋だけど、情熱と希望はMAXだぞ！」',
      btnText: 'つづく ▶',
    },
    {
      chapter: '📖 序章 · 先生たちと共に歩む',
      speaker: '🌱 新人ゴブリン編集者',
      text: '「漫画が大好き！個性豊かな先生たちの珍言い訳を解決して、季刊マンガ大賞を狙う名作を一緒に作ろう！」',
      btnText: 'つづく ▶',
    },
    {
      chapter: '📖 序章 · 編集の覚悟とバースト値',
      speaker: '🌱 新人ゴブリン編集者',
      text: '「要求を叶えるとバースト値が上昇し、100%の自然爆発で先生が逃げてしまう！25%以上で『選択バースト』を狙って50/50の神作を生もう！」',
      btnText: '仕事開始！🔥',
    },
  ],
};

export function getCutsceneBeat(step: number, lang: LangCode = currentLang) {
  const list = CUTSCENE_TEXT[lang] ?? CUTSCENE_TEXT.zh;
  return list[Math.max(0, Math.min(list.length - 1, step))];
}
