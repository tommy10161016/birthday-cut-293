(() => {
  'use strict';

  const AI_CFG_KEY = 'birthday_cut_293_gemini_cfg';
  const DEFAULT_MODEL = 'gemini-helium';
  const MAX_EDGE_PX = 1280;
  const JPEG_QUALITY = 0.82;
  const MAX_PHOTOS = 8;
  const INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1/interactions';

  const MODEL_LABELS = {
    'gemini-helium': 'Gemini Helium',
    'gemini-3.5-flash-lite': 'Gemini 3.5 Flash-Lite',
    'gemini-4-neon': 'Gemini 4 Neon',
  };

  const CONFIDENCE_LABELS = {
    high: { text: '高把握', cls: 'badge-green' },
    medium: { text: '中把握', cls: 'badge-teal' },
    low: { text: '估計值', cls: 'badge-amber' },
  };

  const SYSTEM_INSTRUCTION = [
    '你是一位熟悉台灣飲食（便當、自助餐、7-11/全家超商、鹽水雞、加熱滷味、火鍋、麵攤黑白切、家常菜）的專業減脂營養師。',
    '使用者正在進行 293 天生日減重計畫（108 kg → 68 kg，高蛋白熱量赤字）。',
    '請根據使用者提供的食物照片與/或文字補充說明，拆解每一項食材/配菜，合理估算份量、熱量（kcal）、蛋白質（g）、碳水化合物（g）與脂肪（g）。',
    '務必遵守使用者的補充條件（例如：飯只吃一半、雞腿去皮、不喝湯、無糖、少油、未加醬料等）。',
    '如果同時有照片與文字，以照片為主、文字補充修正份量與烹調方式。',
    'advice 請使用繁體中文，簡潔實用（1-2 句），針對減脂與蛋白質補充給予具體建議。',
    '所有數值必須為非負整數，且 total_* 盡量等於 items 加總。',
  ].join('\n');

  const RESPONSE_SCHEMA = {
    type: 'object',
    properties: {
      meal_title: { type: 'string' },
      total_kcal: { type: 'integer' },
      total_protein: { type: 'integer' },
      total_carbs: { type: 'integer' },
      total_fat: { type: 'integer' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
      items: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            portion: { type: 'string' },
            kcal: { type: 'integer' },
            protein: { type: 'integer' },
            carbs: { type: 'integer' },
            fat: { type: 'integer' },
          },
          required: ['name', 'portion', 'kcal', 'protein', 'carbs', 'fat'],
        },
      },
      advice: { type: 'string' },
    },
    required: [
      'meal_title',
      'total_kcal',
      'total_protein',
      'total_carbs',
      'total_fat',
      'confidence',
      'items',
      'advice',
    ],
  };

  /* ============================================================
   * State & DOM Cache
   * ============================================================ */
  let cfg = { apiKey: '', model: DEFAULT_MODEL };
  let currentPhotos = []; // Array of { id, base64, dataUrl, mimeType, width, height, kb }
  let lastResult = null;
  let itemChecks = [];
  let isAnalyzing = false;

  const el = {};

  function cacheDom() {
    el.section = document.getElementById('ai-calorie-section');
    el.btnHeaderKey = document.getElementById('btn-header-ai-key');
    el.headerKeyLabel = document.getElementById('header-ai-key-label');
    el.keyStatus = document.getElementById('ai-key-status');
    el.btnSettings = document.getElementById('btn-ai-settings');
    el.settingsPanel = document.getElementById('ai-settings-panel');
    el.apiKeyInput = document.getElementById('ai-api-key');
    el.btnToggleKeyVis = document.getElementById('btn-ai-toggle-key');
    el.modelSelect = document.getElementById('ai-model-select');
    el.btnSaveCfg = document.getElementById('btn-ai-save-cfg');
    el.btnClearCfg = document.getElementById('btn-ai-clear-cfg');

    el.dropzone = document.getElementById('ai-dropzone');
    el.btnCamera = document.getElementById('btn-ai-camera');
    el.btnGallery = document.getElementById('btn-ai-gallery');
    el.cameraInput = document.getElementById('ai-camera-input');
    el.galleryInput = document.getElementById('ai-gallery-input');
    el.previewWrap = document.getElementById('ai-preview-wrap');
    el.previewGrid = document.getElementById('ai-preview-grid');
    el.photoMeta = document.getElementById('ai-photo-meta');
    el.btnClearPhotos = document.getElementById('btn-ai-clear-photos');

    el.hintInput = document.getElementById('ai-food-hint');
    el.btnAnalyze = document.getElementById('btn-ai-analyze');
    el.errorBox = document.getElementById('ai-error-box');

    el.resultCard = document.getElementById('ai-result-card');
    el.resultTitle = document.getElementById('ai-result-title');
    el.resultConfidence = document.getElementById('ai-result-confidence');
    el.macroKcal = document.getElementById('ai-macro-kcal');
    el.macroProtein = document.getElementById('ai-macro-protein');
    el.macroCarbs = document.getElementById('ai-macro-carbs');
    el.macroFat = document.getElementById('ai-macro-fat');
    el.itemsList = document.getElementById('ai-items-list');
    el.adviceBox = document.getElementById('ai-advice-box');

    el.addSlot = document.getElementById('ai-add-slot');
    el.addName = document.getElementById('ai-add-name');
    el.addKcal = document.getElementById('ai-add-kcal');
    el.addProtein = document.getElementById('ai-add-protein');
    el.btnAddMeal = document.getElementById('btn-ai-add-meal');
    el.btnWriteNote = document.getElementById('btn-ai-write-note');
  }

  /* ============================================================
   * Config Storage Helpers
   * ============================================================ */
  function loadConfig() {
    try {
      const raw = localStorage.getItem(AI_CFG_KEY);
      if (!raw) return { apiKey: '', model: DEFAULT_MODEL };
      const parsed = JSON.parse(raw);
      const model = MODEL_LABELS[parsed?.model] ? parsed.model : DEFAULT_MODEL;
      const apiKey = typeof parsed?.apiKey === 'string' ? parsed.apiKey.trim() : '';
      return { apiKey, model };
    } catch (_) {
      return { apiKey: '', model: DEFAULT_MODEL };
    }
  }

  function saveConfig(next) {
    cfg = {
      apiKey: (next.apiKey || '').trim(),
      model: MODEL_LABELS[next.model] ? next.model : DEFAULT_MODEL,
    };
    try {
      localStorage.setItem(AI_CFG_KEY, JSON.stringify(cfg));
    } catch (_) {
      notify('儲存失敗', '無法寫入瀏覽器 localStorage。', 'error');
    }
    renderConfigStatus();
  }

  function clearConfig() {
    cfg = { apiKey: '', model: el.modelSelect.value || DEFAULT_MODEL };
    try {
      localStorage.removeItem(AI_CFG_KEY);
    } catch (_) {
      // Ignore
    }
    el.apiKeyInput.value = '';
    renderConfigStatus();
    notify('已清除 API Key', '金鑰已從本機瀏覽器移除。');
  }

  function renderConfigStatus() {
    el.apiKeyInput.value = cfg.apiKey;
    el.modelSelect.value = cfg.model;

    if (cfg.apiKey) {
      el.keyStatus.textContent = 'Gemini 已就緒';
      el.keyStatus.className = 'badge badge-green';
      if (el.btnHeaderKey) {
        el.btnHeaderKey.classList.remove('is-unset');
        el.btnHeaderKey.classList.add('is-ready');
      }
      if (el.headerKeyLabel) {
        el.headerKeyLabel.textContent = '🔑 API 已就緒';
      }
    } else {
      el.keyStatus.textContent = '未設定 API Key';
      el.keyStatus.className = 'badge badge-amber';
      if (el.btnHeaderKey) {
        el.btnHeaderKey.classList.add('is-unset');
        el.btnHeaderKey.classList.remove('is-ready');
      }
      if (el.headerKeyLabel) {
        el.headerKeyLabel.textContent = '🔑 設定 API Key';
      }
    }
  }

  function notify(title, msg = '', type = 'success') {
    if (window.BirthdayCutApp && typeof window.BirthdayCutApp.showToast === 'function') {
      window.BirthdayCutApp.showToast(title, msg, type);
    }
  }

  function showError(msg) {
    if (!msg) {
      el.errorBox.hidden = true;
      el.errorBox.textContent = '';
      return;
    }
    el.errorBox.textContent = msg;
    el.errorBox.hidden = false;
  }

  /* ============================================================
   * Image Loading & Canvas Compression
   * ============================================================ */
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('無法讀取圖片檔案'));
      reader.readAsDataURL(file);
    });
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('無法解碼圖片，請改用 JPG / PNG / WebP 格式'));
      img.src = src;
    });
  }

  async function compressImageFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      throw new Error('請選擇圖片檔案（JPG、PNG、WebP 或 HEIC）');
    }

    const srcUrl = await readFileAsDataUrl(file);
    let source;
    let srcW;
    let srcH;

    if (typeof window.createImageBitmap === 'function') {
      try {
        const bitmap = await window.createImageBitmap(file);
        source = bitmap;
        srcW = bitmap.width;
        srcH = bitmap.height;
      } catch (_) {
        const img = await loadImageElement(srcUrl);
        source = img;
        srcW = img.naturalWidth || img.width;
        srcH = img.naturalHeight || img.height;
      }
    } else {
      const img = await loadImageElement(srcUrl);
      source = img;
      srcW = img.naturalWidth || img.width;
      srcH = img.naturalHeight || img.height;
    }

    if (!srcW || !srcH) {
      throw new Error('圖片尺寸異常，無法處理');
    }

    const scale = Math.min(1, MAX_EDGE_PX / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dstW, dstH);
    ctx.drawImage(source, 0, 0, dstW, dstH);

    if (source && typeof source.close === 'function') {
      source.close();
    }

    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    const prefix = 'data:image/jpeg;base64,';
    const base64 = dataUrl.startsWith(prefix) ? dataUrl.slice(prefix.length) : dataUrl.split(',')[1];
    const kb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));

    return { base64, dataUrl, mimeType: 'image/jpeg', width: dstW, height: dstH, kb };
  }

  function updateAnalyzeBtnText() {
    if (isAnalyzing) return;
    if (currentPhotos.length > 1) {
      el.btnAnalyze.innerHTML = `✨ 一次分析 ${currentPhotos.length} 張照片熱量`;
    } else {
      el.btnAnalyze.innerHTML = '✨ 開始 AI 分析熱量';
    }
  }

  function renderPhotoQueue() {
    if (!el.previewWrap || !el.previewGrid) return;
    if (currentPhotos.length === 0) {
      el.previewWrap.hidden = true;
      el.previewGrid.innerHTML = '';
      el.photoMeta.textContent = '';
      el.dropzone.classList.remove('has-photo');
      updateAnalyzeBtnText();
      return;
    }

    el.previewWrap.hidden = false;
    el.dropzone.classList.add('has-photo');
    el.previewGrid.innerHTML = '';
    let totalKb = 0;

    currentPhotos.forEach((photo, idx) => {
      totalKb += photo.kb;
      const card = document.createElement('div');
      card.className = 'ai-thumb-card';

      const img = document.createElement('img');
      img.src = photo.dataUrl;
      img.alt = `食物照片 #${idx + 1}`;
      card.appendChild(img);

      const indexPill = document.createElement('span');
      indexPill.className = 'ai-thumb-idx';
      indexPill.textContent = `#${idx + 1}`;
      card.appendChild(indexPill);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'ai-thumb-del';
      delBtn.setAttribute('aria-label', `移除第 ${idx + 1} 張照片`);
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => removePhotoById(photo.id));
      card.appendChild(delBtn);

      const sizePill = document.createElement('span');
      sizePill.className = 'ai-thumb-size';
      sizePill.textContent = `${photo.kb} KB`;
      card.appendChild(sizePill);

      el.previewGrid.appendChild(card);
    });

    el.photoMeta.textContent = `已選 ${currentPhotos.length} 張照片（上限 ${MAX_PHOTOS} 張）· 共 ${totalKb} KB`;
    updateAnalyzeBtnText();
  }

  function removePhotoById(id) {
    currentPhotos = currentPhotos.filter((p) => p.id !== id);
    renderPhotoQueue();
  }

  function clearAllPhotos() {
    currentPhotos = [];
    renderPhotoQueue();
  }

  async function handleSelectedFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && f.type && f.type.startsWith('image/'));
    if (files.length === 0) return;
    showError('');

    const slotsLeft = MAX_PHOTOS - currentPhotos.length;
    if (slotsLeft <= 0) {
      notify('已達照片上限', `一次最多可批量上傳 ${MAX_PHOTOS} 張照片，請先移除部分照片。`, 'error');
      el.cameraInput.value = '';
      el.galleryInput.value = '';
      return;
    }

    const toProcess = files.slice(0, slotsLeft);
    if (files.length > slotsLeft) {
      notify('部分照片略過', `一次最多 ${MAX_PHOTOS} 張，已幫你加入前 ${slotsLeft} 張。`);
    }

    let added = 0;
    try {
      for (const file of toProcess) {
        const compressed = await compressImageFile(file);
        currentPhotos.push({
          id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          ...compressed,
        });
        added += 1;
      }
      renderPhotoQueue();
      if (added > 1) {
        notify(`已加入 ${added} 張照片`, `目前共 ${currentPhotos.length} 張，可一次送出分析。`);
      }
    } catch (err) {
      showError(err.message || '圖片處理失敗');
      notify('圖片處理失敗', err.message || '', 'error');
    } finally {
      el.cameraInput.value = '';
      el.galleryInput.value = '';
    }
  }

  /* ============================================================
   * Gemini Interactions API (v1) Request & Parsing
   * ============================================================ */
  function buildPromptText(hintText) {
    const photoCount = currentPhotos.length;
    const lines = [];
    if (photoCount > 1) {
      lines.push(
        `這裡共有 ${photoCount} 張食物照片（可能是不同餐盤或同一餐點的不同角度）。請綜合分析全部照片中的餐點、拆解每一項食材，避免重複計算明顯相同的同一道菜，並給出總熱量與三大營養素（蛋白質、碳水、脂肪）。`
      );
    } else {
      lines.push('請分析這份餐點的熱量與三大營養素（蛋白質、碳水、脂肪），並拆解各品項。');
    }

    if (photoCount > 0 && hintText) {
      lines.push(`使用者補充說明：${hintText}`);
    } else if (photoCount === 0 && hintText) {
      lines.push(`使用者餐點文字描述：${hintText}`);
    }

    if (window.BirthdayCutMealPlanner && typeof window.BirthdayCutMealPlanner.getTodayContext === 'function') {
      const ctx = window.BirthdayCutMealPlanner.getTodayContext();
      if (ctx) {
        lines.push(
          `今日減重情境：${ctx.isTrain ? '重訓日' : '休息日'}、${ctx.isOvertime ? '加班' : '準時下班'}、用餐地點「${ctx.modeLabel}」。今日目標 ${ctx.calorieTarget.min}–${ctx.calorieTarget.max} kcal、蛋白質 ${ctx.proteinTarget.min}–${ctx.proteinTarget.max} g。目前餐單已安排 ${ctx.selectedKcal} kcal、蛋白質 ${ctx.selectedProtein} g。請在 advice 中簡短提醒這餐加入後是否合適。`
        );
      }
    }

    return lines.join('\n');
  }

  function extractInteractionText(json) {
    if (json && Array.isArray(json.steps)) {
      const parts = [];
      for (let i = json.steps.length - 1; i >= 0; i -= 1) {
        const step = json.steps[i];
        if (step && step.type === 'model_output' && Array.isArray(step.content)) {
          const stepTexts = step.content
            .filter((item) => item && item.type === 'text' && typeof item.text === 'string')
            .map((item) => item.text);
          if (stepTexts.length > 0) {
            parts.unshift(...stepTexts);
          }
        } else if (parts.length > 0) {
          break;
        }
      }
      if (parts.length > 0) return parts.join('\n');
    }
    if (json && typeof json.output_text === 'string' && json.output_text.trim()) {
      return json.output_text;
    }
    return '';
  }

  function parseStructuredResult(rawText) {
    let cleaned = String(rawText || '').trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('AI 回傳格式異常，請重試。');
    }
    const toInt = (v) => Math.max(0, Math.round(Number(v) || 0));
    const items = Array.isArray(parsed.items)
      ? parsed.items.map((it) => ({
          name: String(it?.name || '未知品項').slice(0, 60),
          portion: String(it?.portion || '1 份').slice(0, 40),
          kcal: toInt(it?.kcal),
          protein: toInt(it?.protein),
          carbs: toInt(it?.carbs),
          fat: toInt(it?.fat),
        }))
      : [];

    const conf = CONFIDENCE_LABELS[parsed.confidence] ? parsed.confidence : 'medium';

    return {
      meal_title: String(parsed.meal_title || 'AI 辨識餐點').slice(0, 40),
      total_kcal: toInt(parsed.total_kcal),
      total_protein: toInt(parsed.total_protein),
      total_carbs: toInt(parsed.total_carbs),
      total_fat: toInt(parsed.total_fat),
      confidence: conf,
      items,
      advice: String(parsed.advice || '').slice(0, 300),
    };
  }

  function getDefaultMealSlot() {
    const hour = new Date().getHours();
    if (hour < 15) return 'lunch';
    if (hour < 17) return 'snack';
    return 'dinner';
  }

  async function analyzeMeal() {
    if (isAnalyzing) return;
    showError('');

    if (!cfg.apiKey) {
      el.settingsPanel.hidden = false;
      el.apiKeyInput.focus();
      const msg = '請先設定 Gemini API Key（僅保存在本機瀏覽器）。';
      showError(msg);
      notify('請先設定 Gemini API Key', '已為你展開上方 API 設定區。', 'error');
      return;
    }

    const hintText = el.hintInput.value.trim();
    if (currentPhotos.length === 0 && !hintText) {
      const msg = '請先拍照／批量上傳食物照片，或輸入文字餐點描述。';
      showError(msg);
      notify('缺少餐點資訊', msg, 'error');
      return;
    }

    isAnalyzing = true;
    el.btnAnalyze.disabled = true;
    el.btnAnalyze.classList.add('is-loading');
    const loadingText = currentPhotos.length > 1
      ? `Gemini 批量分析 ${currentPhotos.length} 張中...`
      : 'Gemini 分析中...';
    el.btnAnalyze.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${loadingText}</span>`;

    const inputParts = [];
    currentPhotos.forEach((photo) => {
      inputParts.push({
        type: 'image',
        mime_type: photo.mimeType,
        data: photo.base64,
      });
    });
    inputParts.push({
      type: 'text',
      text: buildPromptText(hintText),
    });

    const payload = {
      model: cfg.model || DEFAULT_MODEL,
      store: false,
      system_instruction: SYSTEM_INSTRUCTION,
      input: inputParts,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
    };

    try {
      const resp = await fetch(INTERACTIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cfg.apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        let errDetail = '';
        try {
          const errJson = await resp.json();
          errDetail = errJson?.error?.message || '';
        } catch (_) {
          // Ignore
        }
        if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
          throw new Error(`API Key 無效或無權限（HTTP ${resp.status}），請檢查 Google AI Studio 金鑰。${errDetail ? ` ${errDetail}` : ''}`);
        }
        if (resp.status === 429) {
          throw new Error('請求過於頻繁或免費額度已滿（HTTP 429），請稍後再試。');
        }
        throw new Error(`Gemini API 錯誤（HTTP ${resp.status}）${errDetail ? `：${errDetail}` : ''}`);
      }

      const json = await resp.json();
      const text = extractInteractionText(json);
      if (!text) {
        throw new Error('未收到有效分析內容，請更換清楚一點的照片再試。');
      }

      const result = parseStructuredResult(text);
      lastResult = result;
      renderResult(result);
      notify('AI 熱量估算完成', `${result.meal_title}：約 ${result.total_kcal} kcal / 蛋白質 ${result.total_protein}g`);
    } catch (err) {
      let message = err && err.message ? err.message : '分析失敗，請稍後再試。';
      if (err && err.name === 'TypeError' && /fetch/i.test(message)) {
        message = '無法連線至 Gemini API，請確認網路狀態或稍後再試。';
      }
      showError(message);
      notify('AI 分析失敗', message, 'error');
    } finally {
      isAnalyzing = false;
      el.btnAnalyze.disabled = false;
      el.btnAnalyze.classList.remove('is-loading');
      updateAnalyzeBtnText();
    }
  }

  /* ============================================================
   * Render Result & Integrations
   * ============================================================ */
  function recalcCheckedTotals() {
    if (!lastResult || !Array.isArray(lastResult.items) || lastResult.items.length === 0) return;
    let sumKcal = 0;
    let sumP = 0;
    let sumC = 0;
    let sumF = 0;
    lastResult.items.forEach((item, idx) => {
      if (itemChecks[idx] === false) return;
      sumKcal += item.kcal;
      sumP += item.protein;
      sumC += item.carbs;
      sumF += item.fat;
    });
    el.macroKcal.textContent = String(sumKcal);
    el.macroProtein.textContent = `${sumP}g`;
    el.macroCarbs.textContent = `${sumC}g`;
    el.macroFat.textContent = `${sumF}g`;
    el.addKcal.value = String(sumKcal);
    el.addProtein.value = String(sumP);
  }

  function renderResult(res) {
    el.resultCard.hidden = false;
    el.resultTitle.textContent = res.meal_title;

    const confMeta = CONFIDENCE_LABELS[res.confidence] || CONFIDENCE_LABELS.medium;
    el.resultConfidence.textContent = confMeta.text;
    el.resultConfidence.className = `badge ${confMeta.cls}`;

    el.macroKcal.textContent = String(res.total_kcal);
    el.macroProtein.textContent = `${res.total_protein}g`;
    el.macroCarbs.textContent = `${res.total_carbs}g`;
    el.macroFat.textContent = `${res.total_fat}g`;

    itemChecks = res.items.map(() => true);
    el.itemsList.innerHTML = '';
    res.items.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'ai-item-row';

      const left = document.createElement('label');
      left.className = 'ai-item-left ai-item-check-label';

      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.className = 'ai-item-checkbox';
      chk.checked = true;
      chk.addEventListener('change', () => {
        itemChecks[idx] = chk.checked;
        li.classList.toggle('is-unchecked', !chk.checked);
        recalcCheckedTotals();
      });

      const textWrap = document.createElement('span');
      textWrap.className = 'ai-item-text-wrap';
      const nameEl = document.createElement('span');
      nameEl.className = 'ai-item-name';
      nameEl.textContent = item.name;
      const portionEl = document.createElement('span');
      portionEl.className = 'ai-item-portion';
      portionEl.textContent = item.portion;
      textWrap.append(nameEl, portionEl);

      left.append(chk, textWrap);

      const right = document.createElement('div');
      right.className = 'ai-item-right';
      const kEl = document.createElement('span');
      kEl.className = 'macro-tag tag-kcal';
      kEl.textContent = `${item.kcal} kcal`;
      const mEl = document.createElement('span');
      mEl.className = 'ai-item-macros';
      mEl.textContent = `P${item.protein} C${item.carbs} F${item.fat}`;
      right.append(kEl, mEl);

      li.append(left, right);
      el.itemsList.appendChild(li);
    });

    el.adviceBox.textContent = res.advice || '建議確認蛋白質攝取量是否達標。';
    el.addSlot.value = getDefaultMealSlot();
    el.addName.value = res.meal_title;
    el.addKcal.value = String(res.total_kcal);
    el.addProtein.value = String(res.total_protein);
  }

  function addResultToMealPlan() {
    const name = el.addName.value.trim();
    const slot = el.addSlot.value || 'lunch';
    const kcal = Math.max(0, Math.round(Number(el.addKcal.value) || 0));
    const protein = Math.max(0, Math.round(Number(el.addProtein.value) || 0));

    if (!name) {
      notify('請輸入餐點名稱', '', 'error');
      return;
    }

    const carbs = lastResult ? lastResult.total_carbs : 0;
    const fat = lastResult ? lastResult.total_fat : 0;
    const desc = lastResult
      ? `AI 辨識 · C${carbs}g / F${fat}g`
      : 'AI 辨識加入餐點';

    if (window.BirthdayCutMealPlanner && typeof window.BirthdayCutMealPlanner.addExternalMeal === 'function') {
      window.BirthdayCutMealPlanner.addExternalMeal({ slot, name, desc, kcal, protein });
    } else {
      notify('無法加入餐單', '找不到今日飲食決策模組。', 'error');
    }
  }

  function writeResultToCheckinNote() {
    const name = el.addName.value.trim() || (lastResult ? lastResult.meal_title : 'AI 辨識餐點');
    const kcal = Math.max(0, Math.round(Number(el.addKcal.value) || 0));
    const protein = Math.max(0, Math.round(Number(el.addProtein.value) || 0));
    const slotMap = { lunch: '午', snack: '補', dinner: '晚' };
    const slotLabel = slotMap[el.addSlot.value] || '餐';
    const summary = `【AI・${slotLabel}】${name} (${kcal}kcal, P${protein}g)`;

    if (window.BirthdayCutApp && typeof window.BirthdayCutApp.applyMealNoteToToday === 'function') {
      window.BirthdayCutApp.applyMealNoteToToday(summary, { kcal, protein });
    }
  }

  /* ============================================================
   * Event Binding
   * ============================================================ */
  function bindEvents() {
    if (el.btnHeaderKey) {
      el.btnHeaderKey.addEventListener('click', () => {
        el.settingsPanel.hidden = false;
        el.section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.section.classList.remove('pulse-highlight');
        void el.section.offsetWidth;
        el.section.classList.add('pulse-highlight');
        setTimeout(() => el.apiKeyInput.focus(), 250);
      });
    }

    el.btnSettings.addEventListener('click', () => {
      el.settingsPanel.hidden = !el.settingsPanel.hidden;
      if (!el.settingsPanel.hidden) {
        el.apiKeyInput.focus();
      }
    });

    el.btnToggleKeyVis.addEventListener('click', () => {
      const isPwd = el.apiKeyInput.type === 'password';
      el.apiKeyInput.type = isPwd ? 'text' : 'password';
      el.btnToggleKeyVis.textContent = isPwd ? '隱藏' : '顯示';
    });

    el.btnSaveCfg.addEventListener('click', () => {
      const key = el.apiKeyInput.value.trim();
      const model = el.modelSelect.value || DEFAULT_MODEL;
      saveConfig({ apiKey: key, model });
      if (key) {
        el.settingsPanel.hidden = true;
        showError('');
        notify('Gemini 設定已儲存', `模型：${MODEL_LABELS[model] || model}`);
      } else {
        notify('已儲存模型設定', '尚未填入 API Key。');
      }
    });

    el.btnClearCfg.addEventListener('click', clearConfig);

    el.btnCamera.addEventListener('click', () => el.cameraInput.click());
    el.btnGallery.addEventListener('click', () => el.galleryInput.click());
    el.cameraInput.addEventListener('change', (e) => handleSelectedFiles(e.target.files));
    el.galleryInput.addEventListener('change', (e) => handleSelectedFiles(e.target.files));
    if (el.btnClearPhotos) el.btnClearPhotos.addEventListener('click', clearAllPhotos);

    // Drag & Drop support (multi-file!)
    ['dragenter', 'dragover'].forEach((evt) => {
      el.dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        el.dropzone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      el.dropzone.addEventListener(evt, (e) => {
        e.preventDefault();
        el.dropzone.classList.remove('is-dragover');
      });
    });
    el.dropzone.addEventListener('drop', (e) => {
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) handleSelectedFiles(files);
    });

    // Clipboard paste image support inside AI section
    el.section.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles = [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        handleSelectedFiles(imageFiles);
      }
    });

    el.btnAnalyze.addEventListener('click', analyzeMeal);
    el.btnAddMeal.addEventListener('click', addResultToMealPlan);
    el.btnWriteNote.addEventListener('click', writeResultToCheckinNote);
  }

  /* ============================================================
   * Init
   * ============================================================ */
  function init() {
    cacheDom();
    if (!el.section) return;
    cfg = loadConfig();
    renderConfigStatus();
    if (!cfg.apiKey) {
      el.settingsPanel.hidden = false;
    }
    bindEvents();
  }

  window.BirthdayCutAI = { init };
})();
