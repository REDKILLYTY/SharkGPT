let webImageFile = null;
const menuButton = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#navigation');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation?.setAttribute('data-open', String(!isOpen));
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    navigation.setAttribute('data-open', 'false');
  });
});

let sharkWebAudio;
function playWebTones(notes, volume = 0.015, duration = 0.065) {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return;
  try {
    sharkWebAudio ||= new AudioContextType();
    if (sharkWebAudio.state === 'suspended') void sharkWebAudio.resume().catch(() => {});
    const now = sharkWebAudio.currentTime;
    notes.forEach((frequency, index) => {
      const start = now + index * duration * .72;
      const oscillator = sharkWebAudio.createOscillator();
      const gain = sharkWebAudio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      oscillator.connect(gain); gain.connect(sharkWebAudio.destination);
      oscillator.start(start); oscillator.stop(start + duration + .01);
      oscillator.addEventListener('ended', () => { oscillator.disconnect(); gain.disconnect(); }, { once: true });
    });
  } catch { /* Audio feedback is optional when the browser blocks it. */ }
}
function webButtonTones(button) {
  if (button.id === 'web-ai-start') return [520, 740, 920];
  if (button.id === 'web-ai-release') return [520, 400];
  if (button.id === 'web-ai-clear') return [480, 360];
  if (button.id === 'web-ai-send') return [610, 880];
  if (button.closest('a')) return [700, 820];
  const code = Array.from(button.id || button.textContent || 'control').reduce((value, char) => value * 31 + char.charCodeAt(0) | 0, 0);
  const pitch = 420 + Math.abs(code % 240);
  return [pitch, pitch + 110];
}
document.addEventListener('click', (event) => {
  if (!event.isTrusted || !document.body.classList.contains('assistant-page') || !(event.target instanceof Element)) return;
  const button = event.target.closest('button:not(:disabled)');
  if (!button || button.id === 'web-ai-send') return;
  playWebTones(webButtonTones(button));
}, true);

const yearNode = document.querySelector('[data-year]');
if (yearNode) yearNode.textContent = String(new Date().getFullYear());

async function showLatestRelease() {
  try {
    const response = await fetch('https://api.github.com/repos/REDKILLYTY/SharkGPT/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    });
    if (!response.ok) return;

    const release = await response.json();
    const tag = release.tag_name;
    if (!tag) return;

    document.querySelectorAll('[data-app-version]').forEach((element) => {
      element.textContent = tag;
    });

    const releaseLink = document.querySelector('#release-page');
    const safeGitHubURL = (value) => {
      try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '';
      } catch {
        return '';
      }
    };
    const safeReleaseURL = safeGitHubURL(release.html_url);
    if (safeReleaseURL && releaseLink) releaseLink.href = safeReleaseURL;

    const assets = Array.isArray(release.assets) ? release.assets : [];
    const update = assets.find((asset) => asset.name === 'SharkGPT-update-x64.zip');
    const manifest = assets.find((asset) => asset.name === 'SharkGPT-update.json');
    const updateLink = document.querySelector('#update-download');
    const manifestLink = document.querySelector('#manifest-download');
    const safeUpdateURL = safeGitHubURL(update?.browser_download_url);
    const safeManifestURL = safeGitHubURL(manifest?.browser_download_url);
    if (safeUpdateURL && updateLink) updateLink.href = safeUpdateURL;
    if (safeManifestURL && manifestLink) manifestLink.href = safeManifestURL;

    const dateNode = document.querySelector('[data-release-date]');
    if (release.published_at && dateNode) {
      const date = new Date(release.published_at);
      dateNode.dateTime = date.toISOString();
      dateNode.textContent = 'publiée le ' + new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
    }
  } catch {
    // Les liens de secours restent utilisables si GitHub n'est pas joignable.
  }
}

if (document.querySelector('[data-app-version]')) showLatestRelease();

