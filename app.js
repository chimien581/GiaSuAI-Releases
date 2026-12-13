(() => {
  'use strict';

  const GAS_URL = 'https://script.google.com/macros/s/AKfycbz6oBJhO8dbYnL9UU63ZBso8TdZOw0peSg0gqtN6P4WnQVfh8IG8gpgorx8DedXl8tRiw/exec';
  const STORAGE_KEY = 'ai_giasu_multi_v1';
  const DEFAULT_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
    'gemini-3.5-flash',
    'gemini-3.0-flash',
    'gemini-2.5-flash-lite'
  ];

  const TEXTBOOK_SERIES = ['Kết nối tri thức', 'Chân trời sáng tạo', 'Cánh diều'];

  const SUBJECTS = [
    { code: 'TOAN_TH', name: 'Toán', grades: [1, 2, 3, 4, 5], icon: '🧮' },
    { code: 'TIENG_VIET', name: 'Tiếng Việt', grades: [1, 2, 3, 4, 5], icon: '📖' },
    { code: 'TIENG_ANH_TH', name: 'Tiếng Anh', grades: [3, 4, 5], icon: '🌐' },
    { code: 'DAO_DUC', name: 'Đạo đức', grades: [1, 2, 3, 4, 5], icon: '💛' },
    { code: 'TNXH', name: 'Tự nhiên & Xã hội', grades: [1, 2, 3], icon: '🌿' },
    { code: 'KHOA_HOC', name: 'Khoa học', grades: [4, 5], icon: '🔬' },
    { code: 'LS_DL_TH', name: 'Lịch sử & Địa lí', grades: [4, 5], icon: '🗺️' },
    { code: 'TIN_CN_TH', name: 'Tin học & Công nghệ', grades: [3, 4, 5], icon: '💻' },

    { code: 'TOAN_THCS', name: 'Toán', grades: [6, 7, 8, 9], icon: '🧮' },
    { code: 'NGU_VAN_THCS', name: 'Ngữ văn', grades: [6, 7, 8, 9], icon: '✍️' },
    { code: 'TIENG_ANH_THCS', name: 'Tiếng Anh', grades: [6, 7, 8, 9], icon: '🌐' },
    { code: 'KHTN', name: 'Khoa học tự nhiên', grades: [6, 7, 8, 9], icon: '⚗️' },
    { code: 'LS_DL_THCS', name: 'Lịch sử & Địa lí', grades: [6, 7, 8, 9], icon: '🧭' },
    { code: 'GDCD', name: 'Giáo dục công dân', grades: [6, 7, 8, 9], icon: '⚖️' },
    { code: 'TIN_HOC_THCS', name: 'Tin học', grades: [6, 7, 8, 9], icon: '💻' },
    { code: 'CONG_NGHE_THCS', name: 'Công nghệ', grades: [6, 7, 8, 9], icon: '⚙️' },

    { code: 'TOAN_THPT', name: 'Toán', grades: [10, 11, 12], icon: '📐' },
    { code: 'NGU_VAN_THPT', name: 'Ngữ văn', grades: [10, 11, 12], icon: '✍️' },
    { code: 'TIENG_ANH_THPT', name: 'Ngoại ngữ', grades: [10, 11, 12], icon: '🌐' },
    { code: 'LICH_SU_THPT', name: 'Lịch sử', grades: [10, 11, 12], icon: '🏛️' },
    { code: 'DIA_LI_THPT', name: 'Địa lí', grades: [10, 11, 12], icon: '🌍' },
    { code: 'VAT_LI_THPT', name: 'Vật lí', grades: [10, 11, 12], icon: '⚡' },
    { code: 'HOA_HOC_THPT', name: 'Hóa học', grades: [10, 11, 12], icon: '🧪' },
    { code: 'SINH_HOC_THPT', name: 'Sinh học', grades: [10, 11, 12], icon: '🧬' },
    { code: 'GDKTPL', name: 'GD Kinh tế & Pháp luật', grades: [10, 11, 12], icon: '⚖️' },
    { code: 'TIN_HOC_THPT', name: 'Tin học', grades: [10, 11, 12], icon: '💻' },
    { code: 'CONG_NGHE_THPT', name: 'Công nghệ', grades: [10, 11, 12], icon: '🔧' }
  ];

  function loadPersisted() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function savePersisted() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        user: state.user,
        remember: state.remember,
        apiKey: state.apiKey,
        sheetApiKeys: state.sheetApiKeys,
        modelName: state.modelName,
        autoFallback: state.autoFallback,
        grade: state.grade,
        subjectCode: state.subjectCode,
        series: state.series,
        englishAccent: state.englishAccent,
        history: state.history
      }));
    } catch {}
  }

  const saved = loadPersisted();
  const exhaustedModels = new Set();

  const state = {
    user: saved.remember !== false ? (saved.user || null) : null,
    remember: saved.remember !== false,
    authTab: 'login',
    authLoading: false,
    authMsg: '',
    authError: false,

    apiKey: saved.apiKey || '',
    sheetApiKeys: Array.isArray(saved.sheetApiKeys) ? saved.sheetApiKeys : [],
    modelName: saved.modelName || DEFAULT_MODELS[0],
    availableModels: [...DEFAULT_MODELS],
    autoFallback: saved.autoFallback !== false,
    englishAccent: saved.englishAccent || 'en-US',

    grade: saved.grade || 5,
    subjectCode: saved.subjectCode || 'TOAN_TH',
    series: saved.series || TEXTBOOK_SERIES[0],
    lesson: '',
    problemText: '',
    imageDataUrl: null,
    imageBase64: null,
    imageMime: null,

    isExtractingOcr: false,
    isSolving: false,
    solveError: '',
    solveResult: null,
    history: Array.isArray(saved.history) ? saved.history : [],

    modal: null, // 'settings' | 'history' | 'chat' | 'theory'
    historyFilter: 'all',
    historyQuery: '',

    chatMessages: [],
    chatAutoMode: true,
    chatSelectedModel: DEFAULT_MODELS[0],
    chatLoading: false,
    chatError: '',
    chatImageDataUrl: null,
    chatImageBase64: null,
    chatImageMime: null,
    chatShowSettings: false,
    chatModelMsg: '',
    isRefreshingModels: false,
    isSpeaking: false,
    sloganToggle: false
  };

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  setInterval(() => {
    state.sloganToggle = !state.sloganToggle;
    const badge = document.getElementById('bottom-wave-text');
    if (badge) {
      badge.innerHTML = state.sloganToggle
        ? '© Nguyễn Chí Miền<br>Chúc các em học tốt!'
        : 'AI đồng hành<br>cùng con học tốt!';
    }
  }, 6000);

  function subjectsForGrade(grade) {
    return SUBJECTS.filter((s) => s.grades.includes(grade));
  }

  function currentSubject() {
    const list = subjectsForGrade(state.grade);
    return list.find((s) => s.code === state.subjectCode) || list[0];
  }

  function levelLabel(grade) {
    if (grade <= 5) return 'Tiểu học';
    if (grade <= 9) return 'THCS';
    return 'THPT';
  }

  function describeModel(id) {
    const l = id.toLowerCase();
    if (l.includes('pro') || l.includes('thinking')) return { smart: true, score: 100, desc: 'Thông minh cao • Suy luận sâu & bài khó' };
    if (l.includes('3.8-flash')) return { smart: true, score: 95, desc: 'Thông minh • Cân bằng tốc độ & phân tích sâu' };
    if (l.includes('3.5-flash') && !l.includes('lite')) return { smart: true, score: 88, desc: 'Thông minh • Đọc ảnh & giải chi tiết đa môn' };
    if (l.includes('flash-lite')) return { smart: false, score: 45, desc: 'Siêu nhanh, nhẹ • Hỏi đáp cơ bản, tiết kiệm quota' };
    if (l.includes('flash')) return { smart: true, score: 80, desc: 'Thông minh • Xử lý tốt câu hỏi phức tạp' };
    if (l.includes('gemma')) return { smart: false, score: 55, desc: 'Miễn phí ổn định • Trò chuyện văn bản nhanh' };
    return { smart: false, score: 60, desc: 'Mode hỗ trợ hỏi đáp tổng hợp' };
  }

  function selectAutoChatModel(prompt, hasImage) {
    const pool = state.availableModels.filter((m) => !exhaustedModels.has(m));
    const list = pool.length ? pool : DEFAULT_MODELS;
    const lower = (prompt || '').toLowerCase();
    const complexKw = ['chứng minh', 'phân tích', 'so sánh', 'giải thích', 'lập trình', 'code', 'tại sao', 'phương trình', 'đạo hàm', 'tích phân', 'hình học', 'ngữ pháp', 'ielts', 'dịch'];
    const isComplex = hasImage || lower.length >= 110 || complexKw.some((k) => lower.includes(k));
    const sorted = [...list].sort((a, b) => describeModel(b).score - describeModel(a).score);
    return isComplex ? sorted[0] : sorted[sorted.length - 1];
  }

  function toCleanEditableMathText(raw) {
    if (!raw) return '';
    let s = String(raw)
      .replace(/\$\$/g, ' ')
      .replace(/\$/g, '')
      .replace(/\\\(|\\\)|\\\[|\\\]/g, '')
      .replace(/\\(?:left|right|big|Big|displaystyle|textstyle)\b/g, '');
    for (let i = 0; i < 3; i++) {
      s = s.replace(/\\?(?:text|mathrm|mathbf|textbf|textit|operatorname|mbox)\s*\{([^{}]*)\}/g, '$1');
      s = s.replace(/\\(?:d|t)?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    }
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\approx\b|(?<![a-zA-Z])approx(?![a-zA-Z])/g, '≈')
      .replace(/\\times\b|(?<![a-zA-Z])times(?![a-zA-Z])/g, '×')
      .replace(/\\cdot\b|(?<![a-zA-Z])cdot(?![a-zA-Z])/g, '·')
      .replace(/\\div\b|(?<![a-zA-Z])div(?![a-zA-Z])/g, '÷')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\pm\b/g, '±')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\angle\b/g, '∠')
      .replace(/\\triangle\b/g, '△')
      .replace(/\\perp\b/g, '⊥')
      .replace(/\\parallel\b/g, '∥')
      .replace(/\\circ\b/g, '°')
      .replace(/\^\{2\}|\^2(?![0-9])/g, '²')
      .replace(/\^\{3\}|\^3(?![0-9])/g, '³')
      .replace(/[{}]/g, '');
    return s.trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatRichHtml(text) {
    return escapeHtml(text).replace(/\n/g, '<br/>');
  }

  function renderMathInContainer(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false
      });
    } catch {}
  }

  async function callGas(payload) {
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Lỗi máy chủ tài khoản.');
    return data;
  }

  async function loadFreeApiKeysFromSheet(force = false) {
    if (!force && state.apiKey && state.sheetApiKeys.length > 0) return;
    try {
      const data = await callGas({ action: 'getApiKeys' });
      const keys = Array.isArray(data.keys) ? data.keys.filter(Boolean) : [];
      if (keys.length > 0) {
        state.sheetApiKeys = keys;
        if (!state.apiKey) state.apiKey = keys[0];
        savePersisted();
        render();
      }
    } catch {}
  }

  async function fetchGeminiModels(includePro = false) {
    if (!state.apiKey.trim()) return [];
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(state.apiKey.trim())}`);
    if (!res.ok) return [];
    const json = await res.json();
    const list = (json.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => (m.name || '').replace(/^models\//, ''))
      .filter((name) => {
        const l = name.toLowerCase();
        const family = l.includes('flash') || l.includes('gemma') || (includePro && l.includes('gemini'));
        const excluded = (!includePro && l.includes('-pro')) ||
          ['ultra', 'embedding', 'tts', 'image', 'audio', 'live', 'robotics', 'computer-use', 'customtools'].some((x) => l.includes(x));
        return family && !excluded;
      });
    return [...new Set(list)];
  }

  async function callGeminiWithFallback({ preferredModel, systemInstruction, contents, jsonMode = false }) {
    if (!state.apiKey.trim()) throw new Error('Chưa có Gemini API Key. Vui lòng vào Cài đặt để chọn key miễn phí hoặc nhập key.');
    const pool = state.autoFallback
      ? [...new Set([preferredModel, ...state.availableModels, ...DEFAULT_MODELS])].filter((m) => !exhaustedModels.has(m))
      : [preferredModel];
    const errors = [];

    for (const model of pool) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(state.apiKey.trim())}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: jsonMode ? { temperature: 0.2, responseMimeType: 'application/json' } : { temperature: 0.6 }
          })
        });
        const data = await res.json();
        if (!res.ok) {
          const msg = data?.error?.message || `HTTP ${res.status}`;
          if (res.status === 429 || /quota|exhausted|rate limit/i.test(msg)) {
            exhaustedModels.add(model);
          }
          if (res.status === 401 || /api key/i.test(msg)) {
            throw new Error(msg);
          }
          errors.push(`${model}: ${msg}`);
          continue;
        }
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (!text) {
          errors.push(`${model}: Phản hồi trống`);
          continue;
        }
        return { text, modelUsed: model };
      } catch (e) {
        errors.push(`${model}: ${e.message}`);
      }
    }
    throw new Error('Các mode Gemini đều gặp lỗi:\n' + errors.join('\n'));
  }

  function detectLangForSpeech(text) {
    if (/[\u3040-\u30FF]/.test(text)) return 'ja-JP';
    if (/[\uAC00-\uD7AF]/.test(text)) return 'ko-KR';
    if (/[\u4E00-\u9FFF]/.test(text)) return 'zh-CN';
    if (/[\u0400-\u04FF]/.test(text)) return 'ru-RU';
    if (/[\u0E00-\u0E7F]/.test(text)) return 'th-TH';
    if (!/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)) {
      if (/\b(bonjour|merci|français)\b/i.test(text)) return 'fr-FR';
      if (/\b(danke|bitte|guten|deutsch)\b/i.test(text)) return 'de-DE';
      if (/\b(hola|gracias|español)\b/i.test(text)) return 'es-ES';
      if (/[a-zA-Z]{3,}/.test(text)) return state.englishAccent;
    }
    return 'vi-VN';
  }

  function toggleSpeak(text) {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      state.isSpeaking = false;
      render();
      return;
    }
    const clean = toCleanEditableMathText(text);
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = detectLangForSpeech(clean);
    u.rate = 0.95;
    u.onend = () => { state.isSpeaking = false; render(); };
    u.onerror = () => { state.isSpeaking = false; render(); };
    state.isSpeaking = true;
    window.speechSynthesis.speak(u);
    render();
  }

  async function handleImageFile(file, target) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      if (target === 'chat') {
        state.chatImageDataUrl = dataUrl;
        state.chatImageBase64 = base64;
        state.chatImageMime = file.type || 'image/jpeg';
      } else {
        state.imageDataUrl = dataUrl;
        state.imageBase64 = base64;
        state.imageMime = file.type || 'image/jpeg';
      }
      render();
    };
    reader.readAsDataURL(file);
  }

  async function runOcr() {
    if (!state.imageBase64) return;
    state.isExtractingOcr = true;
    state.solveError = '';
    render();
    try {
      const subj = currentSubject().name;
      const resp = await callGeminiWithFallback({
        preferredModel: state.modelName,
        systemInstruction: `Bạn là công cụ OCR học liệu tiếng Việt môn ${subj}. Trích xuất chính xác đề bài trong ảnh bằng ký hiệu toán học chuẩn Unicode (≈, ×, ÷, ≤, ≥, ≠, ±, √, ², ³, π, °, phân số a/b). KHÔNG dùng $...$, \\text{...}, \\approx, \\left, \\right. Trả về JSON {"ocrText":"..."}`,
        contents: [{
          role: 'user',
          parts: [
            { text: 'Trích xuất đề bài từ ảnh này:' },
            { inline_data: { mime_type: state.imageMime || 'image/jpeg', data: state.imageBase64 } }
          ]
        }],
        jsonMode: true
      });
      const parsed = JSON.parse(resp.text.replace(/^```json|```$/g, '').trim());
      state.problemText = toCleanEditableMathText(parsed.ocrText || '');
    } catch (e) {
      state.solveError = e.message;
    } finally {
      state.isExtractingOcr = false;
      render();
    }
  }

  async function runSolve() {
    if (!state.problemText.trim() && !state.imageBase64) {
      state.solveError = 'Vui lòng nhập đề bài hoặc đính kèm ảnh bài tập.';
      render();
      return;
    }
    state.isSolving = true;
    state.solveError = '';
    state.solveResult = null;
    render();

    const subj = currentSubject();
    const isStudent = state.user?.role === 3;
    const roleHint = isStudent
      ? 'Người dùng là HỌC SINH: chỉ trình bày phương pháp, kiến thức cần nhớ và hướng dẫn chi tiết từng bước để học sinh tự làm, không giải hộ đáp án cuối cùng.'
      : 'Người dùng là GIÁO VIÊN/ADMIN: trình bày đầy đủ lời giải chi tiết, đáp số, và các cách giải hợp lệ (nếu có).';

    try {
      const parts = [{
        text: `Lớp: ${state.grade} (${levelLabel(state.grade)})\nMôn: ${subj.name}\nBộ SGK: ${state.series}\nBài đang học: ${state.lesson || 'Chưa chỉ định'}\nĐề bài: ${state.problemText || '(Xem ảnh đính kèm)'}`
      }];
      if (state.imageBase64) {
        parts.push({ inline_data: { mime_type: state.imageMime || 'image/jpeg', data: state.imageBase64 } });
      }

      const resp = await callGeminiWithFallback({
        preferredModel: state.modelName,
        systemInstruction: `Bạn là AI Gia Sư 1–12 chuẩn SGK Việt Nam (${state.series}).
