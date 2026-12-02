import { copy, evidence, readings } from './case-content.js';
import { createState, transition, hasBaseline, stanceChoices, canMakeCard, reflectionText, portraitCanPlay, passageAt } from './case-state.js';

document.documentElement.classList.add('js');

let state = createState();
let choiceError = false;
let reflectionMessage = '';
let videoFailed = false;
let caseScroll = 0;
let caseFocus = null;
let caseURL = location.pathname + location.search;
const $ = selector => document.querySelector(selector);
const t = key => copy[state.lang][key];
const stamp = n => `${Math.floor(n / 60)}:${Math.floor(n % 60).toString().padStart(2, '0')}`;
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const moveTo = element => { element.scrollIntoView({ behavior: motionPreference.matches ? 'auto' : 'smooth', block: 'start' }); element.focus({ preventScroll: true }); };
const names = ids => ids.map(id => evidence.find(item => item.id === id)[state.lang][0]);
const joinNames = list => list.join(state.lang === 'zh' ? '、' : ' · ');

function renderNote() {
  // The slip shows the live selection before the interview, the frozen record after.
  const list = $('#note-list'); list.replaceChildren();
  const ids = state.baseline ? state.baseline.selected : state.selected;
  if (!ids.length) {
    const li = document.createElement('li'); li.className = 'empty'; li.textContent = t('noteEmpty'); list.append(li);
  } else {
    for (const name of names(ids)) { const li = document.createElement('li'); li.textContent = name; list.append(li); }
    if (!state.baseline && ids.length === 1) { const li = document.createElement('li'); li.className = 'more'; li.setAttribute('aria-hidden', 'true'); li.textContent = t('pinOneMore'); list.append(li); }
  }
  const watch = $('#watch-note-list');
  if (state.baseline) watch.textContent = hasBaseline(state) ? (joinNames(names(state.baseline.selected)) || state.baseline.reason || t('noSelection')) : t('watchNoteSkipped');
  else watch.textContent = ids.length ? joinNames(names(ids)) : t('noteEmpty');
}

function renderEvidence() {
  const host = $('#choices');
  host.replaceChildren();
  for (const item of evidence) {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'choice'; button.dataset.choice = item.id;
    button.setAttribute('aria-pressed', String(state.selected.includes(item.id)));
    button.disabled = Boolean(state.baseline);
    const title = document.createElement('strong'), sub = document.createElement('small');
    title.textContent = item[state.lang][0]; sub.textContent = item[state.lang][1]; button.append(title, sub);
    button.addEventListener('click', () => {
      const next = transition(state, { type: 'select', id: item.id });
      choiceError = next === state; state = next;
      for (const child of host.children) child.setAttribute('aria-pressed', String(state.selected.includes(child.dataset.choice)));
      $('#choice-count').textContent = t('count')(state.selected.length);
      $('#choice-message').textContent = choiceError ? t('limitMessage') : '';
      renderNote();
    });
    host.append(button);
  }
  $('#choice-count').textContent = t('count')(state.selected.length);
  $('#choice-message').textContent = choiceError ? t('limitMessage') : '';
  $('#before-reason').readOnly = Boolean(state.baseline);
  $('#before-locked').hidden = !state.baseline;
  $('#before-locked').textContent = t(hasBaseline(state) ? 'beforeLocked' : 'beforeSkipped');
  $('#before-actions').hidden = Boolean(state.baseline);
  document.querySelector('.note-promise').hidden = Boolean(state.baseline);
  renderNote();
}

function renderReadings() {
  const host = $('#chapters'); host.replaceChildren();
  readings.forEach((item, index) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'chapter-button'; button.dataset.chapter = String(index);
    button.setAttribute('aria-label', `${t('seek')(stamp(item.time))}: ${item[state.lang]}`);
    const time = document.createElement('time'), passage = document.createElement('span');
    time.textContent = stamp(item.time); passage.textContent = item.short[state.lang]; button.append(time, passage);
    button.addEventListener('click', () => { seekTo(index); $('#case-video').focus({ preventScroll: true }); }); host.append(button);
  });
  updateChapter();
}

