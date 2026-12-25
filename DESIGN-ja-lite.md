# DESIGN-ja-lite.md — 日本語の画面の決まり（無料版）

このファイルを、Claude Code ならプロジェクトに置き、`CLAUDE.md` に `@DESIGN-ja-lite.md` の1行を書いて読み込ませます（直下に置くだけでは読まれません。フォルダの中なら `@./フォルダ名/DESIGN-ja-lite.md` と `./` から書きます。フォルダ名が日本語だと `./` が無いとき読まれません）。Cursor なら `.cursor/rules/design-ja.mdc` として置き、頭に `---` で囲んだ `alwaysApply: true` を書きます（AGENTS.md に書いてもよい）。v0・Bolt・Lovable ならチャットの最初に貼ります。

AIは英語の画面を前提に CSS を書くため、日本語では「行間が詰まる」「句読点や小さい『っ』が行の頭に来る」「見出しが単語の途中で折れる」「1行が長すぎて読めない」「漢字だけ別のフォントで出る」が起きます。以下はそれを最初から起こさないための決まりです。数値は W3C の「日本語組版処理の要件（JLREQ）」などを参考にした目安です。

---

## AIへの指示（ここから下をそのまま守ること）

あなたは日本語の画面を作るときに、次の決まりを必ず守る。英語の画面の初期値（line-height 1.2〜1.5、Inter だけの font-family、max-width なし）をそのまま使わない。作り終えたら、下の決まりを守れているかを見直してから完了とする。

### 1. フォント

- 和文のフォントを必ず指定する。欧文フォントだけを指定すると、漢字と仮名は端末ごとに別のフォントで出て、太さと形がそろわない。
- 基本の組み合わせ（ゴシック）：
  ```css
  font-family: "Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic Medium", "Yu Gothic UI", "Yu Gothic", "Meiryo", sans-serif;
  ```
- Windows の游ゴシック（Yu Gothic）は太さ 400 だと細くかすれる。Web フォントの Noto Sans JP を読まないときは "Yu Gothic Medium" を "Yu Gothic" より前に置く。
- 欧文の見た目を変えたいときだけ、欧文フォントを先に置いてよい。その場合は和文と太さが近い物を選ぶ（例：`"Inter", "Noto Sans JP", ...` は可。`"Playfair Display", "Noto Sans JP"` のように性格の違う物は不可）。
- 明朝体を使うのは見出しや短い言葉だけにし、スマホの本文には使わない。
- 和文に `font-style: italic` を使わない。日本語の斜体は機械で傾けただけの形になる。強調は太さか色で行う。
- 太さは本文 400、強調 600〜700。和文で 800〜900 は潰れるので見出しの大きい文字だけにする。
- Web フォントを読むときは `font-display: swap` にする。Google Fonts の Noto Sans JP は、太さを2つ以上頼むと全部の太さの入った可変フォントが配られ、`400;700` に絞っても全部の太さを読むのと同じ量になる（店のページ15枚の実測で平均808KB。太さ1つだけなら446KB）。字が決まっている1ページなら、使う字だけを `text=` で指定する（808KBが137KBに。`text=` に渡せるのは800字までで、超えると黙って全部入りが返る。字を書き換えたら作り直す）。Next.js の `next/font/google` には `text=` に当たる指定が無いので、その1ページだけ `<link>` で読む。字が後から増えるページは、Web フォントを読まず端末のフォントに任せる。

### 2. 文字の大きさ

| 場所 | PC | スマホ |
|---|---|---|
| 本文 | 16px | 16px（15px 未満にしない） |
| 注記・補足・フッター・カードの説明（文になっている物） | 15px | 15px（本文と同じ扱い。13〜14px にしない） |
| 札・日付・図の説明（1行で終わる30字未満の言葉だけ） | 13px | 13px（12px 未満にしない） |
| 見出し（h2） | 28〜32px | 22〜24px |
| 大見出し（h1） | 36〜48px | 26〜30px |
| ボタン | 16px | 16px |

- 漢字は画数が多いので、英語の画面と同じ 14px の本文は小さすぎる。
- 「※」で始まる注意書き、`.note`、フッターの住所や電話の段落も、句点で終わる文なら本文と同じく 15px 以上にする。目立たせたくないときは、文字を小さくせず色（`#555` 程度）で差を付ける。
- 文字の大きさは、次の土台を `<style>` の最初にそのまま写し、後ろでは変数（`var(--fs-…)`）だけで指定する。px の数値を新しく書かない。

```css
:root {
  --fs-body: 1rem;        /* 16px 本文 */
  --fs-note: 0.9375rem;   /* 15px 注記・補足・フッター・カードの説明・表のセル（文になる物の最小） */
  --fs-label: 0.8125rem;  /* 13px 札・日付・図の説明（30字未満の1行だけ） */
  --fs-h2: clamp(1.375rem, 1rem + 2vw, 2rem);
  --fs-h1: clamp(1.625rem, 1.1rem + 3vw, 3rem);
}
html { font-size: 100%; }  /* html に px を付けない（rem がずれる） */
body { font-size: var(--fs-body); line-height: 1.8; }
p, li, dd, blockquote { font-size: var(--fs-body); line-height: 1.8; }
td, th { font-size: var(--fs-note); line-height: 1.6; }
.note, .notice, .caption, small, footer, footer p, .card p {
  font-size: var(--fs-note); line-height: 1.8; color: #555;
}
.label, .tag, .date, figcaption { font-size: var(--fs-label); line-height: 1.4; }
```

