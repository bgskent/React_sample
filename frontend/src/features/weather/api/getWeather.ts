import type { WeatherData } from '@/features/weather/types/weather';

export const getWeather = async (code: string): Promise<WeatherData> => {
  // ブラウザで開いているホスト名（localhost や 192.168.11.93）を自動取得する
  const host = window.location.hostname;

  const response = await fetch(
    `http://${host}:8888/api/weather?code=${code}`
  );
  if (!response.ok) {
    throw new Error(`天気データの取得に失敗しました (HTTP ${response.status})`);
  }
  return response.json();
};
