const API_URL = 'https://publica.cnpj.ws/cnpj/';
const CACHE_KEY = 'consulta_cnpj_cache_v3';
const HISTORY_LIMIT = 30;

const $ = (id) => document.getElementById(id);
const els = {
  input: $('cnpjInput'),
  consult: $('consultBtn'),
  paste: $('pasteBtn'),
  clear: $('clearInputBtn'),
  theme: $('themeBtn'),
  empty: $('emptyState'),
  loading: $('loadingState'),
  error: $('errorState'),
  result: $('resultCard'),
  errorMsg: $('errorMessage'),
  cacheStatus: $('cacheStatus'),
  historyList: $('historyList'),
  historySearch: $('historySearch'),
  clearHistorySearch: $('clearHistorySearchBtn'),
  deleteHistory: $('deleteHistoryBtn'),
  toast: $('toast'),
  sourceBadge: $('sourceBadge'),
  copy: $('copyBtn'),
  companyName: $('companyName'),
  companySubtitle: $('companySubtitle'),
  statusBadge: $('statusBadge'),
  cnpjValue: $('cnpjValue'),
  fantasyName: $('fantasyName'),
  statusValue: $('statusValue'),
  cnaeValue: $('cnaeValue'),
  phoneValue: $('phoneValue'),
  emailValue: $('emailValue'),
  addressValue: $('addressValue'),
  cityUfValue: $('cityUfValue'),
  stateRegsValue: $('stateRegsValue')
};

let currentResult = null;

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

function formatCnpj(value) {
  const d = digits(value).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => els.toast.classList.remove('show'), 2800);
}

function show(state) {
  ['empty', 'loading', 'error', 'result'].forEach((key) => {
    els[key].classList.toggle('hidden', key !== state);
  });
}

function first(...values) {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      return value;
    }
  }
  return '--';
}

function isValidCNPJ(cnpj) {
  const cleaned = digits(cnpj);
  if (cleaned.length !== 14 || /^(\d)\1+$/.test(cleaned)) return false;

  let length = cleaned.length - 2;
  let numbers = cleaned.substring(0, length);
  const digitsStr = cleaned.substring(length);
  let sum = 0;
  let pos = length - 7;

  for (let i = length; i >= 1; i--) {
    sum += Number(numbers.charAt(length - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  if (result !== Number(digitsStr.charAt(0))) return false;

  length += 1;
  numbers = cleaned.substring(0, length);
  sum = 0;
  pos = length - 7;

  for (let i = length; i >= 1; i--) {
    sum += Number(numbers.charAt(length - i)) * pos--;
    if (pos < 2) pos = 9;
  }

  result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
  return result === Number(digitsStr.charAt(1));
}

function getCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
  } catch {
    return [];
  }
}

function setCache(items) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(items.slice(0, HISTORY_LIMIT)));
  updateCacheStatus();
  renderHistory();
}

function updateCacheStatus() {
  const total = getCache().length;
  if (!total) {
    els.cacheStatus.textContent = 'Nenhuma consulta carregada.';
    return;
  }
  els.cacheStatus.textContent = `${total} consulta${total > 1 ? 's' : ''} salva${total > 1 ? 's' : ''}. Repetições saem do histórico.`;
}

function normalizeForCache(data, rawCnpj) {
  const est = data.estabelecimento || data;
  return {
    cnpj: digits(first(est.cnpj, data.cnpj, rawCnpj)),
    name: first(data.razao_social, est.razao_social, 'Razão social não informada'),
    fantasy: first(est.nome_fantasia, data.nome_fantasia, 'Não informado'),
    status: first(est.situacao_cadastral, data.situacao_cadastral, 'Não informado'),
    savedAt: new Date().toISOString(),
    raw: data
  };
}

function upsertCache(item) {
  const items = getCache().filter((existing) => existing.cnpj !== item.cnpj);
  setCache([item, ...items]);
}

