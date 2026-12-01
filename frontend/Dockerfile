FROM node:22-alpine

WORKDIR /app

# package.json を先にコピーしてイメージ内でインストールを実行する
COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
