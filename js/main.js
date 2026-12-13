// ---------- Калькулятор порций (интерактивный элемент) ----------
const BASE_PORTIONS = 4;
const INGREDIENTS = [
  { name: 'Молоко', amount: 500, unit: 'мл' },
  { name: 'Мука пшеничная', amount: 200, unit: 'г' },
  { name: 'Яйца', amount: 3, unit: 'шт.', whole: true },
  { name: 'Сахар', amount: 2, unit: 'ст. л.' },
  { name: 'Соль', amount: 0.5, unit: 'ч. л.' },
  { name: 'Растительное масло', amount: 2, unit: 'ст. л.' },
];

let portions = BASE_PORTIONS;

const listEl = document.getElementById('ingredients');
const portionsEl = document.getElementById('portions');
const minusBtn = document.getElementById('btn-minus');
const plusBtn = document.getElementById('btn-plus');

function formatAmount(value, whole) {
  // Штучные ингредиенты — до целых (минимум 1), граммы/мл — до целых, ложки — до половинок
  let rounded;
  if (whole) rounded = Math.max(1, Math.round(value));
  else rounded = value >= 10 ? Math.round(value) : Math.max(0.5, Math.round(value * 2) / 2);
  return String(rounded).replace('.', ',');
}

function renderIngredients() {
  const k = portions / BASE_PORTIONS;
  listEl.innerHTML = INGREDIENTS
    .map(i => `<li><span>${i.name}</span><b>${formatAmount(i.amount * k, i.whole)} ${i.unit}</b></li>`)
    .join('');
  portionsEl.textContent = portions;
  minusBtn.disabled = portions <= 1;
  plusBtn.disabled = portions >= 12;
}

minusBtn.addEventListener('click', () => { portions = Math.max(1, portions - 1); renderIngredients(); });
plusBtn.addEventListener('click', () => { portions = Math.min(12, portions + 1); renderIngredients(); });

// ---------- Отметки шагов (сохраняются в localStorage) ----------
const steps = document.querySelectorAll('.steps input[type="checkbox"]');
const saved = JSON.parse(localStorage.getItem('steps') || '[]');
steps.forEach((box, i) => {
  box.checked = Boolean(saved[i]);
  box.addEventListener('change', () => {
    localStorage.setItem('steps', JSON.stringify([...steps].map(b => b.checked)));
  });
});
document.getElementById('btn-reset').addEventListener('click', () => {
  steps.forEach(b => { b.checked = false; });
  localStorage.removeItem('steps');
});

// ---------- Индикатор сети ----------
const statusEl = document.getElementById('net-status');
function updateNetStatus() {
  const online = navigator.onLine;
  statusEl.textContent = online ? 'в сети' : 'офлайн';
  statusEl.classList.toggle('status--offline', !online);
}
window.addEventListener('online', updateNetStatus);
window.addEventListener('offline', updateNetStatus);

renderIngredients();
updateNetStatus();

// ---------- Регистрация Service Worker ----------
// Путь относительный ('sw.js', а не '/sw.js'), чтобы приложение работало
// и на localhost, и в подпапке на GitHub Pages (https://user.github.io/repo/).
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('Service Worker registered', reg.scope))
      .catch(err => console.error('SW registration failed:', err));
  });
}