function findCache(cnpj) {
  return getCache().find((item) => item.cnpj === digits(cnpj));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function renderHistory() {
  const rawText = els.historySearch.value.trim();
  const queryText = normalizeText(rawText);
  const queryDigits = digits(rawText);

  const items = getCache().filter((item) => {
    if (!queryText && !queryDigits) return true;

    const searchableText = normalizeText([
      item.name,
      item.fantasy,
      item.status,
      formatCnpj(item.cnpj)
    ].join(' '));

    const matchesText = queryText ? searchableText.includes(queryText) : false;
    const matchesDigits = queryDigits ? item.cnpj.includes(queryDigits) : false;

    return matchesText || matchesDigits;
  });

  if (!items.length) {
    els.historyList.innerHTML = '<div class="history-empty">Nenhum resultado encontrado no histórico local.</div>';
    return;
  }

  els.historyList.innerHTML = items.map((item) => `
    <button class="history-item" data-cnpj="${item.cnpj}" type="button">
      <strong>${escapeHtml(item.name)}</strong>
      <span>${formatCnpj(item.cnpj)}</span>
    </button>
  `).join('');
}

function phone(est) {
  const list = [];
  [[est.ddd1, est.telefone1], [est.ddd2, est.telefone2]].forEach(([ddd, number]) => {
    if (!number) return;
    list.push(ddd ? `(${digits(ddd)}) ${digits(number)}` : digits(number));
  });
  return list.length ? [...new Set(list)].join(' / ') : '--';
}

function address(est) {
  return [est.tipo_logradouro, est.logradouro, est.numero || 's/n', est.complemento, est.bairro]
    .filter(Boolean)
    .join(', ') || '--';
}

function cityUf(est) {
  const city = est.cidade?.nome || est.municipio?.nome || est.cidade_exterior || '';
  const uf = est.estado?.sigla || est.cidade?.estado?.sigla || est.municipio?.estado?.sigla || '';
  if (city && uf) return `${city} / ${uf}`;
  return city || uf || '--';
}

function cnae(data, est) {
  const description = est.atividade_principal?.descricao
    || est.atividade_principal?.subclasse
    || data.cnae_fiscal_descricao
    || data.atividade_principal?.descricao
    || '';
  const code = est.atividade_principal?.id
    || est.atividade_principal?.codigo
    || data.cnae_fiscal
    || '';

  if (code && description) return `${code} - ${description}`;
  return description || code || '--';
}

function ies(est) {
  const items = est.inscricoes_estaduais || [];
  if (!Array.isArray(items) || !items.length) return 'Não informado';
  return items.map((item) => {
    const uf = item.estado?.sigla || item.uf || '';
    const ie = item.inscricao_estadual || item.numero || item.inscricao || '--';
    return uf ? `${uf}: ${ie}` : ie;
  }).join(' | ');
}

function setBadge(status) {
  const normalized = String(status || '').toUpperCase();
  els.statusBadge.textContent = normalized || '--';
  els.statusBadge.className = 'status-badge';

  if (normalized.includes('ATIV')) {
    els.statusBadge.classList.add('ok');
  } else if (/SUSPEN|BAIX|INAPT|NULA/.test(normalized)) {
    els.statusBadge.classList.add('bad');
  }
}

function clearSearchField() {
  els.input.value = '';
}

function render(data, rawCnpj, source = 'api') {
  const est = data.estabelecimento || data;
  currentResult = normalizeForCache(data, rawCnpj);

  const cnpj = formatCnpj(first(est.cnpj, data.cnpj, rawCnpj));
  const name = first(data.razao_social, est.razao_social, 'Razão social não informada');
  const status = first(est.situacao_cadastral, data.situacao_cadastral, 'Não informado');

  els.sourceBadge.textContent = source === 'cache' ? '🧠 Resultado do histórico local' : '🌐 Resultado da API pública';
  els.companyName.textContent = name;
  els.companySubtitle.textContent = `Dados cadastrais para ${cnpj}.`;
  els.cnpjValue.textContent = cnpj;
  els.fantasyName.textContent = first(est.nome_fantasia, data.nome_fantasia, 'Não informado');
  els.statusValue.textContent = status;
  els.cnaeValue.textContent = cnae(data, est);
  els.phoneValue.textContent = phone(est);
  els.emailValue.textContent = first(est.email, data.email, 'Não informado');
  els.addressValue.textContent = address(est);
  els.cityUfValue.textContent = cityUf(est);
  els.stateRegsValue.textContent = ies(est);
  setBadge(status);
  show('result');
}

function showError(message) {
  els.errorMsg.textContent = message;
  show('error');
}

function setConsultButtonLoading(isLoading) {
  els.consult.disabled = isLoading;
  els.consult.innerHTML = isLoading
    ? '<span>Consultando...</span>'
    : '<svg viewBox="0 0 24 24"><path d="M10.5 4a6.5 6.5 0 0 1 5.18 10.43l3.44 3.44a.75.75 0 1 1-1.06 1.06l-3.44-3.44A6.5 6.5 0 1 1 10.5 4Zm0 1.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"/></svg>Consultar';
}

async function consult() {
  const raw = digits(els.input.value);

  if (!raw) {
    showError('Informe um CNPJ para realizar a consulta.');
    return;
  }

  if (!isValidCNPJ(raw)) {
    showError('CNPJ inválido. Verifique os números digitados.');
    return;
  }

  const cached = findCache(raw);
  if (cached) {
    render(cached.raw, raw, 'cache');
    clearSearchField();
    toast('Consulta carregada do histórico local.');
    return;
  }

  show('loading');
  setConsultButtonLoading(true);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const response = await fetch(API_URL + raw, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (!response.ok) {
      if (response.status === 400) throw new Error('CNPJ inválido ou requisição malformada.');
      if (response.status === 404) throw new Error('CNPJ não encontrado na base consultada.');
      if (response.status === 429) throw new Error('Limite de requisições atingido. Aguarde um pouco e tente novamente.');
      if (response.status >= 500) throw new Error('Serviço temporariamente indisponível.');
      throw new Error('Não foi possível concluir a consulta.');
    }

    const data = await response.json();
    render(data, raw, 'api');
    upsertCache(normalizeForCache(data, raw));
    clearSearchField();
    toast('Consulta realizada e salva no histórico local.');
  } catch (error) {
    if (error.name === 'AbortError') {
      showError('A consulta demorou demais. Tente novamente.');
    } else if (error instanceof TypeError) {
      showError('Falha de rede ou bloqueio de acesso à API.');
    } else {
      showError(error.message || 'Erro inesperado.');
    }
  } finally {
    setConsultButtonLoading(false);
  }
}

async function tryPasteFromExecCommand() {
  try {
    const textarea = document.createElement('textarea');
    textarea.setAttribute('aria-hidden', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    const success = document.execCommand('paste');
    const value = textarea.value || '';
    document.body.removeChild(textarea);
    return success ? value : value;
  } catch {
    return '';
  }
}

async function pasteCnpj() {
  let text = '';

  if (navigator.clipboard?.readText && window.isSecureContext) {
    try {
      text = await navigator.clipboard.readText();
    } catch {
      text = '';
    }
  }

  if (!text) {
    text = await tryPasteFromExecCommand();
  }

  const cnpj = digits(text);

  if (!cnpj) {
    toast('Não foi possível acessar o Ctrl+C automaticamente. Use Ctrl+V no campo.');
    els.input.focus();
    return;
  }

  els.input.value = formatCnpj(cnpj);
  toast('CNPJ colado. Consultando...');
  await consult();
}

function copySummary() {
  if (!currentResult) return;
  const text = `${els.companyName.textContent}\nCNPJ: ${els.cnpjValue.textContent}\nSituação: ${els.statusValue.textContent}\nCNAE: ${els.cnaeValue.textContent}\nEndereço: ${els.addressValue.textContent}\nMunicípio/UF: ${els.cityUfValue.textContent}`;
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(() => toast('Resumo copiado.')).catch(() => toast('Não foi possível copiar.'));
  } else {
    window.prompt('Copie o resumo abaixo:', text);
  }
}

els.input.addEventListener('input', (event) => {
  event.target.value = formatCnpj(event.target.value);
});

els.input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') consult();
});

