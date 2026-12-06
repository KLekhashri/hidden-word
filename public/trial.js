const form = document.querySelector('#trial');
const word = document.querySelector('#word');
const clue = document.querySelector('#clue');
const scoreButton = document.querySelector('#score');
const resetButton = document.querySelector('#reset');
const error = document.querySelector('#error');
const historySection = document.querySelector('#history');
const results = document.querySelector('#results');
const scores = new Map();
let threshold;
const standalone = window.location.pathname === '/';
const trialApi = standalone ? '/api/trial' : '/api/admin/trial';
if (!standalone) {
  const adminLink = document.createElement('a');
  adminLink.className = 'btn alt trial-link';
  adminLink.href = '/admin.html';
  adminLink.textContent = 'நிர்வாகி பலகை';
  document.querySelector('#trial-header').append(adminLink);
}

function showError(message) {
  error.textContent = message;
  error.hidden = !message;
}

async function requestTrial(body) {
  const response = await fetch(trialApi, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(!standalone && { 'x-admin-key': sessionStorage.getItem('adminKey') || '' }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 401) {
    throw new Error('பயிற்சியைத் தொடங்க நிர்வாகி பலகையில் உள்நுழையவும்.');
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

requestTrial().then(config => {
  threshold = config.threshold;
  document.querySelector('#threshold').textContent = threshold + '%';
  document.querySelector('#mock').hidden = !config.mock;
  scoreButton.disabled = false;
  resetButton.disabled = false;
  word.focus();
}).catch(err => showError(err.message));

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (scoreButton.disabled) return;
  const hiddenWord = word.value.trim();
  const hint = clue.value.trim().normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
  showError('');
  if (scores.has(hint)) {
    showError('இந்தக் குறிப்பு ஏற்கனவே மதிப்பிடப்பட்டது. வேறு குறிப்பை முயற்சிக்கவும்.');
    return;
  }
  scoreButton.disabled = resetButton.disabled = true;
  word.readOnly = clue.readOnly = true;
  scoreButton.textContent = 'மதிப்பிடுகிறது…';
  try {
    const result = await requestTrial({ word: hiddenWord, clue: hint });
    const { score, reached } = result;
    threshold = result.threshold;
    document.querySelector('#threshold').textContent = threshold + '%';
    scores.set(hint, score);
    const item = document.createElement('li');
    item.className = reached ? 'trial-hit' : '';
    item.textContent = reached ? `${hint} · ${score}% · ${threshold}% இலக்கை எட்டியது!` : `${hint} · ${score}%`;
    historySection.hidden = false;
    results.prepend(item);
    clue.value = '';
  } catch (err) {
    showError(err.message);
  } finally {
    word.readOnly = scores.size > 0;
    clue.readOnly = false;
    scoreButton.disabled = resetButton.disabled = false;
    scoreButton.textContent = 'மதிப்பிடு';
    clue.focus();
  }
});

form.addEventListener('reset', () => {
  scores.clear();
  results.replaceChildren();
  historySection.hidden = true;
  word.readOnly = false;
  showError('');
  word.focus();
});