- 上の `.note` や `footer p` に、あとからほかのセレクタや `@media`（スマホ用を含む）で 13px や 14px を付け直さない。

### 3. 行間と字間

| 場所 | line-height | letter-spacing |
|---|---|---|
| 本文 | 1.8（1.7〜2.0） | 0.04em |
| 見出し | 1.4（1.3〜1.5） | 0.02〜0.06em |
| ボタン・短い札 | 1.4 | 0.06em |
| 表の中 | 1.6 | 0.02em |

- 本文の line-height を 1.6 未満にしない。英語の 1.5 は日本語では詰まって見える。
- 見出しには `font-feature-settings: "palt";`（約物と仮名の詰め）を使ってよい。本文には使わない（読みにくくなる）。

### 4. 1行の字数（行の長さ）

- `<html lang="ja">` を必ず書く。言語の指定が無いと、下の `word-break: auto-phrase` も禁則も日本語として働かない。
- 本文は1行 30〜40字にする。PC では `max-width: 40em`（16px なら約 640px）を本文の箱に付ける。
- スマホは画面の幅で1行 20〜25字になるので、左右の余白は 16〜20px にする。
- 画面いっぱいの幅に本文を流さない。1行 50字を超えると目が次の行を見失う。

### 5. 改行と禁則

本文の箱に次を付ける。

```css
p, li, dd, td, th {
  line-break: strict;        /* 小さい「っ」「ゃ」や「ー」を行頭に置かない */
  overflow-wrap: anywhere;   /* 長い URL や英数字ではみ出さない */
  text-wrap: pretty;         /* 最後の行に1〜2字だけ残る「孤立」を減らす（Chrome・Safari 26。Firefox は未対応） */
}
td, th {
  overflow-wrap: break-word; /* 表のセルに anywhere を付けると、スマホで列が1字の幅まで縮む */
}
table { width: 100%; }
.table-wrap { overflow-x: auto; } /* 列の多い表は箱で包み、画面の外へはみ出させない */
h1, h2, h3, .catch, button {
  word-break: auto-phrase;   /* 文節の切れ目で改行する（Chrome 119 以降。lang="ja" が要る） */
  text-wrap: balance;        /* 行の長さをそろえる（主要3ブラウザ） */
}
/* 下の1つは必ず一緒に入れる。見出しの中に折り返さない塊（white-space: nowrap）があると、balance と重なって Chrome・Edge で頁が固まる事がある。塊のある見出しだけ balance を外す */
:is(h1, h2, h3, h4, .catch, button, .btn, summary):has(.nw, [style*="nowrap"]) { text-wrap: wrap !important; }
```

- 見出しやキャッチコピーは、単語の途中で折れると読めない。`word-break: auto-phrase` が効かないブラウザ（Safari・Firefox）のために、見出しは文節ごとに `<wbr>` を入れるか、BudouX（Google の文節区切りの道具）を使う。
- 文節の区切りは機械の推定なので、「我が／家」のように折れることがある。検査で見出しの折れが出たら、その言葉を `<span style="white-space:nowrap">我が家</span>` のように包む。`<span class="nw">` のように class で包んでもよい（`.nw { white-space: nowrap; }`）。包んだ見出しは、上の `:has` の1つで balance が外れる（外さないと Chrome・Edge で頁が固まる事がある）。だから上の `:has` の1つを必ず一緒に書く。
- `<br>` で見た目の改行を作らない。スマホで2回折れる。改行したい位置は `<wbr>` で示すか、`<span style="display:inline-block">` で文節をまとめる。
- 本文を `text-align: justify`（両端揃え）にするのは、上の禁則を付けたときだけ。
- 長い本文を中央揃えにしない。中央揃えは3行までの見出しとボタンだけ。

---

## 製品版に入っている物

この無料版は、決まりの1〜5（フォント、文字の大きさ、行間と字間、1行の字数、改行と禁則）だけです。孤立（段落の最後の行に1〜3字だけが残る崩れ）は、この無料版の決まりでは減りません（AI に店のページを書かせて数えると、ルールなし86件・無料版87件・製品版27件）。孤立を防ぐ決まりと、残った崩れに赤枠を付ける検査は製品版にあります：https://nihongo.komasu.app/go/lite-design 。ほかに製品版には次が入っています。

- 6. 文字と約物の書き方（全角英数・半角カナ・金額・句読点）
- 7. 日本の店や会社のページの型（電話と LINE の固定ボタン、税込の料金表、よくある質問、特定商取引法の表記、問い合わせ欄）
- 8. 色と余白、9. Tailwind・Next.js での書き方
- 出す前の確かめの8項目
- 検査の道具（PC とスマホの幅で崩れを見つけ、赤枠の写真と一覧を出す）と、整える道具（段落の最後の孤立を防ぐ）
- 6業種の見本（崩れた画面と直した画面）
