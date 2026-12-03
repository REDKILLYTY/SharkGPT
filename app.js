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
  packageUrl: 'https://esm.run/@mlc-ai/web-llm@0.2.89',
  systemPrompt: 'Tu es SharkGPT Web, la version navigateur BETA v1.0.3 N. Réponds en français, simplement et brièvement, aux questions textuelles générales. Tu ne peux pas consulter Internet, lire des fichiers, analyser des images, piloter un logiciel ou agir dans Roblox Studio. Ne prétends jamais l’avoir fait. Si la demande nécessite ces fonctions, explique en une phrase qu’il faut utiliser l’application Windows. Dis quand tu n’es pas sûr.',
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
  const formatter = new Intl.NumberFormat('fr-FR');
  if (webAIQuotaLabel) webAIQuotaLabel.textContent = `${formatter.format(quota.used)} / ${formatter.format(webAI.dailyTokenLimit)} tokens générés`;
  if (webAIQuotaProgress) webAIQuotaProgress.value = quota.used;
  if (webAIQuotaReset) webAIQuotaReset.textContent = 'Remis à zéro à minuit · compteur local à ce navigateur';
  if (webAILimitNotice) webAILimitNotice.hidden = quota.remaining > 0;
  if (webAIInput) webAIInput.disabled = !webEngine || quota.remaining <= 0;
  if (webAIStart && !webEngineLoading) webAIStart.disabled = Boolean(webEngine) || quota.remaining <= 0;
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
    webAISend.disabled = !webEngine || webAIGenerating || !hasQuota || !webAIInput?.value.trim();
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
    throw new Error('Tu as atteint la limite quotidienne de 1 000 tokens du mode visiteur.');
  }
  if (!window.isSecureContext || !navigator.gpu) {
    throw new Error('Ce navigateur ne propose pas WebGPU. Essaie Chrome ou Edge à jour.');
  }

  webAIStart.disabled = true;
  webAIProgress.hidden = false;
  webAIProgress.value = 0;
  webAIProgressText.textContent = 'Vérification de WebGPU…';
  setWebAIStatus('Préparation du moteur', 'loading');

  webEngineLoading = (async () => {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) throw new Error('Aucun GPU compatible WebGPU n’a été trouvé.');

    webAIProgressText.textContent = 'Chargement du moteur WebLLM…';
    const { CreateMLCEngine, prebuiltAppConfig } = await import(webAI.packageUrl);
    const modelId = adapter.features.has('shader-f16') ? webAI.modelId16 : webAI.modelId32;
    const selectedModel = prebuiltAppConfig.model_list.find((item) => item.model_id === modelId);
    if (!selectedModel) throw new Error('Le petit modèle choisi n’est plus présent dans cette version de WebLLM.');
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

    return CreateMLCEngine(modelId, {
      appConfig,
      initProgressCallback: (progress) => {
        const text = progress?.text || 'Téléchargement du modèle…';
        if (webAIProgressText) webAIProgressText.textContent = text;
        if (webAIStatus) webAIStatus.textContent = 'Chargement du modèle';
        if (webAIState) webAIState.dataset.state = 'loading';
        const match = text.match(/(\d+(?:\.\d+)?)\s*%/);
        if (match && webAIProgress) webAIProgress.value = Math.min(100, Number(match[1]));
      },
    });
  })();

  try {
    webEngine = await webEngineLoading;
    webAIInput.disabled = false;
    webAIRelease.disabled = false;
    webAIStart.textContent = 'Modèle prêt';
    webAIProgress.hidden = true;
    webAIProgressText.textContent = '';
    setWebAIStatus('Moteur local prêt', 'ready');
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
    const message = error instanceof Error ? error.message : 'Le modèle local n’a pas pu démarrer.';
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
  if (!webEngine || webAIGenerating) return;
  const question = webAIInput.value.trim().slice(0, 1200);
  if (!question) return;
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
    setWebAIStatus('Limite visiteur atteinte', 'error');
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
  const pending = addWebAIMessage('assistant', 'Je réfléchis…');

  try {
    const response = await webEngine.chat.completions.create({
      messages: [{ role: 'system', content: webAI.systemPrompt }, ...webAIHistory],
      max_tokens: outputTokenBudget,
      temperature: 0.5,
      top_p: 0.85,
    });
    const answer = response.choices?.[0]?.message?.content?.trim() || 'Je n’ai pas réussi à formuler une réponse. Essaie une question plus courte.';
    if (pending) pending.querySelector('p').textContent = answer;
    const reportedTokens = Number(response.usage?.completion_tokens);
    const estimatedTokens = Math.max(1, Math.ceil(new TextEncoder().encode(answer).length / 3));
    const usedTokens = Number.isFinite(reportedTokens) && reportedTokens > 0 ? reportedTokens : estimatedTokens;
    await settleWebAIQuotaReservation(reservation.id, Math.min(outputTokenBudget, usedTokens));
    webAIHistory.push({ role: 'assistant', content: answer });
    webAIHistory = webAIHistory.slice(-webAI.maxHistoryMessages);
    setWebAIStatus('Moteur local prêt', 'ready');
  } catch (error) {
    await settleWebAIQuotaReservation(reservation.id, 0);
    if (webAIHistory.at(-1)?.role === 'user') webAIHistory.pop();
    if (pending) pending.querySelector('p').textContent = 'La réponse a échoué. Libère la mémoire, puis recharge le modèle pour réessayer.';
    setWebAIStatus('Erreur pendant la génération', 'error');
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
