// Walks through the site in a real browser, served with the security policy of _headers.
// Run with: npm run test:browser (needs Playwright and its Chromium).
import {chromium} from 'playwright';
import http from 'node:http';
import {readFileSync, existsSync, statSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(import.meta.dirname, '../..');
// The rules of _headers, applied as the host applies them: by exact path, or by prefix when the rule ends with *.
const rules = [...readFileSync(path.join(root, '_headers'), 'utf8').matchAll(/^(\/\S*)\n((?:  .+\n?)+)/gm)].map(([, route, body]) => ({route, policy: body.match(/Content-Security-Policy: (.+)/)?.[1]})).filter(rule => rule.policy);
const policyFor = pathname => rules.find(({route}) => route.endsWith('*') ? pathname.startsWith(route.slice(0, -1)) : pathname === route)?.policy;
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css'};
const server = http.createServer((request, response) => {
  const {pathname} = new URL(request.url, 'http://x');
  let file = path.join(root, decodeURIComponent(pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!file.startsWith(root) || !existsSync(file)) { response.writeHead(404).end(); return; }
  const headers = {'content-type': types[path.extname(file)] ?? 'application/octet-stream'};
  if (file.endsWith('.html')) { assert.ok(policyFor(pathname), `no policy for ${pathname}`); headers['content-security-policy'] = policyFor(pathname); }
  response.writeHead(200, headers).end(readFileSync(file));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const {EXERCISES} = new Function(readFileSync(path.join(root, 'js/exercises.js'), 'utf8') + ';return {EXERCISES}')();

const browser = await chromium.launch();
const problems = [];
async function open(url) {
  const page = await browser.newPage({viewport: {width: 1280, height: 900}});
  page.on('pageerror', error => problems.push(`${url}: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error') problems.push(`${url}: ${message.text()}`); });
  page.on('request', request => { if (!request.url().startsWith(base) && !/^(data|blob):/.test(request.url())) problems.push(`${url}: outside request ${request.url()}`); });
  page.on('dialog', dialog => dialog.accept());
  await page.goto(base + url);
  return page;
}

// Polls from the test's side: the page's policy forbids the evaluated code that waitForFunction injects.
async function until(condition, what) {
  for (let attempt = 0; attempt < 100; attempt++) { if (await condition()) return; await new Promise(resolve => setTimeout(resolve, 50)); }
  throw new Error(`Timed out: ${what}`);
}

try {
  const page = await open('');
  // Courses: one of each kind opens, with its code coloured in the right language.
  const cards = await page.locator('.course-card').evaluateAll(all => all.map(card => ({section: card.closest('section').id, data: Object.entries(card.dataset)[0]})));
  assert.equal(cards.length, 14);
  for (const {section, data: [kind, key]} of cards) {
    await page.click(`.nav-link[data-section="${section}"]`);
    await page.click(`.course-card[data-${kind}="${key}"]`);
    const modal = page.locator('.modal.active');
    const language = {chapter: 'csharp', web: 'javascript', pythonai: 'python'}[kind];
    await modal.locator(`pre.language-${language} .token`).first().waitFor({timeout: 5000}).catch(() => { throw new Error(`Le cours ${kind} ${key} ne s'ouvre pas`); });
    assert.ok((await modal.locator('h2').first().textContent()).trim());
    await modal.locator('.close').click();
  }
  console.log('PASS cours : les 14 cartes s\'ouvrent, code coloré dans leur langage');

  // Exercises: all of them are listed and open.
  await page.click('.nav-link[data-section="exercices"]');
  const counts = {};
  for (const type of ['unity', 'web', 'python']) {
    await page.click(`.btn-selector[data-type="${type}"]`);
    counts[type] = await page.locator(`#${type}-exercises .exercise-item:visible`).count();
  }
  assert.deepEqual(counts, {unity: 8, web: 5, python: 4});
  assert.equal(await page.textContent('#progressDisplay'), '0/17 (0%)');

  for (const id of Object.keys(EXERCISES)) {
    await page.click(`.btn-selector[data-type="${id.split('-')[0]}"]`);
    await page.click(`[data-exercise="${id}"]`);
    assert.equal(await page.inputValue('#userCode'), EXERCISES[id].starter, `${id}: starter code shown as written`);
    await page.click('[data-action="check"]');
    assert.match(await page.textContent('#feedback'), /code de départ|Il manque/, `${id}: the starter code is not accepted`);
    await page.fill('#userCode', EXERCISES[id].solution);
    await page.click('[data-action="check"]');
    assert.match(await page.textContent('#feedback'), /Excellent/, `${id}: the solution is accepted`);
    await page.click('[data-action="correction"]');
    const language = {unity: 'csharp', web: 'javascript', python: 'python'}[id.split('-')[0]];
    assert.ok(await page.locator(`#correction pre.language-${language}`).count(), `${id}: solution coloured as ${language}`);
    await page.locator('#exerciseModal .close').click();
  }
  assert.equal(await page.textContent('#progressDisplay'), '17/17 (100%)');
  console.log('PASS exercices : 17 listés, code de départ refusé, solution acceptée, correction dans le bon langage');

  // What the learner types is kept as typed, even when it looks like HTML, and survives a reload.
  const tricky = 'var a = "</textarea><img src=x onerror=window.pwned=1>&lt;";\nlet x = 0; requestAnimationFrame(f); ctx.fillRect(0,0,1,1);';
  await page.click('.btn-selector[data-type="web"]');
  await page.click('[data-exercise="web-1"]');
  await page.fill('#userCode', tricky);
  await page.click('[data-action="check"]');
  await page.reload();
  assert.equal(await page.textContent('#progressDisplay'), '17/17 (100%)');
  await page.click('.nav-link[data-section="exercices"]');
  await page.click('.btn-selector[data-type="web"]');
  assert.match(await page.textContent('[data-exercise="web-1"] h3'), /✅/);
  await page.click('[data-exercise="web-1"]');
  assert.equal(await page.inputValue('#userCode'), tricky);
  assert.equal(await page.evaluate(() => window.pwned), undefined);
  assert.equal(await page.locator('#exerciseModal img').count(), 0);
  // Back to the starter code.
  await page.click('[data-action="restart"]');
  assert.equal(await page.inputValue('#userCode'), EXERCISES['web-1'].starter);
  console.log('PASS saisie : conservée telle quelle après rechargement, jamais interprétée comme HTML');
  await page.close();

  // The two side sites open and work under the same policy.
  const lab = await open('unity-csharp-lab/');
  await lab.click('#play');
  await until(async () => await lab.textContent('#state') === 'Playing' && Number(await lab.inputValue('#posx')) > 0, 'the cube moves once Play is pressed');
  await lab.click('#stop');
  await lab.close();
  const duo = await open('initiation-duo/');
  assert.equal(await duo.locator('#modules > button').count(), 12);
  await duo.click('#modules > button:nth-child(3)');
  assert.match(await duo.textContent('#lesson .pill'), /Leçon 3/);
  // The quiz of a lesson: a right answer is recorded for the current profile and survives a reload.
  const right = await duo.evaluate(() => lessons[2].a);
  await duo.check(`input[name="quiz"][value="${right}"]`);
  await duo.click('#verify');
  assert.equal(await duo.textContent('#complete'), '1/12');
  await duo.reload();
  assert.equal(await duo.textContent('#complete'), '1/12');
  // The sandbox: the learner's page runs, scripts included, in an isolated frame.
  await duo.click('#run');
  const preview = duo.frameLocator('#preview');
  await preview.locator('button').click();
  assert.equal(await preview.locator('button').textContent(), 'Bravo !');
  assert.equal(await duo.frames()[1].evaluate(() => { try { return String(window.parent.document); } catch { return 'isolé'; } }), 'isolé');
  await duo.close();
  console.log('PASS laboratoire Unity C# : Play déplace le cube ; initiation à deux : 12 leçons, quiz enregistré, bac à sable isolé');

  assert.deepEqual(problems, []);
  console.log('PASS aucune erreur, aucune requête hors du site, aucune violation de la politique de sécurité');
} finally {
  await browser.close();
  server.close();
}
