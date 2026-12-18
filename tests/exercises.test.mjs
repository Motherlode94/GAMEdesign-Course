import test from 'node:test';
import assert from 'node:assert/strict';
import {load, read} from './load.mjs';

const {EXERCISES, UNITY_COURSES, WEB_COURSES, PYTHON_AI_COURSES, ExerciseCheck} = load();
const {check, languageOf, withoutComments, list, CATALOG} = ExerciseCheck;
const ids = Object.keys(EXERCISES);

test('every exercise written is listed on the page, and nothing is listed that does not exist', () => {
  assert.deepEqual(Object.keys(CATALOG).sort(), [...ids].sort());
  const listed = Object.keys(ExerciseCheck.TRACKS).flatMap(track => list(EXERCISES, track).map(entry => entry.id));
  assert.deepEqual(listed.sort(), [...ids].sort());
  assert.deepEqual(list(EXERCISES, 'web').map(entry => entry.number), [1, 2, 3, 4, 5]);
});

test('every exercise has what the page displays', () => {
  for (const id of ids) {
    const exercise = EXERCISES[id];
    for (const field of ['description', 'starter', 'solution', 'solutionExplanation']) assert.ok(typeof exercise[field] === 'string' && exercise[field].trim(), `${id}.${field}`);
    assert.ok(exercise.tasks.length > 0 && exercise.requiredKeywords.length > 0, id);
  }
});

test('the solution of every exercise passes its own check', () => {
  for (const id of ids) assert.deepEqual(check(EXERCISES[id], EXERCISES[id].solution, languageOf(id)).missing, [], id);
  for (const id of ids) assert.equal(check(EXERCISES[id], EXERCISES[id].solution, languageOf(id)).ok, true, id);
});

test('the starter code of an exercise never passes', () => {
  for (const id of ids) {
    const result = check(EXERCISES[id], EXERCISES[id].starter, languageOf(id));
    assert.equal(result.ok, false, id);
    assert.ok(result.missing.length > 0, `${id}: the starter code already contains everything that is asked`);
    assert.equal(check(EXERCISES[id], EXERCISES[id].starter + '\n\n   ', languageOf(id)).unchanged, true, id);
  }
});

test('spacing does not matter, and one of several spellings is enough', () => {
  const power = {starter: '', requiredKeywords: ['** 2']};
  assert.equal(check(power, 'x = dx**2', 'python').ok, true);
  assert.equal(check(power, 'x = dx  **  2', 'python').ok, true);
  const score = EXERCISES['web-4'];
  for (const line of ['score++;', 'score += 10;', 'score+=1']) {
    assert.ok(!check(score, `${line} a.splice(i, 1); ctx.fillText('x', 1, 1)`, 'javascript').missing.length, line);
  }
  assert.deepEqual(check(score, 'a.splice(i, 1); ctx.fillText(1, 1, 1)', 'javascript').missing, ['score++ ou score +=']);
});

test('a keyword written in a comment does not count, a keyword in a string of code does', () => {
  const exercise = {starter: '', requiredKeywords: ['Debug.Log']};
  assert.equal(check(exercise, '// Debug.Log("x")\nint a = 1;', 'csharp').ok, false);
  assert.equal(check(exercise, '/* Debug.Log("x") */ int a = 1;', 'csharp').ok, false);
  assert.equal(check(exercise, 'Debug.Log("http://exemple.test"); // fin', 'csharp').ok, true);
  assert.equal(check({starter: '', requiredKeywords: ['random.choice']}, '# random.choice\nx = 1', 'python').ok, false);
  assert.equal(check({starter: '', requiredKeywords: ['random.choice']}, 'x = "#"; y = random.choice(a)  # ok', 'python').ok, true);
  assert.equal(withoutComments('a = "#fbbf24" // couleur', 'javascript'), 'a = "#fbbf24" ');
  assert.equal(withoutComments('"""doc # pas un commentaire"""\nx = 1 # si', 'python'), '"""doc # pas un commentaire"""\nx = 1 ');
  assert.equal(withoutComments("s = 'it\\'s // dedans' // dehors", 'javascript'), "s = 'it\\'s // dedans' ");
});

test('empty code and comment-only code are refused', () => {
  const exercise = {starter: 'int a;', requiredKeywords: ['a++']};
  assert.equal(check(exercise, '   \n', 'csharp').empty, true);
  assert.equal(check(exercise, '// a++', 'csharp').empty, true);
});

test('each track uses its own language', () => {
  assert.equal(languageOf('unity-3'), 'csharp');
  assert.equal(languageOf('web-2'), 'javascript');
  assert.equal(languageOf('python-4'), 'python');
});

test('every course card of the page opens a course that exists', () => {
  const page = read('index.html');
  const cards = (attribute, courses) => { for (const [, key] of page.matchAll(new RegExp(`data-${attribute}="([^"]+)"`, 'g'))) assert.ok(courses[key], `${attribute} ${key}`); };
  cards('chapter', UNITY_COURSES);
  cards('pythonai', PYTHON_AI_COURSES);
  cards('web', WEB_COURSES);
  assert.equal([...page.matchAll(/data-(chapter|web|pythonai)="/g)].length, 14);
  // The page reads the Python modules from window (js/python-ai.js), not the older list of js/course.js.
  assert.match(read('js/script.js'), /window\.PYTHON_AI_COURSES\?\.\[module\]/);
  for (const course of [...Object.values(UNITY_COURSES), ...Object.values(WEB_COURSES), ...Object.values(PYTHON_AI_COURSES)]) {
    for (const field of ['title', 'intro', 'code', 'explanation']) assert.ok(course[field], `${course.title}: ${field}`);
    assert.ok(Array.isArray(course.exercises), course.title);
  }
});
