const tabs = [...document.querySelectorAll('.nav-tab')];
const pages = [...document.querySelectorAll('.page')];
const nav = document.querySelector('.site-nav');
const toggle = document.querySelector('.menu-toggle');

function showPage(id, updateHash = true) {
  const target = document.getElementById(id) || document.getElementById('home');
  pages.forEach(page => {
    const active = page === target;
    page.hidden = !active;
    page.classList.toggle('active', active);
  });
  tabs.forEach(tab => {
    const active = tab.dataset.page === target.id;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  if (updateHash) history.replaceState(null, '', `#${target.id}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  target.focus({ preventScroll: true });
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => showPage(tab.dataset.page));
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const index = tabs.indexOf(tab);
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
    tabs[next].focus();
    showPage(tabs[next].dataset.page);
  });
});

document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.go)));
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});

const dialog = document.getElementById('image-dialog');
const dialogImage = dialog.querySelector('img');
document.querySelectorAll('[data-lightbox]').forEach(button => button.addEventListener('click', () => {
  dialogImage.src = button.dataset.lightbox;
  dialog.showModal();
}));
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

async function copyText(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (copied) return;
  if (!navigator.clipboard) throw new Error('Clipboard API unavailable');
  await navigator.clipboard.writeText(text);
}

document.querySelectorAll('.copy-analysis-prompt, .copy-mini-app-prompt').forEach(button => button.addEventListener('click', async () => {
  const prompt = button.dataset.prompt;
  const label = button.querySelector('.copy-label');
  try {
    await copyText(prompt);
    label.textContent = '已複製，可直接貼上 ✓';
    button.classList.add('copied');
  } catch {
    label.textContent = '請長按提示詞複製';
  }
  setTimeout(() => {
    label.textContent = button.classList.contains('copy-mini-app-prompt') ? '一鍵複製提示詞' : '一鍵複製';
    button.classList.remove('copied');
  }, 1800);
}));

const timer = document.querySelector('.class-timer');
const timerPanel = timer.querySelector('.timer-panel');
const timerToggle = timer.querySelector('.timer-toggle');
const timerCollapse = timer.querySelector('.timer-collapse');
const timerDisplay = timer.querySelector('.timer-display');
const timerMinutes = timer.querySelector('#timer-minutes');
const timerSeconds = timer.querySelector('#timer-seconds');
const timerStart = timer.querySelector('.timer-start');
const timerReset = timer.querySelector('.timer-reset');
let timerRemaining = 300;
let timerInterval = null;

function renderTimer() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  timer.classList.toggle('timer-warning', timerRemaining > 0 && timerRemaining <= 10);
  timer.classList.toggle('timer-finished', timerRemaining === 0);
}

function setTimerFromInputs() {
  const minutes = Math.max(0, Math.min(99, Number(timerMinutes.value) || 0));
  const seconds = Math.max(0, Math.min(59, Number(timerSeconds.value) || 0));
  timerMinutes.value = minutes;
  timerSeconds.value = seconds;
  timerRemaining = minutes * 60 + seconds;
  renderTimer();
}

function stopTimer(label = '繼續') {
  clearInterval(timerInterval);
  timerInterval = null;
  timerStart.textContent = label;
}

timerStart.addEventListener('click', () => {
  if (timerInterval) {
    stopTimer();
    return;
  }
  if (timerRemaining === 0) setTimerFromInputs();
  if (timerRemaining === 0) return;
  timerStart.textContent = '暫停';
  timerInterval = setInterval(() => {
    timerRemaining -= 1;
    renderTimer();
    if (timerRemaining === 0) stopTimer('重新開始');
  }, 1000);
});

timerReset.addEventListener('click', () => {
  stopTimer('開始');
  setTimerFromInputs();
});

[timerMinutes, timerSeconds].forEach(input => input.addEventListener('change', () => {
  if (!timerInterval) setTimerFromInputs();
}));

function setTimerCollapsed(collapsed) {
  timer.classList.toggle('collapsed', collapsed);
  timerPanel.hidden = collapsed;
  timerToggle.setAttribute('aria-expanded', String(!collapsed));
}

timerToggle.addEventListener('click', () => setTimerCollapsed(false));
timerCollapse.addEventListener('click', () => setTimerCollapsed(true));
renderTimer();

showPage(location.hash.slice(1) || 'home', false);
