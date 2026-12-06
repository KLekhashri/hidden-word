const choices = document.querySelector('#choices');
const pickerStatus = document.querySelector('#picker-status');
const errorBox = document.querySelector('#picker-error');
const adminKey = sessionStorage.getItem('adminKey') || '';

async function request(action, body) {
  const result = await fetch('/api/admin/' + action, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await result.json();
  if (!result.ok) throw new Error(data.error);
  return data;
}

async function choose(index, word) {
  for (const button of choices.children) button.disabled = true;
  errorBox.hidden = true;
  try {
    await request('pick', { index, word });
    choices.replaceChildren();
    pickerStatus.textContent = 'சொல் தேர்ந்தெடுக்கப்பட்டது.';
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.hidden = false;
    for (const button of choices.children) button.disabled = false;
  }
}

async function loadChoices() {
  choices.replaceChildren();
  errorBox.hidden = true;
  pickerStatus.textContent = 'சொற்கள் தயாராகின்றன…';
  try {
    const picker = await request('picker');
    if (!picker.choosing) {
      pickerStatus.textContent = 'இப்போது சொல் தேர்வு இல்லை.';
      return;
    }
    const words = picker.words ?? (await request('deal', {})).words;
    pickerStatus.textContent = 'ஐந்து சொற்களில் ஒன்றைத் தேர்ந்தெடுங்கள்.';
    words.forEach((word, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'alt';
      button.textContent = word;
      button.addEventListener('click', () => choose(index, word));
      choices.append(button);
    });
  } catch (error) {
    pickerStatus.textContent = '';
    errorBox.textContent = error.message;
    errorBox.hidden = false;
  }
}

window.addEventListener('pageshow', event => {
  if (event.persisted) loadChoices();
});
loadChoices();