const webAI = {
  version: 'v1.2.11 N',
  modelId16: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
  modelId32: 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC',
  modelIntegrity: {
    'Qwen2.5-0.5B-Instruct-q4f16_1-MLC': {
      config: 'sha256-VDnAO99O58/g+Kl6ZYgBiwFE3BKAxxu66ihTzbq4dLk=',
      model_lib: 'sha256-KiA6qSgARP1LbSecLIvz7xHp5FBDW5c+9JTl1GHk8t0=',
      tokenizer: {
        'tokenizer.json': 'sha256-wDghF+oynN8JcEETL21zWSS2l5JNb2/DlFcT6WzodTk=',
        'tokenizer_config.json': 'sha256-UhRgDuRcoviHzi7t6JEDeKARHqmdZXQovLzpR3jmWpI=',
        'vocab.json': 'sha256-yhDX6fs+0YV13R4neiV5wW0QjjLydDloSvoOELFECRA=',
        'merges.txt': 'sha256-WZurVAdQiHdLFzP96GXVvXR8vMelR8W8EmEOh04m9eM=',
      },
      onFailure: 'error',
    },
    'Qwen2.5-0.5B-Instruct-q4f32_1-MLC': {
      config: 'sha256-asELWAWyLILxhn2b5hUw0DdV6HQcK3M18SD/ocFa6PE=',
      model_lib: 'sha256-a6i4+Fvi6G98oWRU0Zm/yD5nLsAQ9PbiZSQMIlBfWCk=',
      tokenizer: {
        'tokenizer.json': 'sha256-wDghF+oynN8JcEETL21zWSS2l5JNb2/DlFcT6WzodTk=',
        'tokenizer_config.json': 'sha256-UhRgDuRcoviHzi7t6JEDeKARHqmdZXQovLzpR3jmWpI=',
        'vocab.json': 'sha256-yhDX6fs+0YV13R4neiV5wW0QjjLydDloSvoOELFECRA=',
        'merges.txt': 'sha256-WZurVAdQiHdLFzP96GXVvXR8vMelR8W8EmEOh04m9eM=',
      },
      onFailure: 'error',
    },
  },
  packageUrl: './assets/vendor/web-llm-0.2.89.mjs',
  wasmPackageUrl: './assets/vendor/transformers-3.8.1.mjs',
  wasmModelId: 'onnx-community/SmolLM2-135M-Instruct-ONNX',
  wasmModelRevision: 'b8a5c0f183b78c55955a5364f610c36668b5e681',
  wasmRuntime: {
    mjs: './assets/vendor/ort-wasm-simd-threaded.mjs',
    wasm: './assets/vendor/ort-wasm-simd-threaded.wasm',
  },
  systemPrompt: SharkWebAnswers.system,
  maxHistoryMessages: 6,
  maxOutputTokens: 128,
  dailyTokenLimit: 1000,
  quotaStorageKey: 'sharkgpt-web-daily-generated-tokens-v2',
  legacyQuotaStorageKey: 'sharkgpt-web-daily-generated-tokens-v1',
  idleUnloadMs: 5 * 60 * 1000,
};

const webAIStart = document.querySelector('#web-ai-start');
const webAIRelease = document.querySelector('#web-ai-release');
const webAIClear = document.querySelector('#web-ai-clear');
const webAIState = document.querySelector('#web-ai-state');
const webAIStatus = document.querySelector('#web-ai-status');
const webAIProgress = document.querySelector('#web-ai-progress');
const webAIProgressText = document.querySelector('#web-ai-progress-text');
const webAIMessages = document.querySelector('#web-ai-messages');
const webAIForm = document.querySelector('#web-ai-form');
const webAIInput = document.querySelector('#web-ai-input');
const webAISend = document.querySelector('#web-ai-send');
const webAIQuotaLabel = document.querySelector('#web-ai-quota-label');
const webAIQuotaProgress = document.querySelector('#web-ai-quota-progress');
const webAIQuotaReset = document.querySelector('#web-ai-quota-reset');
const webAILimitNotice = document.querySelector('#web-ai-limit-notice');

let webEngine = null;
let webEngineLoading = null;
let webAIHistory = [];
let webAIGenerating = false;
let webAIIdleTimer = null;
let webAIQuotaResetTimer = null;
let webAIQuotaMemory = { date: '', used: 0, reservations: {} };

function setWebAIStatus(message, state = 'idle') {
  if (webAIStatus) webAIStatus.textContent = message;
  if (webAIState) webAIState.dataset.state = state;
}

function webErrorCode(error) {
  if (typeof error?.code === 'string' && /^SG-\d{3}$/.test(error.code)) return error.code;
  const message = String(error?.message ?? error ?? '');
  const rules = [
    [/cors|cross[- ]origin|module script|script load/i, 'SG-051'],
    [/content security policy|\bcsp\b/i, 'SG-451'],
    [/integrity|sha-?256|hash mismatch/i, 'SG-452'],
    [/quota|limite quotidienne|token/i, 'SG-350'],
    [/secure context|contexte sécurisé|https/i, 'SG-401'],
    [/webgpu|gpu adapter|gpu.*unavailable/i, 'SG-402'],
    [/webassembly|\bwasm\b/i, 'SG-104'],
    [/out of memory|mémoire|memory allocation/i, 'SG-150'],
    [/model|modèle|onnx|tokenizer/i, 'SG-101'],
    [/timeout|network|fetch failed|connexion/i, 'SG-050'],
  ];
  return rules.find(([pattern]) => pattern.test(message))?.[1] || 'SG-001';
}

