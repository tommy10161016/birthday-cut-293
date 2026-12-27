(() => {
  'use strict';

  const BADGES_KEY = 'birthday_cut_293_unlocked_badges';
  const GIST_CFG_KEY = 'birthday_cut_293_gist_cfg';
  const GIST_FILENAME = 'birthday_cut_293_sync.json';
  const BUDGET_CFG_KEY = 'birthday_cut_293_budget_cfg';
  const FASTING_STATE_KEY = 'birthday_cut_293_fasting_state';
  const EIGHT_HOURS_MS = 8 * 3600 * 1000;
  const SIXTEEN_HOURS_MS = 16 * 3600 * 1000;
  const WEEKLY_STRENGTH_GOAL = 4;

  /* ============================================================
   * Cute Mochi Shiba SVG Expressions
   * ============================================================ */
  function buildMascotSvg(mood) {
    const blush = '<ellipse cx="26" cy="54" rx="6.5" ry="4" fill="#ffb3c6" opacity="0.75"/><ellipse cx="74" cy="54" rx="6.5" ry="4" fill="#ffb3c6" opacity="0.75"/>';
    let eyes = '';
    let mouth = '';
    let accessory = '';

    if (mood === 'celebrate') {
      eyes =
        '<path d="M31 44 L36 39 L41 44" fill="none" stroke="#3b2d38" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M59 44 L64 39 L69 44" fill="none" stroke="#3b2d38" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
      mouth = '<path d="M44 55 Q50 63 56 55" fill="#ff8fa3" stroke="#3b2d38" stroke-width="2.5" stroke-linecap="round"/>';
      accessory =
        '<text x="76" y="20" font-size="15">✨</text>' +
        '<text x="10" y="24" font-size="12">🎉</text>';
    } else if (mood === 'workout') {
      eyes =
        '<circle cx="36" cy="43" r="3.6" fill="#3b2d38"/>' +
        '<circle cx="64" cy="43" r="3.6" fill="#3b2d38"/>' +
        '<circle cx="37.2" cy="41.8" r="1.2" fill="#ffffff"/>' +
        '<circle cx="65.2" cy="41.8" r="1.2" fill="#ffffff"/>';
      mouth = '<path d="M44 54 Q50 60 56 54" fill="none" stroke="#3b2d38" stroke-width="2.6" stroke-linecap="round"/>';
      accessory =
        '<path d="M22 30 Q50 22 78 30 L76 36 Q50 28 24 36 Z" fill="#ff6b8b"/>' +
        '<text x="76" y="20" font-size="14">💪</text>';
    } else if (mood === 'comfort') {
      eyes =
        '<circle cx="36" cy="44" r="3.4" fill="#3b2d38"/>' +
        '<circle cx="64" cy="44" r="3.4" fill="#3b2d38"/>' +
        '<circle cx="37" cy="42.8" r="1.2" fill="#ffffff"/>' +
        '<circle cx="65" cy="42.8" r="1.2" fill="#ffffff"/>';
      mouth = '<path d="M45 56 Q50 53 55 56" fill="none" stroke="#3b2d38" stroke-width="2.5" stroke-linecap="round"/>';
      accessory = '<text x="76" y="22" font-size="14">💗</text>';
    } else if (mood === 'happy') {
      eyes =
        '<path d="M31 44 Q36 39 41 44" fill="none" stroke="#3b2d38" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M59 44 Q64 39 69 44" fill="none" stroke="#3b2d38" stroke-width="3" stroke-linecap="round"/>';
      mouth = '<path d="M44 54 Q50 61 56 54" fill="none" stroke="#3b2d38" stroke-width="2.6" stroke-linecap="round"/>';
      accessory = '<text x="77" y="21" font-size="13">⭐</text>';
    } else {
      eyes =
        '<circle cx="36" cy="43" r="3.5" fill="#3b2d38"/>' +
        '<circle cx="64" cy="43" r="3.5" fill="#3b2d38"/>' +
        '<circle cx="37.2" cy="41.8" r="1.2" fill="#ffffff"/>' +
        '<circle cx="65.2" cy="41.8" r="1.2" fill="#ffffff"/>';
      mouth = '<path d="M44 54 Q50 59 56 54" fill="none" stroke="#3b2d38" stroke-width="2.5" stroke-linecap="round"/>';
      accessory = '<text x="77" y="21" font-size="13">🌸</text>';
    }

    return `
      <svg viewBox="0 0 100 88" width="60" height="53" aria-hidden="true">
        <!-- Ears -->
        <path d="M18 38 L22 12 L42 26 Z" fill="#f7c89b" stroke="#3b2d38" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M24 33 L26 19 L36 27 Z" fill="#ffccd5"/>
        <path d="M82 38 L78 12 L58 26 Z" fill="#f7c89b" stroke="#3b2d38" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M76 33 L74 19 L64 27 Z" fill="#ffccd5"/>
        <!-- Mochi head -->
        <ellipse cx="50" cy="49" rx="35" ry="30" fill="#ffdcb5" stroke="#3b2d38" stroke-width="2.8"/>
        <!-- White fluffy cheeks/muzzle -->
        <ellipse cx="50" cy="57" rx="22" ry="16" fill="#fffaf5"/>
        <circle cx="39" cy="34" r="3.2" fill="#fffaf5"/>
        <circle cx="61" cy="34" r="3.2" fill="#fffaf5"/>
        ${blush}
        ${eyes}
        <!-- Nose -->
        <ellipse cx="50" cy="50" rx="4" ry="2.8" fill="#3b2d38"/>
        ${mouth}
        ${accessory}
      </svg>
    `;
  }

  const EXTRA_QUOTES = [
    '每天只跟昨天的自己比，一點一滴變輕超棒的 ✨',
    '多喝一杯水、多走 1000 步，身體都會謝謝你 💧',
    '體重是波動線，趨勢才是真相，加油加油！📈',
    '30 歲生日那天，一定會感謝現在堅持的自己 🎂',
    '蛋白質吃夠、重訓做滿，瘦下來線條會超好看 💪',
  ];

  /* ============================================================
   * Badge Definitions (8 Milestones)
   * ============================================================ */
  const BADGE_DEFS = [
    { id: 'first_log', icon: '🌱', name: '啟程勇士', desc: '完成第 1 筆紀錄' },
    { id: 'streak_7', icon: '🔥', name: '七日連擊', desc: '連續 168+萬步 7 天' },
    { id: 'water_3k', icon: '💧', name: '水噹噹', desc: '單日飲水 ≥ 3,000 ml' },
    { id: 'strength_4', icon: '🏋️', name: '鋼鐵本週', desc: '單週重訓 ≥ 4 次' },
    { id: 'sub_100', icon: '💯', name: '破百宣言', desc: '體重低於 100.0 kg' },
    { id: 'phase_1', icon: '🚀', name: '第一階段達陣', desc: '體重 ≤ 94.0 kg' },
    { id: 'phase_2', icon: '⚡', name: '第二階段達陣', desc: '體重 ≤ 78.0 kg' },
    { id: 'goal_68', icon: '🎂', name: '30 歲傳奇', desc: '體重 ≤ 68.0 kg' },
  ];

  /* ============================================================
   * State & DOM Cache
   * ============================================================ */
  let quoteIdx = 0;
  let hasInitializedBadges = false;
  let confettiAnimId = null;
  let gistCfg = { token: '', gistId: '', autoSync: true, lastSyncAt: '', lastSyncError: '' };
  let isSyncing = false;
  let suppressAutoSync = false;
  let pendingAutoSync = false;
  let autoSyncTimer = null;
  let lastSyncTimestampMs = 0;
  let lastNotifiedSilentError = '';
  let budgetCfg = { customKcal: null, customProtein: null };
  let fastingState = { mode: 'idle', eatingStartAt: null, fastingStartAt: null, autoCheckedKey: '', updatedAt: 0 };
  let fastingTimerId = null;

  const el = {};

  function cacheDom() {
    el.confettiCanvas = document.getElementById('confetti-canvas');

    // Calorie Budget Card
    el.budgetModeBadge = document.getElementById('budget-mode-badge');
    el.budgetHeroVal = document.getElementById('budget-hero-val');
    el.budgetEquation = document.getElementById('budget-equation');
    el.budgetKcalFill = document.getElementById('budget-kcal-fill');
    el.budgetProteinText = document.getElementById('budget-protein-text');
    el.budgetProteinFill = document.getElementById('budget-protein-fill');
    el.btnBudgetSettings = document.getElementById('btn-budget-settings');
    el.budgetEditor = document.getElementById('budget-editor');
    el.budgetCustomKcal = document.getElementById('budget-custom-kcal');
    el.budgetCustomProtein = document.getElementById('budget-custom-protein');
    el.btnBudgetSave = document.getElementById('btn-budget-save');
    el.btnBudgetReset = document.getElementById('btn-budget-reset');

    // 168 Fasting / 8h Eating Timer Card
    el.fastingBadge = document.getElementById('fasting-status-badge');
    el.fastingClock = document.getElementById('fasting-clock');
    el.fastingClockSub = document.getElementById('fasting-clock-sub');
    el.fastingDeadline = document.getElementById('fasting-deadline-box');
    el.fastingFill = document.getElementById('fasting-progress-fill');
    el.btnFastingPrimary = document.getElementById('btn-fasting-primary');
    el.btnFastingEditTime = document.getElementById('btn-fasting-edit-time');
    el.btnFastingReset = document.getElementById('btn-fasting-reset');
    el.fastingTimeEditor = document.getElementById('fasting-time-editor');
    el.fastingTimeInput = document.getElementById('fasting-time-input');
    el.btnFastingTimeSave = document.getElementById('btn-fasting-time-save');
    el.btnFastingTimeCancel = document.getElementById('btn-fasting-time-cancel');

    // Mascot
    el.mascotBanner = document.getElementById('mascot-banner');
    el.mascotAvatar = document.getElementById('mascot-avatar');
    el.mascotTitle = document.getElementById('mascot-title');
    el.mascotMsg = document.getElementById('mascot-msg');

    // Weekly Recap & Badges
    el.recapAvg7 = document.getElementById('recap-avg7');
    el.recapAvg7Delta = document.getElementById('recap-avg7-delta');
    el.recapHabits = document.getElementById('recap-habits');
    el.recapHabitsSub = document.getElementById('recap-habits-sub');
    el.recapNutrition = document.getElementById('recap-nutrition');
    el.recapNutritionSub = document.getElementById('recap-nutrition-sub');
    el.forecastBanner = document.getElementById('forecast-banner');
    el.badgesCount = document.getElementById('badges-count');
    el.badgesGrid = document.getElementById('badges-grid');

    // Cloud Sync Modal
    el.btnCloudSync = document.getElementById('btn-cloud-sync');
    el.cloudSyncIcon = document.getElementById('cloud-sync-icon');
    el.cloudSyncLabel = document.getElementById('cloud-sync-label');
    el.syncModal = document.getElementById('sync-modal');
    el.btnCloseSyncModal = document.getElementById('btn-close-sync-modal');
    el.syncTokenInput = document.getElementById('sync-token-input');
    el.btnToggleSyncToken = document.getElementById('btn-toggle-sync-token');
    el.syncGistIdInput = document.getElementById('sync-gist-id');
    el.btnCopyGistId = document.getElementById('btn-copy-gist-id');
    el.syncAutoCheck = document.getElementById('sync-auto-check');
    el.syncLastStatus = document.getElementById('sync-last-status');
    el.syncErrorBox = document.getElementById('sync-error-box');
    el.btnSaveSyncCfg = document.getElementById('btn-save-sync-cfg');
    el.btnRunSyncNow = document.getElementById('btn-run-sync-now');
    el.btnClearSyncCfg = document.getElementById('btn-clear-sync-cfg');
  }

  function app() {
    return window.BirthdayCutApp;
  }

  function notify(title, msg = '', type = 'success', duration = 4200) {
    if (app() && typeof app().showToast === 'function') {
      app().showToast(title, msg, type, duration);
    }
  }

  /* ============================================================
   * Pastel Confetti Celebration
   * ============================================================ */
  function celebrate(count = 75) {
    const canvas = el.confettiCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);

    const colors = ['#ff6b8b', '#ff9a76', '#ffd166', '#34d399', '#38bdf8', '#c084fc'];
    const particles = [];
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.35,
        y: h * 0.18 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 8 - 3,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        alpha: 1,
      });
    }

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    const startTime = performance.now();
    function tick(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vrot;
        if (elapsed > 1400) {
          p.alpha = Math.max(0, 1 - (elapsed - 1400) / 800);
        }
        if (p.alpha > 0.01 && p.y < h + 30) {
          alive += 1;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, (p.size * 2) / 3);
          ctx.restore();
        }
      });
      if (alive > 0 && elapsed < 2500) {
        confettiAnimId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        confettiAnimId = null;
      }
    }
    confettiAnimId = requestAnimationFrame(tick);
  }

  /* ============================================================
   * Unlocked Badges Storage
   * ============================================================ */
  function loadUnlockedBadgeIds() {
    try {
      const raw = localStorage.getItem(BADGES_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveUnlockedBadgeIds(set) {
    try {
      localStorage.setItem(BADGES_KEY, JSON.stringify(Array.from(set)));
    } catch (_) {
      // Ignore
    }
  }

  /* ============================================================
   * Analytics Helpers
   * ============================================================ */
  function getMaxStreak(records) {
    const dates = Object.keys(records).sort();
    if (!dates.length) return 0;
    const hitSet = new Set(dates.filter((d) => records[d] && records[d].fasting168 && records[d].steps10k));
    const addDays = app().addDays;
    let best = 0;
    hitSet.forEach((d) => {
      // Only start counting at sequence start
      if (hitSet.has(addDays(d, -1))) return;
      let len = 0;
      let cursor = d;
      while (hitSet.has(cursor) && len < 500) {
        len += 1;
        cursor = addDays(cursor, 1);
      }
      if (len > best) best = len;
    });
    return best;
  }

  function getMaxWeeklyStrength(records) {
    const weekCounts = {};
    Object.keys(records).forEach((d) => {
      const rec = records[d];
      if (!rec || !rec.strengthTraining) return;
      const [y, m, day] = d.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, day));
      const dow = (dt.getUTCDay() + 6) % 7;
      const monday = app().addDays(d, -dow);
      weekCounts[monday] = (weekCounts[monday] || 0) + 1;
    });
    return Object.values(weekCounts).reduce((mx, v) => Math.max(mx, v), 0);
  }

  function getSortedWeightEntries(records) {
    return Object.keys(records)
      .sort()
      .map((d) => ({ date: d, weight: records[d]?.weight }))
      .filter((e) => typeof e.weight === 'number' && Number.isFinite(e.weight));
  }

  /* ============================================================
   * Remaining Calorie Budget Card
   * ============================================================ */
  function loadBudgetCfg() {
    try {
      const raw = localStorage.getItem(BUDGET_CFG_KEY);
      if (!raw) return { customKcal: null, customProtein: null };
      const p = JSON.parse(raw);
      return {
        customKcal: Number.isFinite(Number(p?.customKcal)) && Number(p.customKcal) > 500 ? Math.round(Number(p.customKcal)) : null,
        customProtein: Number.isFinite(Number(p?.customProtein)) && Number(p.customProtein) > 20 ? Math.round(Number(p.customProtein)) : null,
      };
    } catch (_) {
      return { customKcal: null, customProtein: null };
    }
  }

  function saveBudgetCfg() {
    try {
      localStorage.setItem(BUDGET_CFG_KEY, JSON.stringify(budgetCfg));
    } catch (_) {
      // Ignore
    }
  }

  function renderBudget(records, todayStr) {
    if (!el.budgetHeroVal) return;
    const todayRec = records[todayStr] || null;
    const plannerCtx =
      window.BirthdayCutMealPlanner && typeof window.BirthdayCutMealPlanner.getTodayContext === 'function'
        ? window.BirthdayCutMealPlanner.getTodayContext()
        : null;

    const isTrain = Boolean((plannerCtx && plannerCtx.isTrain) || (todayRec && todayRec.strengthTraining));
    const defaultKcal = isTrain ? 1950 : 1700;
    const defaultProtein = isTrain ? 160 : 145;

    const targetKcal = budgetCfg.customKcal || defaultKcal;
    const targetProtein = budgetCfg.customProtein || defaultProtein;

    if (el.budgetModeBadge) {
      if (budgetCfg.customKcal) {
        el.budgetModeBadge.textContent = '自訂目標';
        el.budgetModeBadge.className = 'badge badge-teal';
      } else if (isTrain) {
        el.budgetModeBadge.textContent = '🏋️ 重訓日額度';
        el.budgetModeBadge.className = 'badge badge-green';
      } else {
        el.budgetModeBadge.textContent = '🚶 一般日額度';
        el.budgetModeBadge.className = 'badge badge-neutral';
      }
    }

    const recKcal = todayRec && typeof todayRec.kcal === 'number' && todayRec.kcal > 0 ? todayRec.kcal : 0;
    const recProt = todayRec && typeof todayRec.protein === 'number' && todayRec.protein > 0 ? todayRec.protein : 0;
    const planKcal = plannerCtx && plannerCtx.selectedKcal > 0 ? plannerCtx.selectedKcal : 0;
    const planProt = plannerCtx && plannerCtx.selectedProtein > 0 ? plannerCtx.selectedProtein : 0;

    const consumedKcal = Math.max(recKcal, planKcal);
    const consumedProt = Math.max(recProt, planProt);
    const remainingKcal = targetKcal - consumedKcal;
    const remainingProt = Math.max(0, targetProtein - consumedProt);

    if (remainingKcal >= 0) {
      el.budgetHeroVal.textContent = `還可以吃 ${remainingKcal.toLocaleString()} kcal`;
      el.budgetHeroVal.className = 'budget-hero-val is-ok';
    } else {
      el.budgetHeroVal.textContent = `已超出 ${Math.abs(remainingKcal).toLocaleString()} kcal`;
      el.budgetHeroVal.className = 'budget-hero-val is-over';
    }

    el.budgetEquation.textContent = `目標 ${targetKcal.toLocaleString()} − 已吃 ${consumedKcal.toLocaleString()} = ${remainingKcal >= 0 ? '剩餘' : '超標'} ${Math.abs(remainingKcal).toLocaleString()} kcal`;

    const kcalPct = Math.min(100, Math.round((consumedKcal / Math.max(1, targetKcal)) * 100));
    el.budgetKcalFill.style.width = `${kcalPct}%`;
    el.budgetKcalFill.classList.toggle('is-over', consumedKcal > targetKcal);

    el.budgetProteinText.textContent =
      remainingProt > 0
        ? `🥚 蛋白質還差 ${remainingProt} g（已吃 ${consumedProt} / ${targetProtein} g）`
        : `🥚 蛋白質已達標 🎉（${consumedProt} / ${targetProtein} g）`;
    const protPct = Math.min(100, Math.round((consumedProt / Math.max(1, targetProtein)) * 100));
    el.budgetProteinFill.style.width = `${protPct}%`;
    el.budgetProteinFill.classList.toggle('is-good', consumedProt >= targetProtein);
  }

  /* ============================================================
   * 168 Fasting / 8-Hour Eating Window Timer
   * ============================================================ */
  function loadFastingState() {
    try {
      const raw = localStorage.getItem(FASTING_STATE_KEY);
      if (!raw) return { mode: 'idle', eatingStartAt: null, fastingStartAt: null, autoCheckedKey: '', updatedAt: 0 };
      const p = JSON.parse(raw);
      return {
        mode: ['idle', 'eating', 'fasting'].includes(p?.mode) ? p.mode : 'idle',
        eatingStartAt: typeof p?.eatingStartAt === 'number' ? p.eatingStartAt : null,
        fastingStartAt: typeof p?.fastingStartAt === 'number' ? p.fastingStartAt : null,
        autoCheckedKey: typeof p?.autoCheckedKey === 'string' ? p.autoCheckedKey : '',
        updatedAt: typeof p?.updatedAt === 'number' ? p.updatedAt : 0,
      };
    } catch (_) {
      return { mode: 'idle', eatingStartAt: null, fastingStartAt: null, autoCheckedKey: '', updatedAt: 0 };
    }
  }

  function saveFastingState(triggerSync = true) {
    try {
      localStorage.setItem(FASTING_STATE_KEY, JSON.stringify(fastingState));
    } catch (_) {
      // Ignore
    }
    if (triggerSync) scheduleAutoSync();
  }

  function formatHM(ts) {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function formatDayPrefix(ts) {
    const target = new Date(ts);
    const now = new Date();
    if (
      target.getFullYear() === now.getFullYear() &&
      target.getMonth() === now.getMonth() &&
      target.getDate() === now.getDate()
    ) {
      return '今日';
    }
    const tmr = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (
      target.getFullYear() === tmr.getFullYear() &&
      target.getMonth() === tmr.getMonth() &&
      target.getDate() === tmr.getDate()
    ) {
      return '明日';
    }
    return `${target.getMonth() + 1}/${target.getDate()}`;
  }

  function formatHMS(ms) {
    const totalSec = Math.max(0, Math.floor(Math.abs(ms) / 1000));
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderFastingTimer() {
    if (!el.fastingClock) return;
    const now = Date.now();
    const mode = fastingState.mode;

    if (mode === 'eating' && fastingState.eatingStartAt) {
      const start = fastingState.eatingStartAt;
      const deadline = start + EIGHT_HOURS_MS;
      const remaining = deadline - now;
      const elapsed = Math.max(0, now - start);
      const pct = Math.min(100, Math.round((elapsed / EIGHT_HOURS_MS) * 100));

      el.fastingFill.style.width = `${pct}%`;
      el.fastingFill.classList.remove('is-fasting', 'is-done');
      el.fastingFill.classList.toggle('is-over', remaining < 0);

      if (remaining >= 0) {
        el.fastingBadge.textContent = '🍽️ 進食窗進行中';
        el.fastingBadge.className = 'badge badge-teal';
        el.fastingClock.textContent = formatHMS(remaining);
        el.fastingClock.className = 'fasting-clock is-eating';
        el.fastingClockSub.textContent = `剩餘進食時間（已進食 ${Math.floor(elapsed / 60000)} 分）`;
        el.fastingDeadline.innerHTML = `⏰ <strong>${formatDayPrefix(deadline)}應於 ${formatHM(deadline)} 前完成進食</strong>（${formatHM(start)} 開始）`;
        el.fastingDeadline.className = 'fasting-deadline-box is-eating';
      } else {
        el.fastingBadge.textContent = '⚠️ 已超過 8h';
        el.fastingBadge.className = 'badge badge-amber';
        el.fastingClock.textContent = `+${formatHMS(remaining)}`;
        el.fastingClock.className = 'fasting-clock is-over';
        el.fastingClockSub.textContent = '超過 8 小時進食窗囉，記得收口！';
        el.fastingDeadline.innerHTML = `⏰ <strong>原定 ${formatDayPrefix(deadline)} ${formatHM(deadline)} 結束進食</strong>（${formatHM(start)} 開始）`;
        el.fastingDeadline.className = 'fasting-deadline-box is-over';
      }

      el.btnFastingPrimary.textContent = '🌙 結束進食（開始 16h 斷食）';
      el.btnFastingPrimary.className = 'btn-fasting-primary is-stop';
      el.btnFastingEditTime.hidden = false;
      el.btnFastingReset.hidden = false;
      return;
    }

    if (mode === 'fasting' && fastingState.fastingStartAt) {
      const start = fastingState.fastingStartAt;
      const target = start + SIXTEEN_HOURS_MS;
      const remaining = target - now;
      const elapsed = Math.max(0, now - start);
      const pct = Math.min(100, Math.round((elapsed / SIXTEEN_HOURS_MS) * 100));

      el.fastingFill.style.width = `${pct}%`;
      el.fastingFill.classList.remove('is-over');
      el.fastingFill.classList.toggle('is-fasting', remaining > 0);
      el.fastingFill.classList.toggle('is-done', remaining <= 0);

      const hDone = Math.floor(elapsed / 3600000);
      const mDone = Math.floor((elapsed % 3600000) / 60000);

      if (remaining > 0) {
        el.fastingBadge.textContent = '🌙 16h 斷食中';
        el.fastingBadge.className = 'badge badge-neutral';
        el.fastingClock.textContent = formatHMS(remaining);
        el.fastingClock.className = 'fasting-clock is-fasting';
        el.fastingClockSub.textContent = `距滿 16 小時還剩（已斷食 ${hDone}h ${mDone}m）`;
        el.fastingDeadline.innerHTML = `☀️ <strong>預計 ${formatDayPrefix(target)} ${formatHM(target)} 可開始進食</strong>（${formatHM(start)} 開始斷食）`;
        el.fastingDeadline.className = 'fasting-deadline-box is-fasting';
      } else {
        el.fastingBadge.textContent = '🎉 達成 168 斷食！';
        el.fastingBadge.className = 'badge badge-green';
        el.fastingClock.textContent = formatHMS(elapsed);
        el.fastingClock.className = 'fasting-clock is-done';
        el.fastingClockSub.textContent = '已滿 16 小時！太強了～';
        el.fastingDeadline.innerHTML = `✅ <strong>${formatDayPrefix(target)} ${formatHM(target)} 已達標 16 小時</strong>（已自動勾選 168）`;
        el.fastingDeadline.className = 'fasting-deadline-box is-done';

        const key = String(start);
        if (fastingState.autoCheckedKey !== key) {
          fastingState.autoCheckedKey = key;
          fastingState.updatedAt = Date.now();
          saveFastingState(true);
          if (app() && typeof app().syncFasting168Today === 'function') {
            app().syncFasting168Today(true);
          }
          celebrate(70);
        }
      }

      el.btnFastingPrimary.textContent = '🍽️ 開始進食（倒數 8h）';
      el.btnFastingPrimary.className = 'btn-fasting-primary is-start';
      el.btnFastingEditTime.hidden = false;
      el.btnFastingReset.hidden = false;
      return;
    }

    // Idle state
    el.fastingBadge.textContent = '⏳ 尚未開始進食';
    el.fastingBadge.className = 'badge badge-neutral';
    el.fastingClock.textContent = '08:00:00';
    el.fastingClock.className = 'fasting-clock';
    el.fastingClockSub.textContent = '168 斷食法：8 小時進食窗倒數';
    el.fastingDeadline.innerHTML = '按下「開始進食」後立即倒數 8 小時，並算出今日收口時間';
    el.fastingDeadline.className = 'fasting-deadline-box';
    el.fastingFill.style.width = '0%';
    el.fastingFill.className = 'nutrition-fill fasting-fill';
    el.btnFastingPrimary.textContent = '🍽️ 開始進食（倒數 8h）';
    el.btnFastingPrimary.className = 'btn-fasting-primary is-start';
    el.btnFastingEditTime.hidden = true;
    el.btnFastingReset.hidden = true;
  }

  function startEatingWindow() {
    const now = Date.now();
    // If ending a completed 16h fast, ensure today's 168 toggle is checked
    if (fastingState.mode === 'fasting' && fastingState.fastingStartAt && now - fastingState.fastingStartAt >= SIXTEEN_HOURS_MS) {
      if (app() && typeof app().syncFasting168Today === 'function') {
        app().syncFasting168Today(true);
      }
    }
    fastingState = {
      mode: 'eating',
      eatingStartAt: now,
      fastingStartAt: null,
      autoCheckedKey: fastingState.autoCheckedKey || '',
      updatedAt: now,
    };
    saveFastingState(true);
    if (el.fastingTimeEditor) el.fastingTimeEditor.hidden = true;
    renderFastingTimer();
    const deadline = now + EIGHT_HOURS_MS;
    notify('🍽️ 已開始進食（倒數 8 小時）', `今日應於 ${formatHM(deadline)} 前完成進食！`);
  }

  function endEatingWindow() {
    const now = Date.now();
    fastingState = {
      mode: 'fasting',
      eatingStartAt: fastingState.eatingStartAt,
      fastingStartAt: now,
      autoCheckedKey: fastingState.autoCheckedKey || '',
      updatedAt: now,
    };
    saveFastingState(true);
    if (el.fastingTimeEditor) el.fastingTimeEditor.hidden = true;
    renderFastingTimer();
    const target = now + SIXTEEN_HOURS_MS;
    notify('🌙 已結束進食，開始 16h 斷食', `預計 ${formatDayPrefix(target)} ${formatHM(target)} 可開始下一輪進食。`);
  }

  function resetFastingTimer() {
    fastingState = { mode: 'idle', eatingStartAt: null, fastingStartAt: null, autoCheckedKey: '', updatedAt: Date.now() };
    saveFastingState(true);
    if (el.fastingTimeEditor) el.fastingTimeEditor.hidden = true;
    renderFastingTimer();
    notify('已重置斷食計時器');
  }

  function startFastingTicker() {
    if (fastingTimerId) clearInterval(fastingTimerId);
    fastingTimerId = setInterval(renderFastingTimer, 1000);
  }

  /* ============================================================
   * Render: Cute Mascot
   * ============================================================ */
  function renderMascot(records, todayStr) {
    if (!el.mascotBanner) return;
    const todayRec = records[todayStr];
    const entries = getSortedWeightEntries(records);
    const latest = entries.length ? entries[entries.length - 1] : null;
    const todayTarget = app().getTargetWeight(todayStr);

    let mood = 'cheer';
    let title = '奶油小柴陪你出發 🐾';
    let msg = '今天是 293 天旅程的美好一天！先輸入早起體重或用「飲食決策助手」排餐單吧～';

    if (latest && latest.weight <= 68.0) {
      mood = 'celebrate';
      title = '太神啦！你完成 68.0 kg 傳奇目標 🎂';
      msg = '30 歲最棒的生日禮物就是你自己的堅持，快截圖紀念這一刻吧！';
    } else if (todayRec && todayRec.strengthTraining) {
      mood = 'workout';
      title = '今天有重訓！帥爆了 💪';
      msg = '訓練後記得把蛋白質吃夠、好好補水放鬆，增肌保肌超關鍵～';
    } else if (latest) {
      const delta = Math.round((latest.weight - todayTarget) * 100) / 100;
      if (delta <= 0) {
        mood = 'happy';
        title = `超前目標 ${Math.abs(delta).toFixed(2)} kg ✨`;
        msg = '節奏超棒！保持 168 斷食跟萬步，你比預期更早接近 68 kg 喔～';
      } else {
        mood = 'comfort';
        title = '小波動別緊張，我挺你 💗';
        msg = '很多時候只是水分或鈉含量變化！多喝水、穩住赤字，看 7 日平均線最準喔～';
      }
    }

    el.mascotAvatar.innerHTML = buildMascotSvg(mood);
    el.mascotTitle.textContent = title;
    el.mascotMsg.textContent = msg;
  }

  /* ============================================================
   * Render: Weekly Recap & Goal Pace Forecast
   * ============================================================ */
  function renderRecap(records, todayStr) {
    if (!el.recapAvg7) return;
    const { addDays, diffDays, getRolling7DayAverage, getConstants } = app();
    const { END_DATE, TARGET_WEIGHT } = getConstants();

    const avg7 = getRolling7DayAverage(records, todayStr);
    const prevAvg7 = getRolling7DayAverage(records, addDays(todayStr, -7));

    if (avg7 !== null) {
      el.recapAvg7.textContent = `${avg7.toFixed(2)} kg`;
      if (prevAvg7 !== null) {
        const diff = Math.round((avg7 - prevAvg7) * 100) / 100;
        if (diff <= 0) {
          el.recapAvg7Delta.textContent = `▼ 較上週 ${Math.abs(diff).toFixed(2)} kg`;
          el.recapAvg7Delta.className = 'recap-sub delta-ahead';
        } else {
          el.recapAvg7Delta.textContent = `▲ 較上週 +${diff.toFixed(2)} kg`;
          el.recapAvg7Delta.className = 'recap-sub delta-behind';
        }
      } else {
        el.recapAvg7Delta.textContent = '累積滿 2 週後顯示變化';
        el.recapAvg7Delta.className = 'recap-sub';
      }
    } else {
      el.recapAvg7.textContent = '--';
      el.recapAvg7Delta.textContent = '尚未有近 7 日體重';
      el.recapAvg7Delta.className = 'recap-sub';
    }

    // Last 7 days habits + nutrition + water
    let fastDays = 0;
    let stepDays = 0;
    let stepSum = 0;
    let stepCount = 0;
    let kcalSum = 0;
    let kcalDays = 0;
    let protSum = 0;
    let protDays = 0;
    let waterSum = 0;
    let waterDays = 0;

    for (let i = 0; i < 7; i += 1) {
      const rec = records[addDays(todayStr, -i)];
      if (!rec) continue;
      if (rec.fasting168) fastDays += 1;
      if (rec.steps10k) stepDays += 1;
      if (typeof rec.steps === 'number' && Number.isFinite(rec.steps)) {
        stepSum += rec.steps;
        stepCount += 1;
      }
      if (typeof rec.kcal === 'number' && rec.kcal > 0) {
        kcalSum += rec.kcal;
        kcalDays += 1;
      }
      if (typeof rec.protein === 'number' && rec.protein > 0) {
        protSum += rec.protein;
        protDays += 1;
      }
      if (typeof rec.waterMl === 'number' && rec.waterMl > 0) {
        waterSum += rec.waterMl;
        waterDays += 1;
      }
    }

    const ratePct = Math.round(((fastDays + stepDays) / 14) * 100);
    el.recapHabits.textContent = `${ratePct}%`;
    const avgSteps = stepCount ? Math.round(stepSum / stepCount) : null;
    el.recapHabitsSub.textContent = avgSteps !== null
      ? `168：${fastDays}/7 · 萬步：${stepDays}/7 · 均 ${avgSteps.toLocaleString()} 步`
      : `168：${fastDays}/7 天 · 萬步：${stepDays}/7 天`;

    const avgKcal = kcalDays ? Math.round(kcalSum / kcalDays) : null;
    const avgProt = protDays ? Math.round(protSum / protDays) : null;
    const avgWater = waterDays ? Math.round(waterSum / waterDays) : null;

    if (avgKcal !== null || avgProt !== null) {
      el.recapNutrition.textContent = avgKcal !== null ? `${avgKcal} kcal` : `P ${avgProt}g`;
      el.recapNutritionSub.textContent = `平均蛋白 ${avgProt !== null ? avgProt + 'g' : '--'} · 喝水 ${avgWater !== null ? (avgWater / 1000).toFixed(1) + 'L' : '--'}`;
    } else if (avgWater !== null) {
      el.recapNutrition.textContent = `${(avgWater / 1000).toFixed(1)} L`;
      el.recapNutritionSub.textContent = '近 7 日平均飲水（尚未記熱量）';
    } else {
      el.recapNutrition.textContent = '--';
      el.recapNutritionSub.textContent = '記錄熱量／飲水後自動統計';
    }

    // Goal Pace Forecast
    const entries = getSortedWeightEntries(records);
    if (entries.length < 2) {
      el.forecastBanner.innerHTML = '🔮 <strong>達標預測：</strong>累積 2 天以上體重紀錄後，會自動幫你推算預計達成 <strong>68.0 kg</strong> 的日期 ✨';
      return;
    }
    const first = entries[0];
    const latest = entries[entries.length - 1];
    if (latest.weight <= TARGET_WEIGHT) {
      el.forecastBanner.innerHTML = '🎉 <strong>恭喜達標！</strong>你已經達成 <strong>68.0 kg</strong> 的 30 歲生日目標囉！';
      return;
    }
    const span = Math.max(1, diffDays(first.date, latest.date));
    const dailyLoss = (first.weight - latest.weight) / span;
    if (dailyLoss <= 0.01) {
      el.forecastBanner.innerHTML = '💪 <strong>達標預測：</strong>目前趨勢暫時持平，穩住 168 斷食、熱量赤字與每日萬步就會開始下降囉！';
      return;
    }
    const daysLeft = Math.ceil((latest.weight - TARGET_WEIGHT) / dailyLoss);
    const predDate = addDays(latest.date, daysLeft);
    const diffFromTargetDate = diffDays(END_DATE, predDate); // negative = ahead!

    let paceTxt = '';
    if (diffFromTargetDate < 0) {
      paceTxt = `<span class="delta-ahead">預計提前 ${Math.abs(diffFromTargetDate)} 天達標 🎉</span>`;
    } else if (diffFromTargetDate === 0) {
      paceTxt = '<span class="delta-ahead">剛好準時在 30 歲生日達標 ✨</span>';
    } else {
      paceTxt = `<span class="delta-behind">目前進度略慢 ${diffFromTargetDate} 天，再加油一點 💪</span>`;
    }

    el.forecastBanner.innerHTML = `🔮 <strong>達標預測：</strong>照平均日減 <strong>${dailyLoss.toFixed(2)} kg</strong> 估算，預計 <strong>${predDate}</strong> 達成 68.0 kg（${paceTxt}）`;
  }

  /* ============================================================
   * Render: Milestone Badges
   * ============================================================ */
  function renderBadges(records) {
    if (!el.badgesGrid) return;
    const keys = Object.keys(records);
    const entries = getSortedWeightEntries(records);
    const minWeight = entries.length ? Math.min(...entries.map((e) => e.weight)) : null;
    const maxStreak = getMaxStreak(records);
    const maxWeeklyStr = getMaxWeeklyStrength(records);
    const hasWater3k = keys.some((d) => (records[d]?.waterMl || 0) >= 3000);

    const statusMap = {
      first_log: keys.length >= 1,
      streak_7: maxStreak >= 7,
      water_3k: hasWater3k,
      strength_4: maxWeeklyStr >= WEEKLY_STRENGTH_GOAL,
      sub_100: minWeight !== null && minWeight < 100.0,
      phase_1: minWeight !== null && minWeight <= 94.0,
      phase_2: minWeight !== null && minWeight <= 78.0,
      goal_68: minWeight !== null && minWeight <= 68.0,
    };

    const storedUnlocked = loadUnlockedBadgeIds();
    const newlyUnlocked = [];
    let unlockedCount = 0;

    el.badgesGrid.innerHTML = '';
    BADGE_DEFS.forEach((b) => {
      const unlocked = Boolean(statusMap[b.id]);
      if (unlocked) {
        unlockedCount += 1;
        if (!storedUnlocked.has(b.id)) {
          storedUnlocked.add(b.id);
          newlyUnlocked.push(b);
        }
      }

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `badge-tile${unlocked ? ' is-unlocked' : ''}`;
      tile.title = unlocked ? `已解鎖：${b.name}（點一下放彩帶！）` : `未解鎖條件：${b.desc}`;
      tile.innerHTML = `
        <span class="badge-tile-icon" aria-hidden="true">${b.icon}</span>
        <span class="badge-tile-name">${b.name}</span>
        <span class="badge-tile-desc">${b.desc}</span>
      `;
      if (unlocked) {
        tile.addEventListener('click', () => {
          celebrate(55);
          notify(`${b.icon} ${b.name}`, b.desc);
        });
      }
      el.badgesGrid.appendChild(tile);
    });

    el.badgesCount.textContent = `已解鎖 ${unlockedCount} / ${BADGE_DEFS.length}`;

    if (newlyUnlocked.length > 0) {
      saveUnlockedBadgeIds(storedUnlocked);
      if (hasInitializedBadges) {
        celebrate(90);
        const first = newlyUnlocked[0];
        notify(`🎉 解鎖新徽章：${first.icon} ${first.name}`, first.desc, 'success', 5500);
      }
    }
    hasInitializedBadges = true;
  }

  /* ============================================================
   * Private GitHub Gist Two-Way Cloud Sync
   * ============================================================ */
  function loadGistCfg() {
    try {
      const raw = localStorage.getItem(GIST_CFG_KEY);
      if (!raw) return { token: '', gistId: '', autoSync: true, lastSyncAt: '', lastSyncError: '' };
      const p = JSON.parse(raw);
      return {
        token: typeof p?.token === 'string' ? p.token.replace(/\s+/g, '') : '',
        gistId: typeof p?.gistId === 'string' ? p.gistId.replace(/\s+/g, '') : '',
        autoSync: typeof p?.autoSync === 'boolean' ? p.autoSync : true,
        lastSyncAt: typeof p?.lastSyncAt === 'string' ? p.lastSyncAt : '',
        lastSyncError: typeof p?.lastSyncError === 'string' ? p.lastSyncError : '',
      };
    } catch (_) {
      return { token: '', gistId: '', autoSync: true, lastSyncAt: '', lastSyncError: '' };
    }
  }

  function saveGistCfg() {
    try {
      localStorage.setItem(GIST_CFG_KEY, JSON.stringify(gistCfg));
    } catch (_) {
      // Ignore
    }
    renderSyncBadge();
  }

  function renderSyncBadge() {
    if (!el.btnCloudSync) return;
    const hasCreds = Boolean(gistCfg.token && gistCfg.gistId);
    const hasError = Boolean(hasCreds && gistCfg.lastSyncError);
    const isPaused = Boolean(hasCreds && !gistCfg.autoSync && !hasError);
    const isReady = Boolean(hasCreds && gistCfg.autoSync && !hasError);

    el.btnCloudSync.classList.toggle('is-ready', isReady);
    el.btnCloudSync.classList.toggle('is-unset', !hasCreds);
    el.btnCloudSync.classList.toggle('is-paused', isPaused);
    el.btnCloudSync.classList.toggle('is-error', hasError);
    el.btnCloudSync.classList.toggle('is-syncing', isSyncing);

    if (el.cloudSyncIcon) {
      el.cloudSyncIcon.textContent = hasError ? '⚠️' : isPaused ? '⏸️' : '☁️';
    }

    if (el.cloudSyncLabel) {
      if (isSyncing) {
        el.cloudSyncLabel.textContent = '同步中...';
      } else if (hasError) {
        el.cloudSyncLabel.textContent = '同步失敗';
      } else if (isPaused) {
        el.cloudSyncLabel.textContent = '已暫停';
      } else if (isReady) {
        el.cloudSyncLabel.textContent = gistCfg.lastSyncAt
          ? `自動 ${gistCfg.lastSyncAt.split(' ')[1] || '同步'}`
          : '自動同步';
      } else {
        el.cloudSyncLabel.textContent = '雲端同步';
      }
    }
    if (el.syncLastStatus) {
      el.syncLastStatus.classList.toggle('badge-amber', hasError || isPaused);
      el.syncLastStatus.classList.toggle('badge-teal', !hasError && !isPaused);
      if (isSyncing) {
        el.syncLastStatus.textContent = '☁️ 正在與私人 GitHub Gist 雙向同步...';
      } else if (hasError) {
        el.syncLastStatus.textContent = '⚠️ 同步失敗，請檢查下方錯誤訊息與 Token';
      } else if (isPaused) {
        el.syncLastStatus.textContent = '⏸️ 自動同步已關閉（請勾選右側「預設全自動同步」並同步）';
      } else if (isReady && gistCfg.lastSyncAt) {
        el.syncLastStatus.textContent = `✅ 上次同步：${gistCfg.lastSyncAt}（Gist: ${gistCfg.gistId.slice(0, 8)}…）`;
      } else if (isReady) {
        el.syncLastStatus.textContent = `已連結 Gist ${gistCfg.gistId.slice(0, 8)}…（等待首次同步）`;
      } else {
        el.syncLastStatus.textContent = '尚未設定（設定一次後預設全自動同步）';
      }
    }
  }

  function scheduleAutoSync() {
    if (suppressAutoSync) return;
    if (!gistCfg.autoSync || !gistCfg.token || !gistCfg.gistId) return;
    if (isSyncing) {
      pendingAutoSync = true;
      return;
    }
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      autoSyncTimer = null;
      runCloudSync(true);
    }, 2500);
  }

  function showSyncError(msg) {
    if (!el.syncErrorBox) return;
    if (!msg) {
      el.syncErrorBox.hidden = true;
      el.syncErrorBox.textContent = '';
      return;
    }
    el.syncErrorBox.textContent = msg;
    el.syncErrorBox.hidden = false;
  }

  function openSyncModal() {
    if (!el.syncModal) return;
    el.syncTokenInput.value = gistCfg.token;
    el.syncGistIdInput.value = gistCfg.gistId;
    el.syncAutoCheck.checked = gistCfg.autoSync;
    showSyncError(gistCfg.lastSyncError || '');
    renderSyncBadge();
    el.syncModal.hidden = false;
  }

  function closeSyncModal() {
    if (el.syncModal) el.syncModal.hidden = true;
  }

  function pickByTime(lVal, rVal, lTs, rTs) {
    const lHas = lVal !== null && lVal !== undefined;
    const rHas = rVal !== null && rVal !== undefined;
    if (lHas && !rHas) return lVal;
    if (!lHas && rHas) return rVal;
    if (!lHas && !rHas) return null;
    return lTs >= rTs ? lVal : rVal;
  }

  function mergeRecords(localRecs, remoteRecs) {
    const merged = {};
    const keys = new Set([...Object.keys(localRecs || {}), ...Object.keys(remoteRecs || {})]);
    keys.forEach((d) => {
      const l = localRecs?.[d];
      const r = remoteRecs?.[d];
      if (l && !r) {
        merged[d] = l;
      } else if (!l && r) {
        merged[d] = r;
      } else if (l && r) {
        const lTime = Number(l.updatedAt) || 0;
        const rTime = Number(r.updatedAt) || 0;

        const lWeightTs = Number(l.weightAt) || lTime;
        const rWeightTs = Number(r.weightAt) || rTime;
        const weight = pickByTime(l.weight, r.weight, lWeightTs, rWeightTs);

        const lHasSteps = typeof l.steps === 'number' && Number.isFinite(l.steps);
        const rHasSteps = typeof r.steps === 'number' && Number.isFinite(r.steps);
        const lStepsTs = Number(l.stepsAt) || 0;
        const rStepsTs = Number(r.stepsAt) || 0;
        let steps = null;
        if (lHasSteps && !rHasSteps) {
          steps = l.steps;
        } else if (!lHasSteps && rHasSteps) {
          steps = r.steps;
        } else if (lHasSteps && rHasSteps) {
          if (lStepsTs > 0 || rStepsTs > 0) {
            steps = (lStepsTs || lTime) >= (rStepsTs || rTime) ? l.steps : r.steps;
          } else {
            steps = Math.max(l.steps, r.steps);
          }
        }

        const lNutrTs = Number(l.nutritionAt) || lTime;
        const rNutrTs = Number(r.nutritionAt) || rTime;
        const kcal = pickByTime(l.kcal, r.kcal, lNutrTs, rNutrTs);
        const protein = pickByTime(l.protein, r.protein, lNutrTs, rNutrTs);

        const lNoteTs = Number(l.noteAt) || lTime;
        const rNoteTs = Number(r.noteAt) || rTime;
        const notePrimary = lNoteTs >= rNoteTs ? l : r;
        const noteSecondary = lNoteTs >= rNoteTs ? r : l;
        const note = (notePrimary.note && notePrimary.note.trim())
          ? notePrimary.note
          : (noteSecondary.note || '');

        merged[d] = {
          weight,
          fasting168: Boolean(l.fasting168 || r.fasting168),
          steps10k: Boolean(l.steps10k || r.steps10k || (typeof steps === 'number' && steps >= 10000)),
          steps,
          strengthTraining: Boolean(l.strengthTraining || r.strengthTraining),
          waterMl: Math.max(Number(l.waterMl) || 0, Number(r.waterMl) || 0),
          kcal,
          protein,
          note,
          updatedAt: Math.max(lTime, rTime),
          weightAt: Math.max(Number(l.weightAt) || 0, Number(r.weightAt) || 0),
          stepsAt: Math.max(Number(l.stepsAt) || 0, Number(r.stepsAt) || 0),
          nutritionAt: Math.max(Number(l.nutritionAt) || 0, Number(r.nutritionAt) || 0),
          noteAt: Math.max(Number(l.noteAt) || 0, Number(r.noteAt) || 0),
        };
      }
    });
    return merged;
  }

  function mergeMealPlans(localPlans, remotePlans) {
    const merged = { ...(remotePlans || {}) };
    Object.keys(localPlans || {}).forEach((d) => {
      if (!merged[d]) {
        merged[d] = localPlans[d];
      } else {
        const l = localPlans[d];
        const r = merged[d];
        const customsById = new Map();
        (r.customMeals || []).forEach((c) => customsById.set(c.id, c));
        (l.customMeals || []).forEach((c) => customsById.set(c.id, c));
        merged[d] = {
          answers: l.answers || r.answers,
          selectedIds: Array.from(new Set([...(r.selectedIds || []), ...(l.selectedIds || [])])),
          customMeals: Array.from(customsById.values()),
        };
      }
    });
    return merged;
  }

  async function findExistingSyncGistId(headers) {
    try {
      const resp = await fetch(`https://api.github.com/gists?per_page=50&_t=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        headers,
      });
      if (!resp.ok) return null;
      const list = await resp.json();
      if (!Array.isArray(list)) return null;
      const matches = list
        .filter((g) => g && g.files && Object.prototype.hasOwnProperty.call(g.files, GIST_FILENAME))
        .sort((a, b) => (a.updated_at < b.updated_at ? 1 : a.updated_at > b.updated_at ? -1 : 0));
      return matches.length > 0 ? matches[0].id : null;
    } catch (_) {
      return null;
    }
  }

  function normalizeFastingState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      mode: ['idle', 'eating', 'fasting'].includes(src.mode) ? src.mode : 'idle',
      eatingStartAt: typeof src.eatingStartAt === 'number' ? src.eatingStartAt : null,
      fastingStartAt: typeof src.fastingStartAt === 'number' ? src.fastingStartAt : null,
      autoCheckedKey: typeof src.autoCheckedKey === 'string' ? src.autoCheckedKey : '',
      updatedAt: Number(src.updatedAt) || 0,
    };
  }

  function formatHttpSyncError(actionLabel, status) {
    if (status === 401) {
      return 'GitHub Token 無效或已過期（HTTP 401），請重新貼上正確 Token。';
    }
    if (status === 403) {
      return 'GitHub API 權限不足或頻率受限（HTTP 403），請確認 Token 有勾選 gist 權限。';
    }
    if (status === 404) {
      return '找不到此 Gist ID（HTTP 404），請確認 Gist ID 是否正確或清空自動偵測。';
    }
    return `${actionLabel}失敗（HTTP ${status}）。`;
  }

  async function runCloudSync(silent = false) {
    if (isSyncing) return;
    showSyncError('');

    const token = (el.syncTokenInput && !el.syncModal.hidden ? el.syncTokenInput.value : gistCfg.token).replace(/\s+/g, '');
    let gistId = (el.syncGistIdInput && !el.syncModal.hidden ? el.syncGistIdInput.value : gistCfg.gistId).replace(/\s+/g, '');
    const autoSync = el.syncAutoCheck && !el.syncModal.hidden ? el.syncAutoCheck.checked : gistCfg.autoSync;

    if (!token) {
      const msg = '請先貼上具有 gist 權限的 GitHub Personal Access Token。';
      showSyncError(msg);
      if (!silent) notify('缺少 GitHub Token', msg, 'error');
      return;
    }

    isSyncing = true;
    renderSyncBadge();
    if (el.btnRunSyncNow) {
      el.btnRunSyncNow.disabled = true;
      el.btnRunSyncNow.textContent = '同步中...';
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    };

    try {
      const localRecords = app().getRecords();
      const localPlans =
        window.BirthdayCutMealPlanner && typeof window.BirthdayCutMealPlanner.getAllPlans === 'function'
          ? window.BirthdayCutMealPlanner.getAllPlans()
          : {};

      let mergedRecords = localRecords;
      let mergedPlans = localPlans;

      if (!gistId) {
        const discoveredId = await findExistingSyncGistId(headers);
        if (discoveredId) {
          gistId = discoveredId;
          if (el.syncGistIdInput) el.syncGistIdInput.value = gistId;
        }
      }

      if (!gistId) {
        // Create new private Secret Gist
        const body = {
          description: '293 天生日減重倒數 — 私人雲端備份（不含 API Key）',
          public: false,
          files: {
            [GIST_FILENAME]: {
              content: JSON.stringify(
                { version: 1, updatedAt: Date.now(), records: mergedRecords, mealPlans: mergedPlans, fastingState },
                null,
                2
              ),
            },
          },
        };
        const resp = await fetch('https://api.github.com/gists', {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });
        if (!resp.ok) {
          throw new Error(formatHttpSyncError('建立私人 Gist ', resp.status));
        }
        const created = await resp.json();
        gistId = created.id;
        if (el.syncGistIdInput) el.syncGistIdInput.value = gistId;
      } else {
        // GET existing Gist (no-store + cache-buster) and smart-merge
        const getResp = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}?_t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          headers,
        });
        if (!getResp.ok) {
          throw new Error(formatHttpSyncError('讀取 Gist ', getResp.status));
        }
        const gistObj = await getResp.json();
        const fileObj = gistObj.files && gistObj.files[GIST_FILENAME];
        let remoteComparable = '';
        if (fileObj && fileObj.content) {
          try {
            const remoteData = JSON.parse(fileObj.content);
            const remoteRecords = remoteData.records || {};
            const remotePlans = remoteData.mealPlans || {};
            const remoteFasting = normalizeFastingState(remoteData.fastingState);
            remoteComparable = JSON.stringify({
              records: remoteRecords,
              mealPlans: remotePlans,
              fastingState: remoteFasting,
            });

            mergedRecords = mergeRecords(localRecords, remoteRecords);
            mergedPlans = mergeMealPlans(localPlans, remotePlans);
            if (remoteData.fastingState && typeof remoteData.fastingState === 'object') {
              const rTime = Number(remoteData.fastingState.updatedAt) || 0;
              const lTime = Number(fastingState.updatedAt) || 0;
              if (rTime > lTime) {
                fastingState = remoteFasting;
                saveFastingState(false);
                renderFastingTimer();
              }
            }
          } catch (_) {
            // Keep local if remote JSON is corrupt
          }
        }

        const mergedComparable = JSON.stringify({
          records: mergedRecords,
          mealPlans: mergedPlans,
          fastingState: normalizeFastingState(fastingState),
        });

        if (mergedComparable !== remoteComparable) {
          // PATCH merged data back only when data actually changed
          const patchResp = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
            method: 'PATCH',
            headers,
            body: JSON.stringify({
              files: {
                [GIST_FILENAME]: {
                  content: JSON.stringify(
                    { version: 1, updatedAt: Date.now(), records: mergedRecords, mealPlans: mergedPlans, fastingState },
                    null,
                    2
                  ),
                },
              },
            }),
          });
          if (!patchResp.ok) {
            throw new Error(formatHttpSyncError('寫入 Gist ', patchResp.status));
          }
        }
      }

      // Apply merged data locally without re-triggering auto-sync loop
      suppressAutoSync = true;
      try {
        app().replaceAllRecords(mergedRecords);
        if (window.BirthdayCutMealPlanner && typeof window.BirthdayCutMealPlanner.replaceAllPlans === 'function') {
          window.BirthdayCutMealPlanner.replaceAllPlans(mergedPlans);
        }
        refresh();
        if (window.BirthdayCutFoodHistory && typeof window.BirthdayCutFoodHistory.refresh === 'function') {
          window.BirthdayCutFoodHistory.refresh();
        }
      } finally {
        suppressAutoSync = false;
      }

      const now = new Date();
      lastSyncTimestampMs = Date.now();
      const stamp = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      gistCfg = { token, gistId, autoSync, lastSyncAt: stamp, lastSyncError: '' };
      lastNotifiedSilentError = '';
      saveGistCfg();

      if (!silent) {
        notify('☁️ 自動雲端同步已啟用', `已合併共 ${Object.keys(mergedRecords).length} 筆紀錄（之後修改會自動儲存）`);
      }
    } catch (err) {
      const msg = err?.message || '雲端同步失敗，請稍後再試。';
      gistCfg = { ...gistCfg, token, gistId, autoSync, lastSyncError: msg };
      saveGistCfg();
      showSyncError(msg);
      if (!silent) {
        notify('雲端同步失敗', msg, 'error', 6500);
      } else if (msg !== lastNotifiedSilentError) {
        lastNotifiedSilentError = msg;
        notify('⚠️ 雲端自動同步失敗', `${msg}（點上方雲朵查看）`, 'error', 6500);
      }
    } finally {
      isSyncing = false;
      renderSyncBadge();
      if (el.btnRunSyncNow) {
        el.btnRunSyncNow.disabled = false;
        el.btnRunSyncNow.textContent = '☁️ 立即雙向同步並儲存';
      }
      if (pendingAutoSync) {
        pendingAutoSync = false;
        scheduleAutoSync();
      }
    }
  }

  /* ============================================================
   * Public Refresh & Event Binding
   * ============================================================ */
  function refresh() {
    if (!app()) return;
    const records = app().getRecords();
    const todayStr = app().getTodayStr();
    renderBudget(records, todayStr);
    renderFastingTimer();
    renderMascot(records, todayStr);
    renderRecap(records, todayStr);
    renderBadges(records);
  }

  function bindEvents() {
    // Budget custom target editor
    if (el.btnBudgetSettings) {
      el.btnBudgetSettings.addEventListener('click', () => {
        el.budgetEditor.hidden = !el.budgetEditor.hidden;
        if (!el.budgetEditor.hidden) {
          el.budgetCustomKcal.value = budgetCfg.customKcal ? String(budgetCfg.customKcal) : '';
          el.budgetCustomProtein.value = budgetCfg.customProtein ? String(budgetCfg.customProtein) : '';
          el.budgetCustomKcal.focus();
        }
      });
    }
    if (el.btnBudgetSave) {
      el.btnBudgetSave.addEventListener('click', () => {
        const k = Math.round(Number(el.budgetCustomKcal.value));
        const p = Math.round(Number(el.budgetCustomProtein.value));
        budgetCfg.customKcal = Number.isFinite(k) && k >= 500 && k <= 8000 ? k : null;
        budgetCfg.customProtein = Number.isFinite(p) && p >= 20 && p <= 500 ? p : null;
        saveBudgetCfg();
        el.budgetEditor.hidden = true;
        refresh();
        notify('已更新今日目標額度');
      });
    }
    if (el.btnBudgetReset) {
      el.btnBudgetReset.addEventListener('click', () => {
        budgetCfg = { customKcal: null, customProtein: null };
        saveBudgetCfg();
        el.budgetCustomKcal.value = '';
        el.budgetCustomProtein.value = '';
        el.budgetEditor.hidden = true;
        refresh();
        notify('已還原為自動額度', '重訓日 1,950 / 一般日 1,700 kcal。');
      });
    }

    // Fasting timer controls
    if (el.btnFastingPrimary) {
      el.btnFastingPrimary.addEventListener('click', () => {
        if (fastingState.mode === 'eating') {
          endEatingWindow();
        } else {
          startEatingWindow();
        }
      });
    }
    if (el.btnFastingReset) {
      el.btnFastingReset.addEventListener('click', resetFastingTimer);
    }
    if (el.btnFastingEditTime) {
      el.btnFastingEditTime.addEventListener('click', () => {
        el.fastingTimeEditor.hidden = !el.fastingTimeEditor.hidden;
        if (!el.fastingTimeEditor.hidden) {
          const ts = fastingState.mode === 'eating' ? fastingState.eatingStartAt : fastingState.fastingStartAt;
          if (ts) el.fastingTimeInput.value = formatHM(ts);
        }
      });
    }
    if (el.btnFastingTimeCancel) {
      el.btnFastingTimeCancel.addEventListener('click', () => {
        el.fastingTimeEditor.hidden = true;
      });
    }
    if (el.btnFastingTimeSave) {
      el.btnFastingTimeSave.addEventListener('click', () => {
        const val = (el.fastingTimeInput.value || '').trim();
        if (!/^\d{2}:\d{2}$/.test(val)) return;
        const [hh, mm] = val.split(':').map(Number);
        const now = new Date();
        const candidate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
        // If user picks a future time when adjusting fasting start, assume yesterday
        if (candidate.getTime() > Date.now() + 60000) {
          candidate.setDate(candidate.getDate() - 1);
        }
        const ts = candidate.getTime();
        if (fastingState.mode === 'eating') {
          fastingState.eatingStartAt = ts;
        } else if (fastingState.mode === 'fasting') {
          fastingState.fastingStartAt = ts;
        }
        fastingState.updatedAt = Date.now();
        saveFastingState(true);
        el.fastingTimeEditor.hidden = true;
        renderFastingTimer();
        notify('已調整開始時間', `已更新為 ${val}。`);
      });
    }

    if (el.mascotBanner) {
      el.mascotBanner.addEventListener('click', () => {
        el.mascotBanner.classList.remove('is-bouncing');
        void el.mascotBanner.offsetWidth;
        el.mascotBanner.classList.add('is-bouncing');
        el.mascotMsg.textContent = EXTRA_QUOTES[quoteIdx % EXTRA_QUOTES.length];
        quoteIdx += 1;
      });
    }

    if (el.btnCloudSync) el.btnCloudSync.addEventListener('click', openSyncModal);
    if (el.btnCloseSyncModal) el.btnCloseSyncModal.addEventListener('click', closeSyncModal);
    if (el.syncModal) {
      el.syncModal.addEventListener('click', (e) => {
        if (e.target === el.syncModal) closeSyncModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.syncModal && !el.syncModal.hidden) closeSyncModal();
    });

    if (el.btnToggleSyncToken) {
      el.btnToggleSyncToken.addEventListener('click', () => {
        const isPwd = el.syncTokenInput.type === 'password';
        el.syncTokenInput.type = isPwd ? 'text' : 'password';
        el.btnToggleSyncToken.textContent = isPwd ? '隱藏' : '顯示';
      });
    }

    if (el.btnCopyGistId) {
      el.btnCopyGistId.addEventListener('click', async () => {
        const val = el.syncGistIdInput.value.trim();
        if (!val) {
          notify('尚未產生 Gist ID', '請先按一次「立即雙向同步」。', 'error');
          return;
        }
        try {
          await navigator.clipboard.writeText(val);
          notify('已複製 Gist ID', '貼到另一台裝置即可同步同一份雲端資料。');
        } catch (_) {
          notify('無法自動複製', '請手動複製 Gist ID 欄位內容。', 'error');
        }
      });
    }

    if (el.btnSaveSyncCfg) {
      el.btnSaveSyncCfg.addEventListener('click', () => {
        gistCfg.token = el.syncTokenInput.value.trim();
        gistCfg.gistId = el.syncGistIdInput.value.trim();
        gistCfg.autoSync = el.syncAutoCheck.checked;
        saveGistCfg();
        if (gistCfg.token && gistCfg.autoSync) {
          runCloudSync(false);
        } else {
          notify('已儲存雲端同步設定');
        }
      });
    }

    if (el.btnRunSyncNow) {
      el.btnRunSyncNow.addEventListener('click', () => runCloudSync(false));
    }

    if (el.btnClearSyncCfg) {
      el.btnClearSyncCfg.addEventListener('click', () => {
        gistCfg = { token: '', gistId: '', autoSync: true, lastSyncAt: '', lastSyncError: '' };
        lastNotifiedSilentError = '';
        try {
          localStorage.removeItem(GIST_CFG_KEY);
        } catch (_) {
          // Ignore
        }
        el.syncTokenInput.value = '';
        el.syncGistIdInput.value = '';
        el.syncAutoCheck.checked = true;
        showSyncError('');
        renderSyncBadge();
        notify('已清除雲端設定', '本機減重紀錄仍完整保留。');
      });
    }

    const triggerResumeSync = () => {
      if (
        gistCfg.autoSync &&
        gistCfg.token &&
        gistCfg.gistId &&
        !isSyncing &&
        Date.now() - lastSyncTimestampMs > 5000
      ) {
        runCloudSync(true);
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') triggerResumeSync();
    });
    window.addEventListener('pageshow', triggerResumeSync);
    window.addEventListener('focus', triggerResumeSync);
  }

  function init() {
    cacheDom();
    gistCfg = loadGistCfg();
    budgetCfg = loadBudgetCfg();
    fastingState = loadFastingState();
    renderSyncBadge();
    bindEvents();
    refresh();
    startFastingTicker();

    if (gistCfg.autoSync && gistCfg.token && gistCfg.gistId) {
      runCloudSync(true);
    }
  }

  window.BirthdayCutExtras = { init, refresh, celebrate, scheduleAutoSync };
})();
