const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const tools = $$('.tool');
const panels = ['media', 'text', 'audio', 'transition'];
tools.forEach(tool => {
  tool.addEventListener('click', () => {
    tools.forEach(item => item.classList.remove('active'));
    tool.classList.add('active');
    panels.forEach(name => $(`#${name}Panel`).classList.toggle('hidden', name !== tool.dataset.panel));
  });
});

const scenery = $('#previewScenery');
const video = $('#videoPreview');
const caption = $('#caption');
const playBtn = $('#playBtn');
const playhead = $('#playhead');
const currentTime = $('#currentTime');
let playing = false;
let seconds = 0;
let timer = null;

function formatTime(value) {
  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function setPlaying(state) {
  playing = state;
  playBtn.innerHTML = state
    ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>'
    : '<svg class="play-icon" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7V5Z"/></svg>';
  if (state) {
    if (!video.error && video.src) video.play().catch(() => {});
    timer = setInterval(() => {
      seconds = (seconds + 0.1) % 30;
      updateTimeline();
    }, 100);
  } else {
    clearInterval(timer);
    video.pause();
  }
}

function updateTimeline() {
  currentTime.textContent = formatTime(seconds);
  playhead.style.left = `calc(18% + ${seconds / 30 * 61}% )`;
}

playBtn.addEventListener('click', () => setPlaying(!playing));
$('#skipBack').addEventListener('click', () => { seconds = Math.max(0, seconds - 5); updateTimeline(); });
$('#skipForward').addEventListener('click', () => { seconds = Math.min(30, seconds + 5); updateTimeline(); });

$('#mediaUpload').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.type.startsWith('video')) {
    video.src = URL.createObjectURL(file);
    video.style.display = 'block';
    scenery.style.display = 'none';
  } else {
    const reader = new FileReader();
    reader.onload = () => {
      scenery.style.background = `url(${reader.result}) center/cover`;
      scenery.style.display = 'block';
      video.style.display = 'none';
    };
    reader.readAsDataURL(file);
  }
  showToast(`${file.name} bol pridaný do projektu`);
});

$$('.media-card').forEach(card => {
  card.addEventListener('click', () => {
    $$('.media-card').forAll(card => card.classList.remove('active'));
    card.classList.add('active');
    if (!video.src) {
      scenery.style.display = 'block';
      const themes = {
        mountains: 'linear-gradient(#9bb7ad 0 58%, #81998a 58%)',
        road: 'linear-gradient(155deg,#91a68d 0 44%,#d0b17d 45% 53%,#686158 54%)',
        forest: 'linear-gradient(90deg,#4d6654,#76907a 45%,#3d5946)'
      };
      scenery.style.background = themes[card.dataset.media];
    }
  });
});

// Small compatibility helper for cleaner collection updates
NodeList.prototype.forAll = function(callback) { this.forEach(callback); };

$('#addTextBtn').addEventListener('click', () => {
  caption.textContent = 'Nový text';
  caption.contentEditable = 'true';
  caption.focus();
  showToast('Text sa dá upraviť priamo na plátne');
});
$$('.text-preset').forEach((preset, index) => {
  preset.addEventListener('click', () => {
    const texts = ['LETO NA HORÁCH', 'Dokumentárny film', 'Malé momenty'];
    caption.textContent = texts[index];
  });
});

$('#zoomRange').addEventListener('input', event => {
  $('#timeline').style.transform = `scaleX(${event.target.value / 100})`;
  $('#timeline').style.transformOrigin = 'left center';
});
$('#zoomIn').addEventListener('click', () => { $('#zoomRange').value = Math.min(160, +$('#zoomRange').value + 10); $('#zoomRange').dispatchEvent(new Event('input')); });
$('#zoomOut').addEventListener('click', () => { $('#zoomRange').value = Math.max(50, +$('#zoomRange').value - 10); $('#zoomRange').dispatchEvent(new Event('input')); });

$('#fullscreenBtn').addEventListener('click', () => {
  if (!document.fullscreenElement) $('#previewStage').requestFullscreen?.();
  else document.exitFullscreen?.();
});

const modal = $('#exportModal');
$('#exportBtn').addEventListener('click', () => modal.classList.remove('hidden'));
$('#closeModal').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', event => { if (event.target === modal) modal.classList.add('hidden'); });
$('#confirmExport').addEventListener('click', () => {
  modal.classList.add('hidden');
  showToast('Export začal — pripravené video bude uložené');
});

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('show'), 2400);
}

$('#undoBtn').addEventListener('click', () => showToast('Posledná akcia bola vrátená'));
$('#redoBtn').addEventListener('click', () => showToast('Akcia bola obnovená'));

$('#audioUpload').addEventListener('change', event => {
  if (event.target.files[0]) showToast(`${event.target.files[0].name} bol pridaný do zvukovej stopy`);
});