function formatWebError(error) {
  const message = String(error?.message ?? error ?? 'Une erreur SharkGPT est survenue.');
  if (/\bSG-\d{3}\b/.test(message)) return message;
  return `${message} · ${webErrorCode(error)}`;
}

function webAICurrentDay() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function readWebAIQuotaRecord() {
  const date = webAICurrentDay();
  let record = webAIQuotaMemory.date === date ? webAIQuotaMemory : { date, used: 0, reservations: {} };
  try {
    const raw = localStorage.getItem(webAI.quotaStorageKey);
    let saved = raw ? JSON.parse(raw) : null;
    if (!saved) {
      const legacy = JSON.parse(localStorage.getItem(webAI.legacyQuotaStorageKey) || 'null');
      if (legacy?.date === date && Number.isFinite(legacy.used)) {
        saved = { date, used: Math.min(webAI.dailyTokenLimit, Math.max(0, Math.floor(legacy.used))), reservations: {} };
        localStorage.setItem(webAI.quotaStorageKey, JSON.stringify(saved));
      }
    }
    if (saved?.date === date && Number.isFinite(saved.used)) record = saved;
    else if (saved?.date !== date) {
      record = { date, used: 0, reservations: {} };
      localStorage.setItem(webAI.quotaStorageKey, JSON.stringify(record));
    }
  } catch {
    // Sans stockage, la limite ne dure que dans cet onglet : le site ne peut pas garantir un quota anti-contournement.
  }
  record.used = Math.min(webAI.dailyTokenLimit, Math.max(0, Math.floor(Number(record.used) || 0)));
  record.reservations = record.reservations && typeof record.reservations === 'object' ? record.reservations : {};
  for (const [id, reservation] of Object.entries(record.reservations)) {
    if (!Number.isFinite(reservation?.expiresAt) || reservation.expiresAt <= Date.now() || !Number.isFinite(reservation?.tokens)) delete record.reservations[id];
  }
  webAIQuotaMemory = record;
  return record;
}

function saveWebAIQuotaRecord(record) {
  webAIQuotaMemory = record;
  try { localStorage.setItem(webAI.quotaStorageKey, JSON.stringify(record)); } catch { /* Limite de secours dans cet onglet seulement. */ }
}

function getWebAIQuota() {
  const record = readWebAIQuotaRecord();
  const reserved = Object.values(record.reservations).reduce((sum, item) => sum + Math.max(0, Math.floor(item.tokens)), 0);
  const used = Math.min(webAI.dailyTokenLimit, record.used + reserved);
  return { date: record.date, used, remaining: Math.max(0, webAI.dailyTokenLimit - used) };
}

async function withWebAIQuotaLock(task) {
  if (navigator.locks?.request) return navigator.locks.request('sharkgpt-web-visitor-quota', { mode: 'exclusive' }, task);
  return task();
}

async function reserveWebAIQuotaTokens(tokenCount) {
  return withWebAIQuotaLock(() => {
    const record = readWebAIQuotaRecord();
    const reserved = Object.values(record.reservations).reduce((sum, item) => sum + Math.max(0, Math.floor(item.tokens)), 0);
    const count = Math.max(0, Math.min(Math.floor(Number(tokenCount) || 0), webAI.dailyTokenLimit - record.used - reserved));
    if (!count) return { id: '', count: 0 };
    const id = crypto.randomUUID();
    record.reservations[id] = { tokens: count, expiresAt: Date.now() + 15 * 60 * 1000 };
    saveWebAIQuotaRecord(record);
    return { id, count };
  });
}

async function settleWebAIQuotaReservation(id, tokenCount = 0) {
  if (!id) return getWebAIQuota();
  return withWebAIQuotaLock(() => {
    const record = readWebAIQuotaRecord();
    const reservation = record.reservations[id];
    if (reservation) {
      delete record.reservations[id];
      const actual = Math.max(0, Math.min(reservation.tokens, Math.floor(Number(tokenCount) || 0)));
      record.used = Math.min(webAI.dailyTokenLimit, record.used + actual);
      saveWebAIQuotaRecord(record);
    }
    return getWebAIQuota();
  });
}

function scheduleWebAIQuotaReset() {
  if (!webAIQuotaProgress) return;
  if (webAIQuotaResetTimer) window.clearTimeout(webAIQuotaResetTimer);
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  webAIQuotaResetTimer = window.setTimeout(() => {
    updateWebAIQuotaUI();
    scheduleWebAIQuotaReset();
  }, Math.max(1000, nextMidnight.getTime() - now.getTime()));
}

