# nihongo-ui-lite — AI が作る日本語のページを崩さない決まり（無料版）

> **English summary:** Free, MIT-licensed rules file (DESIGN-ja-lite.md) for AI coding tools such as Claude Code and Cursor, so the Japanese web pages they generate keep proper Japanese typography: line height, line length, CJK line-breaking (kinsoku), headings that do not break mid-word, and Japanese font fallbacks. It also includes a bookmarklet that flags these issues on any page. On five sample pages with the same copy, English-default CSS had 132 issues and CSS written from DESIGN-ja-lite.md alone had 1 ([検査の結果.md](検査の結果.md)). The docs are in Japanese because the intended users build Japanese sites. A paid edition is sold separately; everything in this repository is free to use.

## 無料版と製品版の違い

| | 無料版（このリポジトリ・MIT） | 製品版（[BOOTH](https://nihongo.komasu.app/go/github)・1,480円） |
|---|---|---|
| AI に読ませる決まり | 前半（フォント、文字の大きさ、行間と字間、1行の字数、改行と禁則） | 全部（日本の店や会社のページに要る電話と LINE のボタン、税込の料金表、特定商取引法の表記、Tailwind・Next.js の書き方まで） |
| 崩れを見つける | ブックマークレット（開いているページに赤枠と件数）、check-ja-lite.mjs（4種類の件数） | check-ja.mjs（PC とスマホの幅で13種類を数え、赤枠の写真と一覧を出す） |
| ページの型と見本 | なし | 6業種の見本（直す前と後）、段落の最後の孤立を防ぐ ja-tidy.js |

![定食屋の見本ページを製品版の検査に通したスマホの幅の写真。崩れた所に赤い枠が付く](images/check-redframe-sp.png)

AIに日本語のページを作らせると起きる崩れ（行間が詰まる、1行が長すぎる、見出しが単語の途中で折れる、句読点や小さい「っ」が行の頭に来る、漢字だけ別のフォントで出る）を防ぐ決まりの一部と、押すだけの検査です。

- DESIGN-ja-lite.md：AIに読ませる決まり（フォント、文字の大きさ、行間と字間、1行の字数、改行と禁則）
- ブックマークレット.html：開いて、ボタンをブックマークバーへドラッグ。調べたいページで押すと、崩れに赤枠が付いて件数が出ます

製品版には、日本の店や会社のページの型、Tailwind・Next.js の書き方、PC とスマホの幅で写真と一覧を出す検査の道具、孤立を防ぐ整える道具、6業種の見本が入っています。

## 使い方

- Claude Code（いちばん手軽）：Claude Code の中で次の2行を打つと、決まり（スキル）と、.html を書いたたびに崩れを数える hook がまとめて入ります
  ```
  /plugin marketplace add nihongo-ui/nihongo-ui-lite
  /plugin install nihongo-ui-lite@nihongo-ui
  ```
  hook が件数を数えるには Node 18 以上と Playwright が要ります。作業するフォルダで `npm i playwright` と `npx playwright install chromium` を打ってください。外すときは `/plugin uninstall nihongo-ui-lite@nihongo-ui`
- Claude Code（プラグインを使わずに置く）：プロジェクトに .claude/rules/ フォルダを作って DESIGN-ja-lite.md を置き、ファイルの頭に次の4行を足します。画面のファイルを読み書きするときだけ読まれます（[Claude Code の公式の説明](https://code.claude.com/docs/en/memory) の Path-specific rules。2026-12-03 に書いてあった手順）。毎回読ませたいときは、代わりに CLAUDE.md に `@DESIGN-ja-lite.md` の1行を書きます
  ```
  ---
  paths:
    - "**/*.{html,css,tsx,jsx}"
  ---
  ```
- Cursor：DESIGN-ja-lite.md をプロジェクトに置き、.cursor/rules から「日本語の画面はこの決まりで作る」と指します
- v0：プロンプト欄の「+」→ Instructions → New Instruction を開き、Title に「日本語の画面の決まり」、Rule に DESIGN-ja-lite.md の中身を貼って Add。使うチャットで「+」からこの項目にチェックを入れると、チェックを外すまで効きます（[v0 の公式の説明](https://v0.app/docs/instructions)。2026-12-02 に書いてあった手順。文字数の上限は説明に書かれていません）
- ChatGPT：DESIGN-ja-lite.md の中身を最初の指示に貼ります
- 調べる：https://nihongo.komasu.app/ に HTML を貼るか、ブックマークレット.html のボタンをブックマークバーへドラッグして、調べたいページで押します
- 件数だけ端末で数える：`node check-ja-lite.mjs <URL または HTML ファイル>`（スマホ375pxとPC1280pxで、見出しの途中折れ・行間・文字の小ささ・行頭禁則を数えます）
- 要る物：Node 18 以上と Playwright（`npm i playwright` のあと `npx playwright install chromium`）。PC の Chrome を使うなら環境変数 CHECKJA_CHANNEL=chrome
- AI が直すたびに数える（Claude Code）：hooks/settings.example.json の中身を .claude/settings.json に写すと、AI が .html を書いた・直したたびに check-ja-lite.mjs が回り、崩れが1件以上なら件数が AI へ返って直させます。崩れ0のときと .html 以外では何もしません（command の住所は置いた場所に合わせて直します）
- 見本ページ（5業種）で数えた結果は 検査の結果.md（同じ本文で、決まり無し132件 → DESIGN-ja-lite.md だけを読ませた CSS で1件）。AI にページ全体を書かせて数えた別の試し（3業種×5回、106件→69件→注記の節を直して4件）は Zenn の記事 https://zenn.dev/nihongo_ui/articles/858c7a9ae47f5b にあり、数えた物が違います

## 読まれているかの確かめ方

AI に「DESIGN-ja-lite の決まりで本文の行間と字間はいくつ？ファイルは開かずに答えて」と聞きます。
「1.8（1.7〜2.0）と 0.04em」が返れば読まれています。「分からない」と返るか、ファイルを開きに行くなら読まれていないので、CLAUDE.md の `@` の行を見直します。

## 取り込む前に確かめる所

- DESIGN-ja-lite.md は文だけのファイルです。AI に読ませても何も自動では動きません。hook は hooks/ に分けてあり、プラグインとして入れたとき（hooks.json）か、自分で .claude/settings.json に書いたときに動きます（hooks/check-ja-hook.mjs は渡されたファイルの名前を読み、check-ja-lite.mjs を回して件数を返すだけです）
- check-ja-lite.mjs は、渡した URL か HTML ファイルを手元の Playwright で開いて数えるだけです。書き込むのは、HTML ファイルを渡したときに OS の一時フォルダへ置く1枚（check-ja-lite-<時刻>.html）だけで、調べた中身をどこかへ送る処理はありません
- ブックマークレットは、押したページの中に赤枠と件数を出すだけで、fetch などの外へ送る処理は持っていません
- ライセンスは MIT です（LICENSE）

## note の記事版（980円）

この無料版は1〜5節です。6〜9節（文字と約物、店や会社のページの型、色と余白、Tailwind での書き方）と直しの CSS、効かない時の表を足した全文を、記事の形で note に置いています（980円・ファイル付き。上の表の BOOTH の製品版とは別の品で、検査の道具と見本は付きません）：https://nihongo.komasu.app/n/github

6業種の見本と、写真と一覧を出す検査の道具まで入った製品版は BOOTH にあります：

https://nihongo.komasu.app/go/github

## ライセンス

MIT
