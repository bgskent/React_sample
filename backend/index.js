const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { Storage } = require('@google-cloud/storage');

// 1. Express と CORS の有効化
const app = express();
app.use(cors());
app.use(express.json());

// 2. GCSバケットの指定
const storage = new Storage();
const bucketName = process.env.BUCKET_NAME || 'sample-516402-weather-data';
const bucket = storage.bucket(bucketName);

// 3. Multer の設定（メモリ上に画像データを保持）
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 最大10MBに制限（必要に応じて調整してください）
  },
});

// ==========================================
// 4. エンドポイント実装
// ==========================================

// ① ヘルスチェック用：GET /
app.get('/', (req, res) => {
  res.status(200).send('OK');
});

// ② メモ一覧取得：GET /api/memos/:prefCode
app.get('/api/memos/:prefCode', async (req, res) => {
  try {
    const { prefCode } = req.params;
    const file = bucket.file(`memos/${prefCode}.json`);

    // ファイルの存在確認
    const [exists] = await file.exists();
    if (!exists) {
      return res.status(200).json([]);
    }

    // ファイルをダウンロードしてJSONパース
    const [content] = await file.download();
    const memos = JSON.parse(content.toString('utf8'));

    res.status(200).json(memos);
  } catch (error) {
    console.error('メモ一覧の取得に失敗しました:', error);
    res.status(500).json({ error: 'メモ一覧の取得に失敗しました。' });
  }
});

// ③ メモ・画像投稿：POST /api/memos
app.post('/api/memos', upload.single('image'), async (req, res) => {
  try {
    const { prefecture_code, comment } = req.body;

    // 必須パラメータの簡易バリデーション
    if (!prefecture_code || !comment) {
      return res.status(400).json({ error: '都道府県コードとコメントは必須です。' });
    }

    let imageUrl = null;

    // 1. 画像のアップロード（req.file がある場合のみ）
    if (req.file) {
      // 日本語や特殊文字をアンダースコアに置換し、先頭にタイムスタンプを付与
      const safeOriginalName = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileName = `images/${Date.now()}_${safeOriginalName}`;
      const imageFile = bucket.file(fileName);

      // GCSへ保存
      await imageFile.save(req.file.buffer, {
        metadata: {
          contentType: req.file.mimetype,
        },
      });

      // 公開URLを取得（バケットが公開設定になっている前提の標準URL）
      imageUrl = imageUrl = imageFile.publicUrl();
    }

    // 2. 既存JSONの読み込みと追記
    const memoFile = bucket.file(`memos/${prefecture_code}.json`);
    const [exists] = await memoFile.exists();

    let memos = [];
    if (exists) {
      const [content] = await memoFile.download();
      memos = JSON.parse(content.toString('utf8'));
    }

    const now = new Date();
    const newMemo = {
      id: now.getTime(),
      prefecture_code,
      comment,
      image_url: imageUrl,
      created_at: now.toISOString(),
    };

    // 新しい投稿が上に来るよう配列の先頭に追加
    memos.unshift(newMemo);

    // 3. JSONの上書き保存（キャッシュ無効化設定を付与）
    await memoFile.save(JSON.stringify(memos, null, 2), {
      metadata: {
        contentType: 'application/json',
        cacheControl: 'no-cache',
      },
    });

    // 4. レスポンス返却
    res.status(201).json(newMemo);
  } catch (error) {
    console.error('メモの投稿に失敗しました:', error);
    res.status(500).json({ error: 'メモの投稿に失敗しました。' });
  }
});

// ==========================================
// 5. サーバーの待ち受け設定
// ==========================================
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