function updateWebAIQuotaUI() {
  const quota = getWebAIQuota();
  
  if (webAIQuotaLabel) webAIQuotaLabel.textContent = `${Math.floor(quota.remaining / webAI.dailyTokenLimit * 100)} % disponibles`;
  if (webAIQuotaProgress) webAIQuotaProgress.value = quota.used;
  if (webAIQuotaReset) webAIQuotaReset.textContent = 'Remis à zéro à minuit · compteur local à ce navigateur';
  if (webAILimitNotice) webAILimitNotice.hidden = quota.remaining > 0;
  if (webAIInput) webAIInput.disabled = quota.remaining <= 0 || (!webEngine && !webImageFile && document.querySelector('#web-operation')?.value !== 'image');
  if (webAIStart && !webEngineLoading) webAIStart.disabled = webAIGenerating || Boolean(webEngine) || quota.remaining <= 0;
  if (webAIRelease) webAIRelease.disabled = !webEngine || webAIGenerating;
  updateWebAISendButton();
  scheduleWebAIQuotaReset();
  return quota;
}

function addWebAIMessage(role, text) {
  if (!webAIMessages) return null;
  const message = document.createElement('article');
  message.className = `web-message ${role === 'user' ? 'web-message-user' : 'web-message-assistant'}`;
  const label = document.createElement('strong');
  label.textContent = role === 'user' ? 'Toi' : 'SharkGPT';
  const body = document.createElement('p');
  body.textContent = text;
  message.append(label, body);
  webAIMessages.append(message);
  webAIMessages.scrollTop = webAIMessages.scrollHeight;
  return message;
}

function updateWebAISendButton() {
  if (webAISend) {
    const hasQuota = !webAIQuotaProgress || getWebAIQuota().remaining > 0;
    webAISend.disabled = (!webEngine && !webImageFile && document.querySelector('#web-operation')?.value !== 'image') || webAIGenerating || !hasQuota || (!webAIInput?.value.trim() && !webImageFile);
  }
}

function clearWebAIIdleTimer() {
  if (webAIIdleTimer) window.clearTimeout(webAIIdleTimer);
  webAIIdleTimer = null;
}

function scheduleWebAIUnload() {
  clearWebAIIdleTimer();
  webAIIdleTimer = window.setTimeout(() => {
    if (!webAIGenerating) releaseWebAI('Moteur libéré après 5 minutes sans activité');
  }, webAI.idleUnloadMs);
}

