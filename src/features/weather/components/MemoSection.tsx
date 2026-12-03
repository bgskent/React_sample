import React, { useState, useRef } from 'react';
import { useMemos, useCreateMemo } from '../hooks/useMemos'; // フックのパスは環境に合わせて調整してください

interface MemoSectionProps {
  prefCode: string;
}

export const MemoSection: React.FC<MemoSectionProps> = ({ prefCode }) => {
  // 1. Props と State の定義
  const [comment, setComment] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: memos, isLoading, isError } = useMemos(prefCode);
  const createMemo = useCreateMemo(prefCode);

  // 2. フォーム送信ハンドラ（handleSubmit）
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const formData = new FormData();
    formData.append('prefecture_code', prefCode);
    formData.append('comment', comment);
    if (file) {
      formData.append('image', file);
    }

    createMemo.mutate(formData, {
      onSuccess: () => {
        setComment('');
        setFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      },
    });
  };

  return (
    <section style={{ marginTop: '24px' }}>
      <h2>天気メモ・空の写真</h2>

      {/* 3. 投稿フォームの JSX */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="今の天気や空の様子を入力してください..."
          rows={3}
          required
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        />

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>
            空の写真（任意）:
          </label>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </div>

        <button
          type="submit"
          disabled={createMemo.isPending || !comment.trim()}
          style={{
            padding: '10px 16px',
            borderRadius: '4px',
            border: 'none',
            backgroundColor: createMemo.isPending ? '#999' : '#007bff',
            color: '#fff',
            cursor: createMemo.isPending ? 'not-allowed' : 'pointer',
            alignSelf: 'flex-start',
          }}
        >
          {createMemo.isPending ? '投稿中...' : '投稿する'}
        </button>
      </form>

      {/* 4. メモ一覧表示の JSX */}
      <div>
        {isLoading && <p>読み込み中...</p>}
        {isError && <p style={{ color: 'red' }}>取得エラー</p>}

        {!isLoading && !isError && memos?.length === 0 && (
          <p style={{ color: '#666' }}>まだ投稿がありません。</p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {memos?.map((memo) => (
            <div
              key={memo.id}
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: '#fafafa',
              }}
            >
              <p style={{ margin: '0 0 8px 0', whiteSpace: 'pre-wrap' }}>
                {memo.comment}
              </p>

              {memo.image_url !== null && (
                <div style={{ marginBottom: '8px' }}>
                  <img
                    src={memo.image_url}
                    alt="空の写真"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '300px',
                      borderRadius: '8px',
                    }}
                  />
                </div>
              )}

              <small style={{ color: '#666' }}>
                {new Date(memo.created_at).toLocaleString('ja-JP')}
              </small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

