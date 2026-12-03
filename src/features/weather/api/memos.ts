const API_BASE = import.meta.env.VITE_API_BASE_URL;

export interface WeatherMemo {
  id: number;
  prefecture_code: string;
  comment: string;
  image_url: string | null;
  created_at: string;
}

export const getMemos = async (prefCode: string): Promise<WeatherMemo[]> => {
  const res = await fetch(`${API_BASE}/api/memos/${prefCode}`);
  if (!res.ok) throw new Error('メモの取得に失敗しました');
  return res.json();
};

export const postMemo = async (formData: FormData): Promise<WeatherMemo> => {
  const res = await fetch(`${API_BASE}/api/memos`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('メモの投稿に失敗しました');
  return res.json();
};
