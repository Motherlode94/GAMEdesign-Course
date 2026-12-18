// How an exercise is checked, and the list of exercises shown on the page.
// No DOM here: these functions are run as they are by the tests (tests/exercises.test.mjs).
const ExerciseCheck = (() => {
  'use strict';

  const LEVELS = {1: 'Débutant', 2: 'Intermédiaire', 3: 'Avancé'};
  const TRACKS = {
    unity: {label: 'Unity C#', language: 'csharp'},
    web: {label: 'Jeux HTML5', language: 'javascript'},
    python: {label: 'Python IA', language: 'python'},
  };
  // Title and level of every exercise of js/exercises.js, in the order of the page.
  const CATALOG = {
    'unity-1': ['Compteur dans la console', 1], 'unity-2': ['Mouvement normalisé en diagonale', 1],
    'unity-3': ['Système de vie avec soin', 2], 'unity-4': ["Cooldown d'attaque ennemi", 2],
    'unity-5': ['Saut avec détection du sol', 2], 'unity-6': ["Collecte d'objets avec score", 2],
    'unity-7': ['Caméra qui suit le joueur', 3], 'unity-8': ['Tir avec projectiles', 3],
    'web-1': ['Canvas et carré animé', 1], 'web-2': ['Joueur contrôlé au clavier', 1],
    'web-3': ['Collisions avec des obstacles', 2], 'web-4': ['Score et objets à collecter', 2],
    'web-5': ['Système de particules', 3],
    'python-1': ['IA aléatoire', 1], 'python-2': ['Heuristique euclidienne (A*)', 2],
    'python-3': ['Arbre de décision du marchand', 3], 'python-4': ['Epsilon-greedy (Q-Learning)', 3],
  };

  const trackOf = id => String(id).split('-')[0];
  const languageOf = id => TRACKS[trackOf(id)]?.language ?? 'javascript';

  // Removes comments, so that a keyword written in a comment does not count. Strings are kept.
  function withoutComments(code, language) {
    const text = String(code), hash = language === 'python';
    let out = '', i = 0;
    while (i < text.length) {
      const c = text[i], next = text[i + 1];
      if (c === '"' || c === "'" || (c === '`' && !hash)) {
        const triple = hash && text.startsWith(c.repeat(3), i) ? c.repeat(3) : c;
        let j = i + triple.length;
        while (j < text.length && !text.startsWith(triple, j)) { if (text[j] === '\\') j++; if (triple.length === 1 && c !== '`' && text[j] === '\n') break; j++; }
        j = Math.min(text.length, j + triple.length);
        out += text.slice(i, j); i = j;
      } else if (hash ? c === '#' : c === '/' && next === '/') {
        while (i < text.length && text[i] !== '\n') i++;
      } else if (!hash && c === '/' && next === '*') {
        const end = text.indexOf('*/', i + 2);
        i = end < 0 ? text.length : end + 2;
      } else { out += c; i++; }
    }
    return out;
  }

  const squash = text => String(text).replace(/\s+/g, '');

  // A required element is one keyword, or a list of spellings of which one is enough.
  // Spaces and line breaks do not matter: "x ** 2" and "x**2" are the same.
  function check(exercise, code, language = 'javascript') {
    const written = squash(withoutComments(code, language));
    if (!written) return {ok: false, empty: true, unchanged: false, missing: []};
    const unchanged = written === squash(withoutComments(exercise.starter ?? '', language));
    const missing = [];
    for (const required of exercise.requiredKeywords ?? []) {
      const spellings = Array.isArray(required) ? required : [required];
      if (!spellings.some(spelling => written.includes(squash(spelling)))) missing.push(spellings.join(' ou '));
    }
    return {ok: missing.length === 0 && !unchanged, empty: false, unchanged, missing};
  }

  // The exercises of one track, in order, with what the page needs to list them.
  function list(exercises, track) {
    return Object.keys(CATALOG).filter(id => trackOf(id) === track && exercises[id]).map((id, index) => ({
      id, number: index + 1, title: CATALOG[id][0], level: LEVELS[CATALOG[id][1]], description: exercises[id].description,
    }));
  }

  return {CATALOG, LEVELS, TRACKS, trackOf, languageOf, withoutComments, check, list};
})();
