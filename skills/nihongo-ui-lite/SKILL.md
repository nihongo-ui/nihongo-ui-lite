---
name: nihongo-ui-lite
description: 日本語のウェブページ（HTML、CSS、Tailwind、React の画面）を作る・直すときに使う。行間、字間、1行の字数、文字の大きさ、和文フォント、改行と禁則、見出しの折れ方を、日本語の本文に合う数値で決める決まり。
---

# 日本語の画面の決まり（nihongo-ui-lite）

日本語のページを作る・直す前に、このスキルと同じフォルダの [DESIGN-ja-lite.md](DESIGN-ja-lite.md) を読み（リポジトリの直下にある物と同じ中身）、その数値と書き方に従う。英語のページの初期値（行間1.4〜1.5、本文14px、幅いっぱいの1行、英字だけの font-family）のまま書かない。

作り終えたら、崩れを数える：
- このプラグインを入れていれば、.html を書いた・直したたびに hook が check-ja-lite.mjs を回し、崩れが1件以上なら件数が返る。返った件数が0になるまで直す
- 手で数えるときは `node <このプラグインの場所>/check-ja-lite.mjs <URL または HTML ファイル>`（Node 18 以上と Playwright が要る）