function seekTo(index, { pause = false } = {}) {
  const item = readings[index];
  if (!item) return;
  enterInterview();
  const video = $('#case-video');
  if (pause) video.pause();
  const seek = () => {
    if (pause) video.pause();
    video.currentTime = item.time;
    updateChapter();
  };
  if (video.readyState >= 1) seek();
  else { video.addEventListener('loadedmetadata', seek, { once: true }); video.load(); }
}

function renderPathSeek() {
  const item = readings[readings.length - 1], button = $('#path-seek');
  const time = document.createElement('time'); time.textContent = stamp(item.time);
  button.replaceChildren(time, document.createTextNode(item.short[state.lang]));
  button.setAttribute('aria-label', t('seek')(stamp(item.time)) + ': ' + item.short[state.lang]);
}

function updateChapter() {
  const video = $('#case-video');
  const active = video.readyState >= 1 && state.baseline ? passageAt(video.currentTime) : -1;
  const detail = $('#passage-detail'), text = active >= 0 ? readings[active][state.lang] : '';
  if (detail.textContent !== text) detail.textContent = text;
  document.querySelectorAll('[data-chapter]').forEach((button, index) => {
    button.classList.toggle('is-current', index === active);
    if (index === active) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
  });
}

function renderBaseline() {
  $('#reflect-title').textContent = t(hasBaseline(state) ? 'reflectTitle' : 'reflectInitialTitle');
  $('#before-summary').hidden = !hasBaseline(state);
  $('#no-baseline').hidden = hasBaseline(state);
  $('#no-baseline').textContent = t(state.baseline ? 'noBaseline' : 'noteNotYet');
  $('#before-choices').textContent = joinNames(names(state.baseline?.selected || [])) || t('noSelection');
  $('#before-text').textContent = state.baseline?.reason || '';
}

function renderStances() {
  const host = $('#stance-choices'); host.replaceChildren();
  for (const value of stanceChoices(state)) {
    const label = document.createElement('label'), input = document.createElement('input'), strong = document.createElement('strong');
    label.className = 'stance';
    input.type = 'radio'; input.name = 'stance'; input.value = value; input.checked = state.reflection.stance === value;
    strong.textContent = t('stances')[value];
    label.append(input, strong);
    input.addEventListener('change', () => {
      state = transition(state, { type: 'reflection', field: 'stance', value }); renderCard(); updateReflectionMessage();
    }); host.append(label);
  }
}

function updateReflectionMessage() {
  const missingStance = Boolean(reflectionMessage) && !stanceChoices(state).includes(state.reflection.stance);
  const missingReason = Boolean(reflectionMessage) && !state.reflection.explanation.trim();
  $('.stance-field').setAttribute('aria-invalid', String(missingStance));
  $('#after-reason').setAttribute('aria-invalid', String(missingReason));
  if (reflectionMessage) $('#reflection-message').textContent = canMakeCard(state) ? t(state.cardVisible ? 'cardReady' : 'readyToCreate') : t(state.cardVisible ? 'incompleteCard' : 'emptyReflection');
}

function renderCard() {
  $('#reflection-card').hidden = !state.cardVisible;
  if (!state.cardVisible) return;
  $('#card-before-choices').textContent = hasBaseline(state) ? $('#before-choices').textContent : t('noBaseline');
  $('#card-before-reason').textContent = state.baseline?.reason || '';
  $('#card-position').textContent = t('stances')[state.reflection.stance] || t('incompleteCard');
  $('#card-reason').textContent = state.reflection.explanation.trim() || t('incompleteCard');
  const next = state.reflection.next.trim();
  $('#card-next').textContent = next; $('#card-next').hidden = !next; $('#card-next-label').hidden = !next;
  $('#download-reflection').disabled = !canMakeCard(state);
}

function enterInterview() {
  if (state.baseline) return;
  state = transition(state, { type: 'enterInterview' });
  choiceError = false;
  renderEvidence(); renderBaseline(); renderStances(); renderCard(); updateReflectionMessage();
}

