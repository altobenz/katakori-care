# かたケア（katakori-care）

五十肩（肩関節周囲炎）の改善を目的とした、毎日続けられるリハビリ運動ガイド。
運動6種をタイマー付きでガイドし、完了すると連続日数（ストリーク）を記録します。

**公開URL: https://altobenz.github.io/katakori-care/**

- ビルド不要の静的サイト（HTML/CSS/Vanilla JS）
- データは端末のブラウザ（localStorage）にのみ保存。サーバー送信なし。
- スマホのブラウザで開いて利用。

## ローカルで確認する

`index.html` をブラウザで開くだけでも動作しますが、ESモジュールを使うため
ローカルサーバー経由を推奨します。

```bash
# 例: Python の簡易サーバー
python -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

## テスト

```bash
node --test
```

## 公開（GitHub Pages）

1. GitHub に `katakori-care` リポジトリを作成し push。
2. Settings → Pages → Deploy from a branch → `main` / `root` を選択。
3. 発行された URL をスマホで開く。

## 免責

本サイトは医療行為ではありません。強い痛み・しびれ・夜間痛がある場合は
整形外科を受診してください。