async function loadWebAI() {
  if (webEngine) return webEngine;
  if (webEngineLoading) return webEngineLoading;
  if (getWebAIQuota().remaining <= 0) {
    updateWebAIQuotaUI();
    throw new Error('Tu as utilisé 100 % de ton quota quotidien.');
  }
  if (!window.isSecureContext) throw new Error('Ouvre SharkGPT sur une page HTTPS pour utiliser le moteur local.');

  webAIStart.disabled = true;
  webAIProgress.hidden = false;
  webAIProgress.value = 0;
  webAIProgressText.textContent = 'Choix du moteur compatible…';
  setWebAIStatus('Préparation du moteur', 'loading');

  webEngineLoading = (async () => {
    let adapter = null;
    if (navigator.gpu?.requestAdapter) {
      webAIProgressText.textContent = 'Vérification de WebGPU…';
      try { adapter = await navigator.gpu.requestAdapter(); } catch { adapter = null; }
    }

    if (adapter && document.querySelector('#web-model')?.value !== 'gemma') {
      webAIProgressText.textContent = 'Chargement du moteur WebGPU local…';
      try {
        const { CreateMLCEngine, prebuiltAppConfig } = await import(webAI.packageUrl);
        const modelId = adapter.features.has('shader-f16') ? webAI.modelId16 : webAI.modelId32;
        const selectedModel = prebuiltAppConfig.model_list.find((item) => item.model_id === modelId);
        if (!selectedModel) throw new Error('Le petit modèle WebGPU choisi n’est pas présent dans cette version.');
        const integrity = webAI.modelIntegrity[modelId];
        if (!integrity) throw new Error('Aucune empreinte de sécurité n’est enregistrée pour ce modèle.');

        const appConfig = {
          ...prebuiltAppConfig,
          cacheBackend: 'cache',
          model_list: [{
            ...selectedModel,
            integrity,
            overrides: { ...selectedModel.overrides, context_window_size: 2048 },
          }],
        };

        const engine = await CreateMLCEngine(modelId, {
          appConfig,
          initProgressCallback: (progress) => {
            const text = progress?.text || 'Téléchargement du modèle…';
            if (webAIProgressText) webAIProgressText.textContent = text;
            if (webAIStatus) webAIStatus.textContent = 'Chargement du modèle WebGPU';
            if (webAIState) webAIState.dataset.state = 'loading';
            const match = text.match(/(\d+(?:\.\d+)?)\s*%/);
            if (match && webAIProgress) webAIProgress.value = Math.min(100, Number(match[1]));
          },
        });
        return {
          backend: 'webgpu',
          chat: engine.chat,
          unload: () => engine.unload(),
        };
      } catch (error) {
        const message = String(error?.message ?? error);
        if (/integrity|checksum|sha-?256|hash mismatch|http\s+\d{3}|failed to fetch|network|offline/i.test(message)) throw error;
        console.warn('SharkGPT WebGPU indisponible; essai du moteur CPU/WASM.', error);
        webAIProgressText.textContent = 'WebGPU n’a pas pu démarrer · passage au moteur CPU/WASM…';
      }
    }

    if (typeof WebAssembly === 'undefined') throw new Error('WebGPU est absent et ce navigateur ne prend pas en charge WebAssembly.');
    webAIProgressText.textContent = 'Chargement du modèle sélectionné sur CPU/WASM…';
    setWebAIStatus('Préparation du moteur CPU/WASM', 'loading');
    const { env, pipeline } = await import(webAI.wasmPackageUrl);
    env.useBrowserCache = true;
    env.allowRemoteModels = true;
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.proxy = false;
    env.backends.onnx.wasm.wasmPaths = {
      mjs: new URL(webAI.wasmRuntime.mjs, document.baseURI).href,
      wasm: new URL(webAI.wasmRuntime.wasm, document.baseURI).href,
    };
    const gemma = document.querySelector('#web-model')?.value === 'gemma';
    const generator = await pipeline('text-generation', gemma ? 'onnx-community/gemma-3-270m-it-ONNX' : 'onnx-community/Qwen2.5-0.5B-Instruct', {
      revision: gemma ? 'ff514563629157e078313ce819b8e85545da6f8f' : '22942cb7d7ba4cc81bb4673549ca4d4614469b5e',
      dtype: 'q4',
      device: 'wasm',
      progress_callback: (progress) => {
        if (progress?.status === 'progress' && Number.isFinite(progress.progress)) {
          webAIProgress.value = Math.max(0, Math.min(100, progress.progress));
          webAIProgressText.textContent = `${progress.file || 'Téléchargement du modèle CPU'} · ${Math.round(progress.progress)} %`;
        } else if (progress?.status === 'done') {
          webAIProgressText.textContent = `Fichier prêt · ${progress.file || ''}`;
        }
      },
    });
    return {
      backend: 'wasm',
      generator,
      unload: async () => {
        try { await generator.model?.dispose?.(); } catch { /* Le navigateur libère le contexte à la fermeture de la page. */ }
      },
    };
  })();

  try {
    webEngine = await webEngineLoading;
    webAIInput.disabled = false;
    webAIRelease.disabled = false;
    webAIStart.textContent = 'Modèle prêt';
    webAIProgress.hidden = true;
    webAIProgressText.textContent = '';
    setWebAIStatus(webEngine.backend === 'wasm' ? 'Moteur local prêt · CPU/WASM' : 'Moteur local prêt · WebGPU', 'ready');
    webAIInput.focus();
    scheduleWebAIUnload();
    updateWebAIQuotaUI();
    return webEngine;
  } finally {
    webEngineLoading = null;
    webAIStart.disabled = Boolean(webEngine) || getWebAIQuota().remaining <= 0;
    if (!webEngine) {
      webAIProgress.hidden = true;
      webAIProgressText.textContent = '';
      if (webAIStart) webAIStart.textContent = 'Réessayer le chargement';
      if (webAIInput) webAIInput.disabled = true;
      if (webAIRelease) webAIRelease.disabled = true;
    }
    updateWebAIQuotaUI();
  }
}

async function releaseWebAI(status = 'Moteur local arrêté') {
  clearWebAIIdleTimer();
  const currentEngine = webEngine;
  webEngine = null;
  if (currentEngine) {
    setWebAIStatus('Libération de la mémoire…', 'loading');
    try { await currentEngine.unload(); } catch { /* Le GPU peut avoir été libéré pendant la fermeture. */ }
  }
  if (webAIInput) webAIInput.disabled = true;
  if (webAIRelease) webAIRelease.disabled = true;
  if (webAIStart) {
    webAIStart.disabled = false;
    webAIStart.textContent = 'Démarrer le modèle';
  }
  if (webAIProgress) webAIProgress.hidden = true;
  if (webAIProgressText) webAIProgressText.textContent = '';
  setWebAIStatus(status, 'idle');
  updateWebAIQuotaUI();
}