CRITICAL RULE – KHÓA KIẾN THỨC LỚP ${state.grade}:
- CHỈ được sử dụng kiến thức, công thức, định lý, phương pháp đã học từ Lớp 1 đến Lớp ${state.grade}. Tuyệt đối KHÔNG vượt cấp.
- Nếu bài toán đòi hỏi kiến thức lớp ${state.grade + 1} trở lên, đặt "outOfGradeScope": true và thông báo đúng chuẩn.
- ${roleHint}
- Khi viết công thức toán học, có thể dùng LaTeX chuẩn $...$ để hiển thị đẹp.
Trả về JSON:
{
  "outOfGradeScope": false,
  "analysis": "Phân tích đề bài",
  "requiredKnowledge": "Kiến thức cần nhớ",
  "methodUsed": "Tên phương pháp chuẩn SGK Lớp ${state.grade}",
  "steps": ["Bước 1: ...", "Bước 2: ..."],
  "finalConclusion": "Kết luận / Đáp số",
  "theorySummary": "Tóm tắt lý thuyết SGK cần ôn lại"
}`,
        contents: [{ role: 'user', parts }],
        jsonMode: true
      });

      const parsed = JSON.parse(resp.text.replace(/^```json|```$/g, '').trim());
      state.solveResult = { ...parsed, modelUsed: resp.modelUsed, grade: state.grade, subject: subj.name };
      state.history.unshift({
        id: Date.now(),
        grade: state.grade,
        subject: subj.name,
        problem: state.problemText || '[Ảnh bài tập]',
        result: state.solveResult,
        saved: false,
        createdAt: new Date().toLocaleString('vi-VN')
      });
      state.history = state.history.slice(0, 50);
      savePersisted();
    } catch (e) {
      state.solveError = e.message;
    } finally {
      state.isSolving = false;
      render();
    }
  }

  async function sendChat(promptText) {
    const prompt = (promptText || '').trim();
    if (!prompt && !state.chatImageBase64) return;
    if (state.chatLoading) return;

    const chosenModel = state.chatAutoMode
      ? selectAutoChatModel(prompt, !!state.chatImageBase64)
      : state.chatSelectedModel;

    state.chatMessages.push({
      id: Date.now(),
      isUser: true,
      text: prompt || 'Đã gửi 1 hình ảnh để hỏi trợ lý.',
      imageDataUrl: state.chatImageDataUrl
    });
    const historyContents = state.chatMessages.slice(-10).map((m) => ({
      role: m.isUser ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));
    if (state.chatImageBase64) {
      historyContents[historyContents.length - 1].parts.push({
        inline_data: { mime_type: state.chatImageMime || 'image/jpeg', data: state.chatImageBase64 }
      });
    }

    state.chatImageDataUrl = null;
    state.chatImageBase64 = null;
    state.chatImageMime = null;
    state.chatLoading = true;
    state.chatError = '';
    render();

    try {
      const resp = await callGeminiWithFallback({
        preferredModel: chosenModel,
        systemInstruction: `Bạn là Cô Trợ Lý AI Gia Sư thông minh, trung thực.