function renderLanguage() {
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(element => { const value = t(element.dataset.i18n); if (typeof value === 'string') element.textContent = value; });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-alt]').forEach(element => { element.alt = t(element.dataset.i18nAlt); });
  document.querySelectorAll('[data-i18n-aria]').forEach(element => { element.setAttribute('aria-label', t(element.dataset.i18nAria)); });
  document.querySelectorAll('[data-lang]').forEach(element => element.setAttribute('aria-pressed', String(element.dataset.lang === state.lang)));
  renderEvidence(); renderBaseline(); renderStances(); renderReadings(); renderPathSeek(); renderCard(); updateReflectionMessage();
  const plan = $('#lesson-plan'); plan.replaceChildren();
  t('lesson').forEach(row => {
    const element = document.createElement('div'); element.className = 'lesson-row';
    row.forEach((value, index) => { const span = document.createElement('span'); span.className = ['lesson-time', 'lesson-title', 'lesson-description'][index]; span.textContent = value; element.append(span); }); plan.append(element);
  });
  $('#download-teacher').href = `assets/teaching-note-${state.lang}.md`;
  $('#video-error').textContent = videoFailed ? t('videoError') : '';
  renderHero();
  // Keep <video>, its sources and the learner's fields intact across locales.
}

// Teacher view: a separate view on the same page, so the learner's flow is never interrupted.
function openTeacher() {
  if (document.body.dataset.view === 'teacher') return;
  caseScroll = window.scrollY;
  caseFocus = document.activeElement;
  if (location.hash !== '#teacher') caseURL = location.pathname + location.search + location.hash;
  $('#case-video').pause();
  document.body.dataset.view = 'teacher';
  syncHero();
  if (location.hash !== '#teacher') history.pushState(null, '', '#teacher');
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('#educators').focus({ preventScroll: true });
}
function closeTeacher(target) {
  if (document.body.dataset.view !== 'teacher') return;
  document.body.dataset.view = 'case';
  if (location.hash === '#teacher') history.replaceState(null, '', target ? `#${target}` : caseURL);
  if (target) { if (target === 'watch') enterInterview(); moveTo(document.getElementById(target)); }
  else {
    const focus = caseFocus?.isConnected && caseFocus !== document.body && caseFocus.getClientRects().length ? caseFocus : $('#top');
    focus.focus({ preventScroll: true });
    window.scrollTo({ top: caseScroll, behavior: 'instant' });
  }
  syncHero();
}

// Progress marker follows the reader through the four chapters.
function watchProgress() {
  const links = new Map([...document.querySelectorAll('[data-step]')].map(link => [link.dataset.step, link]));
  const visible = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) visible.set(entry.target.id === 'story' ? 'top' : entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
    let best = null, ratio = 0;
    for (const [step, value] of visible) if (value > ratio) { best = step; ratio = value; }
    links.forEach((link, step) => { if (step === best) link.setAttribute('aria-current', 'step'); else link.removeAttribute('aria-current'); });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, .01, .25, .5, 1] });
  for (const id of ['top', 'story', 'judge', 'watch', 'reflect']) observer.observe(document.getElementById(id));
}