webAIStart?.addEventListener('click', async () => {
  try {
    await loadWebAI();
  } catch (error) {
    console.error('Model startup', error); const message = formatWebError(String(error?.message ?? error));
    setWebAIStatus(message, 'error');
    addWebAIMessage('assistant', message);
  }
});

webAIRelease?.addEventListener('click', () => releaseWebAI());

webAIClear?.addEventListener('click', () => {
  webAIHistory = [];
  if (webAIMessages) {
    webAIMessages.replaceChildren();
    addWebAIMessage('assistant', 'Discussion effacée. Pose une nouvelle question quand le moteur local est prêt.');
  }
});

webAIInput?.addEventListener('input', () => {
  updateWebAISendButton();
  if (webEngine && !webAIGenerating) scheduleWebAIUnload();
});

webAIForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (webAIGenerating) return;
  if (webImageFile || document.querySelector('#web-operation')?.value === 'image') { await runWebMedia(); return; }
  if (!webEngine) return;
  const question = webAIInput.value.trim().slice(0, 1200);
  if (!question) return;
  const answerPolicy = SharkWebAnswers.policy(question);
  if (answerPolicy.unverifiedStatistic) {
    addWebAIMessage('user', question);
    const notice=addWebAIMessage('assistant', 'Je ne peux pas confirmer cette statistique avec une source datée : ce mode local ne consulte pas Internet. Pour obtenir un chiffre fiable, vérifie une source et son année. Cette demande ne consomme pas ton quota.');
    const link=document.createElement('a'); link.href='https://duckduckgo.com/?q='+encodeURIComponent(question); link.target='_blank'; link.rel='noopener noreferrer'; link.textContent='Chercher des sources sur le Web ↗'; notice?.append(link);
    webAIInput.value=''; updateWebAISendButton(); return;
  }
  playWebTones(webButtonTones(webAISend));
  webAIGenerating = true;
  webAISend.disabled = true;
  webAIClear.disabled = true;
  webAIRelease.disabled = true;
  let reservation;
  try {
    reservation = await reserveWebAIQuotaTokens(webAI.maxOutputTokens);
  } catch {
    webAIGenerating = false;
    setWebAIStatus('Impossible de réserver le quota local', 'error');
    updateWebAISendButton();
    webAIClear.disabled = false;
    webAIRelease.disabled = !webEngine;
    return;
  }
  if (!reservation.count) {
    webAIGenerating = false;
    updateWebAIQuotaUI();
    setWebAIStatus('Limite visiteur atteinte · SG-350', 'error');
    webAIClear.disabled = false;
    webAIRelease.disabled = !webEngine;
    return;
  }
  const outputTokenBudget = reservation.count;

  webAIHistory.push({ role: 'user', content: question });
  while (webAIHistory.length > webAI.maxHistoryMessages) webAIHistory.splice(0, 2);
  addWebAIMessage('user', question);
  webAIInput.value = '';
  webAISend.disabled = true;
  webAIRelease.disabled = true;
  webAIClear.disabled = true;
  setWebAIStatus('Réponse en cours', 'working');
  const pending = addWebAIMessage('assistant', '');
  pending?.classList.add('is-typing');
  pending?.setAttribute('aria-label', 'SharkGPT écrit');

  try {
    let answer = '';
    let reportedTokens = 0;
    if (webEngine.backend === 'webgpu') {
      const response = await webEngine.chat.completions.create({
        messages: [{ role: 'system', content: webAI.systemPrompt }, ...webAIHistory],
        max_tokens: outputTokenBudget,
        temperature: answerPolicy.temperature,
        top_p: 0.85,
      });
      answer = response.choices?.[0]?.message?.content?.trim() || '';
      reportedTokens = Number(response.usage?.completion_tokens);
    } else {
      const messages = [{ role: 'system', content: webAI.systemPrompt }, ...webAIHistory];
      // Let Transformers.js apply the model-specific template and BOS handling.
      const result = await webEngine.generator(messages, {
        max_new_tokens: outputTokenBudget,
        do_sample: answerPolicy.creative,
        ...(answerPolicy.creative ? {temperature:answerPolicy.temperature,top_p:0.9} : {}),
        return_full_text: false,
      });
      answer = SharkWebAnswers.text(result);
      try {
        const inputIds = webEngine.generator.tokenizer(answer, { add_special_tokens: false })?.input_ids;
        reportedTokens = Number(inputIds?.size ?? inputIds?.data?.length ?? inputIds?.length ?? 0);
      } catch { /* Le compteur retombe sur une estimation texte si le tokenizer ne fournit pas son encodage. */ }
    }
    if (!answer.trim()) throw new Error('Le modèle a renvoyé une réponse vide. Aucun quota débité. Réessaie ou sélectionne Qwen.');
    if (pending) { pending.classList.remove('is-typing'); pending.querySelector('p').textContent = answer; }
    const estimatedTokens = Math.max(1, Math.ceil(new TextEncoder().encode(answer).length / 3));
    const hasExactTokenCount = Number.isFinite(reportedTokens) && reportedTokens > 0;
    const usedTokens = hasExactTokenCount ? reportedTokens : estimatedTokens;
    await settleWebAIQuotaReservation(reservation.id, Math.min(outputTokenBudget, usedTokens));
    if (pending) {
      const cost = document.createElement('small');
      cost.className = 'web-message-cost';
      cost.textContent = `≈ ${(Math.min(outputTokenBudget, usedTokens) / webAI.dailyTokenLimit * 100).toFixed(1)} % du quota`;
      pending.append(cost);
    }
    webAIHistory.push({ role: 'assistant', content: answer });
    webAIHistory = webAIHistory.slice(-webAI.maxHistoryMessages);
    playWebTones([659, 880], 0.022, 0.11);
    setWebAIStatus(webEngine.backend === 'wasm' ? 'Moteur local prêt · CPU/WASM' : 'Moteur local prêt · WebGPU', 'ready');
  } catch (error) {
    await settleWebAIQuotaReservation(reservation.id, 0);
    if (webAIHistory.at(-1)?.role === 'user') webAIHistory.pop();
    const diagnostic = formatWebError(error);
    if (pending) { pending.classList.remove('is-typing'); pending.querySelector('p').textContent = 'La réponse a échoué · ' + diagnostic; }
    setWebAIStatus(diagnostic, 'error');
    console.error('SharkGPT Web generation failed', error);
  } finally {
    webAIGenerating = false;
    webAIRelease.disabled = !webEngine;
    webAIClear.disabled = false;
    updateWebAISendButton();
    if (webEngine) scheduleWebAIUnload();
    updateWebAIQuotaUI();
  }
});

