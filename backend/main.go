package main

import (
	"fmt"
	"io"
	"log"
	"net/http"
)

func main() {
	// /api/weather?code=130000 のようなリクエストを受け取る
	http.HandleFunc("/api/weather", getWeatherHandler)

	// ポート8888でサーバーを起動
	fmt.Println("Server starting on :8888...")
	log.Fatal(http.ListenAndServe(":8888", nil))
}

func getWeatherHandler(w http.ResponseWriter, r *http.Request) {
	// CORS許可の設定（Reactからのアクセスを許可）
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Content-Type", "application/json")

	// URLパラメータから都道府県コードを取得（未指定なら東京: 130000）
	code := r.URL.Query().Get("code")
	if code == "" {
		code = "130000"
	}

        	// 気象庁のAPIへリクエストを送信
	baseURL := "https://www.jma.go.jp"
	path := "/bosai/forecast/data/overview_forecast/"
	jmaURL := baseURL + path + code + ".json"
	resp, err := http.Get(jmaURL)
	if err != nil {
		// サーバーのログと画面に具体的なエラー理由を出す
		log.Printf("気象庁APIへのアクセスエラー: %v\n", err)
		http.Error(w, fmt.Sprintf("Failed to fetch weather data: %v", err), http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	// 気象庁からのレスポンスをそのままReactへ返す
	body, err := io.ReadAll(resp.Body)
	if err != nil {
		http.Error(w, "Failed to read response", http.StatusInternalServerError)
		return
	}

	w.Write(body)
}

