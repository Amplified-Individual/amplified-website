import { mountLens } from './home-motion.js';

mountLens(document.getElementById('photo'), document.getElementById('lens'));

// The card DOM deliberately matches the approved markup. People, availability,
// URLs and photographs come from the generated catalog, never another array.
const people = document.getElementById('people');
async function renderCases() {
  try {
    const response = await fetch(new URL('cases.json', import.meta.url));
    if (!response.ok) throw new Error(`Case catalog: HTTP ${response.status}`);
    const cases = await response.json();
    const cards = cases.map(item => {
      const live = item.status === 'live' && Boolean(item.url);
      const li = document.createElement('li'); li.className = 'person'; li.dataset.case = item.id;
      const container = document.createElement(live ? 'a' : 'div');
      if (live) { container.href = item.url; container.setAttribute('aria-label', `Open the case with ${item.name}`); }
      const disc = document.createElement('div'); disc.className = 'disc';
      const image = document.createElement('img'); image.src = item.photo; image.alt = ''; image.loading = 'lazy'; disc.append(image);
      const who = document.createElement('div'); who.className = 'who';
      const name = document.createElement('h3'); name.textContent = item.name;
      const role = document.createElement('p'); role.className = 'role'; role.textContent = item.role || item.affiliation;
      const status = document.createElement('span'); status.className = live ? 'go' : 'soon'; status.textContent = live ? 'Open the case →' : 'Coming soon';
      who.append(name, role);
      if (item.affiliation && item.affiliation !== item.role) {
        const affiliation = document.createElement('p'); affiliation.className = 'role'; affiliation.textContent = item.affiliation; who.append(affiliation);
      }
      if (item.quote?.en) {
        if (item.quote.prompt?.en) {
          const prompt = document.createElement('p'); prompt.className = 'role'; prompt.textContent = item.quote.prompt.en; who.append(prompt);
        }
        const line = document.createElement('p'), quote = document.createElement('q');
        line.className = 'role'; quote.textContent = item.quote.en; line.append(quote); who.append(line);
      }
      who.append(status); container.append(disc, who); li.append(container); return li;
    });
    people.replaceChildren(...cards);
    const teacher = cases.find(item => item.status === 'live' && item.teacherUrl);
    if (teacher) document.querySelectorAll('a[href="jason.html#teacher"]').forEach(link => { link.href = teacher.teacherUrl; });
    // Preserve links made before the homepage replaced the case at the root.
    const legacyCase = cases.find(item => item.id === 'jason-woodard' && item.status === 'live');
    if (legacyCase && ['#teacher', '#story', '#judge', '#watch', '#reflect'].includes(location.hash)) {
      location.replace(`${legacyCase.url}${location.hash}`);
    }
  } catch (error) {
    // No invented fallback people or stale release states if the catalog fails.
    console.error(error);
  } finally { people.setAttribute('aria-busy', 'false'); }
}
renderCases();

function light(svgId, key) {
  document.querySelectorAll(`#${svgId} g[data-g]`).forEach(group => group.classList.toggle('on', group.dataset.g === key || (key === 'back' && group.dataset.g === 'you')));
}
const steps = [...document.querySelectorAll('#steps button')];
let keyboardInteraction = false;
document.addEventListener('keydown', () => { keyboardInteraction = true; }, true);
document.addEventListener('pointermove', () => { keyboardInteraction = false; }, true);
function pick(button) {
  steps.forEach(step => step.setAttribute('aria-pressed', String(step === button)));
  light('d-yellow', button.dataset.g);
}
steps.forEach(button => {
  button.addEventListener('click', () => pick(button));
  button.addEventListener('focus', () => pick(button));
  // Expanding a focused step can move a different row under a stationary
  // pointer. That incidental mouseenter must not override keyboard selection.
  button.addEventListener('mouseenter', () => { if (!keyboardInteraction) pick(button); });
  button.addEventListener('pointermove', event => { if (event.pointerType === 'mouse') pick(button); });
});
pick(steps[0]);

// These remain named groups containing the original text and teacher-plan link.
// Previewing their decorative illustration must not swallow that nested link.
const ways = [...document.querySelectorAll('.way')];
let hoveredWay = null;
function syncWays(preferred) {
  const focused = ways.find(way => way.contains(document.activeElement));
  light('d-pink', (preferred || focused || hoveredWay)?.dataset.g || 'bridge');
}
ways.forEach(way => {
  way.addEventListener('mouseenter', () => { hoveredWay = way; if (!keyboardInteraction) syncWays(way); });
  way.addEventListener('pointermove', event => { if (event.pointerType === 'mouse') syncWays(way); });
  way.addEventListener('mouseleave', () => { hoveredWay = null; syncWays(); });
  way.addEventListener('focusin', () => syncWays(way));
  way.addEventListener('focusout', () => queueMicrotask(syncWays));
  way.addEventListener('click', event => { if (!event.target.closest('a')) way.focus({ preventScroll: true }); syncWays(); });
  way.addEventListener('keydown', event => {
    if (event.target === way && ['Enter', ' '].includes(event.key)) { event.preventDefault(); light('d-pink', way.dataset.g); }
  });
});
syncWays();