if (webAIQuotaProgress) updateWebAIQuotaUI();

window.addEventListener('storage', (event) => {
  if (event.key === webAI.quotaStorageKey || event.key === webAI.legacyQuotaStorageKey) updateWebAIQuotaUI();
});

if (webAIStart) window.setTimeout(() => webAIStart.click(), 0);

document.querySelector('#web-model')?.addEventListener('change', async (event) => {
 if(webAIGenerating || webEngineLoading) { event.target.value = event.target.dataset.previous || 'qwen'; return; }
 event.target.dataset.previous = event.target.value;
 await releaseWebAI(); webAIHistory = []; await loadWebAI().catch(error => setWebAIStatus(error.message, 'error'));
});

const quotaCard = document.querySelector('.light-sidebar > .web-ai-quota');
const privacy = document.querySelector('.light-privacy');
if (quotaCard && privacy) {
 const breakpoint = matchMedia('(max-width:760px)');
 const placeQuota = () => breakpoint.matches ? privacy.append(quotaCard) : privacy.before(quotaCard);
 breakpoint.addEventListener('change', placeQuota); placeQuota();
}


const fileInput = document.querySelector('#web-image');
async function attachWebImage(file) {
 if (webAIGenerating) return;
 if (!['image/png','image/jpeg','image/webp','image/bmp','image/gif'].includes(file.type) || file.size > 10 * 1024 * 1024) throw Error('Image PNG, JPEG, WEBP, BMP ou GIF de 10 Mo maximum.');
 const bitmap = await createImageBitmap(file);
 if (bitmap.width * bitmap.height > 24000000) { bitmap.close(); throw Error('Image limitée à 24 mégapixels.'); }
 const estimate = Math.min(800, 200 + Math.ceil(bitmap.width * bitmap.height / 16384));
 bitmap.close();
 webImageFile = file;
 webImageFile.quotaEstimate = estimate;
 document.querySelector('#web-image-label').textContent = file.name + ' · coût estimé ' + Math.ceil(estimate / webAI.dailyTokenLimit * 100) + ' %';
 document.querySelector('#web-image-remove').hidden = false;
 document.querySelector('#web-operation').value = 'text';
 updateWebAIQuotaUI();
}
fileInput?.addEventListener('change', () => { if(fileInput.files[0]) attachWebImage(fileInput.files[0]).catch(e => setWebAIStatus(e.message,'error')); });
document.querySelector('#web-image-remove')?.addEventListener('click', () => {
 webImageFile = null; fileInput.value = ''; document.querySelector('#web-image-label').textContent = '';
 document.querySelector('#web-image-remove').hidden = true; updateWebAIQuotaUI();
});
webAIInput?.addEventListener('paste', event => {
 const file = [...(event.clipboardData?.items || [])].find(item => item.type.startsWith('image/'))?.getAsFile();
 if(file) { event.preventDefault(); attachWebImage(file).catch(e => setWebAIStatus(e.message,'error')); }
});
document.querySelector('#web-operation')?.addEventListener('change', updateWebAIQuotaUI);
async function runWebMedia() {
 const generatingImage = document.querySelector('#web-operation').value === 'image';
 const file = webImageFile;
 const prompt = webAIInput.value.trim() || 'Describe this image accurately.';
 const estimate = generatingImage ? 500 : file.quotaEstimate;
 let reservation;
 let pending;
 let pipeline;
 webAIGenerating = true;
 updateWebAISendButton();
 try {
  if (webEngineLoading) await webEngineLoading.catch(() => {});
  await releaseWebAI('Préparation du moteur image…');
  reservation = await reserveWebAIQuotaTokens(estimate);
  if (reservation.count < estimate) throw Error('Quota restant insuffisant pour cette opération.');
  addWebAIMessage('user', prompt);
  pending = addWebAIMessage('assistant', '');
  pending.classList.add('is-typing');
  const progress = item => setWebAIStatus(item.statusText || 'Chargement du modèle image…','loading');
  if (generatingImage) {
   if (!await navigator.gpu?.requestAdapter()) throw Error('La génération d’images nécessite WebGPU sur cet appareil.');
   const { DiffusionPipeline } = await import('./assets/vendor/diffusers-0.9.3.mjs');
   pipeline = await DiffusionPipeline.fromPretrained('aislamov/lcm-dreamshaper-v7-onnx', { revision:'7dbd8a0cd488d9a66ec3505322269a827fccfe0d', progressCallback:progress });
   const images = await pipeline.run({prompt, numInferenceSteps:4, width:512, height:512, progressCallback:progress});
   const tensor = images[0];
   const height = tensor.dims[2], width = tensor.dims[3];
   const pixels = width * height;
   const rgba = new Uint8ClampedArray(pixels * 4);
   for (let index = 0; index < pixels; index++) {
    rgba[index * 4] = Math.round(tensor.data[index] * 255);
    rgba[index * 4 + 1] = Math.round(tensor.data[pixels + index] * 255);
    rgba[index * 4 + 2] = Math.round(tensor.data[pixels * 2 + index] * 255);
    rgba[index * 4 + 3] = 255;
   }
   const image = new ImageData(rgba, width, height);
   const canvas = document.createElement('canvas'); canvas.width=image.width; canvas.height=image.height;
   canvas.getContext('2d').putImageData(image,0,0);
   const img = document.createElement('img'); img.src=canvas.toDataURL('image/png'); img.alt=prompt; img.className='web-generated-image';
   pending.append(img);
   const link=document.createElement('a'); link.href=img.src; link.download='SharkGPT-image.png'; link.textContent='Télécharger l’image'; pending.append(link);
  } else {
   const { pipeline: makePipeline, env, RawImage } = await import(webAI.wasmPackageUrl);
   env.backends.onnx.wasm.numThreads=1;
   env.backends.onnx.wasm.wasmPaths={mjs:new URL(webAI.wasmRuntime.mjs,document.baseURI).href,wasm:new URL(webAI.wasmRuntime.wasm,document.baseURI).href};
   setWebAIStatus('Chargement du modèle de vision…','loading');
   pipeline=await makePipeline('image-to-text','Xenova/vit-gpt2-image-captioning',{revision:'077550ae0729f9af280c9d885ea9b0380fc8e815',dtype:'q8',device:'wasm'});
   const bitmap=await createImageBitmap(file); const canvas=document.createElement('canvas');
   const scale=Math.min(1,768/Math.max(bitmap.width,bitmap.height)); canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   const result=await pipeline(RawImage.fromCanvas(canvas),{max_new_tokens:64});
   pending.querySelector('p').textContent='Description visuelle (modèle dédié, anglais) — '+(result[0]?.generated_text || 'Aucune description obtenue.');
  }
  await settleWebAIQuotaReservation(reservation.id,estimate);
  playWebTones([659,880],.022,.11); setWebAIStatus('Création terminée','ready');
 } catch(error) {
  if(reservation) await settleWebAIQuotaReservation(reservation.id,0);
  if(pending) pending.querySelector('p').textContent=formatWebError(error);
  setWebAIStatus(formatWebError(error),'error');
 } finally {
  pending?.classList.remove('is-typing');
  try { await pipeline?.release?.(); await pipeline?.dispose?.(); } catch {}
  webAIGenerating=false; updateWebAIQuotaUI();
 }
}








