// check-ja-hook.mjs — Claude Code の PostToolUse hook で、AI が .html を書いた・直したたびに check-ja-lite.mjs を回す受け口
// 崩れが1件以上なら、件数を AI へ返して直させる（終了コード2で stderr が AI に渡る）。崩れ0のときと .html 以外は何もしない。
// 置き方は hooks/README.md。自分で .claude/settings.json に書いたときだけ動く。
import { spawnSync } from 'node:child_process';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;
let file;
try { file = JSON.parse(raw)?.tool_input?.file_path; } catch (e) { process.exit(0); }
if (!file || !['.html', '.htm'].includes(extname(file).toLowerCase())) process.exit(0);

const checker = join(dirname(fileURLToPath(import.meta.url)), '..', 'check-ja-lite.mjs');
const r = spawnSync(process.execPath, [checker, file], { encoding: 'utf8' });
if (r.status === 1) {
  const lines = (r.stdout || '').split('\n').filter(l => /件/.test(l) && !/製品版/.test(l));
  process.stderr.write(`日本語の画面の崩れが見つかりました（${file}）。\n${lines.join('\n')}\nDESIGN-ja-lite.md の決まりに合わせて直し、直したら同じ所をもう一度数えてください。\n`);
  process.exit(2);
}
process.exit(0);
