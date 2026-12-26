(() => {
  'use strict';

  const WEEKDAYS_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const SLOT_META = {
    lunch: { icon: '☀️', label: '午餐' },
    snack: { icon: '⚡', label: '補強餐' },
    dinner: { icon: '🌙', label: '晚餐' },
  };
  const MEDALS = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

  let currentView = 'dashboard';
  let filters = {
    query: '',
    range: 'all', // 'all' | '7d' | '30d'
    mode: 'all',  // 'all' | 'home' | 'cvs' | 'out'
    onlyTrain: false,
    onlyOvertime: false,
  };

  const el = {};

  function cacheDom() {
    el.tabDashboard = document.getElementById('tab-view-dashboard');
    el.tabFood = document.getElementById('tab-view-food');
    el.navFoodBadge = document.getElementById('nav-food-days-badge');
    el.dashboardView = document.getElementById('dashboard-view');
    el.foodView = document.getElementById('food-history-view');

    el.btnOpenFromPlanner = document.getElementById('btn-open-food-history');
    el.btnBackDashboard = document.getElementById('btn-food-back-dashboard');
    el.btnGoPlanner = document.getElementById('btn-food-go-planner');
    el.btnExportFoodCsv = document.getElementById('btn-export-food-csv');

    el.kpiDays = document.getElementById('food-kpi-days');
    el.kpiAvgKcal = document.getElementById('food-kpi-avg-kcal');
    el.kpiAvgProtein = document.getElementById('food-kpi-avg-protein');
    el.kpiModeDist = document.getElementById('food-kpi-mode-dist');
    el.kpiModeSub = document.getElementById('food-kpi-mode-sub');

    el.topFoodsCard = document.getElementById('top-foods-card');
    el.topFoodsList = document.getElementById('top-foods-list');

    el.searchInput = document.getElementById('food-search-input');
    el.btnClearSearch = document.getElementById('btn-food-clear-search');
    el.rangePills = Array.from(document.querySelectorAll('[data-food-range]'));
    el.filterPills = Array.from(document.querySelectorAll('[data-food-mode]'));
    el.btnFilterTrain = document.getElementById('filter-food-train');
    el.btnFilterOvertime = document.getElementById('filter-food-overtime');
    el.matchedCount = document.getElementById('food-matched-count');

    el.timelineList = document.getElementById('food-timeline-list');
    el.emptyState = document.getElementById('food-history-empty');
  }

  function app() {
    return window.BirthdayCutApp;
  }

  function planner() {
    return window.BirthdayCutMealPlanner;
  }

  function getWeekdayZh(dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return WEEKDAYS_ZH[dt.getUTCDay()];
  }

  function notify(title, msg = '', type = 'success') {
    if (app() && typeof app().showToast === 'function') {
      app().showToast(title, msg, type);
    }
  }

  /* ============================================================
   * View Switcher (Dashboard <-> Food History)
   * ============================================================ */
  function switchView(viewName, updateHash = true) {
    currentView = viewName === 'food-history' ? 'food-history' : 'dashboard';
    const isFood = currentView === 'food-history';

    if (el.dashboardView) el.dashboardView.hidden = isFood;
    if (el.foodView) el.foodView.hidden = !isFood;

    if (el.tabDashboard) {
      el.tabDashboard.classList.toggle('active', !isFood);
      el.tabDashboard.setAttribute('aria-selected', !isFood ? 'true' : 'false');
    }
    if (el.tabFood) {
      el.tabFood.classList.toggle('active', isFood);
      el.tabFood.setAttribute('aria-selected', isFood ? 'true' : 'false');
    }

    if (updateHash) {
      try {
        if (isFood) {
          if (window.location.hash !== '#food-history') {
            window.history.pushState(null, '', '#food-history');
          }
        } else if (window.location.hash === '#food-history') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_) {
        // Ignore
      }
    }

    if (isFood) {
      refresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (app() && typeof app().refreshChartLayout === 'function') {
      // Ensure Chart.js resizes accurately after becoming visible again
      requestAnimationFrame(() => app().refreshChartLayout());
    }
  }

  /* ============================================================
   * Unified Daily Food Aggregation
   * ============================================================ */
  function buildDailyEntries() {
    const allPlans = planner() && typeof planner().getAllPlans === 'function' ? planner().getAllPlans() : {};
    const allRecords = app() && typeof app().getRecords === 'function' ? app().getRecords() : {};
    const dates = new Set([...Object.keys(allPlans), ...Object.keys(allRecords)]);

    const entries = [];
    dates.forEach((d) => {
      const plan = allPlans[d] || null;
      const rec = allRecords[d] || null;

      const resolved =
        plan && planner() && typeof planner().resolvePlanMeals === 'function'
          ? planner().resolvePlanMeals(plan)
          : { lunch: [], snack: [], dinner: [], all: [], strategy: null };

      const hasMealItems = resolved.all.length > 0;
      const hasPlanAnswers = Boolean(resolved.strategy);
      const hasRecFood = Boolean(
        rec &&
          ((rec.kcal !== null && rec.kcal !== undefined && rec.kcal > 0) ||
            (rec.protein !== null && rec.protein !== undefined && rec.protein > 0) ||
            (rec.waterMl && rec.waterMl > 0) ||
            (rec.note && rec.note.trim() !== ''))
      );

      if (!hasMealItems && !hasPlanAnswers && !hasRecFood) return;

      const mealKcal = resolved.all.reduce((s, i) => s + (Number(i.kcal) || 0), 0);
      const mealProtein = resolved.all.reduce((s, i) => s + (Number(i.protein) || 0), 0);

      const totalKcal =
        hasMealItems && mealKcal > 0
          ? mealKcal
          : rec && rec.kcal !== null && rec.kcal !== undefined
            ? Number(rec.kcal)
            : null;
      const totalProtein =
        hasMealItems && mealProtein > 0
          ? mealProtein
          : rec && rec.protein !== null && rec.protein !== undefined
            ? Number(rec.protein)
            : null;

      const strategy = resolved.strategy;
      const isTrain = strategy ? strategy.isTrain : Boolean(rec && rec.strengthTraining);
      const isOvertime = strategy ? strategy.isOvertime : false;
      const mode = strategy ? strategy.mode : null;
      const modeLabel = strategy ? strategy.modeLabel : null;

      entries.push({
        date: d,
        weekday: getWeekdayZh(d),
        lunch: resolved.lunch,
        snack: resolved.snack,
        dinner: resolved.dinner,
        allMeals: resolved.all,
        hasMealItems,
        totalKcal,
        totalProtein,
        isTrain,
        isOvertime,
        mode,
        modeLabel,
        hasStrategy: Boolean(strategy),
        weight: rec && typeof rec.weight === 'number' ? rec.weight : null,
        waterMl: rec && Number(rec.waterMl) > 0 ? Number(rec.waterMl) : 0,
        note: rec && rec.note ? rec.note.trim() : '',
        fasting168: Boolean(rec && rec.fasting168),
        steps10k: Boolean(rec && rec.steps10k),
        strengthTraining: Boolean(rec && rec.strengthTraining),
      });
    });

    entries.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    return entries;
  }

  /* ============================================================
   * Analytics & Top-5 Foods
   * ============================================================ */
  function renderSummary(entries) {
    if (el.navFoodBadge) {
      el.navFoodBadge.textContent = String(entries.length);
      el.navFoodBadge.hidden = entries.length === 0;
    }
    if (!el.kpiDays) return;

    el.kpiDays.textContent = String(entries.length);

    const kcalEntries = entries.filter((e) => typeof e.totalKcal === 'number' && e.totalKcal > 0);
    const protEntries = entries.filter((e) => typeof e.totalProtein === 'number' && e.totalProtein > 0);

    el.kpiAvgKcal.textContent = kcalEntries.length
      ? `${Math.round(kcalEntries.reduce((s, e) => s + e.totalKcal, 0) / kcalEntries.length)}`
      : '--';

    el.kpiAvgProtein.textContent = protEntries.length
      ? `${Math.round(protEntries.reduce((s, e) => s + e.totalProtein, 0) / protEntries.length)}`
      : '--';

    const counts = { home: 0, cvs: 0, out: 0 };
    entries.forEach((e) => {
      if (e.mode && counts[e.mode] !== undefined) counts[e.mode] += 1;
    });
    const modeTotal = counts.home + counts.cvs + counts.out;
    if (modeTotal === 0) {
      el.kpiModeDist.textContent = '--';
      el.kpiModeSub.textContent = '尚無地點統計';
    } else {
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      const labelMap = { home: '回家吃', cvs: '超商', out: '一般外食' };
      el.kpiModeDist.textContent = `${labelMap[top[0]]} ${Math.round((top[1] / modeTotal) * 100)}%`;
      const parts = [];
      if (counts.home) parts.push(`回家 ${Math.round((counts.home / modeTotal) * 100)}%`);
      if (counts.cvs) parts.push(`超商 ${Math.round((counts.cvs / modeTotal) * 100)}%`);
      if (counts.out) parts.push(`外食 ${Math.round((counts.out / modeTotal) * 100)}%`);
      el.kpiModeSub.textContent = parts.join(' · ');
    }

    // Top 5 most eaten foods
    const freqMap = new Map();
    entries.forEach((e) => {
      e.allMeals.forEach((item) => {
        const key = item.name.trim();
        if (!key) return;
        freqMap.set(key, (freqMap.get(key) || 0) + 1);
      });
    });

    const topItems = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    if (topItems.length === 0) {
      el.topFoodsCard.hidden = true;
      el.topFoodsList.innerHTML = '';
      return;
    }

    el.topFoodsCard.hidden = false;
    el.topFoodsList.innerHTML = '';
    topItems.forEach(([name, count], idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const active = filters.query.trim().toLowerCase() === name.toLowerCase();
      btn.className = `top-food-chip${active ? ' is-active' : ''}`;
      btn.innerHTML = `<span class="top-food-medal" aria-hidden="true">${MEDALS[idx] || '🍽️'}</span><span class="top-food-name"></span><span class="top-food-count">×${count}</span>`;
      btn.querySelector('.top-food-name').textContent = name;
      btn.addEventListener('click', () => {
        const nextQ = active ? '' : name;
        filters.query = nextQ;
        if (el.searchInput) el.searchInput.value = nextQ;
        if (el.btnClearSearch) el.btnClearSearch.hidden = nextQ === '';
        refresh();
      });
      el.topFoodsList.appendChild(btn);
    });
  }

  /* ============================================================
   * Filtering & Timeline Rendering
   * ============================================================ */
  function applyFilters(entries) {
    const todayStr = app() ? app().getTodayStr() : '';
    const diffDays = app() && typeof app().diffDays === 'function' ? app().diffDays : null;
    const q = filters.query.trim().toLowerCase();

    return entries.filter((e) => {
      if (filters.range === '7d' && diffDays && todayStr) {
        const gap = diffDays(e.date, todayStr);
        if (gap < 0 || gap >= 7) return false;
      } else if (filters.range === '30d' && diffDays && todayStr) {
        const gap = diffDays(e.date, todayStr);
        if (gap < 0 || gap >= 30) return false;
      }

      if (filters.mode !== 'all' && e.mode !== filters.mode) return false;
      if (filters.onlyTrain && !e.isTrain) return false;
      if (filters.onlyOvertime && !e.isOvertime) return false;

      if (q) {
        const haystack = [
          e.date,
          e.note,
          e.modeLabel || '',
          ...e.allMeals.map((i) => `${i.name} ${i.desc || ''}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function renderTimeline(filtered, totalCount) {
    if (!el.timelineList) return;
    el.matchedCount.textContent =
      filtered.length === totalCount ? `共 ${totalCount} 天` : `符合 ${filtered.length} / ${totalCount} 天`;

    if (filtered.length === 0) {
      el.timelineList.innerHTML = '';
      el.emptyState.hidden = false;
      return;
    }

    el.emptyState.hidden = true;
    const frag = document.createDocumentFragment();

    filtered.forEach((e) => {
      const card = document.createElement('article');
      card.className = 'food-day-card';

      // Header row
      const head = document.createElement('div');
      head.className = 'food-day-head';

      const headLeft = document.createElement('div');
      headLeft.className = 'food-day-left';

      const dateTitle = document.createElement('div');
      dateTitle.className = 'food-day-date';
      dateTitle.textContent = `${e.date}（${e.weekday}）`;
      headLeft.appendChild(dateTitle);

      const pills = document.createElement('div');
      pills.className = 'food-day-pills';
      if (e.hasStrategy) {
        const p1 = document.createElement('span');
        p1.className = `context-chip ${e.isTrain ? 'tag-train' : 'tag-rest'}`;
        p1.textContent = e.isTrain ? '🏋️ 重訓日' : '🚶 休息日';
        pills.appendChild(p1);

        if (e.isOvertime) {
          const p2 = document.createElement('span');
          p2.className = 'context-chip tag-overtime';
          p2.textContent = '💼 加班';
          pills.appendChild(p2);
        }

        if (e.mode) {
          const p3 = document.createElement('span');
          p3.className = 'context-chip tag-mode';
          p3.textContent = e.mode === 'home' ? '🏠 回家吃' : e.mode === 'cvs' ? '🏪 便利商店' : '🍱 一般外食';
          pills.appendChild(p3);
        }
      } else if (e.strengthTraining) {
        const ps = document.createElement('span');
        ps.className = 'context-chip tag-train';
        ps.textContent = '🏋️ 有重訓';
        pills.appendChild(ps);
      }

      if (e.weight !== null) {
        const pw = document.createElement('span');
        pw.className = 'context-chip';
        pw.textContent = `⚖️ ${e.weight.toFixed(1)} kg`;
        pills.appendChild(pw);
      }
      if (pills.childElementCount > 0) headLeft.appendChild(pills);

      const headRight = document.createElement('div');
      headRight.className = 'food-day-right';

      const totals = document.createElement('div');
      totals.className = 'food-day-totals';
      const parts = [];
      if (e.totalKcal !== null) parts.push(`${e.totalKcal} kcal`);
      if (e.totalProtein !== null) parts.push(`P ${e.totalProtein}g`);
      if (e.waterMl > 0) parts.push(`💧 ${(e.waterMl / 1000).toFixed(1)}L`);
      totals.textContent = parts.length ? parts.join(' · ') : '尚未記錄熱量';
      headRight.appendChild(totals);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-food-edit';
      editBtn.textContent = '編輯打卡';
      editBtn.addEventListener('click', () => {
        switchView('dashboard');
        if (app() && typeof app().jumpToCheckinDate === 'function') {
          app().jumpToCheckinDate(e.date);
        }
      });
      headRight.appendChild(editBtn);

      head.append(headLeft, headRight);
      card.appendChild(head);

      // Meal slots body
      const body = document.createElement('div');
      body.className = 'food-day-body';

      if (e.hasMealItems) {
        ['lunch', 'snack', 'dinner'].forEach((slotKey) => {
          const items = e[slotKey];
          if (!items || items.length === 0) return;

          const row = document.createElement('div');
          row.className = 'food-slot-row';

          const slotTag = document.createElement('span');
          slotTag.className = 'food-slot-tag';
          slotTag.textContent = `${SLOT_META[slotKey].icon} ${SLOT_META[slotKey].label}`;
          row.appendChild(slotTag);

          const chipsWrap = document.createElement('div');
          chipsWrap.className = 'food-slot-items';
          items.forEach((item) => {
            const chip = document.createElement('div');
            chip.className = 'food-item-chip';
            const nameEl = document.createElement('span');
            nameEl.className = 'food-item-chip-name';
            nameEl.textContent = item.name;
            const macroEl = document.createElement('span');
            macroEl.className = 'food-item-chip-macro';
            macroEl.textContent = `${item.kcal} kcal · P${item.protein}g`;
            chip.append(nameEl, macroEl);
            if (item.isCustom) {
              const badge = document.createElement('span');
              badge.className = 'food-custom-tag';
              badge.textContent = item.id && item.id.startsWith('ai-') ? 'AI' : '自訂';
              chip.appendChild(badge);
            }
            chipsWrap.appendChild(chip);
          });
          row.appendChild(chipsWrap);
          body.appendChild(row);
        });
      } else {
        const hint = document.createElement('div');
        hint.className = 'food-only-checkin-hint';
        hint.textContent = '此日為快速打卡紀錄（未透過飲食決策助手勾選餐單品項）。';
        body.appendChild(hint);
      }

      if (e.note) {
        const quote = document.createElement('div');
        quote.className = 'food-note-quote';
        quote.textContent = `📝 ${e.note}`;
        body.appendChild(quote);
      }

      card.appendChild(body);
      frag.appendChild(card);
    });

    el.timelineList.innerHTML = '';
    el.timelineList.appendChild(frag);
  }

  /* ============================================================
   * Export Food History CSV
   * ============================================================ */
  function escapeCsv(val) {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportFoodCsv() {
    const entries = buildDailyEntries();
    if (entries.length === 0) {
      notify('尚無飲食紀錄', '先在儀表板安排餐單或記錄熱量後再匯出。', 'error');
      return;
    }

    const header = [
      '日期',
      '星期',
      '情境',
      '用餐地點',
      '午餐',
      '補強餐',
      '晚餐',
      '總熱量(kcal)',
      '總蛋白質(g)',
      '飲水量(ml)',
      '當日體重(kg)',
      '備註',
    ];
    const rows = [header.map(escapeCsv).join(',')];

    entries.forEach((e) => {
      const ctx = e.hasStrategy ? `${e.isTrain ? '重訓' : '休息'}/${e.isOvertime ? '加班' : '準時'}` : '';
      const joinNames = (arr) => arr.map((i) => `${i.name}(${i.kcal}kcal/P${i.protein}g)`).join(' + ');
      rows.push(
        [
          e.date,
          e.weekday,
          ctx,
          e.modeLabel || '',
          joinNames(e.lunch),
          joinNames(e.snack),
          joinNames(e.dinner),
          e.totalKcal !== null ? e.totalKcal : '',
          e.totalProtein !== null ? e.totalProtein : '',
          e.waterMl || 0,
          e.weight !== null ? e.weight.toFixed(1) : '',
          e.note || '',
        ]
          .map(escapeCsv)
          .join(',')
      );
    });

    const todayStr = app() ? app().getTodayStr() : 'export';
    const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `birthday-cut-293-food-history-${todayStr}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('已匯出飲食歷史 CSV', `共匯出 ${entries.length} 天飲食紀錄。`);
  }

  /* ============================================================
   * Refresh & Events
   * ============================================================ */
  function refresh() {
    if (!el.foodView) return;
    const allEntries = buildDailyEntries();
    renderSummary(allEntries);
    const filtered = applyFilters(allEntries);
    renderTimeline(filtered, allEntries.length);
  }

  function bindEvents() {
    if (el.tabDashboard) {
      el.tabDashboard.addEventListener('click', () => switchView('dashboard'));
    }
    if (el.tabFood) {
      el.tabFood.addEventListener('click', () => switchView('food-history'));
    }
    if (el.btnOpenFromPlanner) {
      el.btnOpenFromPlanner.addEventListener('click', () => switchView('food-history'));
    }
    if (el.btnBackDashboard) {
      el.btnBackDashboard.addEventListener('click', () => switchView('dashboard'));
    }
    if (el.btnGoPlanner) {
      el.btnGoPlanner.addEventListener('click', () => {
        switchView('dashboard');
        setTimeout(() => {
          const sec = document.getElementById('meal-planner-section');
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      });
    }
    if (el.btnExportFoodCsv) {
      el.btnExportFoodCsv.addEventListener('click', exportFoodCsv);
    }

    if (el.searchInput) {
      el.searchInput.addEventListener('input', (e) => {
        filters.query = e.target.value;
        if (el.btnClearSearch) el.btnClearSearch.hidden = filters.query.trim() === '';
        refresh();
      });
    }
    if (el.btnClearSearch) {
      el.btnClearSearch.addEventListener('click', () => {
        filters.query = '';
        el.searchInput.value = '';
        el.btnClearSearch.hidden = true;
        refresh();
      });
    }

    el.rangePills.forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.range = btn.dataset.foodRange || 'all';
        el.rangePills.forEach((b) => b.classList.toggle('is-active', b === btn));
        refresh();
      });
    });

    el.filterPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.mode = btn.dataset.foodMode || 'all';
        el.filterPills.forEach((b) => b.classList.toggle('is-active', b === btn));
        refresh();
      });
    });

    if (el.btnFilterTrain) {
      el.btnFilterTrain.addEventListener('click', () => {
        filters.onlyTrain = !filters.onlyTrain;
        el.btnFilterTrain.classList.toggle('is-active', filters.onlyTrain);
        el.btnFilterTrain.setAttribute('aria-pressed', filters.onlyTrain ? 'true' : 'false');
        refresh();
      });
    }

    if (el.btnFilterOvertime) {
      el.btnFilterOvertime.addEventListener('click', () => {
        filters.onlyOvertime = !filters.onlyOvertime;
        el.btnFilterOvertime.classList.toggle('is-active', filters.onlyOvertime);
        el.btnFilterOvertime.setAttribute('aria-pressed', filters.onlyOvertime ? 'true' : 'false');
        refresh();
      });
    }

    window.addEventListener('hashchange', () => {
      switchView(window.location.hash === '#food-history' ? 'food-history' : 'dashboard', false);
    });
  }

  function init() {
    cacheDom();
    if (!el.foodView) return;
    bindEvents();
    refresh();
    if (window.location.hash === '#food-history') {
      switchView('food-history', false);
    }
  }

  window.BirthdayCutFoodHistory = { init, refresh, switchView };
})();
