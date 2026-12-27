(() => {
  'use strict';

  /* ============================================================
   * Core Constants & Configuration
   * ============================================================ */
  const START_DATE = '2026-12-27';
  const END_DATE = '2027-10-16';
  const TOTAL_DAYS = 293;
  const MAX_DAY_INDEX = 292;
  const START_WEIGHT = 108.0;
  const TARGET_WEIGHT = 68.0;
  const TOTAL_LOSS = 40.0;
  const STORAGE_KEY = 'birthday_cut_293_data';
  const SHORTCUT_NAME_KEY = 'birthday_cut_293_shortcut_name';
  const DEFAULT_SHORTCUT_NAME = '同步減重紀錄';
  const WEEKLY_STRENGTH_GOAL = 4;

  const PHASES = [
    {
      id: 1,
      name: '第一階段：衝刺啟動期',
      shortName: '衝刺啟動期',
      start: '2026-12-27',
      end: '2027-03-31',
      startWeight: 108.0,
      endWeight: 94.0,
      loss: 14,
    },
    {
      id: 2,
      name: '第二階段：穩定燃脂期',
      shortName: '穩定燃脂期',
      start: '2027-04-01',
      end: '2027-07-31',
      startWeight: 94.0,
      endWeight: 78.0,
      loss: 16,
    },
    {
      id: 3,
      name: '第三階段：雕塑收尾期',
      shortName: '雕塑收尾期',
      start: '2027-08-01',
      end: '2027-10-16',
      startWeight: 78.0,
      endWeight: 68.0,
      loss: 10,
    },
  ];

  const WEEKDAYS_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const MS_PER_DAY = 86400000;

  /* ============================================================
   * State & DOM References
   * ============================================================ */
  let records = {};
  let todayStr = '';
  let selectedDate = '';
  let currentChartRange = '14d';
  let chartInstance = null;
  let saveIndicatorTimer = null;

  const dom = {};

  function cacheDom() {
    dom.toastContainer = document.getElementById('toast-container');

    // KPIs
    dom.kpiCountdownDays = document.getElementById('kpi-countdown-days');
    dom.kpiCountdownSub = document.getElementById('kpi-countdown-sub');
    dom.kpiWeightVal = document.getElementById('kpi-weight-val');
    dom.kpiWeightSub = document.getElementById('kpi-weight-sub');
    dom.kpiLostBadge = document.getElementById('kpi-lost-badge');
    dom.kpiDeltaVal = document.getElementById('kpi-delta-val');
    dom.kpiDeltaUnit = document.getElementById('kpi-delta-unit');
    dom.kpiDeltaSub = document.getElementById('kpi-delta-sub');
    dom.kpiStreakVal = document.getElementById('kpi-streak-val');
    dom.kpiTodaySteps = document.getElementById('kpi-today-steps');
    dom.kpiStrengthText = document.getElementById('kpi-strength-text');
    dom.kpiStrengthDots = document.getElementById('kpi-strength-dots');

    // Phases
    dom.currentPhasePill = document.getElementById('current-phase-pill');
    dom.phaseProgressMeta = document.getElementById('phase-progress-meta');
    dom.milestoneWeightFill = document.getElementById('milestone-weight-fill');
    dom.milestoneTimeMarker = document.getElementById('milestone-time-marker');
    dom.phaseItems = Array.from(document.querySelectorAll('.phase-item'));

    // Check-in
    dom.checkinSection = document.getElementById('checkin-section');
    dom.saveStatus = document.getElementById('save-status');
    dom.btnRunShortcut = document.getElementById('btn-run-iphone-shortcut');
    dom.btnToday = document.getElementById('btn-today');
    dom.btnPrevDay = document.getElementById('btn-prev-day');
    dom.btnNextDay = document.getElementById('btn-next-day');
    dom.checkinDate = document.getElementById('checkin-date');
    dom.checkinWeekday = document.getElementById('checkin-weekday');
    dom.checkinDayPhase = document.getElementById('checkin-day-phase');
    dom.checkinDayTarget = document.getElementById('checkin-day-target');
    dom.inputWeight = document.getElementById('input-weight');
    dom.btnClearWeight = document.getElementById('btn-clear-weight');
    dom.toggleFasting = document.getElementById('toggle-fasting');
    dom.toggleSteps = document.getElementById('toggle-steps');
    dom.toggleStrength = document.getElementById('toggle-strength');
    dom.waterTotalLabel = document.getElementById('water-total-label');
    dom.waterCups = Array.from(document.querySelectorAll('.water-cup'));
    dom.btnWaterPlus = document.getElementById('btn-water-plus');
    dom.btnWaterReset = document.getElementById('btn-water-reset');
    dom.inputSteps = document.getElementById('input-steps');
    dom.inputKcal = document.getElementById('input-kcal');
    dom.inputProtein = document.getElementById('input-protein');
    dom.inputNote = document.getElementById('input-note');

    // Chart
    dom.chartAvgBadge = document.getElementById('chart-avg-badge');
    dom.rangeTabs = Array.from(document.querySelectorAll('.range-tab'));
    dom.weightChart = document.getElementById('weight-chart');

    // History
    dom.historyCount = document.getElementById('history-count');
    dom.historyTableWrap = document.getElementById('history-table-wrap');
    dom.historyTbody = document.getElementById('history-tbody');
    dom.historyEmpty = document.getElementById('history-empty');
    dom.historyHint = document.getElementById('history-hint');
    dom.btnExportCsv = document.getElementById('btn-export-csv');
    dom.btnExportJson = document.getElementById('btn-export-json');
    dom.btnImportJson = document.getElementById('btn-import-json');
    dom.inputImportJson = document.getElementById('input-import-json');

    // Modal
    dom.btnShortcutsHelp = document.getElementById('btn-shortcuts-help');
    dom.shortcutsModal = document.getElementById('shortcuts-modal');
    dom.btnCloseModal = document.getElementById('btn-close-modal');
    dom.shortcutUrlTemplate = document.getElementById('shortcut-url-template');
    dom.btnCopyUrl = document.getElementById('btn-copy-url');
    dom.shortcutNameInput = document.getElementById('shortcut-name-input');
    dom.btnSaveShortcutName = document.getElementById('btn-save-shortcut-name');
  }

  /* ============================================================
   * UTC-Safe Date Utilities
   * ============================================================ */
  function isValidDateStr(str) {
    if (typeof str !== 'string' || !DATE_RE.test(str)) return false;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function parseDateUTC(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function formatUTCDate(utcMs) {
    const dt = new Date(utcMs);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function diffDays(fromStr, toStr) {
    return Math.round((parseDateUTC(toStr) - parseDateUTC(fromStr)) / MS_PER_DAY);
  }

  function addDays(dateStr, delta) {
    return formatUTCDate(parseDateUTC(dateStr) + delta * MS_PER_DAY);
  }

  function getWeekdayZh(dateStr) {
    const dt = new Date(parseDateUTC(dateStr));
    return WEEKDAYS_ZH[dt.getUTCDay()];
  }

  function formatShortDate(dateStr) {
    const [, m, d] = dateStr.split('-');
    return `${Number(m)}/${Number(d)}`;
  }

  function clampDateToPlan(dateStr) {
    if (dateStr < START_DATE) return START_DATE;
    if (dateStr > END_DATE) return END_DATE;
    return dateStr;
  }

  /* ============================================================
   * Core Math & Domain Logic
   * ============================================================ */
  function getDayIndex(dateStr) {
    return diffDays(START_DATE, dateStr);
  }

  function getTargetWeight(dateStr) {
    const rawIdx = getDayIndex(dateStr);
    const idx = Math.max(0, Math.min(MAX_DAY_INDEX, rawIdx));
    return Math.round((START_WEIGHT - (TOTAL_LOSS / MAX_DAY_INDEX) * idx) * 100) / 100;
  }

  function getCountdownDays(currentDateStr) {
    if (currentDateStr < START_DATE) return TOTAL_DAYS;
    return Math.max(0, diffDays(currentDateStr, END_DATE));
  }

  function getPhaseForDate(dateStr) {
    if (dateStr < PHASES[0].start) return PHASES[0];
    for (const p of PHASES) {
      if (dateStr >= p.start && dateStr <= p.end) return p;
    }
    return PHASES[PHASES.length - 1];
  }

  function getRolling7DayAverage(data, dateStr) {
    let sum = 0;
    let count = 0;
    for (let offset = 0; offset < 7; offset += 1) {
      const d = addDays(dateStr, -offset);
      const rec = data[d];
      if (rec && typeof rec.weight === 'number' && Number.isFinite(rec.weight)) {
        sum += rec.weight;
        count += 1;
      }
    }
    if (count === 0) return null;
    return Math.round((sum / count) * 100) / 100;
  }

  function getLatestWeightEntry(data) {
    const dates = Object.keys(data).sort();
    for (let i = dates.length - 1; i >= 0; i -= 1) {
      const d = dates[i];
      const rec = data[d];
      if (rec && typeof rec.weight === 'number' && Number.isFinite(rec.weight)) {
        return { date: d, weight: rec.weight };
      }
    }
    return null;
  }

  function getStreak(data, currentDateStr) {
    const isHit = (d) => Boolean(data[d] && data[d].fasting168 && data[d].steps10k);
    let cursor = isHit(currentDateStr) ? currentDateStr : addDays(currentDateStr, -1);
    let count = 0;
    for (let i = 0; i < 400; i += 1) {
      if (!isHit(cursor)) break;
      count += 1;
      cursor = addDays(cursor, -1);
    }
    return count;
  }

  function getWeeklyStrengthCount(data, currentDateStr) {
    const dt = new Date(parseDateUTC(currentDateStr));
    const dow = (dt.getUTCDay() + 6) % 7; // Monday = 0 ... Sunday = 6
    const monday = addDays(currentDateStr, -dow);
    let count = 0;
    for (let i = 0; i < 7; i += 1) {
      const d = addDays(monday, i);
      if (data[d] && data[d].strengthTraining === true) count += 1;
    }
    return count;
  }

  /* ============================================================
   * Storage & Record Sanitization
   * ============================================================ */
  function createEmptyRecord() {
    return {
      weight: null,
      fasting168: false,
      steps10k: false,
      steps: null,
      strengthTraining: false,
      waterMl: 0,
      kcal: null,
      protein: null,
      note: '',
      updatedAt: 0,
      weightAt: 0,
      stepsAt: 0,
      nutritionAt: 0,
      noteAt: 0,
    };
  }

  function sanitizeRecord(raw) {
    const rec = createEmptyRecord();
    if (!raw || typeof raw !== 'object') return rec;

    if (raw.weight !== null && raw.weight !== undefined && raw.weight !== '') {
      const w = Number(raw.weight);
      if (Number.isFinite(w) && w > 20 && w < 300) {
        rec.weight = Math.round(w * 100) / 100;
      }
    }
    rec.fasting168 = Boolean(raw.fasting168);
    rec.steps10k = Boolean(raw.steps10k);
    if (raw.steps !== null && raw.steps !== undefined && raw.steps !== '') {
      const st = Math.round(Number(raw.steps));
      if (Number.isFinite(st) && st >= 0 && st <= 150000) {
        rec.steps = st;
      }
    }
    rec.strengthTraining = Boolean(raw.strengthTraining);

    if (raw.waterMl !== null && raw.waterMl !== undefined && raw.waterMl !== '') {
      const ml = Math.round(Number(raw.waterMl));
      if (Number.isFinite(ml) && ml >= 0 && ml <= 15000) {
        rec.waterMl = ml;
      }
    }
    if (raw.kcal !== null && raw.kcal !== undefined && raw.kcal !== '') {
      const k = Math.round(Number(raw.kcal));
      if (Number.isFinite(k) && k >= 0 && k <= 12000) {
        rec.kcal = k;
      }
    }
    if (raw.protein !== null && raw.protein !== undefined && raw.protein !== '') {
      const p = Math.round(Number(raw.protein));
      if (Number.isFinite(p) && p >= 0 && p <= 800) {
        rec.protein = p;
      }
    }

    rec.note = typeof raw.note === 'string' ? raw.note.slice(0, 200) : '';
    rec.updatedAt = typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt) ? raw.updatedAt : 0;
    rec.weightAt = typeof raw.weightAt === 'number' && Number.isFinite(raw.weightAt) && raw.weightAt >= 0 ? raw.weightAt : 0;
    rec.stepsAt = typeof raw.stepsAt === 'number' && Number.isFinite(raw.stepsAt) && raw.stepsAt >= 0 ? raw.stepsAt : 0;
    rec.nutritionAt = typeof raw.nutritionAt === 'number' && Number.isFinite(raw.nutritionAt) && raw.nutritionAt >= 0 ? raw.nutritionAt : 0;
    rec.noteAt = typeof raw.noteAt === 'number' && Number.isFinite(raw.noteAt) && raw.noteAt >= 0 ? raw.noteAt : 0;
    return rec;
  }

  function isRecordEmpty(rec) {
    return (
      rec.weight === null &&
      !rec.fasting168 &&
      !rec.steps10k &&
      rec.steps === null &&
      !rec.strengthTraining &&
      (!rec.waterMl || rec.waterMl <= 0) &&
      rec.kcal === null &&
      rec.protein === null &&
      rec.note.trim() === ''
    );
  }

  function loadData() {
    try {
      const rawText = localStorage.getItem(STORAGE_KEY);
      if (!rawText) return {};
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const cleaned = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (isValidDateStr(k)) {
          const rec = sanitizeRecord(v);
          if (!isRecordEmpty(rec)) cleaned[k] = rec;
        }
      }
      return cleaned;
    } catch (_) {
      return {};
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (window.BirthdayCutExtras && typeof window.BirthdayCutExtras.scheduleAutoSync === 'function') {
        window.BirthdayCutExtras.scheduleAutoSync();
      }
      return true;
    } catch (_) {
      showToast('儲存失敗', '瀏覽器儲存空間可能已滿或被停用。', 'error');
      return false;
    }
  }

  function flashSavedIndicator(text = '已自動儲存') {
    dom.saveStatus.textContent = text;
    dom.saveStatus.classList.add('saved');
    if (saveIndicatorTimer) clearTimeout(saveIndicatorTimer);
    saveIndicatorTimer = setTimeout(() => {
      dom.saveStatus.textContent = '輸入即自動儲存';
      dom.saveStatus.classList.remove('saved');
    }, 1800);
  }

  /* ============================================================
   * Toast Notifications
   * ============================================================ */
  function showToast(title, message = '', type = 'success', duration = 4200) {
    const el = document.createElement('div');
    el.className = `toast${type === 'error' ? ' toast-error' : ''}`;
    el.setAttribute('role', 'status');

    const dot = document.createElement('span');
    dot.className = 'toast-dot';
    el.appendChild(dot);

    const content = document.createElement('div');
    content.className = 'toast-content';

    const titleEl = document.createElement('div');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;
    content.appendChild(titleEl);

    if (message) {
      const msgEl = document.createElement('div');
      msgEl.className = 'toast-msg';
      msgEl.textContent = message;
      content.appendChild(msgEl);
    }

    el.appendChild(content);
    dom.toastContainer.appendChild(el);

    setTimeout(() => {
      el.classList.add('toast-out');
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  /* ============================================================
   * iPhone Health URL Query Parameter Sync (Fault-Tolerant)
   * ============================================================ */
  function extractFirstNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    const cleaned = String(raw).replace(/,/g, '').trim();
    const match = cleaned.match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : NaN;
  }

  function syncFromUrlParams() {
    let params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (_) {
      return null;
    }

    const hasWeightParam = params.has('weight');
    const hasStepsParam = params.has('steps');
    const hasWaterParam = params.has('water');
    if (!hasWeightParam && !hasStepsParam && !hasWaterParam) return null;

    const rawDate = params.get('date');
    const dateMatch = rawDate ? rawDate.trim().match(/\d{4}-\d{2}-\d{2}/) : null;
    const targetDate = dateMatch && isValidDateStr(dateMatch[0]) ? dateMatch[0] : todayStr;

    const current = records[targetDate] ? { ...records[targetDate] } : createEmptyRecord();
    const parts = [`日期 ${targetDate}`];
    let updated = false;
    let weightUpdated = false;
    let stepsUpdated = false;

    if (hasWeightParam) {
      const parsedW = extractFirstNumber(params.get('weight'));
      if (Number.isFinite(parsedW) && parsedW > 20 && parsedW < 300) {
        current.weight = Math.round(parsedW * 100) / 100;
        parts.push(`體重 ${current.weight.toFixed(1)} kg`);
        updated = true;
        weightUpdated = true;
      }
    }

    if (hasStepsParam) {
      const parsedS = extractFirstNumber(params.get('steps'));
      if (Number.isFinite(parsedS) && parsedS >= 0 && parsedS <= 150000) {
        const roundedS = Math.round(parsedS);
        current.steps = roundedS;
        if (roundedS >= 10000) {
          current.steps10k = true;
          parts.push(`步數 ${roundedS.toLocaleString()}（已勾選萬步）`);
        } else {
          parts.push(`步數 ${roundedS.toLocaleString()}（未達 10,000）`);
        }
        updated = true;
        stepsUpdated = true;
      }
    }

    if (hasWaterParam) {
      const parsedWater = extractFirstNumber(params.get('water'));
      if (Number.isFinite(parsedWater) && parsedWater >= 0 && parsedWater <= 15000) {
        current.waterMl = Math.round(parsedWater);
        parts.push(`飲水 ${current.waterMl.toLocaleString()} ml`);
        updated = true;
      }
    }

    if (updated && !isRecordEmpty(current)) {
      const now = Date.now();
      current.updatedAt = now;
      if (weightUpdated) current.weightAt = now;
      if (stepsUpdated) current.stepsAt = now;
      records[targetDate] = current;
      saveData(records);
      selectedDate = targetDate;

      try {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      } catch (_) {
        // Ignore if environment disallows replaceState
      }

      return parts.join(' · ');
    }

    try {
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
    } catch (_) {
      // Ignore
    }
    return null;
  }

  /* ============================================================
   * Rendering: KPIs & Phases
   * ============================================================ */
  function renderKPIs() {
    const countdown = getCountdownDays(todayStr);
    const dayIdx = getDayIndex(todayStr);
    const displayDayNum = todayStr < START_DATE ? 0 : Math.min(TOTAL_DAYS, dayIdx + 1);
    dom.kpiCountdownDays.textContent = String(countdown);
    dom.kpiCountdownSub.textContent =
      todayStr < START_DATE
        ? `尚未開始 · 起始日 2026/12/27`
        : `第 ${displayDayNum} / ${TOTAL_DAYS} 天 · 目標 2027/10/16`;

    const latest = getLatestWeightEntry(records);
    const todayTarget = getTargetWeight(todayStr);

    if (latest) {
      const remaining = Math.max(0, latest.weight - TARGET_WEIGHT);
      const lost = START_WEIGHT - latest.weight;
      dom.kpiWeightVal.textContent = latest.weight.toFixed(1);
      dom.kpiWeightSub.textContent = `距 68.0 kg 還剩 ${remaining.toFixed(1)} kg（${formatShortDate(latest.date)}）`;

      if (lost > 0) {
        dom.kpiLostBadge.textContent = `已減 ${lost.toFixed(1)} kg`;
        dom.kpiLostBadge.className = 'badge badge-green';
      } else if (lost < 0) {
        dom.kpiLostBadge.textContent = `+${Math.abs(lost).toFixed(1)} kg`;
        dom.kpiLostBadge.className = 'badge badge-amber';
      } else {
        dom.kpiLostBadge.textContent = '持平';
        dom.kpiLostBadge.className = 'badge badge-neutral';
      }

      const delta = Math.round((latest.weight - todayTarget) * 100) / 100;
      const sign = delta > 0 ? '+' : '';
      dom.kpiDeltaVal.textContent = `${sign}${delta.toFixed(2)}`;
      dom.kpiDeltaUnit.textContent = 'kg';
      dom.kpiDeltaVal.className = 'kpi-value ' + getDeltaClass(delta, 'kpi');
      const statusTxt = delta <= 0 ? '超前目標' : '落後目標';
      dom.kpiDeltaSub.textContent = `${statusTxt} · 今日目標 ${todayTarget.toFixed(2)} kg`;
    } else {
      dom.kpiWeightVal.textContent = '--';
      dom.kpiWeightSub.textContent = '距 68.0 kg 還剩 40.0 kg';
      dom.kpiLostBadge.textContent = '未紀錄';
      dom.kpiLostBadge.className = 'badge badge-neutral';

      dom.kpiDeltaVal.textContent = '--';
      dom.kpiDeltaVal.className = 'kpi-value';
      dom.kpiDeltaUnit.textContent = 'kg';
      dom.kpiDeltaSub.textContent = `今日目標 ${todayTarget.toFixed(2)} kg`;
    }

    const streak = getStreak(records, todayStr);
    dom.kpiStreakVal.textContent = String(streak);

    if (dom.kpiTodaySteps) {
      const todayRec = records[todayStr];
      if (todayRec && typeof todayRec.steps === 'number' && Number.isFinite(todayRec.steps)) {
        dom.kpiTodaySteps.textContent = `👟 今日 ${todayRec.steps.toLocaleString()} 步`;
        dom.kpiTodaySteps.classList.toggle('is-hit', todayRec.steps >= 10000);
      } else if (todayRec && todayRec.steps10k) {
        dom.kpiTodaySteps.textContent = '👟 今日已達 10,000+ 步';
        dom.kpiTodaySteps.classList.add('is-hit');
      } else {
        dom.kpiTodaySteps.textContent = '👟 今日步數 --';
        dom.kpiTodaySteps.classList.remove('is-hit');
      }
    }

    const strengthCount = getWeeklyStrengthCount(records, todayStr);
    dom.kpiStrengthText.textContent = `本週重訓 ${strengthCount} / ${WEEKLY_STRENGTH_GOAL}`;
    const dots = dom.kpiStrengthDots.querySelectorAll('.strength-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < strengthCount);
    });
  }

  function getDeltaClass(delta, prefix = 'delta') {
    if (delta <= 0) return `${prefix}-ahead`;
    if (delta >= 2.0) return `${prefix}-critical`;
    return `${prefix}-behind`;
  }

  function renderPhases() {
    const activePhase = getPhaseForDate(todayStr);
    const latest = getLatestWeightEntry(records);

    const rawTimePct = todayStr < START_DATE ? 0 : (getDayIndex(todayStr) / MAX_DAY_INDEX) * 100;
    const timePct = Math.max(0, Math.min(100, rawTimePct));

    const rawWeightPct = latest ? ((START_WEIGHT - latest.weight) / TOTAL_LOSS) * 100 : 0;
    const weightPct = Math.max(0, Math.min(100, rawWeightPct));

    dom.currentPhasePill.textContent = activePhase.name;
    dom.phaseProgressMeta.textContent = `時間進度 ${timePct.toFixed(1)}% · 減重進度 ${weightPct.toFixed(1)}%`;
    dom.milestoneWeightFill.style.width = `${weightPct.toFixed(2)}%`;
    dom.milestoneTimeMarker.style.left = `${timePct.toFixed(2)}%`;

    dom.phaseItems.forEach((el) => {
      const id = Number(el.dataset.phase);
      const phase = PHASES.find((p) => p.id === id);
      const statusEl = el.querySelector('[data-status]');
      el.classList.remove('active', 'completed');

      if (!phase) return;
      if (todayStr > phase.end) {
        el.classList.add('completed');
        statusEl.textContent = '已完成';
      } else if (id === activePhase.id && todayStr >= START_DATE) {
        el.classList.add('active');
        statusEl.textContent = '進行中';
      } else if (id === 1 && todayStr < START_DATE) {
        el.classList.add('active');
        statusEl.textContent = '即將開始';
      } else {
        statusEl.textContent = '待達成';
      }
    });
  }

  /* ============================================================
   * Rendering: Quick Check-in Panel
   * ============================================================ */
  function setToggleState(btn, pressed) {
    btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    const stateEl = btn.querySelector('[data-state]');
    if (stateEl) {
      stateEl.textContent = pressed ? '已達成 ✓' : '未打卡';
    }
  }

  function renderCheckin() {
    const rec = records[selectedDate] || createEmptyRecord();
    const phase = getPhaseForDate(selectedDate);
    const target = getTargetWeight(selectedDate);

    dom.checkinDate.value = selectedDate;
    dom.checkinWeekday.textContent = getWeekdayZh(selectedDate);
    dom.checkinDayPhase.textContent = `第${phase.id}階段 · ${phase.shortName}`;
    dom.checkinDayTarget.textContent = `目標 ${target.toFixed(2)} kg`;

    dom.btnToday.hidden = selectedDate === clampDateToPlan(todayStr);
    dom.btnPrevDay.disabled = selectedDate <= START_DATE;
    dom.btnNextDay.disabled = selectedDate >= END_DATE;

    // Avoid resetting input while user is actively typing inside it
    if (document.activeElement !== dom.inputWeight) {
      dom.inputWeight.value = rec.weight !== null ? String(rec.weight) : '';
    }
    dom.btnClearWeight.hidden = rec.weight === null && dom.inputWeight.value === '';

    setToggleState(dom.toggleFasting, rec.fasting168);
    setToggleState(dom.toggleSteps, rec.steps10k);
    if (typeof rec.steps === 'number' && Number.isFinite(rec.steps)) {
      const stepStateEl = dom.toggleSteps.querySelector('[data-state]');
      if (stepStateEl) {
        stepStateEl.textContent = rec.steps10k
          ? `${rec.steps.toLocaleString()} 步 ✓`
          : `${rec.steps.toLocaleString()} 步`;
      }
    }
    setToggleState(dom.toggleStrength, rec.strengthTraining);

    // Water cups
    const waterMl = Number(rec.waterMl) || 0;
    if (dom.waterTotalLabel) {
      dom.waterTotalLabel.textContent = `${waterMl.toLocaleString()} / 3,000 ml`;
    }
    dom.waterCups.forEach((btn) => {
      const ml = Number(btn.dataset.ml) || 0;
      const filled = waterMl >= ml;
      btn.classList.toggle('is-filled', filled);
      btn.setAttribute('aria-pressed', filled ? 'true' : 'false');
    });

    // Steps & Nutrition inputs
    if (dom.inputSteps && document.activeElement !== dom.inputSteps) {
      dom.inputSteps.value = rec.steps !== null && rec.steps !== undefined ? String(rec.steps) : '';
    }
    if (dom.inputKcal && document.activeElement !== dom.inputKcal) {
      dom.inputKcal.value = rec.kcal !== null && rec.kcal !== undefined ? String(rec.kcal) : '';
    }
    if (dom.inputProtein && document.activeElement !== dom.inputProtein) {
      dom.inputProtein.value = rec.protein !== null && rec.protein !== undefined ? String(rec.protein) : '';
    }

    if (document.activeElement !== dom.inputNote) {
      dom.inputNote.value = rec.note;
    }
  }

  function persistSelectedRecord(mutator) {
    const rec = records[selectedDate] ? { ...records[selectedDate] } : createEmptyRecord();
    const prevWeight = rec.weight;
    const prevSteps = rec.steps;
    const prevKcal = rec.kcal;
    const prevProtein = rec.protein;
    const prevNote = rec.note;
    mutator(rec);
    const now = Date.now();
    rec.updatedAt = now;
    if (rec.weight !== prevWeight) rec.weightAt = now;
    if (rec.steps !== prevSteps) rec.stepsAt = now;
    if (rec.kcal !== prevKcal || rec.protein !== prevProtein) rec.nutritionAt = now;
    if (rec.note !== prevNote) rec.noteAt = now;
    if (isRecordEmpty(rec)) {
      delete records[selectedDate];
    } else {
      records[selectedDate] = rec;
    }
    saveData(records);
    flashSavedIndicator();
    renderKPIs();
    renderPhases();
    renderChart();
    renderHistory();
    if (window.BirthdayCutExtras && typeof window.BirthdayCutExtras.refresh === 'function') {
      window.BirthdayCutExtras.refresh();
    }
  }

  /* ============================================================
   * Rendering: Trend Chart (Chart.js + Offline Canvas Fallback)
   * ============================================================ */
  function getChartDateBounds(range) {
    const refEnd = todayStr > END_DATE ? END_DATE : todayStr;
    if (range === '14d') {
      const minFullEnd = addDays(START_DATE, 13);
      if (refEnd < minFullEnd) return [START_DATE, minFullEnd];
      return [addDays(refEnd, -13), refEnd];
    }
    if (range === '30d') {
      const minFullEnd = addDays(START_DATE, 29);
      if (refEnd < minFullEnd) return [START_DATE, minFullEnd];
      return [addDays(refEnd, -29), refEnd];
    }
    if (range === 'phase') {
      const phase = getPhaseForDate(todayStr);
      return [phase.start, phase.end];
    }
    return [START_DATE, END_DATE];
  }

  function buildChartSeries(range) {
    const [start, end] = getChartDateBounds(range);
    const total = diffDays(start, end);
    const dates = [];
    const labels = [];
    const targetData = [];
    const actualData = [];
    const avgData = [];

    for (let i = 0; i <= total; i += 1) {
      const d = addDays(start, i);
      dates.push(d);
      labels.push(formatShortDate(d));
      targetData.push(getTargetWeight(d));
      const rec = records[d];
      actualData.push(rec && typeof rec.weight === 'number' ? rec.weight : null);
      avgData.push(getRolling7DayAverage(records, d));
    }
    return { dates, labels, targetData, actualData, avgData };
  }

  function renderChart() {
    const latest = getLatestWeightEntry(records);
    const latestAvg = latest ? getRolling7DayAverage(records, latest.date) : null;
    dom.chartAvgBadge.textContent = latestAvg !== null ? `7日平均 ${latestAvg.toFixed(2)} kg` : '7日平均 --';

    const series = buildChartSeries(currentChartRange);
    const dense = series.dates.length > 45;

    if (typeof window.Chart !== 'undefined') {
      renderChartJs(series, dense);
    } else {
      renderFallbackCanvasChart(series);
    }
  }

  function renderChartJs(series, dense) {
    const canvas = dom.weightChart;
    const ctx = canvas.getContext('2d');

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.parentElement.clientHeight || 280);
    grad.addColorStop(0, 'rgba(255, 107, 139, 0.24)');
    grad.addColorStop(1, 'rgba(255, 107, 139, 0.0)');

    chartInstance = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          {
            label: '目標曲線',
            data: series.targetData,
            borderColor: '#94a3b8',
            borderDash: [6, 5],
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            fill: false,
            tension: 0,
            order: 3,
          },
          {
            label: '每日實際體重',
            data: series.actualData,
            borderColor: 'rgba(14, 165, 233, 0.5)',
            backgroundColor: '#0ea5e9',
            borderWidth: 1.8,
            pointRadius: dense ? 2.5 : 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#0ea5e9',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1.5,
            spanGaps: true,
            fill: false,
            tension: 0.2,
            order: 2,
          },
          {
            label: '7 日平均體重',
            data: series.avgData,
            borderColor: '#ff6b8b',
            backgroundColor: grad,
            borderWidth: 3.2,
            pointRadius: 0,
            pointHoverRadius: 5.5,
            pointBackgroundColor: '#ff6b8b',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1.5,
            spanGaps: true,
            fill: true,
            tension: 0.28,
            order: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#ffffff',
            borderColor: 'rgba(255, 107, 139, 0.35)',
            borderWidth: 1.5,
            titleColor: '#3b2d38',
            bodyColor: '#5c4b58',
            padding: 11,
            cornerRadius: 12,
            callbacks: {
              title: (items) => {
                if (!items.length) return '';
                const d = series.dates[items[0].dataIndex];
                return `${d}（${getWeekdayZh(d)}）`;
              },
              label: (item) => {
                if (item.parsed.y === null || item.parsed.y === undefined) {
                  return ` ${item.dataset.label}：--`;
                }
                return ` ${item.dataset.label}：${item.parsed.y.toFixed(2)} kg`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(124, 107, 120, 0.08)' },
            ticks: {
              color: '#7c6b78',
              maxRotation: 0,
              autoSkip: true,
              maxTicksLimit: dense ? 8 : 7,
              font: { size: 11, weight: '600' },
            },
            border: { display: false },
          },
          y: {
            grid: { color: 'rgba(124, 107, 120, 0.1)' },
            ticks: {
              color: '#7c6b78',
              font: { size: 11, weight: '600' },
              callback: (v) => `${Number(v).toFixed(1)}`,
            },
            border: { display: false },
          },
        },
      },
    });
  }

  // Offline Canvas fallback when Chart.js CDN cannot load
  function renderFallbackCanvasChart(series) {
    const canvas = dom.weightChart;
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(280, rect.width);
    const height = Math.max(200, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const pad = { top: 18, right: 16, bottom: 28, left: 46 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const values = [];
    series.targetData.forEach((v) => v !== null && values.push(v));
    series.actualData.forEach((v) => v !== null && values.push(v));
    series.avgData.forEach((v) => v !== null && values.push(v));
    const minVal = Math.floor(Math.min(...values) - 1);
    const maxVal = Math.ceil(Math.max(...values) + 1);
    const span = Math.max(1, maxVal - minVal);
    const count = Math.max(1, series.dates.length - 1);

    const xOf = (i) => pad.left + (i / count) * plotW;
    const yOf = (v) => pad.top + ((maxVal - v) / span) * plotH;

    // Grid & Y labels
    ctx.strokeStyle = 'rgba(124, 107, 120, 0.12)';
    ctx.fillStyle = '#7c6b78';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const steps = 4;
    for (let s = 0; s <= steps; s += 1) {
      const val = minVal + (span * s) / steps;
      const y = yOf(val);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.fillText(val.toFixed(1), pad.left - 8, y);
    }

    // X labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const xTicks = Math.min(6, series.labels.length);
    for (let t = 0; t < xTicks; t += 1) {
      const idx = Math.round((t / Math.max(1, xTicks - 1)) * (series.labels.length - 1));
      ctx.fillText(series.labels[idx], xOf(idx), height - pad.bottom + 8);
    }

    function drawLine(arr, color, lineWidth, dash = [], drawDots = false) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.setLineDash(dash);
      ctx.beginPath();
      let started = false;
      arr.forEach((v, i) => {
        if (v === null || v === undefined) return;
        const x = xOf(i);
        const y = yOf(v);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]);
      if (drawDots) {
        ctx.fillStyle = '#0ea5e9';
        arr.forEach((v, i) => {
          if (v === null || v === undefined) return;
          ctx.beginPath();
          ctx.arc(xOf(i), yOf(v), 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    drawLine(series.targetData, '#94a3b8', 2, [6, 5], false);
    drawLine(series.actualData, 'rgba(14, 165, 233, 0.55)', 1.8, [], true);
    drawLine(series.avgData, '#ff6b8b', 3.2, [], false);
  }

  /* ============================================================
   * Rendering: History Table
   * ============================================================ */
  function renderHistory() {
    const dates = Object.keys(records).sort().reverse();
    dom.historyCount.textContent = `${dates.length} 筆`;

    if (dates.length === 0) {
      dom.historyTableWrap.hidden = true;
      dom.historyEmpty.hidden = false;
      dom.historyHint.hidden = true;
      dom.historyTbody.innerHTML = '';
      return;
    }

    dom.historyTableWrap.hidden = false;
    dom.historyEmpty.hidden = true;
    dom.historyHint.hidden = false;

    const frag = document.createDocumentFragment();
    dates.forEach((d) => {
      const rec = records[d];
      const target = getTargetWeight(d);
      const tr = document.createElement('tr');
      tr.dataset.date = d;
      if (d === selectedDate) tr.classList.add('is-selected');

      // Date cell
      const tdDate = document.createElement('td');
      const mainDate = document.createElement('div');
      mainDate.className = 'row-date-main';
      mainDate.textContent = `${d.slice(5).replace('-', '/')} (${getWeekdayZh(d).replace('週', '')})`;
      tdDate.appendChild(mainDate);

      const metaParts = [];
      if (typeof rec.steps === 'number' && Number.isFinite(rec.steps)) {
        metaParts.push(`👟${rec.steps.toLocaleString()}步`);
      }
      if (rec.kcal !== null && rec.kcal !== undefined) metaParts.push(`${rec.kcal}kcal`);
      if (rec.protein !== null && rec.protein !== undefined) metaParts.push(`P${rec.protein}g`);
      if (rec.waterMl && rec.waterMl > 0) metaParts.push(`💧${(rec.waterMl / 1000).toFixed(1)}L`);
      if (metaParts.length > 0) {
        const subMeta = document.createElement('div');
        subMeta.className = 'row-meta-sub';
        subMeta.textContent = metaParts.join(' · ');
        tdDate.appendChild(subMeta);
      }

      if (rec.note && rec.note.trim()) {
        const subNote = document.createElement('div');
        subNote.className = 'row-note-sub';
        subNote.textContent = rec.note.trim();
        subNote.title = rec.note.trim();
        tdDate.appendChild(subNote);
      }
      tr.appendChild(tdDate);

      // Target weight cell
      const tdTarget = document.createElement('td');
      tdTarget.className = 'num';
      tdTarget.textContent = target.toFixed(2);
      tr.appendChild(tdTarget);

      // Actual weight cell
      const tdActual = document.createElement('td');
      tdActual.className = 'num';
      tdActual.textContent = rec.weight !== null ? rec.weight.toFixed(1) : '--';
      tr.appendChild(tdActual);

      // Delta cell
      const tdDelta = document.createElement('td');
      tdDelta.className = 'num';
      if (rec.weight !== null) {
        const delta = Math.round((rec.weight - target) * 100) / 100;
        tdDelta.textContent = `${delta > 0 ? '+' : ''}${delta.toFixed(2)}`;
        tdDelta.classList.add(getDeltaClass(delta, 'delta'));
      } else {
        tdDelta.textContent = '--';
      }
      tr.appendChild(tdDelta);

      // Habit chips cell
      const tdHabits = document.createElement('td');
      tdHabits.className = 'center';
      const chips = document.createElement('div');
      chips.className = 'habit-chips';

      const c1 = document.createElement('span');
      c1.className = `habit-chip${rec.fasting168 ? ' on-fasting' : ''}`;
      c1.textContent = '168';
      c1.title = rec.fasting168 ? '已達成 168 斷食' : '未達成 168 斷食';

      const c2 = document.createElement('span');
      c2.className = `habit-chip${rec.steps10k ? ' on-steps' : ''}`;
      c2.textContent = '10K';
      c2.title = rec.steps10k ? '已達成 10,000 步' : '未達成 10,000 步';

      const c3 = document.createElement('span');
      c3.className = `habit-chip${rec.strengthTraining ? ' on-strength' : ''}`;
      c3.textContent = '重訓';
      c3.title = rec.strengthTraining ? '已完成重量訓練' : '未進行重量訓練';

      chips.append(c1, c2, c3);
      tdHabits.appendChild(chips);
      tr.appendChild(tdHabits);

      frag.appendChild(tr);
    });

    dom.historyTbody.innerHTML = '';
    dom.historyTbody.appendChild(frag);
  }

  /* ============================================================
   * Backup & Restore (CSV / JSON)
   * ============================================================ */
  function escapeCsvField(val) {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function triggerDownload(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    const dates = Object.keys(records).sort();
    const header = [
      '日期',
      '階段',
      '目標體重(kg)',
      '實際體重(kg)',
      '與目標差距(kg)',
      '7日平均體重(kg)',
      '168斷食',
      '10000步',
      '步數',
      '重量訓練',
      '飲水量(ml)',
      '攝取熱量(kcal)',
      '蛋白質(g)',
      '備註',
    ];
    const rows = [header.map(escapeCsvField).join(',')];

    dates.forEach((d) => {
      const rec = records[d];
      const phase = getPhaseForDate(d);
      const target = getTargetWeight(d);
      const delta = rec.weight !== null ? (Math.round((rec.weight - target) * 100) / 100).toFixed(2) : '';
      const avg7 = getRolling7DayAverage(records, d);
      rows.push(
        [
          d,
          phase.name,
          target.toFixed(2),
          rec.weight !== null ? rec.weight.toFixed(1) : '',
          delta,
          avg7 !== null ? avg7.toFixed(2) : '',
          rec.fasting168 ? 'Y' : 'N',
          rec.steps10k ? 'Y' : 'N',
          rec.steps !== null && rec.steps !== undefined ? rec.steps : '',
          rec.strengthTraining ? 'Y' : 'N',
          rec.waterMl || 0,
          rec.kcal !== null && rec.kcal !== undefined ? rec.kcal : '',
          rec.protein !== null && rec.protein !== undefined ? rec.protein : '',
          rec.note || '',
        ]
          .map(escapeCsvField)
          .join(',')
      );
    });

    const csv = '\uFEFF' + rows.join('\r\n');
    triggerDownload(csv, `birthday-cut-293-${todayStr}.csv`, 'text/csv;charset=utf-8;');
    showToast('已匯出 CSV', `共匯出 ${dates.length} 筆紀錄（UTF-8 格式，可直接以 Excel 開啟）。`);
  }

  function exportJson() {
    const dates = Object.keys(records).sort();
    const ordered = {};
    dates.forEach((d) => {
      ordered[d] = records[d];
    });
    const json = JSON.stringify(ordered, null, 2);
    triggerDownload(json, `birthday-cut-293-backup-${todayStr}.json`, 'application/json;charset=utf-8;');
    showToast('已匯出 JSON 備份', `共備份 ${dates.length} 筆紀錄。`);
  }

  function handleImportJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('JSON 格式錯誤，根層必須為物件。');
        }
        let importedCount = 0;
        for (const [k, v] of Object.entries(parsed)) {
          if (!isValidDateStr(k)) continue;
          const rec = sanitizeRecord(v);
          if (!isRecordEmpty(rec)) {
            records[k] = rec;
            importedCount += 1;
          }
        }
        if (importedCount === 0) {
          showToast('未匯入資料', '檔案中未找到有效的日期紀錄。', 'error');
          return;
        }
        saveData(records);
        renderAll();
        showToast('匯入成功', `已合併匯入 ${importedCount} 筆紀錄。`);
      } catch (err) {
        showToast('匯入失敗', err.message || '無法解析 JSON 檔案。', 'error');
      } finally {
        dom.inputImportJson.value = '';
      }
    };
    reader.onerror = () => {
      showToast('讀取失敗', '無法讀取選取的檔案。', 'error');
      dom.inputImportJson.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  /* ============================================================
   * Modal Helpers
   * ============================================================ */
  function getShortcutName() {
    try {
      const saved = localStorage.getItem(SHORTCUT_NAME_KEY);
      return saved && saved.trim() ? saved.trim() : DEFAULT_SHORTCUT_NAME;
    } catch (_) {
      return DEFAULT_SHORTCUT_NAME;
    }
  }

  function openShortcutsModal() {
    const base =
      window.location.protocol.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://你的網址/';
    dom.shortcutUrlTemplate.textContent = `${base}?weight=[體重]&steps=[步數]`;
    if (dom.shortcutNameInput) {
      dom.shortcutNameInput.value = getShortcutName();
    }
    dom.shortcutsModal.hidden = false;
  }

  function closeShortcutsModal() {
    dom.shortcutsModal.hidden = true;
  }

  /* ============================================================
   * Event Binding
   * ============================================================ */
  function bindEvents() {
    // Date navigation
    dom.btnPrevDay.addEventListener('click', () => {
      if (selectedDate > START_DATE) {
        selectedDate = addDays(selectedDate, -1);
        renderCheckin();
        renderHistory();
      }
    });

    dom.btnNextDay.addEventListener('click', () => {
      if (selectedDate < END_DATE) {
        selectedDate = addDays(selectedDate, 1);
        renderCheckin();
        renderHistory();
      }
    });

    dom.btnToday.addEventListener('click', () => {
      selectedDate = clampDateToPlan(todayStr);
      renderCheckin();
      renderHistory();
    });

    dom.checkinDate.addEventListener('change', (e) => {
      const val = e.target.value;
      if (isValidDateStr(val)) {
        selectedDate = val;
        renderCheckin();
        renderHistory();
      }
    });

    // Weight input (auto-save)
    dom.inputWeight.addEventListener('input', (e) => {
      const raw = e.target.value.trim();
      dom.btnClearWeight.hidden = raw === '';
      if (raw === '') {
        persistSelectedRecord((rec) => {
          rec.weight = null;
        });
        return;
      }
      const val = Number(raw);
      if (Number.isFinite(val) && val > 20 && val < 300) {
        const rounded = Math.round(val * 100) / 100;
        persistSelectedRecord((rec) => {
          rec.weight = rounded;
        });
      }
    });

    dom.btnClearWeight.addEventListener('click', () => {
      dom.inputWeight.value = '';
      dom.btnClearWeight.hidden = true;
      persistSelectedRecord((rec) => {
        rec.weight = null;
      });
    });

    // Habit toggles (auto-save)
    dom.toggleFasting.addEventListener('click', () => {
      const next = dom.toggleFasting.getAttribute('aria-pressed') !== 'true';
      setToggleState(dom.toggleFasting, next);
      persistSelectedRecord((rec) => {
        rec.fasting168 = next;
      });
    });

    dom.toggleSteps.addEventListener('click', () => {
      const next = dom.toggleSteps.getAttribute('aria-pressed') !== 'true';
      setToggleState(dom.toggleSteps, next);
      persistSelectedRecord((rec) => {
        rec.steps10k = next;
      });
    });

    dom.toggleStrength.addEventListener('click', () => {
      const next = dom.toggleStrength.getAttribute('aria-pressed') !== 'true';
      setToggleState(dom.toggleStrength, next);
      persistSelectedRecord((rec) => {
        rec.strengthTraining = next;
      });
    });

    // Water cups (auto-save)
    dom.waterCups.forEach((btn) => {
      btn.addEventListener('click', () => {
        const ml = Number(btn.dataset.ml) || 0;
        const currentMl = Number(records[selectedDate]?.waterMl) || 0;
        const nextMl = currentMl === ml ? Math.max(0, ml - 500) : ml;
        persistSelectedRecord((rec) => {
          rec.waterMl = nextMl;
        });
        renderCheckin();
      });
    });

    if (dom.btnWaterPlus) {
      dom.btnWaterPlus.addEventListener('click', () => {
        const currentMl = Number(records[selectedDate]?.waterMl) || 0;
        const nextMl = Math.min(10000, currentMl + 500);
        persistSelectedRecord((rec) => {
          rec.waterMl = nextMl;
        });
        renderCheckin();
      });
    }

    if (dom.btnWaterReset) {
      dom.btnWaterReset.addEventListener('click', () => {
        persistSelectedRecord((rec) => {
          rec.waterMl = 0;
        });
        renderCheckin();
      });
    }

    // Steps input (auto-save + auto-check 10,000 steps)
    if (dom.inputSteps) {
      dom.inputSteps.addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        if (raw === '') {
          persistSelectedRecord((rec) => {
            rec.steps = null;
          });
          renderCheckin();
          return;
        }
        const val = Math.round(Number(raw));
        if (Number.isFinite(val) && val >= 0 && val <= 150000) {
          persistSelectedRecord((rec) => {
            rec.steps = val;
            rec.steps10k = val >= 10000;
          });
          renderCheckin();
        }
      });
    }

    // Compact nutrition inputs (auto-save)
    if (dom.inputKcal) {
      dom.inputKcal.addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        if (raw === '') {
          persistSelectedRecord((rec) => {
            rec.kcal = null;
          });
          return;
        }
        const val = Math.round(Number(raw));
        if (Number.isFinite(val) && val >= 0 && val <= 12000) {
          persistSelectedRecord((rec) => {
            rec.kcal = val;
          });
        }
      });
    }

    if (dom.inputProtein) {
      dom.inputProtein.addEventListener('input', (e) => {
        const raw = e.target.value.trim();
        if (raw === '') {
          persistSelectedRecord((rec) => {
            rec.protein = null;
          });
          return;
        }
        const val = Math.round(Number(raw));
        if (Number.isFinite(val) && val >= 0 && val <= 800) {
          persistSelectedRecord((rec) => {
            rec.protein = val;
          });
        }
      });
    }

    // Note input (auto-save)
    dom.inputNote.addEventListener('input', (e) => {
      const val = e.target.value;
      persistSelectedRecord((rec) => {
        rec.note = val.slice(0, 200);
      });
    });

    // Chart range tabs
    dom.rangeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const range = tab.dataset.range;
        if (!range || range === currentChartRange) return;
        currentChartRange = range;
        dom.rangeTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderChart();
      });
    });

    // History row click -> edit in check-in card
    dom.historyTbody.addEventListener('click', (e) => {
      const tr = e.target.closest('tr[data-date]');
      if (!tr) return;
      selectedDate = tr.dataset.date;
      renderCheckin();
      renderHistory();
      dom.checkinSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      dom.checkinSection.classList.remove('pulse-highlight');
      // Force reflow to restart animation
      void dom.checkinSection.offsetWidth;
      dom.checkinSection.classList.add('pulse-highlight');
    });

    // Backup & Restore buttons
    dom.btnExportCsv.addEventListener('click', exportCsv);
    dom.btnExportJson.addEventListener('click', exportJson);
    dom.btnImportJson.addEventListener('click', () => dom.inputImportJson.click());
    dom.inputImportJson.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      handleImportJson(file);
    });

    // 1-tap iPhone Shortcut Health Sync trigger
    if (dom.btnRunShortcut) {
      dom.btnRunShortcut.addEventListener('click', () => {
        const name = getShortcutName();
        const isIOS =
          /iPad|iPhone|iPod/.test(navigator.userAgent) ||
          (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        if (!isIOS) {
          showToast('請在 iPhone 上點擊', `此按鈕會呼叫 iPhone 捷徑「${name}」讀取 Apple 健康最新體重與步數。`);
          openShortcutsModal();
          return;
        }
        window.location.href = `shortcuts://run-shortcut?name=${encodeURIComponent(name)}`;
      });
    }

    if (dom.btnSaveShortcutName) {
      dom.btnSaveShortcutName.addEventListener('click', () => {
        const val = (dom.shortcutNameInput?.value || '').trim() || DEFAULT_SHORTCUT_NAME;
        try {
          localStorage.setItem(SHORTCUT_NAME_KEY, val);
        } catch (_) {
          // Ignore
        }
        if (dom.shortcutNameInput) dom.shortcutNameInput.value = val;
        showToast('已儲存捷徑名稱', `之後點「📲 同步健康」會呼叫「${val}」。`);
      });
    }

    // Modal controls
    dom.btnShortcutsHelp.addEventListener('click', openShortcutsModal);
    dom.btnCloseModal.addEventListener('click', closeShortcutsModal);
    dom.shortcutsModal.addEventListener('click', (e) => {
      if (e.target === dom.shortcutsModal) closeShortcutsModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !dom.shortcutsModal.hidden) closeShortcutsModal();
    });

    dom.btnCopyUrl.addEventListener('click', async () => {
      const text = dom.shortcutUrlTemplate.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('已複製捷徑網址', '請貼至 iPhone「捷徑」的打開 URL 動作中。');
      } catch (_) {
        showToast('無法自動複製', '請長按上方網址手動複製。', 'error');
      }
    });

    // Redraw fallback canvas on resize
    window.addEventListener('resize', () => {
      if (typeof window.Chart === 'undefined') renderChart();
    });
  }

  function renderAll() {
    renderKPIs();
    renderPhases();
    renderCheckin();
    renderChart();
    renderHistory();
    if (window.BirthdayCutExtras && typeof window.BirthdayCutExtras.refresh === 'function') {
      window.BirthdayCutExtras.refresh();
    }
    if (window.BirthdayCutFoodHistory && typeof window.BirthdayCutFoodHistory.refresh === 'function') {
      window.BirthdayCutFoodHistory.refresh();
    }
  }

  function jumpToCheckinDate(dateStr) {
    if (!isValidDateStr(dateStr)) return;
    selectedDate = dateStr;
    renderCheckin();
    renderHistory();
    setTimeout(() => {
      dom.checkinSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      dom.checkinSection.classList.remove('pulse-highlight');
      void dom.checkinSection.offsetWidth;
      dom.checkinSection.classList.add('pulse-highlight');
    }, 80);
  }

  function refreshChartLayout() {
    if (chartInstance && typeof chartInstance.resize === 'function') {
      chartInstance.resize();
    } else {
      renderChart();
    }
  }

  /* ============================================================
   * Public Integration Bridge (for Meal Planner, AI & Extras)
   * ============================================================ */
  function applyMealNoteToToday(noteText, nutrition = null) {
    const targetDate = clampDateToPlan(todayStr);
    selectedDate = targetDate;
    const rec = records[targetDate] ? { ...records[targetDate] } : createEmptyRecord();
    const now = Date.now();
    rec.note = String(noteText || '').slice(0, 200);
    rec.noteAt = now;
    let nutritionUpdated = false;
    if (nutrition && typeof nutrition === 'object') {
      if (Number.isFinite(Number(nutrition.kcal)) && Number(nutrition.kcal) > 0) {
        rec.kcal = Math.round(Number(nutrition.kcal));
        nutritionUpdated = true;
      }
      if (Number.isFinite(Number(nutrition.protein)) && Number(nutrition.protein) > 0) {
        rec.protein = Math.round(Number(nutrition.protein));
        nutritionUpdated = true;
      }
    }
    if (nutritionUpdated) rec.nutritionAt = now;
    rec.updatedAt = now;
    if (isRecordEmpty(rec)) {
      delete records[targetDate];
    } else {
      records[targetDate] = rec;
    }
    saveData(records);
    renderAll();
    flashSavedIndicator('已同步飲食與營養');
    showToast('已寫入今日打卡備註', rec.note);
  }

  function syncStrengthTrainingToday(flag) {
    const targetDate = clampDateToPlan(todayStr);
    selectedDate = targetDate;
    const rec = records[targetDate] ? { ...records[targetDate] } : createEmptyRecord();
    rec.strengthTraining = Boolean(flag);
    rec.updatedAt = Date.now();
    if (isRecordEmpty(rec)) {
      delete records[targetDate];
    } else {
      records[targetDate] = rec;
    }
    saveData(records);
    renderAll();
    flashSavedIndicator('已同步重訓打卡');
    showToast('已同步勾選今日重訓', `日期 ${targetDate} · 本週重訓次數已更新。`);
  }

  function syncFasting168Today(flag) {
    const targetDate = clampDateToPlan(todayStr);
    selectedDate = targetDate;
    const rec = records[targetDate] ? { ...records[targetDate] } : createEmptyRecord();
    rec.fasting168 = Boolean(flag);
    rec.updatedAt = Date.now();
    if (isRecordEmpty(rec)) {
      delete records[targetDate];
    } else {
      records[targetDate] = rec;
    }
    saveData(records);
    renderAll();
    flashSavedIndicator('已同步 168 斷食');
    showToast('🎉 已自動勾選今日 168 斷食', `日期 ${targetDate} · 連續 Streak 已更新！`);
  }

  function replaceAllRecords(nextRecords) {
    const cleaned = {};
    if (nextRecords && typeof nextRecords === 'object') {
      for (const [k, v] of Object.entries(nextRecords)) {
        if (isValidDateStr(k)) {
          const rec = sanitizeRecord(v);
          if (!isRecordEmpty(rec)) cleaned[k] = rec;
        }
      }
    }
    records = cleaned;
    saveData(records);
    renderAll();
  }

  /* ============================================================
   * Initialization
   * ============================================================ */
  function init() {
    cacheDom();
    todayStr = getTodayStr();
    selectedDate = clampDateToPlan(todayStr);
    records = loadData();

    window.BirthdayCutApp = {
      getTodayStr: () => todayStr,
      getRecords: () => ({ ...records }),
      replaceAllRecords,
      getConstants: () => ({ START_DATE, END_DATE, START_WEIGHT, TARGET_WEIGHT, TOTAL_LOSS }),
      addDays,
      diffDays,
      getRolling7DayAverage,
      getTargetWeight,
      applyMealNoteToToday,
      syncStrengthTrainingToday,
      syncFasting168Today,
      jumpToCheckinDate,
      refreshChartLayout,
      showToast,
    };

    const syncSummary = syncFromUrlParams();
    bindEvents();
    renderAll();

    if (window.BirthdayCutMealPlanner && typeof window.BirthdayCutMealPlanner.init === 'function') {
      window.BirthdayCutMealPlanner.init();
    }

    if (window.BirthdayCutAI && typeof window.BirthdayCutAI.init === 'function') {
      window.BirthdayCutAI.init();
    }

    if (window.BirthdayCutExtras && typeof window.BirthdayCutExtras.init === 'function') {
      window.BirthdayCutExtras.init();
    }

    if (window.BirthdayCutFoodHistory && typeof window.BirthdayCutFoodHistory.init === 'function') {
      window.BirthdayCutFoodHistory.init();
    }

    if (syncSummary) {
      showToast('已從 iPhone 健康同步', syncSummary, 'success', 5500);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
