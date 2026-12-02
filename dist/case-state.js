import { evidence, readings } from './case-content.js';

export const MAX_EVIDENCE = 2;
const validEvidence = new Set(evidence.map(item => item.id));

export function createState() {
  return { lang: 'en', selected: [], beforeReason: '', baseline: null,
    reflection: { stance: '', explanation: '', next: '' }, cardVisible: false, portraitIntent: 'auto' };
}

export function portraitCanPlay(state, { visible = false, reducedMotion = false, teacher = false, interviewPlaying = false, documentVisible = true } = {}) {
  return visible && documentVisible && !teacher && !interviewPlaying && state.portraitIntent !== 'pause'
    && (!reducedMotion || state.portraitIntent === 'play');
}

export function passageAt(time) {
  if (!Number.isFinite(time) || time < 0) return -1;
  let current = -1;
  readings.forEach((item, index) => { if (time >= item.time) current = index; });
  return current;
}

export function hasBaseline(state) {
  return Boolean(state.baseline && (state.baseline.selected.length || state.baseline.reason.trim()));
}

export function stanceChoices(state) {
  return hasBaseline(state) ? ['keep', 'revise', 'unsure'] : ['initial', 'unsure'];
}

export function canMakeCard(state) {
  return stanceChoices(state).includes(state.reflection.stance) && Boolean(state.reflection.explanation.trim());
}

// The first entry into the interview freezes the starting point. Later writing
// and language switches cannot silently rewrite that record.
export function transition(state, action) {
  switch (action.type) {
    case 'portraitIntent':
      return ['auto', 'play', 'pause'].includes(action.value) ? { ...state, portraitIntent: action.value } : state;
    case 'motionPreference':
      return action.reduced && state.portraitIntent === 'play' ? { ...state, portraitIntent: 'auto' } : state;
    case 'select': {
      if (state.baseline || !validEvidence.has(action.id)) return state;
      const selected = state.selected.includes(action.id)
        ? state.selected.filter(id => id !== action.id)
        : state.selected.length < MAX_EVIDENCE ? [...state.selected, action.id] : state.selected;
      return selected === state.selected ? state : { ...state, selected };
    }
    case 'beforeReason':
      return state.baseline ? state : { ...state, beforeReason: String(action.value).slice(0, 4000) };
    case 'enterInterview': {
      if (state.baseline) return state;
      const next = { ...state, baseline: { selected: [...state.selected], reason: state.beforeReason.trim() } };
      if (!stanceChoices(next).includes(next.reflection.stance)) next.reflection = { ...next.reflection, stance: '' };
      return next;
    }
    case 'language':
      return ['zh', 'en'].includes(action.lang) ? { ...state, lang: action.lang } : state;
    case 'reflection': {
      if (!['stance', 'explanation', 'next'].includes(action.field)) return state;
      const value = String(action.value).slice(0, 5000);
      if (action.field === 'stance' && !stanceChoices(state).includes(value)) return state;
      return { ...state, reflection: { ...state.reflection, [action.field]: value } };
    }
    case 'showCard':
      return canMakeCard(state) ? { ...state, cardVisible: true } : state;
    default: return state;
  }
}

export function reflectionText(state, copy) {
  if (!canMakeCard(state)) return null;
  const names = state.baseline?.selected.map(id => evidence.find(item => item.id === id)[state.lang][0]).join(state.lang === 'zh' ? '、' : ', ');
  return [
    'Amplified · C. Jason Woodard', `${copy.titleOne}${state.lang === 'en' ? ' ' : ''}${copy.titleTwo}`, '',
    copy.yourStartingPoint, hasBaseline(state) ? (names || copy.noSelection) : copy.noBaseline,
    state.baseline?.reason || '', '', copy.cardPosition, copy.stances[state.reflection.stance], '',
    copy.cardReason, state.reflection.explanation.trim(), '', copy.cardNext,
    state.reflection.next.trim() || copy.noNext, '', copy.exportSource
  ].join('\n');
}