document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => { state = transition(state, { type: 'language', lang: button.dataset.lang }); renderLanguage(); }));
document.querySelectorAll('[data-open-teacher]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); openTeacher(); }));
document.querySelectorAll('[data-close-teacher]').forEach(button => button.addEventListener('click', () => closeTeacher()));
document.querySelectorAll('[data-walk]').forEach(button => button.addEventListener('click', () => closeTeacher(button.dataset.walk)));
document.querySelectorAll('[data-enter-interview]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); if (document.body.dataset.view === 'teacher') { closeTeacher('watch'); return; } enterInterview(); moveTo($('#watch')); }));
document.querySelectorAll('[data-step]:not([data-enter-interview])').forEach(link => link.addEventListener('click', event => { if (document.body.dataset.view !== 'teacher') return; event.preventDefault(); closeTeacher(link.dataset.step); }));
function syncView() {
  if (location.hash === '#teacher') openTeacher();
  else {
    const hash = location.hash.slice(1);
    const changedURL = location.pathname + location.search + location.hash !== caseURL;
    const target = changedURL && ['top', 'story', 'judge', 'watch', 'reflect'].includes(hash) ? hash : undefined;
    closeTeacher(target);
  }
}
window.addEventListener('popstate', syncView);
window.addEventListener('hashchange', syncView);
$('#path-seek').addEventListener('click', () => {
  seekTo(readings.length - 1, { pause: true });
  const video = $('#case-video');
  video.scrollIntoView({ behavior: motionPreference.matches ? 'auto' : 'smooth', block: 'center' });
  video.focus({ preventScroll: true });
});
$('#before-reason').addEventListener('input', event => { state = transition(state, { type: 'beforeReason', value: event.target.value }); });
$('#case-video').addEventListener('play', enterInterview);
$('#case-video').addEventListener('timeupdate', updateChapter);
$('#case-video').addEventListener('seeked', updateChapter);
$('#case-video').addEventListener('error', () => { videoFailed = true; $('#video-error').textContent = t('videoError'); });
$('#case-video source').addEventListener('error', () => { videoFailed = true; $('#video-error').textContent = t('videoError'); });
for (const [id, field] of [['after-reason', 'explanation'], ['next-evidence', 'next']]) {
  $(`#${id}`).addEventListener('input', event => { state = transition(state, { type: 'reflection', field, value: event.target.value }); renderCard(); updateReflectionMessage(); });
}
$('#create-reflection').addEventListener('click', () => {
  reflectionMessage = 'attempted';
  if (!canMakeCard(state)) {
    updateReflectionMessage();
    if (!state.reflection.stance) $('#stance-choices input').focus(); else $('#after-reason').focus();
    return;
  }
  state = transition(state, { type: 'showCard' }); renderCard(); updateReflectionMessage(); moveTo($('#reflection-card'));
});
$('#download-reflection').addEventListener('click', () => {
  const content = reflectionText(state, copy[state.lang]); if (!content) return;
  const url = URL.createObjectURL(new Blob(['﻿' + content], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = `amplified-my-reflection-${state.lang}.txt`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// Portrait playback is independent of the interview and never records a note.
const hero = $('#hero-video'), heroToggle = $('#hero-toggle');
function enforceSilentPortrait() {
  if (!hero.defaultMuted) hero.defaultMuted = true;
  if (!hero.muted) hero.muted = true;
}
function renderHero() {
  heroToggle.setAttribute('aria-pressed', String(hero.paused));
  heroToggle.textContent = t(hero.paused ? 'heroPlay' : 'heroPause');
}
function mayPlayHero() {
  return portraitCanPlay(state, {
    visible: hero.dataset.visible === 'true', reducedMotion: motionPreference.matches,
    teacher: document.body.dataset.view === 'teacher', interviewPlaying: !$('#case-video').paused,
    documentVisible: document.visibilityState === 'visible'
  });
}
function syncHero() {
  enforceSilentPortrait();
  if (!mayPlayHero()) { hero.pause(); renderHero(); return; }
  if (!hero.paused) { renderHero(); return; }
  const request = hero.play();
  if (request) request.then(() => { if (!mayPlayHero()) hero.pause(); renderHero(); }).catch(renderHero);
}
heroToggle.addEventListener('click', () => {
  state = transition(state, { type: 'portraitIntent', value: hero.paused ? 'play' : 'pause' });
  syncHero();
});
hero.addEventListener('volumechange', enforceSilentPortrait);
hero.addEventListener('play', () => { enforceSilentPortrait(); if (!mayPlayHero()) hero.pause(); renderHero(); });
hero.addEventListener('pause', renderHero);
new IntersectionObserver(([entry]) => { hero.dataset.visible = String(entry.isIntersecting); syncHero(); }).observe(hero);
$('#case-video').addEventListener('play', () => {
  state = transition(state, { type: 'portraitIntent', value: 'pause' });
  syncHero();
});
const motionChanged = () => {
  state = transition(state, { type: 'motionPreference', reduced: motionPreference.matches });
  syncHero();
};
if (motionPreference.addEventListener) motionPreference.addEventListener('change', motionChanged);
else motionPreference.addListener(motionChanged);
document.addEventListener('visibilitychange', syncHero);
window.addEventListener('pagehide', () => hero.pause());
window.addEventListener('pageshow', syncHero);

enforceSilentPortrait();
renderLanguage();
watchProgress();
if (location.hash === '#teacher') openTeacher();
syncHero();
