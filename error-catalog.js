const search = document.querySelector('#error-search');
const category = document.querySelector('#error-category');
const results = document.querySelector('#error-results');
const count = document.querySelector('#error-result-count');
const more = document.querySelector('#error-more');
const batchSize = 30;
let catalog = [];
let visibleCount = batchSize;

function normalize(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr-FR');
}

function makeErrorCard(item) {
  const article = document.createElement('article');
  article.className = `error-card error-severity-${item.severity}`;
  const header = document.createElement('header');
  const title = document.createElement('h3');
  title.textContent = `${item.id} · ${item.title}`;
  const badge = document.createElement('span');
  badge.className = 'error-card-state';
  badge.textContent = item.reserved ? 'Réservé' : 'Actif';
  header.append(title, badge);
  const categoryLine = document.createElement('p');
  categoryLine.className = 'error-card-category';
  categoryLine.textContent = `${item.category} · Gravité : ${item.severity} · Récupérable : ${item.recoverable ? 'oui' : 'non'}`;
  const description = document.createElement('p');
  description.textContent = item.description;
  const details = document.createElement('dl');
  for (const [label, value] of [['Cause probable', item.cause], ['Solution proposée', item.solution]]) {
    const term = document.createElement('dt');
    const definition = document.createElement('dd');
    term.textContent = label;
    definition.textContent = value;
    details.append(term, definition);
  }
  article.append(header, categoryLine, description, details);
  return article;
}

function render() {
  const query = normalize(search.value.trim());
  const selectedCategory = category.value;
  const filtered = catalog.filter((item) => {
    if (selectedCategory && item.category !== selectedCategory) return false;
    if (!query) return true;
    return normalize([item.id, item.title, item.description, item.cause, item.solution, item.category].join(' ')).includes(query);
  });
  count.textContent = `${filtered.length} code${filtered.length === 1 ? '' : 's'} trouvé${filtered.length === 1 ? '' : 's'} · ${filtered.filter((item) => !item.reserved).length} actif${filtered.filter((item) => !item.reserved).length === 1 ? '' : 's'}`;
  results.replaceChildren(...filtered.slice(0, visibleCount).map(makeErrorCard));
  more.hidden = filtered.length <= visibleCount;
}

search.addEventListener('input', () => { visibleCount = batchSize; render(); });
category.addEventListener('change', () => { visibleCount = batchSize; render(); });
more.addEventListener('click', () => { visibleCount += batchSize; render(); });

const codeParam = new URLSearchParams(location.search).get('code');
if (codeParam) search.value = codeParam;

fetch('error-codes.json', { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
  .then((response) => {
    if (!response.ok) throw new Error('Le répertoire JSON n’a pas pu être chargé.');
    return response.json();
  })
  .then((data) => {
    if (data.count !== 499 || !Array.isArray(data.errors) || data.errors.length !== 499) throw new Error('Le répertoire reçu ne contient pas exactement 499 codes.');
    catalog = data.errors;
    for (const name of data.ranges) {
      const option = document.createElement('option');
      option.value = name.name;
      option.textContent = name.name;
      category.append(option);
    }
    render();
  })
  .catch((error) => {
    count.textContent = 'SG-001 · ' + error.message;
    results.textContent = 'Vérifie que la page et error-codes.json viennent de la même version SharkGPT.';
  });
