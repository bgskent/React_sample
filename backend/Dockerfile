# ベースイメージとして軽量なNode.jsを使用
FROM node:18-alpine

# コンテナ内の作業ディレクトリを指定
WORKDIR /usr/src/app

# 依存関係の定義ファイルをコピー
COPY package*.json ./

# パッケージのインストール
RUN npm install --only=production

# アプリケーションのソースコードをコピー
COPY . .

# コンテナが使用するポートを公開
EXPOSE 3000

# アプリケーションの起動コマンド
CMD ["node", "index.js"]

