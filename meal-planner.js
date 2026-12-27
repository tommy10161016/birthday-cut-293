(() => {
  'use strict';

  const MEAL_STORAGE_KEY = 'birthday_cut_293_meal_plans';

  /* ============================================================
   * Taiwanese Meal Catalog
   * mode: 'home' | 'cvs' | 'out' | 'any'
   * fit:  'train' | 'rest' | 'both'
   * ============================================================ */
  const MEAL_CATALOG = {
    lunch: [
      // 回家吃
      {
        id: 'lunch-home-chicken-rice',
        name: '香煎雞胸＋糙米地瓜餐盤',
        desc: '雞胸 180g、地瓜 120g 或糙米半碗、花椰菜＋彩椒',
        kcal: 540,
        protein: 48,
        carbsTag: '中碳',
        modes: ['home'],
        fit: 'train',
      },
      {
        id: 'lunch-home-salmon-egg',
        name: '氣炸鮭魚＋雙蛋溫沙拉',
        desc: '鮭魚排 150g、水煮蛋 2 顆、深色葉菜＋少量橄欖油',
        kcal: 560,
        protein: 42,
        carbsTag: '低碳',
        modes: ['home'],
        fit: 'rest',
      },
      {
        id: 'lunch-home-beef-noodle',
        name: '清燉牛肉青菜湯（少麵）',
        desc: '牛腱 150g、蛋 1 顆、大量青菜、半份全麥麵條',
        kcal: 520,
        protein: 44,
        carbsTag: '中碳',
        modes: ['home'],
        fit: 'both',
      },
      {
        id: 'lunch-home-tofu-pork',
        name: '蒜香瘦肉炒蛋＋燙青菜',
        desc: '豬里肌 150g、雞蛋 2 顆、板豆腐半盒、高麗菜一大盤',
        kcal: 490,
        protein: 46,
        carbsTag: '低碳',
        modes: ['home'],
        fit: 'rest',
      },
      // 便利商店 (CVS)
      {
        id: 'lunch-cvs-bento-chicken',
        name: '超商嫩雞胸健康餐盒',
        desc: '低 GI 紫米飯＋舒肥雞胸＋蔬菜（7-11 / 全家健身餐盒）',
        kcal: 500,
        protein: 36,
        carbsTag: '中碳',
        modes: ['cvs'],
        fit: 'train',
      },
      {
        id: 'lunch-cvs-chicken-soy',
        name: '舒肥雞胸＋無糖高纖豆漿＋茶葉蛋',
        desc: '經典超商高蛋白快手組合，可另加一份生菜沙拉',
        kcal: 390,
        protein: 48,
        carbsTag: '低碳',
        modes: ['cvs'],
        fit: 'rest',
      },
      {
        id: 'lunch-cvs-potato-combo',
        name: '烤地瓜（小）＋義式雞胸＋溫泉蛋',
        desc: '重訓日午間補碳好選擇，搭配無糖綠茶',
        kcal: 460,
        protein: 35,
        carbsTag: '中碳',
        modes: ['cvs'],
        fit: 'train',
      },
      {
        id: 'lunch-cvs-salad-tuna',
        name: '雞肉沙拉＋毛豆＋茶葉蛋 2 顆',
        desc: '低卡高纖控碳組合，沙拉醬建議只加一半',
        kcal: 410,
        protein: 38,
        carbsTag: '低碳',
        modes: ['cvs'],
        fit: 'rest',
      },
      // 一般外食
      {
        id: 'lunch-out-healthy-box-double',
        name: '健康餐盒（雙主菜・正常飯）',
        desc: '舒肥雞＋烤魚/牛肉，適合重訓日補充肝醣',
        kcal: 640,
        protein: 52,
        carbsTag: '中碳',
        modes: ['out'],
        fit: 'train',
      },
      {
        id: 'lunch-out-healthy-box-half',
        name: '健康餐盒（半飯或換菜）',
        desc: '主菜選雞胸 / 烤鯖魚 / 舒肥豬，少淋醬汁',
        kcal: 490,
        protein: 40,
        carbsTag: '低碳',
        modes: ['out'],
        fit: 'rest',
      },
      {
        id: 'lunch-out-buffet',
        name: '自助餐控卡配法（3 菜 2 肉）',
        desc: '蒸蛋＋煎魚/白切肉＋3 份水煮青菜，白飯半碗',
        kcal: 550,
        protein: 42,
        carbsTag: '中碳',
        modes: ['out'],
        fit: 'both',
      },
      {
        id: 'lunch-out-sub-salad',
        name: '潛艇堡 /  poke 碗（減飯多菜）',
        desc: '選烤雞或鮭魚，醬料選油醋 / 黑胡椒，避開美乃滋',
        kcal: 520,
        protein: 38,
        carbsTag: '中碳',
        modes: ['out'],
        fit: 'both',
      },
    ],
    snack: [
      {
        id: 'snack-whey-banana',
        name: '乳清蛋白 1 匙＋香蕉 1 根',
        desc: '重訓前後黃金快補，穩定能量不掉肌肉',
        kcal: 230,
        protein: 26,
        carbsTag: '快補碳',
        modes: ['any'],
        fit: 'train',
      },
      {
        id: 'snack-soy-egg',
        name: '無糖高纖豆漿 450ml＋茶葉蛋 1 顆',
        desc: '超商隨時可買，加班下午墊胃防暴食首選',
        kcal: 215,
        protein: 21,
        carbsTag: '低碳',
        modes: ['any'],
        fit: 'both',
      },
      {
        id: 'snack-sweet-potato-milk',
        name: '烤地瓜（小）＋高蛋白牛乳',
        desc: '耐餓又有優質碳水，適合加班後去重訓前吃',
        kcal: 290,
        protein: 24,
        carbsTag: '優質碳',
        modes: ['any'],
        fit: 'train',
      },
      {
        id: 'snack-yogurt-nuts',
        name: '希臘無糖優格＋無調味堅果一小把',
        desc: '順口解饞、補充好油脂與鈣質',
        kcal: 210,
        protein: 14,
        carbsTag: '低碳',
        modes: ['any'],
        fit: 'rest',
      },
      {
        id: 'snack-coffee-eggs',
        name: '冰美式黑咖啡＋茶葉蛋 2 顆',
        desc: '零糖提神＋雙蛋蛋白質，休息日低卡抗餓',
        kcal: 155,
        protein: 14,
        carbsTag: '零碳',
        modes: ['any'],
        fit: 'rest',
      },
    ],
    dinner: [
      // 回家吃
      {
        id: 'dinner-home-airfry-chicken',
        name: '氣炸雞胸＋烤地瓜＋蒜炒青菜',
        desc: '雞胸 200g、地瓜 100g、高麗菜或菠菜一大盤',
        kcal: 510,
        protein: 52,
        carbsTag: '中碳',
        modes: ['home'],
        fit: 'train',
      },
      {
        id: 'dinner-home-tofu-pot',
        name: '10 分鐘嫩豆腐蛋花瘦肉湯鍋',
        desc: '加班快手料理：豬里肌 150g＋豆腐 1 盒＋蛋 2 顆＋娃娃菜',
        kcal: 470,
        protein: 48,
        carbsTag: '低碳',
        modes: ['home'],
        fit: 'both',
      },
      {
        id: 'dinner-home-steak-veg',
        name: '香煎牛板腱＋鴻喜菇花椰菜',
        desc: '牛板腱 180g 只灑海鹽黑胡椒，重訓後高效修復',
        kcal: 530,
        protein: 44,
        carbsTag: '低碳',
        modes: ['home'],
        fit: 'train',
      },
      {
        id: 'dinner-home-tuna-plate',
        name: '水煮鮪魚雙蛋＋燙青菜拼盤',
        desc: '極速免開火輕食：水煮鮪魚 1 罐＋蛋 2 顆＋綠花椰',
        kcal: 380,
        protein: 42,
        carbsTag: '零碳',
        modes: ['home'],
        fit: 'rest',
      },
      // 便利商店 (CVS)
      {
        id: 'dinner-cvs-chicken-soymilk-oden',
        name: '舒肥雞胸＋無糖豆漿＋關東煮蔬菜＋蛋',
        desc: '關東煮選白蘿蔔 / 香菇 / 娃娃菜（不喝湯）',
        kcal: 420,
        protein: 50,
        carbsTag: '低碳',
        modes: ['cvs'],
        fit: 'both',
      },
      {
        id: 'dinner-cvs-roast-box-milk',
        name: '超商高蛋白烤雞餐盒＋高蛋白牛乳',
        desc: '重訓晚歸超省事，蛋白質一次拉滿',
        kcal: 640,
        protein: 54,
        carbsTag: '中碳',
        modes: ['cvs'],
        fit: 'train',
      },
      {
        id: 'dinner-cvs-chicken-sweet-egg',
        name: '嫩雞胸＋烤地瓜＋溫泉蛋＋無糖綠茶',
        desc: '熱量透明、練後補碳剛剛好',
        kcal: 450,
        protein: 36,
        carbsTag: '中碳',
        modes: ['cvs'],
        fit: 'train',
      },
      {
        id: 'dinner-cvs-edamame-combo',
        name: '義式雞胸＋鹽味毛豆＋雙茶葉蛋＋海帶芽湯',
        desc: '休息日低卡高飽足，消夜時段也不易超標',
        kcal: 430,
        protein: 48,
        carbsTag: '低碳',
        modes: ['cvs'],
        fit: 'rest',
      },
      // 一般外食
      {
        id: 'dinner-out-salt-chicken',
        name: '鹽水雞控卡套餐（去皮・少香油）',
        desc: '半副雞胸＋豆干＋蛋＋3 樣青菜（去雞皮、少鹽少油）',
        kcal: 470,
        protein: 50,
        carbsTag: '低碳',
        modes: ['out'],
        fit: 'both',
      },
      {
        id: 'dinner-out-luwei',
        name: '清湯加熱滷味控卡配法',
        desc: '瘦肉片＋板豆腐＋滷蛋＋雙倍青菜，不加王子麵與沙茶',
        kcal: 460,
        protein: 44,
        carbsTag: '低碳',
        modes: ['out'],
        fit: 'rest',
      },
      {
        id: 'dinner-out-shabu',
        name: '個人昆布涮涮鍋（不喝湯・不沾沙茶）',
        desc: '選低脂牛/雞肉＋菜盤＋蛋，醬料改蘿蔔泥＋薄鹽醬油＋蔥蒜',
        kcal: 540,
        protein: 48,
        carbsTag: '低碳',
        modes: ['out'],
        fit: 'both',
      },
      {
        id: 'dinner-out-bento-train',
        name: '健康餐盒（重訓正常飯）或麵攤黑白切',
        desc: '重訓日選雙主菜餐盒；若吃麵攤選嘴邊肉＋滷蛋＋豆干＋雙份燙青菜',
        kcal: 590,
        protein: 48,
        carbsTag: '中碳',
        modes: ['out'],
        fit: 'train',
      },
    ],
  };

  /* ============================================================
   * State & DOM Cache
   * ============================================================ */
  let allPlans = {};
  let activeDate = '';
  let wizardStep = 0; // 0: canTrain, 1: overtime, 2: location, 3: convenience
  let draftAnswers = {
    canTrain: null,    // 'yes' | 'no'
    overtime: null,    // 'yes' | 'no'
    location: null,    // 'home' | 'out'
    convenience: null, // 'yes' | 'no'
  };
  let isEditingWizard = true;

  const el = {};

  function cacheDom() {
    el.section = document.getElementById('meal-planner-section');
    el.badge = document.getElementById('meal-planner-badge');
    el.btnReset = document.getElementById('btn-meal-reset');

    el.wizard = document.getElementById('meal-wizard');
    el.progressFill = document.getElementById('wizard-progress-fill');
    el.stepLabel = document.getElementById('wizard-step-label');
    el.questionTitle = document.getElementById('wizard-question-title');
    el.questionDesc = document.getElementById('wizard-question-desc');
    el.options = document.getElementById('meal-wizard-options');
    el.btnBack = document.getElementById('btn-wizard-back');
    el.preview = document.getElementById('wizard-answers-preview');

    el.result = document.getElementById('meal-plan-result');
    el.contextTags = document.getElementById('meal-context-tags');
    el.strategyBox = document.getElementById('meal-strategy-box');

    el.kcalText = document.getElementById('meal-kcal-text');
    el.kcalFill = document.getElementById('meal-kcal-fill');
    el.proteinText = document.getElementById('meal-protein-text');
    el.proteinFill = document.getElementById('meal-protein-fill');
    el.btnAuto = document.getElementById('btn-meal-auto');
    el.btnToggleCustom = document.getElementById('btn-toggle-custom-meal');

    el.customForm = document.getElementById('custom-meal-form');
    el.customSlot = document.getElementById('custom-meal-slot');
    el.customName = document.getElementById('custom-meal-name');
    el.customKcal = document.getElementById('custom-meal-kcal');
    el.customProtein = document.getElementById('custom-meal-protein');
    el.btnAddCustom = document.getElementById('btn-add-custom-meal');
    el.btnCancelCustom = document.getElementById('btn-cancel-custom-meal');

    el.slotLunch = document.getElementById('meal-slot-lunch');
    el.slotSnack = document.getElementById('meal-slot-snack');
    el.slotSnackSub = document.getElementById('meal-slot-snack-sub');
    el.slotDinner = document.getElementById('meal-slot-dinner');
    el.slotDinnerSub = document.getElementById('meal-slot-dinner-sub');

    el.btnApplyNote = document.getElementById('btn-apply-meal-note');
    el.btnSyncStrength = document.getElementById('btn-sync-strength');
    el.btnClearMeals = document.getElementById('btn-clear-meals');
  }

  /* ============================================================
   * Storage Helpers
   * ============================================================ */
  function getTodayDate() {
    if (window.BirthdayCutApp && typeof window.BirthdayCutApp.getTodayStr === 'function') {
      return window.BirthdayCutApp.getTodayStr();
    }
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function loadPlans() {
    try {
      const raw = localStorage.getItem(MEAL_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function savePlans() {
    try {
      localStorage.setItem(MEAL_STORAGE_KEY, JSON.stringify(allPlans));
    } catch (_) {
      notify('儲存失敗', '瀏覽器儲存空間不足或已停用。', 'error');
    }
    if (window.BirthdayCutFoodHistory && typeof window.BirthdayCutFoodHistory.refresh === 'function') {
      window.BirthdayCutFoodHistory.refresh();
    }
    if (window.BirthdayCutExtras && typeof window.BirthdayCutExtras.refresh === 'function') {
      window.BirthdayCutExtras.refresh();
    }
    if (window.BirthdayCutExtras && typeof window.BirthdayCutExtras.scheduleAutoSync === 'function') {
      window.BirthdayCutExtras.scheduleAutoSync();
    }
  }

  function getActivePlan() {
    return allPlans[activeDate] || null;
  }

  function notify(title, msg, type = 'success') {
    if (window.BirthdayCutApp && typeof window.BirthdayCutApp.showToast === 'function') {
      window.BirthdayCutApp.showToast(title, msg, type);
    }
  }

  /* ============================================================
   * Strategy Engine (12 Scenario Combinations)
   * ============================================================ */
  function getDiningMode(answers) {
    if (answers.location === 'home') return 'home';
    return answers.convenience === 'yes' ? 'cvs' : 'out';
  }

  function buildStrategy(answers) {
    const isTrain = answers.canTrain === 'yes';
    const isOvertime = answers.overtime === 'yes';
    const mode = getDiningMode(answers);

    const calorieTarget = isTrain
      ? { min: 1900, max: 2050, target: 1950 }
      : { min: 1650, max: 1750, target: 1700 };

    const proteinTarget = isTrain
      ? { min: 150, max: 170, target: 160 }
      : { min: 140, max: 155, target: 145 };

    const fastingWindow = isOvertime
      ? '12:30 – 20:30（加班彈性可延至 13:00 – 21:00）'
      : '12:00 – 20:00（標準 168 進食窗）';

    const carbStrategy = isTrain
      ? '重訓前後適量優質碳水（地瓜 / 紫米 / 香蕉），加速修復不掉肌'
      : '控制澱粉份量（晚餐減碳或無澱粉），以原型蛋白＋大量蔬菜為主';

    const tips = [];

    if (isTrain && isOvertime) {
      tips.push('加班又想重訓：17:00–17:30 先墊胃（乳清+香蕉或豆漿+茶葉蛋），避免餓肚子硬練或練後報復性暴食。');
    } else if (isTrain && !isOvertime) {
      tips.push('準時下班最適合高品質訓練：練前 1 小時少量補碳，練後一餐優先把蛋白質拉滿。');
    } else if (!isTrain && isOvertime) {
      tips.push('休息日加班最怕嘴饞與宵夜：準備黑咖啡＋無糖豆漿或茶葉蛋，守住 168 斷食結束時間。');
    } else {
      tips.push('休息日不加班：可順便輕鬆散步補足 10,000 步，飲食以高纖高蛋白製造穩定熱量赤字。');
    }

    if (mode === 'home') {
      tips.push(
        isOvertime
          ? '回家吃建議選 10 分鐘快煮（豆腐嫩蛋瘦肉鍋、水煮鮪魚盤），省時又不叫高油外送。'
          : '回家吃優勢是油脂可控：優先氣炸、清蒸、水煮，少放勾芡與高糖醬料。'
      );
    } else if (mode === 'cvs') {
      tips.push(
        isOvertime
          ? '超商晚歸策略：先買「舒肥雞胸＋無糖豆漿＋茶葉蛋」，直接看包裝營養標示最不會爆卡。'
          : '超商選擇原則：先拿主蛋白（雞胸 / 蛋 / 毛豆 / 無糖豆漿），再配蔬菜或小地瓜，避開含糖飲料與勾芡微波麵。'
      );
    } else {
      tips.push('一般外食原則：醬料另外裝或減半、湯不喝光；重訓日可正常吃飯，休息日建議半飯或換青菜。');
    }

    const modeLabel =
      mode === 'home' ? '回家吃' : mode === 'cvs' ? '便利商店' : '一般外食';

    return {
      isTrain,
      isOvertime,
      mode,
      modeLabel,
      calorieTarget,
      proteinTarget,
      fastingWindow,
      carbStrategy,
      tips,
    };
  }

  /* ============================================================
   * Wizard Question Definitions
   * ============================================================ */
  const QUESTIONS = [
    {
      key: 'canTrain',
      title: '今天可以重訓嗎？',
      desc: '會依據訓練消耗動態調整今天的熱量、蛋白質與碳水建議。',
      options: [
        {
          value: 'yes',
          icon: '🏋️',
          title: '可以重訓（重訓日）',
          sub: '提高蛋白與練前後優質碳水，增肌保肌',
        },
        {
          value: 'no',
          icon: '🚶',
          title: '今天不重訓（休息 / 有氧）',
          sub: '控碳低脂、高蛋白高纖，穩定製造熱量赤字',
        },
      ],
    },
    {
      key: 'overtime',
      title: '今天需要加班嗎？',
      desc: '加班日會自動調整 168 進食窗，並加強防暴食墊胃建議。',
      options: [
        {
          value: 'yes',
          icon: '💼',
          title: '需要加班（晚下班）',
          sub: '進食窗彈性延後，安排下午快速補強餐',
        },
        {
          value: 'no',
          icon: '⏰',
          title: '準時下班（不加班）',
          sub: '維持標準 12:00 – 20:00 進食窗',
        },
      ],
    },
    {
      key: 'location',
      title: '今天主要想在哪裡吃？',
      desc: '回家吃直接產生居家高蛋白菜單；在外面吃會再問要不要吃便利商店。',
      options: [
        {
          value: 'home',
          icon: '🏠',
          title: '回家吃',
          sub: '直接規劃居家原型高蛋白與快手料理',
        },
        {
          value: 'out',
          icon: '🍽️',
          title: '在外面吃',
          sub: '繼續確認要不要去便利商店（7-11 / 全家）',
        },
      ],
    },
    {
      key: 'convenience',
      title: '在外面吃的話，要吃便利商店嗎？',
      desc: '選擇超商會提供標示透明的高蛋白組合；不吃超商則提供外食點餐攻略。',
      options: [
        {
          value: 'yes',
          icon: '🏪',
          title: '要，吃便利商店',
          sub: '7-11 / 全家舒肥雞胸、豆漿、餐盒與關東煮配法',
        },
        {
          value: 'no',
          icon: '🍱',
          title: '不要，吃一般外食',
          sub: '健康餐盒、鹽水雞、清湯滷味、個人涮涮鍋',
        },
      ],
    },
  ];

  function getTotalSteps() {
    return draftAnswers.location === 'out' ? 4 : 3;
  }

  /* ============================================================
   * Rendering: Wizard
   * ============================================================ */
  function renderWizard() {
    el.wizard.hidden = false;
    el.result.hidden = true;
    el.btnReset.hidden = wizardStep === 0 && !getActivePlan();
    el.badge.textContent = '詢問條件中';
    el.badge.className = 'badge badge-teal';

    const q = QUESTIONS[wizardStep];
    const total = getTotalSteps();
    const stepNum = wizardStep + 1;
    const pct = Math.round((stepNum / total) * 100);

    el.progressFill.style.width = `${pct}%`;
    el.stepLabel.textContent = `問題 ${stepNum} / ${total}`;
    el.questionTitle.textContent = q.title;
    el.questionDesc.textContent = q.desc;
    el.btnBack.hidden = wizardStep === 0;

    // Preview chips of answered questions before current step
    const previewChips = [];
    if (wizardStep > 0 && draftAnswers.canTrain) {
      previewChips.push(draftAnswers.canTrain === 'yes' ? '🏋️ 重訓日' : '🚶 休息日');
    }
    if (wizardStep > 1 && draftAnswers.overtime) {
      previewChips.push(draftAnswers.overtime === 'yes' ? '💼 需加班' : '⏰ 不加班');
    }
    if (wizardStep > 2 && draftAnswers.location) {
      previewChips.push(draftAnswers.location === 'home' ? '🏠 回家吃' : '🍽️ 在外面吃');
    }
    el.preview.innerHTML = '';
    previewChips.forEach((txt) => {
      const span = document.createElement('span');
      span.className = 'context-chip';
      span.textContent = txt;
      el.preview.appendChild(span);
    });

    // Choice cards
    el.options.innerHTML = '';
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = draftAnswers[q.key] === opt.value;
      btn.className = `choice-card${isSelected ? ' is-chosen' : ''}`;
      btn.innerHTML = `
        <span class="choice-icon" aria-hidden="true">${opt.icon}</span>
        <span class="choice-text">
          <span class="choice-title">${opt.title}</span>
          <span class="choice-sub">${opt.sub}</span>
        </span>
      `;
      btn.addEventListener('click', () => handleAnswer(q.key, opt.value));
      el.options.appendChild(btn);
    });
  }

  function handleAnswer(key, value) {
    draftAnswers[key] = value;

    if (key === 'location' && value === 'home') {
      draftAnswers.convenience = null;
      finalizeWizard();
      return;
    }

    if (key === 'location' && value === 'out') {
      wizardStep = 3;
      renderWizard();
      return;
    }

    if (key === 'convenience') {
      finalizeWizard();
      return;
    }

    wizardStep += 1;
    renderWizard();
  }

  function finalizeWizard() {
    const existing = getActivePlan();
    const sameMode =
      existing &&
      existing.answers &&
      getDiningMode(existing.answers) === getDiningMode(draftAnswers);

    allPlans[activeDate] = {
      answers: { ...draftAnswers },
      selectedIds: sameMode && Array.isArray(existing.selectedIds) ? existing.selectedIds : [],
      customMeals: existing && Array.isArray(existing.customMeals) ? existing.customMeals : [],
    };
    savePlans();
    isEditingWizard = false;
    renderResult();
  }

  /* ============================================================
   * Rendering: Meal Plan Result
   * ============================================================ */
  function getSlotItems(slot, plan, strategy) {
    const catalog = MEAL_CATALOG[slot] || [];
    const filtered = catalog.filter(
      (item) => item.modes.includes('any') || item.modes.includes(strategy.mode)
    );

    // Sort best-fit for today's training status first
    const targetFit = strategy.isTrain ? 'train' : 'rest';
    const sorted = [...filtered].sort((a, b) => {
      const score = (item) => (item.fit === targetFit ? 0 : item.fit === 'both' ? 1 : 2);
      return score(a) - score(b);
    });

    const customs = (plan.customMeals || []).filter((c) => c.slot === slot);
    return [...sorted, ...customs];
  }

  function getAllAvailableMeals(plan, strategy) {
    return [
      ...getSlotItems('lunch', plan, strategy),
      ...getSlotItems('snack', plan, strategy),
      ...getSlotItems('dinner', plan, strategy),
    ];
  }

  function renderMealSlot(container, slot, plan, strategy) {
    const items = getSlotItems(slot, plan, strategy);
    const selectedSet = new Set(plan.selectedIds || []);
    container.innerHTML = '';

    items.forEach((item) => {
      const isSelected = selectedSet.has(item.id);
      const isCustom = Boolean(item.isCustom);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `meal-option-card${isSelected ? ' is-selected' : ''}`;
      card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      const top = document.createElement('div');
      top.className = 'meal-option-top';

      const name = document.createElement('span');
      name.className = 'meal-option-name';
      name.textContent = item.name;

      const rightWrap = document.createElement('span');
      rightWrap.className = 'meal-option-right';

      if (isCustom) {
        const del = document.createElement('span');
        del.className = 'meal-custom-del';
        del.title = '刪除自訂餐點';
        del.setAttribute('role', 'button');
        del.tabIndex = 0;
        del.textContent = '✕';
        del.addEventListener('click', (e) => {
          e.stopPropagation();
          removeCustomMeal(item.id);
        });
        del.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            removeCustomMeal(item.id);
          }
        });
        rightWrap.appendChild(del);
      }

      const check = document.createElement('span');
      check.className = 'meal-check-pill';
      check.textContent = isSelected ? '已選 ✓' : '選擇';
      rightWrap.appendChild(check);

      top.append(name, rightWrap);
      card.appendChild(top);

      if (item.desc) {
        const desc = document.createElement('div');
        desc.className = 'meal-option-desc';
        desc.textContent = item.desc;
        card.appendChild(desc);
      }

      const meta = document.createElement('div');
      meta.className = 'meal-option-meta';

      const kcalTag = document.createElement('span');
      kcalTag.className = 'macro-tag tag-kcal';
      kcalTag.textContent = `${item.kcal} kcal`;

      const protTag = document.createElement('span');
      protTag.className = 'macro-tag tag-protein';
      protTag.textContent = `蛋白質 ${item.protein}g`;

      meta.append(kcalTag, protTag);

      if (item.carbsTag) {
        const carbTag = document.createElement('span');
        carbTag.className = 'macro-tag tag-carb';
        carbTag.textContent = item.carbsTag;
        meta.appendChild(carbTag);
      } else if (isCustom) {
        const cTag = document.createElement('span');
        cTag.className = 'macro-tag tag-carb';
        cTag.textContent = '自訂';
        meta.appendChild(cTag);
      }

      card.appendChild(meta);
      card.addEventListener('click', () => toggleMealSelection(item.id));
      container.appendChild(card);
    });
  }

  function renderNutritionSummary(plan, strategy) {
    const allItems = getAllAvailableMeals(plan, strategy);
    const byId = new Map(allItems.map((i) => [i.id, i]));
    let totalKcal = 0;
    let totalProtein = 0;
    let count = 0;

    (plan.selectedIds || []).forEach((id) => {
      const item = byId.get(id);
      if (!item) return;
      totalKcal += Number(item.kcal) || 0;
      totalProtein += Number(item.protein) || 0;
      count += 1;
    });

    const kcalTarget = strategy.calorieTarget.target;
    const proteinTarget = strategy.proteinTarget.target;
    const kcalPct = Math.min(100, Math.round((totalKcal / kcalTarget) * 100));
    const proteinPct = Math.min(100, Math.round((totalProtein / proteinTarget) * 100));

    el.kcalText.textContent = `${totalKcal} / ${strategy.calorieTarget.min}–${strategy.calorieTarget.max} kcal`;
    el.kcalFill.style.width = `${kcalPct}%`;
    el.kcalFill.classList.toggle('is-over', totalKcal > strategy.calorieTarget.max);

    el.proteinText.textContent = `${totalProtein} / ${proteinTarget} g`;
    el.proteinFill.style.width = `${proteinPct}%`;
    el.proteinFill.classList.toggle('is-good', totalProtein >= strategy.proteinTarget.min);

    el.badge.textContent = count > 0 ? `已安排 ${count} 項` : '尚未選擇餐點';
    el.badge.className = count > 0 ? 'badge badge-green' : 'badge badge-teal';
  }

  function renderResult() {
    const plan = getActivePlan();
    if (!plan || !plan.answers) {
      isEditingWizard = true;
      renderWizard();
      return;
    }

    const strategy = buildStrategy(plan.answers);
    el.wizard.hidden = true;
    el.result.hidden = false;
    el.btnReset.hidden = false;

    // Context tags
    el.contextTags.innerHTML = '';
    const tags = [
      { txt: strategy.isTrain ? '🏋️ 今日可重訓' : '🚶 今日不重訓', cls: strategy.isTrain ? 'tag-train' : 'tag-rest' },
      { txt: strategy.isOvertime ? '💼 需要加班' : '⏰ 準時下班', cls: strategy.isOvertime ? 'tag-overtime' : '' },
      {
        txt:
          strategy.mode === 'home'
            ? '🏠 回家吃'
            : strategy.mode === 'cvs'
              ? '🏪 外食・便利商店'
              : '🍱 外食・一般店家',
        cls: 'tag-mode',
      },
    ];
    tags.forEach((t) => {
      const span = document.createElement('span');
      span.className = `context-chip ${t.cls}`.trim();
      span.textContent = t.txt;
      el.contextTags.appendChild(span);
    });

    // Strategy callout
    el.strategyBox.innerHTML = `
      <div class="strategy-stats">
        <div class="strategy-stat">
          <span class="strategy-stat-label">建議熱量</span>
          <strong class="strategy-stat-val">${strategy.calorieTarget.min} – ${strategy.calorieTarget.max} kcal</strong>
        </div>
        <div class="strategy-stat">
          <span class="strategy-stat-label">蛋白質目標</span>
          <strong class="strategy-stat-val">${strategy.proteinTarget.min} – ${strategy.proteinTarget.max} g</strong>
        </div>
        <div class="strategy-stat strategy-stat-wide">
          <span class="strategy-stat-label">建議 168 進食窗</span>
          <strong class="strategy-stat-val">${strategy.fastingWindow}</strong>
        </div>
      </div>
      <div class="strategy-carb"><strong>碳水策略：</strong>${strategy.carbStrategy}</div>
      <ul class="strategy-tips">
        ${strategy.tips.map((tip) => `<li>${tip}</li>`).join('')}
      </ul>
    `;

    // Contextual subtitles
    el.slotSnackSub.textContent = strategy.isTrain
      ? '重訓前補能量 / 防止練後餓爆（選配）'
      : strategy.isOvertime
        ? '加班下午墊胃防暴食（選配）'
        : '嘴饞或熱量未滿時補充（選配）';

    el.slotDinnerSub.textContent =
      strategy.mode === 'home'
        ? strategy.isOvertime
          ? '加班快手居家高蛋白料理'
          : '回家吃原型低油高蛋白'
        : strategy.mode === 'cvs'
          ? '7-11 / 全家可直接買到的黃金組合'
          : '一般外食點餐控卡攻略';

    // Sync strength button visibility
    el.btnSyncStrength.hidden = !strategy.isTrain;

    renderNutritionSummary(plan, strategy);
    renderMealSlot(el.slotLunch, 'lunch', plan, strategy);
    renderMealSlot(el.slotSnack, 'snack', plan, strategy);
    renderMealSlot(el.slotDinner, 'dinner', plan, strategy);
  }

  /* ============================================================
   * Interactions
   * ============================================================ */
  function toggleMealSelection(mealId) {
    const plan = getActivePlan();
    if (!plan) return;
    const set = new Set(plan.selectedIds || []);
    if (set.has(mealId)) {
      set.delete(mealId);
    } else {
      set.add(mealId);
    }
    plan.selectedIds = Array.from(set);
    savePlans();
    renderResult();
  }

  function autoPickCombo() {
    const plan = getActivePlan();
    if (!plan) return;
    const strategy = buildStrategy(plan.answers);
    const lunch = getSlotItems('lunch', plan, strategy)[0];
    const dinner = getSlotItems('dinner', plan, strategy)[0];
    const snack = getSlotItems('snack', plan, strategy)[0];

    const picked = [];
    if (lunch) picked.push(lunch.id);
    if (dinner) picked.push(dinner.id);
    if (snack && (strategy.isTrain || strategy.isOvertime)) {
      picked.push(snack.id);
    }

    plan.selectedIds = picked;
    savePlans();
    renderResult();
    notify('已為你搭配今日推薦組合', '可直接點擊餐點卡片增減調整。');
  }

  function addCustomMeal(e) {
    e.preventDefault();
    const plan = getActivePlan();
    if (!plan) return;

    const slot = el.customSlot.value;
    const name = el.customName.value.trim();
    const kcal = Math.round(Number(el.customKcal.value));
    const protein = Math.round(Number(el.customProtein.value));

    if (!name) {
      notify('請輸入餐點名稱', '', 'error');
      return;
    }
    if (!Number.isFinite(kcal) || kcal < 0 || kcal > 5000) {
      notify('請輸入有效的熱量 (kcal)', '', 'error');
      return;
    }
    if (!Number.isFinite(protein) || protein < 0 || protein > 300) {
      notify('請輸入有效的蛋白質 (g)', '', 'error');
      return;
    }

    const customItem = {
      id: `custom-${Date.now()}`,
      slot,
      name: name.slice(0, 40),
      desc: '自訂新增餐點',
      kcal,
      protein,
      isCustom: true,
    };

    plan.customMeals = Array.isArray(plan.customMeals) ? plan.customMeals : [];
    plan.customMeals.push(customItem);
    plan.selectedIds = Array.isArray(plan.selectedIds) ? plan.selectedIds : [];
    plan.selectedIds.push(customItem.id);

    savePlans();
    el.customName.value = '';
    el.customKcal.value = '';
    el.customProtein.value = '';
    el.customForm.hidden = true;
    renderResult();
    notify('已新增並勾選自訂餐點', `${customItem.name}（${kcal} kcal / P${protein}g）`);
  }

  function removeCustomMeal(mealId) {
    const plan = getActivePlan();
    if (!plan) return;
    plan.customMeals = (plan.customMeals || []).filter((c) => c.id !== mealId);
    plan.selectedIds = (plan.selectedIds || []).filter((id) => id !== mealId);
    savePlans();
    renderResult();
  }

  function clearSelectedMeals() {
    const plan = getActivePlan();
    if (!plan) return;
    plan.selectedIds = [];
    savePlans();
    renderResult();
  }

  function resetWizard() {
    const plan = getActivePlan();
    if (plan && plan.answers) {
      draftAnswers = { ...plan.answers };
    } else {
      draftAnswers = { canTrain: null, overtime: null, location: null, convenience: null };
    }
    wizardStep = 0;
    isEditingWizard = true;
    el.customForm.hidden = true;
    renderWizard();
  }

  function applyMealNoteToCheckin() {
    const plan = getActivePlan();
    if (!plan) return;
    const strategy = buildStrategy(plan.answers);
    const allItems = getAllAvailableMeals(plan, strategy);
    const byId = new Map(allItems.map((i) => [i.id, i]));
    const picked = (plan.selectedIds || []).map((id) => byId.get(id)).filter(Boolean);

    const ctx = [
      strategy.isTrain ? '重訓' : '休息',
      strategy.isOvertime ? '加班' : '準時',
      strategy.mode === 'home' ? '回家吃' : strategy.mode === 'cvs' ? '超商' : '外食',
    ].join('·');

    let summary;
    let nutrition = null;
    if (picked.length > 0) {
      const totalKcal = picked.reduce((s, i) => s + (Number(i.kcal) || 0), 0);
      const totalProtein = picked.reduce((s, i) => s + (Number(i.protein) || 0), 0);
      const names = picked.map((i) => i.name.replace(/（.*?）/g, '')).join(' / ');
      summary = `【${ctx}】${names} (${totalKcal}kcal, P${totalProtein}g)`.slice(0, 200);
      nutrition = { kcal: totalKcal, protein: totalProtein };
    } else {
      summary = `【${ctx}】目標 ${strategy.calorieTarget.min}–${strategy.calorieTarget.max}kcal / P${strategy.proteinTarget.min}–${strategy.proteinTarget.max}g`;
    }

    if (window.BirthdayCutApp && typeof window.BirthdayCutApp.applyMealNoteToToday === 'function') {
      window.BirthdayCutApp.applyMealNoteToToday(summary, nutrition);
    }
  }

  function syncStrengthToday() {
    if (window.BirthdayCutApp && typeof window.BirthdayCutApp.syncStrengthTrainingToday === 'function') {
      window.BirthdayCutApp.syncStrengthTrainingToday(true);
    }
  }

  function bindEvents() {
    el.btnBack.addEventListener('click', () => {
      if (wizardStep > 0) {
        wizardStep -= 1;
        renderWizard();
      }
    });

    el.btnReset.addEventListener('click', resetWizard);
    el.btnAuto.addEventListener('click', autoPickCombo);

    el.btnToggleCustom.addEventListener('click', () => {
      el.customForm.hidden = !el.customForm.hidden;
      if (!el.customForm.hidden) {
        el.customName.focus();
      }
    });

    el.btnCancelCustom.addEventListener('click', () => {
      el.customForm.hidden = true;
    });

    el.customForm.addEventListener('submit', addCustomMeal);
    el.btnClearMeals.addEventListener('click', clearSelectedMeals);
    el.btnApplyNote.addEventListener('click', applyMealNoteToCheckin);
    el.btnSyncStrength.addEventListener('click', syncStrengthToday);
  }

  /* ============================================================
   * Public Init
   * ============================================================ */
  function init() {
    cacheDom();
    if (!el.section) return;

    activeDate = getTodayDate();
    allPlans = loadPlans();
    bindEvents();

    const existing = getActivePlan();
    if (existing && existing.answers && existing.answers.canTrain && existing.answers.overtime && existing.answers.location) {
      draftAnswers = { ...existing.answers };
      isEditingWizard = false;
      renderResult();
    } else {
      isEditingWizard = true;
      renderWizard();
    }
  }

  /* ============================================================
   * Public Bridge (for Gemini AI Calorie Estimator)
   * ============================================================ */
  function getTodayContext() {
    const plan = getActivePlan();
    if (!plan || !plan.answers) return null;
    const strategy = buildStrategy(plan.answers);
    const allItems = getAllAvailableMeals(plan, strategy);
    const byId = new Map(allItems.map((i) => [i.id, i]));
    let selectedKcal = 0;
    let selectedProtein = 0;
    (plan.selectedIds || []).forEach((id) => {
      const item = byId.get(id);
      if (!item) return;
      selectedKcal += Number(item.kcal) || 0;
      selectedProtein += Number(item.protein) || 0;
    });
    return {
      isTrain: strategy.isTrain,
      isOvertime: strategy.isOvertime,
      mode: strategy.mode,
      modeLabel: strategy.modeLabel,
      calorieTarget: strategy.calorieTarget,
      proteinTarget: strategy.proteinTarget,
      selectedKcal,
      selectedProtein,
    };
  }

  function addExternalMeal({ slot, name, desc, kcal, protein }) {
    const validSlot = ['lunch', 'snack', 'dinner'].includes(slot) ? slot : 'lunch';
    if (!allPlans[activeDate] || !allPlans[activeDate].answers) {
      allPlans[activeDate] = {
        answers: {
          canTrain: 'no',
          overtime: 'no',
          location: 'out',
          convenience: 'no',
        },
        selectedIds: [],
        customMeals: [],
      };
      draftAnswers = { ...allPlans[activeDate].answers };
    }
    const plan = allPlans[activeDate];
    const customItem = {
      id: `ai-${Date.now()}`,
      slot: validSlot,
      name: String(name || 'AI 辨識餐點').slice(0, 40),
      desc: String(desc || 'AI 辨識加入').slice(0, 80),
      kcal: Math.max(0, Math.round(Number(kcal) || 0)),
      protein: Math.max(0, Math.round(Number(protein) || 0)),
      isCustom: true,
    };
    plan.customMeals = Array.isArray(plan.customMeals) ? plan.customMeals : [];
    plan.customMeals.push(customItem);
    plan.selectedIds = Array.isArray(plan.selectedIds) ? plan.selectedIds : [];
    plan.selectedIds.push(customItem.id);
    savePlans();
    isEditingWizard = false;
    renderResult();
    notify('已加入今日餐單', `${customItem.name}（${customItem.kcal} kcal / P${customItem.protein}g）`);
  }

  function getAllPlans() {
    return { ...allPlans };
  }

  function replaceAllPlans(nextPlans) {
    if (!nextPlans || typeof nextPlans !== 'object' || Array.isArray(nextPlans)) return;
    allPlans = { ...nextPlans };
    savePlans();
    const existing = getActivePlan();
    if (existing && existing.answers && existing.answers.canTrain && existing.answers.overtime && existing.answers.location) {
      draftAnswers = { ...existing.answers };
      isEditingWizard = false;
      renderResult();
    } else {
      renderWizard();
    }
  }

  function resolvePlanMeals(plan) {
    if (!plan || typeof plan !== 'object') {
      return { lunch: [], snack: [], dinner: [], all: [], strategy: null };
    }
    const strategy =
      plan.answers && plan.answers.canTrain && plan.answers.overtime && plan.answers.location
        ? buildStrategy(plan.answers)
        : null;

    const selectedSet = new Set(Array.isArray(plan.selectedIds) ? plan.selectedIds : []);
    const customs = Array.isArray(plan.customMeals) ? plan.customMeals : [];

    const bySlot = { lunch: [], snack: [], dinner: [] };
    ['lunch', 'snack', 'dinner'].forEach((slot) => {
      const pool = [...(MEAL_CATALOG[slot] || []), ...customs.filter((c) => c.slot === slot)];
      pool.forEach((item) => {
        if (selectedSet.has(item.id)) {
          bySlot[slot].push({ ...item, slot });
        }
      });
    });

    return {
      lunch: bySlot.lunch,
      snack: bySlot.snack,
      dinner: bySlot.dinner,
      all: [...bySlot.lunch, ...bySlot.snack, ...bySlot.dinner],
      strategy,
    };
  }

  window.BirthdayCutMealPlanner = {
    init,
    getTodayContext,
    addExternalMeal,
    getAllPlans,
    replaceAllPlans,
    resolvePlanMeals,
  };
})();
