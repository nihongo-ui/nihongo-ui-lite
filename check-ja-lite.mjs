// check-ja-lite.mjs — 日本語の画面の崩れを数える検査（無料の軽い版）
// 使い方: node check-ja-lite.mjs <URL またはHTMLファイル>
//   スマホ（375px）と PC（1280px）で開き、次の4種類を件数で出す:
//   見出しが単語の途中で折れる / 本文の行間が狭い / 本文の文字が小さい / 行頭禁則
// 要る物: Node.js 18 以上と Playwright（npm i playwright のあと npx playwright install chromium）。
//   PC の Chrome を使うときは、環境変数 CHECKJA_CHANNEL=chrome を付ける。
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

// Playwright は、この道具の置き場 → 作業中のフォルダ → 調べるファイルの置き場 の順に探す
// （プラグインで入れると道具は ~/.claude/plugins の下に置かれ、作業中のフォルダの node_modules が見えないため）
let chromium;
const from = [import.meta.url];
for (const dir of [process.env.CLAUDE_PROJECT_DIR, process.cwd(), process.argv[2] && !/^https?:/.test(process.argv[2]) ? dirname(resolve(process.argv[2])) : null]) {
  if (dir) from.push(join(dir, '_'));
}
search: for (const base of from) {
  const req = createRequire(base);
  for (const name of ['playwright', 'playwright-core', process.env.CHECKJA_PLAYWRIGHT].filter(Boolean)) {
    try { ({ chromium } = req(name)); break search; } catch (e) {}
  }
}
if (!chromium) { console.error('Playwright が見つかりません。作業中のフォルダで npm i playwright と npx playwright install chromium を打ってください。'); process.exit(2); }

const target = process.argv[2];
if (!target) { console.error('使い方: node check-ja-lite.mjs <URL またはHTMLファイル>'); process.exit(2); }
if (!/^https?:/.test(target) && !existsSync(resolve(target))) { console.error('ファイルが見つかりません: ' + target); process.exit(2); }
let url = /^https?:/.test(target) ? target : pathToFileURL(resolve(target)).href;
// 頭（<!doctype html>）の無い HTML の断片は、そのままだと互換モードで開いて数字が狂うので、頭を付けた写しで調べる
if (!/^https?:/.test(target)) {
  const src = readFileSync(resolve(target), 'utf8');
  if (!/^\s*<!doctype/i.test(src)) {
    const tmp = join(tmpdir(), 'check-ja-lite-' + Date.now() + '.html');
    process.on('exit', () => rmSync(tmp, { force: true }));
    writeFileSync(tmp, '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="' + pathToFileURL(resolve(target)).href + '"></head><body>' + src + '</body></html>');
    url = pathToFileURL(tmp).href;
    console.log('頭（<!doctype html>）が無いので、頭を付けた写しで調べます');
  }
}

// ページの中で動く検査（判定は製品版 check-ja.mjs と同じ）
function inspect() {
  const JA = /[぀-ヿ㐀-鿿]/;
  const HEAD_NG = /^[、。，．・：；？！ー－〜…‥）」』】〕〉》｝］ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶ]/;
  const count = { '見出しが単語の途中で折れる': 0, '本文の行間が狭い': 0, '本文の文字が小さい': 0, '行頭禁則': 0 };
  const seg = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  function lines(el) {
    const res = []; const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n, prevTop = null, cur = null;
    while ((n = walker.nextNode())) {
      const t = n.nodeValue;
      for (let i = 0; i < t.length; i++) {
        if (/\s/.test(t[i])) { if (cur) cur.text += t[i]; continue; }
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        const rect = r.getClientRects()[0]; if (!rect || !rect.width) continue;
        if (prevTop === null || rect.top > prevTop + rect.height * 0.5) { cur = { text: '', top: rect.top }; res.push(cur); prevTop = rect.top; }
        cur.text += t[i];
      }
    }
    return res.map(l => ({ ...l, text: l.text.trim() }));
  }
  const vis = el => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const own = el => [...el.childNodes].some(c => c.nodeType === 3 && JA.test(c.nodeValue));
  const blocks = [...document.querySelectorAll('p, li, dd, dt, td, th, blockquote, figcaption, h1, h2, h3, h4, label, button, a')].filter(el => vis(el) && JA.test(el.innerText || '') && (own(el) || !el.querySelector('p, li, div')));
  for (const el of blocks) {
    const s = getComputedStyle(el); const fs = parseFloat(s.fontSize);
    const lh = s.lineHeight === 'normal' ? 1.2 : parseFloat(s.lineHeight) / fs;
    const isHead = /^H[1-4]$/.test(el.tagName) || el.tagName === 'BUTTON' || (el.tagName === 'A' && el.closest('nav, header, button'));
    const L = lines(el);
    const isBody = !isHead && ['P', 'LI', 'DD', 'BLOCKQUOTE', 'TD'].includes(el.tagName) && (el.innerText || '').trim().length >= 30;
    if (isBody && lh < 1.6) count['本文の行間が狭い']++;
    if (isBody && fs < 15) count['本文の文字が小さい']++;
    L.forEach((l, i) => { if (i > 0 && HEAD_NG.test(l.text)) count['行頭禁則']++; });
    if (isHead && seg && L.length >= 2) {
      let pos = 0; const bounds = new Set([0]);
      const full = L.map(l => l.text).join('');
      for (const sgm of seg.segment(full)) { pos += sgm.segment.length; bounds.add(pos); }
      let acc = 0;
      for (let i = 0; i < L.length - 1; i++) { acc += L[i].text.length; if (!bounds.has(acc)) { count['見出しが単語の途中で折れる']++; break; } }
    }
  }
  return count;
}

const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.CHECKJA_CHANNEL ? { channel: process.env.CHECKJA_CHANNEL } : {}) });
let total = 0;
console.log(`対象: ${target}`);
for (const [name, vp] of [['スマホ 375px', { width: 375, height: 812 }], ['PC 1280px', { width: 1280, height: 900 }]]) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  const c = await page.evaluate(inspect);
  await page.close();
  console.log(`${name}: ` + Object.entries(c).map(([k, v]) => `${k} ${v}件`).join(' / '));
  total += Object.values(c).reduce((a, b) => a + b, 0);
}
await browser.close();
console.log('全部の崩れ（13種類）と写真つきの一覧、直しのCSSは製品版：https://komasu.booth.pm/items/9259519?utm_source=github&utm_medium=cli');
process.exit(total ? 1 : 0);
