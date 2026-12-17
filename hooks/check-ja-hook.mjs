// check-ja-hook.mjs — Claude Code の PostToolUse hook で、AI が .html を書いた・直したたびに check-ja-lite.mjs を回す受け口
// 崩れが1件以上なら、件数を AI へ返して直させる（終了コード2で stderr が AI に渡る）。崩れ0のときと .html 以外は何もしない。
// プラグインで入れると hooks.json で自動で動く。手で置くときの置き方は hooks/README.md。
import { spawnSync } from 'node:child_process';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;
let file;
try { file = JSON.parse(raw)?.tool_input?.file_path; } catch (e) { process.exit(0); }
if (!file || !['.html', '.htm'].includes(extname(file).toLowerCase())) process.exit(0);

const checker = join(dirname(fileURLToPath(import.meta.url)), '..', 'check-ja-lite.mjs');
const r = spawnSync(process.execPath, [checker, file], { encoding: 'utf8', timeout: 100000 });
const lines = (r.stdout || '').split('\n').filter(l => /件/.test(l) && !/製品版/.test(l));
if (r.status === 1 && lines.length) {
  process.stderr.write(`日本語の画面の崩れが見つかりました（${file}）。\n${lines.join('\n')}\nDESIGN-ja-lite.md の決まりに合わせて直し、直したら同じ所をもう一度数えてください。\n`);
  process.exit(2);
}
if (r.status !== 0) {
  process.stderr.write(`日本語の画面の崩れを数えられませんでした（${file}）。${(r.stderr || '').trim().split('\n').slice(-2).join(' ')}
検査には Node.js 18 以上と Playwright（npx playwright install chromium）が要ります。入っているのに数えられないときは、ページが重すぎるか開けない可能性があります。hooks/README.md を見るよう、使っている人に伝えてください。
`);
  process.exit(2);
}
process.exit(0);
