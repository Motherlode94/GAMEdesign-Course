import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {read, root} from './load.mjs';

const page = read('index.html');

test('the page loads nothing from another site', () => {
  assert.doesNotMatch(page, /(src|href)="(https?:)?\/\//, 'scripts and styles are served by this site');
  for (const [, , file] of page.matchAll(/<(?:script|link)[^>]+(src|href)="([^"]+)"/g)) assert.ok(existsSync(path.join(root, file)), file);
});

test('local files carry no version suffix', () => {
  assert.doesNotMatch(page, /\.(js|css)\?v=/);
});

test('no handler is written in the HTML, in the page or in what the scripts generate', () => {
  for (const file of ['index.html', 'js/script.js', 'js/editor-enhancements.js', 'js/exercise-check.js']) assert.doesNotMatch(read(file), /\son[a-z]+\s*=\s*["'`]/, file);
});

test('every page has a security policy, and only the sandbox page allows scripts written in HTML', () => {
  const rules = Object.fromEntries([...read('_headers').matchAll(/^(\/\S*)\n((?:  .+\n?)+)/gm)].map(([, route, body]) => [route, body]));
  const policy = route => rules[route]?.match(/Content-Security-Policy: (.+)/)?.[1];
  assert.equal(policy('/*'), undefined, 'no policy on /*: two matching rules would be added together');
  for (const route of ['/', '/index.html', '/unity-csharp-lab/*']) {
    assert.match(policy(route), /default-src 'self'/, route);
    assert.equal(policy(route).match(/script-src[^;]*/)[0], "script-src 'self'", route);
  }
  assert.match(policy('/initiation-duo/*'), /script-src 'self' 'unsafe-inline'/);
  assert.match(read('initiation-duo/index.html'), /<iframe id="preview"[^>]*sandbox="allow-scripts"/, 'the learner\'s page runs isolated from the site');
  for (const folder of ['unity-csharp-lab', 'initiation-duo']) assert.doesNotMatch(read(`${folder}/index.html`), /<script>|(src|href)="https?:/, folder);
});

test('the highlighting library is vendored with its licence', () => {
  assert.match(read('vendor/prism/LICENSE'), /MIT LICENSE/i);
  assert.match(read('THIRD_PARTY_NOTICES.md'), /Prism 1\.29\.0/);
});

test('the version is written once and the README quotes the same', () => {
  const {version} = JSON.parse(read('package.json'));
  assert.ok(read('README.md').includes(`Version ${version}`));
});
