// Loads the site's classic scripts (they declare globals) the way the page does, without a browser.
import {readFileSync} from 'node:fs';
import path from 'node:path';

export const root = path.resolve(import.meta.dirname, '..');
export const read = file => readFileSync(path.join(root, file), 'utf8');

export function load() {
  const window = {}, quiet = {log() {}, warn() {}, error() {}};
  const source = ['js/course.js', 'js/exercises.js', 'js/python-ai.js', 'js/exercise-check.js'].map(read).join('\n;\n');
  const site = new Function('window', 'console', `${source}\n;return {EXERCISES, UNITY_COURSES, WEB_COURSES, ExerciseCheck};`)(window, quiet);
  return {...site, PYTHON_AI_COURSES: window.PYTHON_AI_COURSES};
}