els.consult.addEventListener('click', consult);
els.paste.addEventListener('click', pasteCnpj);
els.clear.addEventListener('click', () => {
  els.input.value = '';
  show('empty');
  els.input.focus();
});
els.copy.addEventListener('click', copySummary);

els.theme.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = isDark ? '' : 'dark';
  localStorage.setItem('cnpj_theme', isDark ? 'light' : 'dark');
});

els.historyList.addEventListener('click', (event) => {
  const button = event.target.closest('.history-item');
  if (!button) return;
  const item = findCache(button.dataset.cnpj);
  if (!item) return;
  els.input.value = formatCnpj(item.cnpj);
  render(item.raw, item.cnpj, 'cache');
  clearSearchField();
  toast('Consulta aberta do histórico.');
});

els.historySearch.addEventListener('input', renderHistory);

els.clearHistorySearch.addEventListener('click', () => {
  els.historySearch.value = '';
  renderHistory();
  els.historySearch.focus();
  toast('Filtro do histórico limpo.');
});

els.deleteHistory.addEventListener('click', () => {
  if (confirm('Deseja apagar todo o histórico local?')) {
    setCache([]);
    currentResult = null;
    show('empty');
    toast('Histórico apagado.');
  }
});

(function init() {
  const theme = localStorage.getItem('cnpj_theme');
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  updateCacheStatus();
  renderHistory();
  show('empty');
})();
