# hooks（Claude Code 用）

プラグインで入れた場合は、この hook は hooks.json で自動で動きます。下の手順は要りません。下は、プラグインを使わず手で置く場合です。

AI（Claude Code）が .html を書いた・直したたびに check-ja-lite.mjs を回し、崩れが1件以上なら件数を AI へ返して直させる設定例です。

1. このフォルダごと、プロジェクトの中の nihongo-ui-lite/ に置きます
2. settings.example.json の中身を、プロジェクトの .claude/settings.json に写します（ほかの hook があれば PostToolUse の配列に足します）
3. 置いた場所が違うときは、command の `nihongo-ui-lite/hooks/check-ja-hook.mjs` を置いた場所に直します（プロジェクトの直下から見た住所で書きます。Windows では `"$CLAUDE_PROJECT_DIR/…"` の形だと動かなかったので、この形にしています。2026-12-07 に Windows 11 の Claude Code で確かめました）

崩れがあると、AI には次のように返ります（見本の before_整体.html を Claude Code に1行直させて、2026-12-07 に確かめた出力）。

```
日本語の画面の崩れが見つかりました（…/before_整体.html）。
スマホ 375px: 見出しが単語の途中で折れる 2件 / 本文の行間が狭い 6件 / 本文の文字が小さい 6件 / 行頭禁則 1件
PC 1280px: 見出しが単語の途中で折れる 1件 / 本文の行間が狭い 6件 / 本文の文字が小さい 6件 / 行頭禁則 0件
DESIGN-ja-lite.md の決まりに合わせて直し、直したら同じ所をもう一度数えてください。
```

崩れ0のページ（after_整体.html）と、.html 以外のファイルでは何も返しません。要る物は check-ja-lite.mjs と同じ（Node 18 以上と Playwright）です。