1. Trả lời ĐÚNG TRỌNG TÂM, súc tích, không lan man.
2. Điều gì chắc chắn thì khẳng định rõ; điều gì chưa chắc chắn hoặc thiếu căn cứ thì nói thẳng là chưa chắc chắn, tuyệt đối không suy đoán.
3. Với công thức toán, có thể dùng $...$ để hiển thị đẹp.`,
        contents: historyContents,
        jsonMode: false
      });
      state.chatMessages.push({
        id: Date.now() + 1,
        isUser: false,
        text: resp.text,
        modelUsed: resp.modelUsed
      });
    } catch (e) {
      state.chatError = e.message;
    } finally {
      state.chatLoading = false;
      render();
    }
  }

  function renderAuth() {
    const root = document.getElementById('app');
    root.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <div style="text-align:center;">
            <img src="./icon-512.png" class="brand-logo" style="width:76px;height:76px;border-radius:20px;" alt="Logo" />
            <h2 style="margin:10px 0 4px;color:#0D47A1;">AI Gia Sư 1–12</h2>
            <p style="margin:0;font-size:13px;color:#475569;">Hệ thống học tập đa nền tảng chuẩn SGK (iOS • macOS • Windows)</p>
          </div>
          <div class="chips-row" style="justify-content:center;">
            <button class="chip ${state.authTab === 'login' ? 'active-blue' : ''}" id="tab-login">Đăng nhập</button>
            <button class="chip ${state.authTab === 'register' ? 'active-blue' : ''}" id="tab-register">Đăng ký</button>
            <button class="chip ${state.authTab === 'forgot' ? 'active-blue' : ''}" id="tab-forgot">Quên mật khẩu</button>
          </div>
          ${state.authMsg ? `<div class="status-badge ${state.authError ? 'status-err' : 'status-ok'}">${escapeHtml(state.authMsg)}</div>` : ''}
          <form id="auth-form" style="display:flex;flex-direction:column;gap:10px;">
            <input class="input-field" id="auth-user" placeholder="${state.authTab === 'forgot' ? 'Tên đăng nhập hoặc Email' : 'Tên đăng nhập'}" required />
            ${state.authTab !== 'forgot' ? `<input class="input-field" id="auth-pass" type="password" placeholder="Mật khẩu" required />` : ''}
            ${state.authTab === 'register' ? `
              <input class="input-field" id="auth-email" type="email" placeholder="Email" required />
              <input class="input-field" id="auth-address" placeholder="Địa chỉ (Lớp / Trường)" />
              <select class="select-field" id="auth-role">
                <option value="Student">Đăng ký tài khoản Học sinh</option>
                <option value="Teacher">Đăng ký tài khoản Giáo viên / Phụ huynh</option>
              </select>
            ` : ''}
            ${state.authTab === 'login' ? `
              <label style="font-size:13px;display:flex;align-items:center;gap:6px;">
                <input type="checkbox" id="auth-remember" ${state.remember ? 'checked' : ''} /> Ghi nhớ đăng nhập
              </label>
            ` : ''}
            <button class="cta-gradient-btn" type="submit" ${state.authLoading ? 'disabled' : ''}>
              ${state.authLoading ? 'Đang kết nối...' : state.authTab === 'login' ? 'Đăng nhập' : state.authTab === 'register' ? 'Gửi đăng ký' : 'Gửi mật khẩu về Email'}
            </button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('tab-login').onclick = () => { state.authTab = 'login'; state.authMsg = ''; render(); };
    document.getElementById('tab-register').onclick = () => { state.authTab = 'register'; state.authMsg = ''; render(); };
    document.getElementById('tab-forgot').onclick = () => { state.authTab = 'forgot'; state.authMsg = ''; render(); };
    document.getElementById('auth-form').onsubmit = async (e) => {
      e.preventDefault();
      const user = document.getElementById('auth-user').value.trim();
      state.authLoading = true;
      state.authMsg = '';
      render();
      try {
        if (state.authTab === 'login') {
          const pass = document.getElementById('auth-pass').value;
          state.remember = document.getElementById('auth-remember').checked;
          const res = await callGas({ action: 'login', username: user, password: pass });
          if (res.user.role === 0) throw new Error('Tài khoản đang chờ Admin duyệt.');
          state.user = res.user;
          savePersisted();
          await loadFreeApiKeysFromSheet(false);
        } else if (state.authTab === 'register') {
          const pass = document.getElementById('auth-pass').value;
          const email = document.getElementById('auth-email').value.trim();
          const addr = document.getElementById('auth-address').value.trim();
          const reqRole = document.getElementById('auth-role').value;
          const res = await callGas({ action: 'register', username: user, password: pass, email, schoolClass: addr, requestedRole: reqRole });
          state.authError = false;
          state.authMsg = res.message || 'Đăng ký thành công, vui lòng chờ Admin duyệt.';
        } else {
          const res = await callGas({ action: 'forgotPassword', identifier: user });
          state.authError = false;
          state.authMsg = res.message || 'Đã gửi mật khẩu về email đăng ký.';
        }
      } catch (err) {
        state.authError = true;
        state.authMsg = err.message;
      } finally {
        state.authLoading = false;
        render();
      }
    };
  }

  function renderModal() {
    if (!state.modal) return '';
    if (state.modal === 'settings') {
      const roleLabel = state.user?.role === 1 ? 'Admin' : state.user?.role === 2 ? 'Giáo viên / Phụ huynh' : 'Học sinh';
      return `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card">
            <div class="modal-header">
              <strong>⚙️ Cài đặt AI Gia Sư</strong>
              <button class="icon-circle-btn" id="close-modal">✕</button>
            </div>
            <div class="modal-body">
              <div class="step-card card-blue">
                <strong>👤 Tài khoản: ${escapeHtml(state.user?.username)} (${roleLabel})</strong>
                <span style="font-size:12px;color:#475569;">${escapeHtml(state.user?.email || '')}</span>
                <button class="outline-btn" id="btn-logout" style="color:#DC2626;border-color:#FCA5A5;">Đăng xuất</button>
              </div>
              <div class="step-card card-mint">
                <strong>🔑 Gemini API Key & Mode miễn phí</strong>
                ${state.sheetApiKeys.length ? `
                  <div class="chips-row">
                    ${state.sheetApiKeys.map((k, idx) => `
                      <button class="chip ${state.apiKey === k ? 'active-mint' : ''}" data-sheet-key="${escapeHtml(k)}">API Free ${idx + 1}</button>
                    `).join('')}
                  </div>
                ` : ''}
                <input class="input-field" id="set-apikey" value="${escapeHtml(state.apiKey)}" placeholder="Nhập hoặc chọn Gemini API Key..." />
                <select class="select-field" id="set-model">
                  ${state.availableModels.map((m) => `<option value="${escapeHtml(m)}" ${state.modelName === m ? 'selected' : ''}>${escapeHtml(m)}</option>`).join('')}
                </select>
                <label style="font-size:13px;display:flex;align-items:center;gap:6px;">
                  <input type="checkbox" id="set-fallback" ${state.autoFallback ? 'checked' : ''} /> Tự động chuyển mode khi lỗi / hết quota
                </label>
                <button class="outline-btn" id="btn-refresh-key">🔄 Tải lại danh sách API & Mode mới</button>
              </div>
              <div class="step-card card-lavender">
                <strong>🔗 Chia sẻ & Link tải cài đặt</strong>
                <span style="font-size:12px;color:#475569;">Gửi cho bạn bè, học sinh, phụ huynh cài đặt trên mọi thiết bị</span>
                ${[
                  ['🌐 Trang tải tất cả phiên bản', 'https://github.com/chimien581/GiaSuAI-Releases/releases/latest'],
                  ['🤖 Android (APK)', 'https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Giai-Toan-universal.apk'],
                  ['🍎 iPhone / iPad & Web', 'https://chimien581.github.io/GiaSuAI-Releases/'],
                  ['💻 macOS Apple Silicon', 'https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Gia-Su-macOS-AppleSilicon.dmg'],
                  ['💻 macOS Intel', 'https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Gia-Su-macOS-Intel.dmg'],
                  ['🪟 Windows (Setup)', 'https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Gia-Su-Windows-Setup.exe']
                ].map(([label, url]) => `
                  <div class="step-box" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:12.5px;font-weight:700;">${label}</div>
                      <div style="font-size:11px;color:#1565C0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${url.replace('https://', '')}</div>
                    </div>
                    <button class="outline-btn" data-copy-url="${url}" style="padding:5px 9px;font-size:11px;">📋 Copy</button>
                    <a class="outline-btn" href="${url}" target="_blank" rel="noopener" style="padding:5px 9px;font-size:11px;text-decoration:none;">⬇️</a>
                  </div>
                `).join('')}
                <button class="cta-gradient-btn" id="btn-share-all" style="padding:10px 14px;font-size:13px;">📤 Chia sẻ tất cả link cài đặt</button>
              </div>
            </div>
            <div class="modal-footer">
              <button class="outline-btn" id="close-modal-2" style="flex:1;">Đóng</button>
              <button class="cta-gradient-btn" id="save-settings" style="flex:1;">Lưu cài đặt</button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.modal === 'history') {
      const items = state.history.filter((it) => {
        const matchFilter = state.historyFilter === 'all' || it.saved;
        const q = state.historyQuery.toLowerCase();
        const matchQ = !q || it.problem.toLowerCase().includes(q) || it.subject.toLowerCase().includes(q);
        return matchFilter && matchQ;
      });
      return `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card">
            <div class="modal-header">
              <strong>📜 Bài tập đã lưu & Lịch sử</strong>
              <button class="icon-circle-btn" id="close-modal">✕</button>
            </div>
            <div class="modal-body">
              <input class="input-field" id="hist-search" value="${escapeHtml(state.historyQuery)}" placeholder="Tìm theo đề bài, môn học..." />
              <div class="chips-row">
                <button class="chip ${state.historyFilter === 'all' ? 'active-blue' : ''}" id="hist-all">Tất cả (${state.history.length})</button>
                <button class="chip ${state.historyFilter === 'saved' ? 'active-blue' : ''}" id="hist-saved">Đã lưu (${state.history.filter((x) => x.saved).length})</button>
              </div>
              ${items.length === 0 ? '<p style="text-align:center;color:#64748B;">Chưa có bài tập nào.</p>' : items.map((it) => `
                <div class="step-box" data-hist-id="${it.id}">
                  <div style="display:flex;justify-content:space-between;font-size:12px;color:#1565C0;font-weight:700;">
                    <span>Lớp ${it.grade} • ${escapeHtml(it.subject)}</span>
                    <span>${escapeHtml(it.createdAt)}</span>
                  </div>
                  <div style="margin:6px 0;font-size:13.5px;">${formatRichHtml(it.problem)}</div>
                  <div style="display:flex;gap:8px;">
                    <button class="outline-btn" data-open-hist="${it.id}">Xem lời giải</button>
                    <button class="outline-btn" data-toggle-save="${it.id}">${it.saved ? '★ Đã lưu' : '☆ Lưu bài'}</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <div class="modal-footer">
              <button class="cta-gradient-btn" id="close-modal-2">Đóng</button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.modal === 'chat') {
      const selectable = state.availableModels.filter((m) => !exhaustedModels.has(m));
      return `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card" style="height:88vh;">
            <div class="modal-header">
              <div>
                <strong>👩‍💼 Trợ lý Chat AI</strong>
                <div style="font-size:11px;opacity:0.9;">
                  ${state.chatAutoMode ? 'Auto thông minh • Tự chọn mode theo câu hỏi' : `Mode: ${escapeHtml(state.chatSelectedModel)}`}
                </div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="icon-circle-btn" id="chat-toggle-set" title="Chọn mode & giọng">🎛️</button>
                <button class="icon-circle-btn" id="chat-clear" title="Cuộc trò chuyện mới">🗑️</button>
                <button class="icon-circle-btn" id="close-modal">✕</button>
              </div>
            </div>
            <div class="modal-body" id="chat-scroll-body">
              ${state.chatShowSettings ? `
                <div class="step-card card-blue" style="font-size:12.5px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>Thiết lập Mode & Giọng đọc</strong>
                    <button class="outline-btn" id="chat-refresh-models" style="padding:4px 10px;font-size:11px;">
                      ${state.isRefreshingModels ? 'Đang tải...' : '🔄 Làm mới mode'}
                    </button>
                  </div>
                  ${state.chatModelMsg ? `<div style="color:#065F46;font-weight:600;">${escapeHtml(state.chatModelMsg)}</div>` : ''}
                  <div class="chips-row">
                    <button class="chip ${state.englishAccent === 'en-US' ? 'active-blue' : ''}" id="acc-us">Anh - Mỹ (US)</button>
                    <button class="chip ${state.englishAccent === 'en-GB' ? 'active-blue' : ''}" id="acc-uk">Anh - Anh (UK)</button>
                  </div>
                  <div class="step-box ${state.chatAutoMode ? 'smart-mode-row' : ''}" id="chat-mode-auto" style="cursor:pointer;">
                    <strong>${state.chatAutoMode ? '✅ ' : ''}Auto (Mặc định)</strong> — Dễ dùng mode nhanh, khó tự chọn mode thông minh
                  </div>
                  ${selectable.map((m) => {
                    const meta = describeModel(m);
                    const sel = !state.chatAutoMode && state.chatSelectedModel === m;
                    return `
                      <div class="step-box ${meta.smart ? 'smart-mode-row' : ''}" data-chat-model="${escapeHtml(m)}" style="cursor:pointer;margin-bottom:4px;">
                        ${sel ? '✅ ' : ''}${meta.smart ? '⭐ ' : ''}<strong>${escapeHtml(m)}</strong> — ${escapeHtml(meta.desc)}
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : ''}
              <div class="chat-list">
                ${state.chatMessages.length === 0 ? `
                  <div style="text-align:center;padding:18px 8px;color:#475569;">
                    <div style="font-size:40px;">👩‍💼</div>
                    <strong style="color:#0F172A;">Xin chào! Em là Cô Trợ Lý AI</strong>
                    <p style="font-size:12.5px;">Hỏi đáp trọng tâm, trung thực không suy đoán, đọc chuẩn đa ngôn ngữ.</p>
                  </div>
                ` : state.chatMessages.map((msg) => `
                  <div class="${msg.isUser ? 'bubble-user' : 'bubble-ai'}">
                    ${msg.imageDataUrl ? `<img src="${msg.imageDataUrl}" class="preview-img" style="margin-bottom:6px;" />` : ''}
                    <div class="katex-target">${formatRichHtml(msg.text)}</div>
                    ${!msg.isUser ? `
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:11px;color:#065F46;">
                        <span>${escapeHtml(msg.modelUsed || '')}</span>
                        <button class="outline-btn" data-speak-chat="${msg.id}" style="padding:3px 8px;font-size:11px;">
                          ${state.isSpeaking ? '⏹ Dừng' : '🔊 Đọc'}
                        </button>
                      </div>
                    ` : ''}
                  </div>
                `).join('')}
                ${state.chatLoading ? `<div class="status-badge status-ok">Cô trợ lý đang trả lời...</div>` : ''}
                ${state.chatError ? `<div class="status-badge status-err">${escapeHtml(state.chatError)}</div>` : ''}
              </div>
            </div>
            <div class="modal-footer" style="flex-direction:column;gap:6px;">
              ${state.chatImageDataUrl ? `<div style="font-size:12px;color:#1565C0;">Đã đính kèm 1 ảnh <a href="#" id="chat-rm-img">Gỡ ảnh</a></div>` : ''}
              <div style="display:flex;gap:8px;width:100%;">
                <label class="pill-btn" style="padding:0 12px;">🖼️<input type="file" id="chat-img-input" accept="image/*" hidden /></label>
                <input class="input-field" id="chat-input" placeholder="Hỏi cô trợ lý bất cứ điều gì..." />
                <button class="cta-gradient-btn" id="chat-send" style="width:auto;padding:0 18px;" ${state.chatLoading ? 'disabled' : ''}>Gửi</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (state.modal === 'theory' && state.solveResult) {
      return `
        <div class="modal-backdrop" id="modal-bg">
          <div class="modal-card">
            <div class="modal-header">
              <strong>📖 Ôn tập lý thuyết SGK Lớp ${state.solveResult.grade}</strong>
              <button class="icon-circle-btn" id="close-modal">✕</button>
            </div>
            <div class="modal-body">
              <div class="step-card card-blue">
                <strong>${escapeHtml(state.solveResult.subject)} ${state.solveResult.grade} • ${escapeHtml(state.series)}</strong>
                <span style="font-size:13px;">${escapeHtml(state.solveResult.methodUsed || '')}</span>
              </div>
              <div class="step-card card-mint">
                <strong>⭐ Tóm tắt lý thuyết áp dụng:</strong>
                <div class="step-box katex-target">${formatRichHtml(state.solveResult.theorySummary || state.solveResult.requiredKnowledge || '')}</div>
              </div>
            </div>
            <div class="modal-footer">
              <button class="outline-btn" id="theory-speak" style="flex:1;">${state.isSpeaking ? '⏹ Dừng' : '🔊 Đọc lý thuyết'}</button>
              <button class="cta-gradient-btn" id="close-modal-2" style="flex:1;">✓ Đã hiểu</button>
            </div>
          </div>
        </div>
      `;
    }
    return '';
  }

  function renderMain() {
    const root = document.getElementById('app');
    const subjects = subjectsForGrade(state.grade);
    const subj = currentSubject();
    const hasMathPreview = state.problemText.trim() && /[√^²³\\/$]|\d+\s*\/\s*\d+/.test(state.problemText);

    root.innerHTML = `
      <div class="app-shell">
        <header class="header-banner">
          <div class="brand-left">
            <img src="./icon-512.png" class="brand-logo" alt="AI Gia Sư" />
            <div>
              <h1 class="brand-title">AI <span class="gold">Gia Sư 1–12</span></h1>
              <p class="brand-slogan">Học tốt hơn – Thành công hơn!</p>
            </div>
          </div>
          <div class="header-actions">
            <button class="icon-circle-btn" id="btn-open-history" title="Lịch sử">📜</button>
            <button class="icon-circle-btn" id="btn-open-settings" title="Cài đặt">⚙️</button>
          </div>
        </header>

        <main class="main-content">
          <!-- Bước 1 -->
          <section class="step-card card-blue">
            <div class="step-header">
              <span class="step-badge badge-blue">1</span>
              <div class="step-title-wrap">
                <h2 class="step-title">🎓 Chọn lớp học</h2>
                <p class="step-sub">(Khóa kiến thức Lớp 1 → 12)</p>
              </div>
            </div>
            <div class="chips-row">
              ${Array.from({ length: 12 }, (_, i) => i + 1).map((g) => `
                <button class="chip ${state.grade === g ? 'active-blue' : ''}" data-grade="${g}">Lớp ${g}</button>
              `).join('')}
            </div>
          </section>

          <!-- Bước 2 -->
          <section class="step-card card-mint">
            <div class="step-header">
              <span class="step-badge badge-mint">2</span>
              <div class="step-title-wrap">
                <h2 class="step-title">📚 Chọn môn học & SGK</h2>
                <p class="step-sub">(${levelLabel(state.grade)} • ${escapeHtml(state.series)})</p>
              </div>
            </div>
            <div class="chips-row">
              ${subjects.map((s) => `
                <button class="chip ${subj.code === s.code ? 'active-mint' : ''}" data-subj="${s.code}">${s.icon} ${escapeHtml(s.name)}</button>
              `).join('')}
            </div>
            <select class="select-field" id="series-select">
              ${TEXTBOOK_SERIES.map((t) => `<option value="${escapeHtml(t)}" ${state.series === t ? 'selected' : ''}>SGK: ${escapeHtml(t)}</option>`).join('')}
            </select>
          </section>

          <!-- Bước 3 -->
          <section class="step-card card-peach">
            <div class="step-header">
              <span class="step-badge badge-peach">3</span>
              <div class="step-title-wrap">
                <h2 class="step-title">🏆 Bài học đang học & Phạm vi SGK</h2>
              </div>
            </div>
            <input class="input-field" id="lesson-input" value="${escapeHtml(state.lesson)}" placeholder="Bài học đang học (không bắt buộc)" />
            <div class="guard-bar">
              🔒 Phạm vi Lớp ${state.grade} – ${escapeHtml(subj.name)} • ${escapeHtml(state.series)} (Đang khóa cấp độ)
            </div>
          </section>

          <!-- Bước 4 -->
          <section class="step-card card-lavender">
            <div class="step-header">
              <span class="step-badge badge-purple">4</span>
              <div class="step-title-wrap">
                <h2 class="step-title">📝 Nhập đề bài</h2>
                <p class="step-sub">(${escapeHtml(subj.name)} Lớp ${state.grade})</p>
              </div>
            </div>
            <textarea class="textarea-field" id="problem-input" placeholder="Nhập đề bài toán hoặc câu hỏi...">${escapeHtml(state.problemText)}</textarea>
            ${hasMathPreview ? `
              <div class="math-preview-box">
                <div class="math-preview-label">Hiển thị công thức trực quan:</div>
                <div class="katex-target">${formatRichHtml(state.problemText)}</div>
              </div>
            ` : ''}
            ${state.imageDataUrl ? `
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <img src="${state.imageDataUrl}" class="preview-img" alt="Đề bài" />
                <button class="outline-btn" id="btn-ocr" ${state.isExtractingOcr ? 'disabled' : ''}>
                  ${state.isExtractingOcr ? 'Đang trích OCR...' : '✨ Trích chữ OCR'}
                </button>
                <button class="outline-btn" id="btn-clear-img" style="color:#DC2626;border-color:#FCA5A5;">Xóa ảnh</button>
              </div>
            ` : ''}
            <div class="action-row-3">
              <button class="pill-btn" id="btn-voice">🎙️ Giọng nói</button>
              <label class="pill-btn">📷 Chụp ảnh<input type="file" id="take-photo" accept="image/*" capture="environment" hidden /></label>
              <label class="pill-btn">🖼️ Chọn ảnh<input type="file" id="pick-photo" accept="image/*" hidden /></label>
            </div>
            <button class="cta-gradient-btn" id="btn-solve" ${state.isSolving ? 'disabled' : ''}>
              ${state.isSolving ? '⏳ Đang kiểm tra & giải...' : `✨ Giải bài ${escapeHtml(subj.name)} (Khóa Lớp ${state.grade})`}
            </button>
          </section>

          ${state.solveError ? `<div class="status-badge status-err">${escapeHtml(state.solveError)}</div>` : ''}

          ${state.solveResult ? `
            <section class="result-card">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <span class="status-badge ${state.solveResult.outOfGradeScope ? 'status-err' : 'status-ok'}">
                  ${state.solveResult.outOfGradeScope ? '⚠️ Vượt phạm vi lớp' : `✅ Đúng chuẩn Lớp ${state.solveResult.grade} • ${escapeHtml(state.solveResult.modelUsed)}`}
                </span>
                <div style="display:flex;gap:6px;">
                  <button class="outline-btn" id="btn-theory">📖 Lý thuyết</button>
                  <button class="outline-btn" id="btn-speak-res">${state.isSpeaking ? '⏹ Dừng' : '🔊 Đọc'}</button>
                </div>
              </div>
              ${state.solveResult.outOfGradeScope ? `
                <p>Bài toán này cần kiến thức hoặc phương pháp chưa nằm trong phạm vi lớp bạn đã chọn. Ứng dụng không sử dụng kiến thức vượt cấp để đưa ra lời giải.</p>
              ` : `
                <div class="katex-target"><strong>Phương pháp:</strong> ${formatRichHtml(state.solveResult.methodUsed || '')}</div>
                <div class="katex-target"><strong>Phân tích:</strong> ${formatRichHtml(state.solveResult.analysis || '')}</div>
                <div class="katex-target"><strong>Kiến thức cần nhớ:</strong> ${formatRichHtml(state.solveResult.requiredKnowledge || '')}</div>
                <div>
                  <strong>Các bước thực hiện:</strong>
                  ${(state.solveResult.steps || []).map((st) => `<div class="step-box katex-target">${formatRichHtml(st)}</div>`).join('')}
                </div>
                <div class="step-card card-blue katex-target">
                  <strong>Kết luận:</strong> ${formatRichHtml(state.solveResult.finalConclusion || '')}
                </div>
              `}
            </section>
          ` : ''}
        </main>

        <nav class="bottom-bar">
          <div class="bottom-tabs">
            <button class="bottom-tab ${!state.modal ? 'active' : ''}" id="nav-home"><span>🏠</span><span>Trang chủ</span></button>
            <button class="bottom-tab ${state.modal === 'history' ? 'active' : ''}" id="nav-history"><span>📜</span><span>Lịch sử</span></button>
            <button class="bottom-tab ${state.modal === 'chat' ? 'active' : ''}" id="nav-chat"><span>👩‍💼</span><span>Chat AI</span></button>
            <button class="bottom-tab ${state.modal === 'settings' ? 'active' : ''}" id="nav-settings"><span>👤</span><span>Cá nhân</span></button>
          </div>
          <div class="bottom-wave-badge">
            <span id="bottom-wave-text">${state.sloganToggle ? '© Nguyễn Chí Miền<br>Chúc các em học tốt!' : 'AI đồng hành<br>cùng con học tốt!'}</span>
          </div>
        </nav>

        ${renderModal()}
      </div>
    `;

    // Bind main events
    document.querySelectorAll('[data-grade]').forEach((el) => {
      el.onclick = () => {
        state.grade = Number(el.dataset.grade);
        const valid = subjectsForGrade(state.grade);
        if (!valid.some((s) => s.code === state.subjectCode)) {
          state.subjectCode = valid[0].code;
        }
        savePersisted();
        render();
      };
    });
    document.querySelectorAll('[data-subj]').forEach((el) => {
      el.onclick = () => { state.subjectCode = el.dataset.subj; savePersisted(); render(); };
    });
    document.getElementById('series-select').onchange = (e) => { state.series = e.target.value; savePersisted(); render(); };
    document.getElementById('lesson-input').oninput = (e) => { state.lesson = e.target.value; };
    document.getElementById('problem-input').oninput = (e) => { state.problemText = e.target.value; };
    document.getElementById('take-photo').onchange = (e) => handleImageFile(e.target.files[0], 'solver');
    document.getElementById('pick-photo').onchange = (e) => handleImageFile(e.target.files[0], 'solver');
    document.getElementById('btn-ocr')?.addEventListener('click', runOcr);
    document.getElementById('btn-clear-img')?.addEventListener('click', () => {
      state.imageDataUrl = null; state.imageBase64 = null; state.imageMime = null; render();
    });
    document.getElementById('btn-voice').onclick = () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { alert('Trình duyệt chưa hỗ trợ nhập giọng nói trực tiếp.'); return; }
      const rec = new SR();
      rec.lang = 'vi-VN';
      rec.onresult = (ev) => {
        const t = ev.results?.[0]?.[0]?.transcript || '';
        state.problemText = state.problemText ? `${state.problemText.trim()} ${t}` : t;
        render();
      };
      rec.start();
    };
    document.getElementById('btn-solve').onclick = runSolve;
    document.getElementById('btn-theory')?.addEventListener('click', () => { state.modal = 'theory'; render(); });
    document.getElementById('btn-speak-res')?.addEventListener('click', () => {
      const r = state.solveResult;
      if (!r) return;
      toggleSpeak(`${r.methodUsed || ''}. ${r.analysis || ''}. ${(r.steps || []).join('. ')}. ${r.finalConclusion || ''}`);
    });

    // Header & Bottom Nav
    document.getElementById('btn-open-history').onclick = () => { state.modal = 'history'; render(); };
    document.getElementById('btn-open-settings').onclick = () => { state.modal = 'settings'; render(); };
    document.getElementById('nav-home').onclick = () => { state.modal = null; render(); };
    document.getElementById('nav-history').onclick = () => { state.modal = 'history'; render(); };
    document.getElementById('nav-chat').onclick = () => { state.modal = 'chat'; render(); };
    document.getElementById('nav-settings').onclick = () => { state.modal = 'settings'; render(); };

    // Bind Modal events
    document.getElementById('close-modal')?.addEventListener('click', () => { state.modal = null; render(); });
    document.getElementById('close-modal-2')?.addEventListener('click', () => { state.modal = null; render(); });

    if (state.modal === 'settings') {
      document.querySelectorAll('[data-sheet-key]').forEach((b) => {
        b.onclick = () => { state.apiKey = b.dataset.sheetKey; savePersisted(); render(); };
      });
      document.getElementById('btn-logout').onclick = () => {
        state.user = null; state.modal = null; savePersisted(); render();
      };
      document.getElementById('btn-refresh-key').onclick = async () => {
        await loadFreeApiKeysFromSheet(true);
        const list = await fetchGeminiModels(false);
        if (list.length) state.availableModels = [...new Set([...list, ...DEFAULT_MODELS])];
        render();
      };
      document.querySelectorAll('[data-copy-url]').forEach((b) => {
        b.onclick = async () => {
          try {
            await navigator.clipboard.writeText(b.dataset.copyUrl);
            b.textContent = '✓ Đã chép';
            setTimeout(() => { b.textContent = '📋 Copy'; }, 1500);
          } catch {
            prompt('Sao chép link sau:', b.dataset.copyUrl);
          }
        };
      });
      document.getElementById('btn-share-all')?.addEventListener('click', async () => {
        const shareText = [
          '📚 AI Gia Sư 1–12 – Gia sư AI chuẩn SGK Việt Nam',
          '🌐 Trang tải tất cả phiên bản: https://github.com/chimien581/GiaSuAI-Releases/releases/latest',
          '🤖 Android (APK): https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Giai-Toan-universal.apk',
          '🍎 iPhone/iPad & Web: https://chimien581.github.io/GiaSuAI-Releases/',
          '💻 macOS Apple Silicon: https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Gia-Su-macOS-AppleSilicon.dmg',
          '🪟 Windows: https://github.com/chimien581/GiaSuAI-Releases/releases/latest/download/AI-Gia-Su-Windows-Setup.exe'
        ].join('\n');
        if (navigator.share) {
          try { await navigator.share({ title: 'AI Gia Sư 1–12', text: shareText }); return; } catch {}
        }
        try {
          await navigator.clipboard.writeText(shareText);
          alert('Đã sao chép toàn bộ link chia sẻ!');
        } catch {
          prompt('Sao chép nội dung chia sẻ:', shareText);
        }
      });
      document.getElementById('save-settings').onclick = () => {
        state.apiKey = document.getElementById('set-apikey').value.trim();
        state.modelName = document.getElementById('set-model').value;
        state.autoFallback = document.getElementById('set-fallback').checked;
        savePersisted();
        state.modal = null;
        render();
      };
    }

    if (state.modal === 'history') {
      document.getElementById('hist-search').oninput = (e) => { state.historyQuery = e.target.value; render(); };
      document.getElementById('hist-all').onclick = () => { state.historyFilter = 'all'; render(); };
      document.getElementById('hist-saved').onclick = () => { state.historyFilter = 'saved'; render(); };
      document.querySelectorAll('[data-open-hist]').forEach((b) => {
        b.onclick = () => {
          const item = state.history.find((x) => x.id === Number(b.dataset.openHist));
          if (item) { state.solveResult = item.result; state.modal = null; render(); }
        };
      });
      document.querySelectorAll('[data-toggle-save]').forEach((b) => {
        b.onclick = () => {
          const item = state.history.find((x) => x.id === Number(b.dataset.toggleSave));
          if (item) { item.saved = !item.saved; savePersisted(); render(); }
        };
      });
    }

    if (state.modal === 'chat') {
      document.getElementById('chat-toggle-set').onclick = () => { state.chatShowSettings = !state.chatShowSettings; render(); };
      document.getElementById('chat-clear').onclick = () => { state.chatMessages = []; state.chatError = ''; render(); };
      document.getElementById('chat-refresh-models')?.addEventListener('click', async () => {
        state.isRefreshingModels = true; render();
        const found = await fetchGeminiModels(true);
        if (found.length) {
          state.availableModels = [...new Set([...found, ...DEFAULT_MODELS])].filter((m) => !exhaustedModels.has(m));
          state.chatModelMsg = `Đã tải ${state.availableModels.length} mode còn quota.`;
        } else {
          state.chatModelMsg = 'Không tải được danh sách mới (kiểm tra API Key).';
        }
        state.isRefreshingModels = false;
        render();
      });
      document.getElementById('acc-us')?.addEventListener('click', () => { state.englishAccent = 'en-US'; savePersisted(); render(); });
      document.getElementById('acc-uk')?.addEventListener('click', () => { state.englishAccent = 'en-GB'; savePersisted(); render(); });
      document.getElementById('chat-mode-auto')?.addEventListener('click', () => { state.chatAutoMode = true; render(); });
      document.querySelectorAll('[data-chat-model]').forEach((el) => {
        el.onclick = () => { state.chatAutoMode = false; state.chatSelectedModel = el.dataset.chatModel; render(); };
      });
      document.getElementById('chat-img-input').onchange = (e) => handleImageFile(e.target.files[0], 'chat');
      document.getElementById('chat-rm-img')?.addEventListener('click', (e) => {
        e.preventDefault(); state.chatImageDataUrl = null; state.chatImageBase64 = null; render();
      });
      document.getElementById('chat-send').onclick = () => {
        const input = document.getElementById('chat-input');
        sendChat(input.value);
      };
      document.getElementById('chat-input').onkeydown = (e) => {
        if (e.key === 'Enter') { e.preventDefault(); sendChat(e.target.value); }
      };
      document.querySelectorAll('[data-speak-chat]').forEach((b) => {
        b.onclick = () => {
          const msg = state.chatMessages.find((m) => m.id === Number(b.dataset.speakChat));
          if (msg) toggleSpeak(msg.text);
        };
      });
      const bodyEl = document.getElementById('chat-scroll-body');
      if (bodyEl) bodyEl.scrollTop = bodyEl.scrollHeight;
    }

    if (state.modal === 'theory') {
      document.getElementById('theory-speak')?.addEventListener('click', () => {
        toggleSpeak(state.solveResult?.theorySummary || state.solveResult?.requiredKnowledge || '');
      });
    }

    document.querySelectorAll('.katex-target').forEach(renderMathInContainer);
  }

  function render() {
    if (!state.user) renderAuth();
    else renderMain();
  }

  render();
  if (state.user) loadFreeApiKeysFromSheet(false);
})();
