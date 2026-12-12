package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"
)

type Solution struct {
	ID              int     `json:"id"`
	Title           string  `json:"title"`
	Category        string  `json:"category"`
	Price           int     `json:"price"`
	DiscountPercent int     `json:"discountPercent"`
	Rating          float64 `json:"rating"`
	IsAvailable     bool    `json:"isAvailable"`
	Stack           string  `json:"stack"`
	Term            string  `json:"term"`
	Summary         string  `json:"summary"`
}

type PromoRequest struct {
	Code string `json:"code"`
}

type PromoResponse struct {
	Valid    bool    `json:"valid"`
	Code     string  `json:"code"`
	Discount float64 `json:"discount"`
	Message  string  `json:"message"`
}

type FeedbackRequest struct {
	Name    string `json:"name"`
	Email   string `json:"email"`
	Phone   string `json:"phone"`
	Message string `json:"message"`
	Source  string `json:"source"`
}

type FeedbackRecord struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email,omitempty"`
	Phone     string    `json:"phone,omitempty"`
	Message   string    `json:"message,omitempty"`
	Source    string    `json:"source"`
	CreatedAt time.Time `json:"createdAt"`
}

var (
	solutions = []Solution{
		{ID: 1, Title: "B2B / B2C Веб-платформа и кабинет", Category: "web", Price: 280000, DiscountPercent: 15, Rating: 4.9, IsAvailable: true, Stack: "React · Node.js · PostgreSQL", Term: "от 6 недель", Summary: "Каталог, личные кабинеты, роли доступа, онлайн-оплата и интеграции по API."},
		{ID: 2, Title: "CRM / ERP и автоматизация учёта", Category: "crm", Price: 340000, DiscountPercent: 15, Rating: 4.8, IsAvailable: true, Stack: "TypeScript · NestJS · PostgreSQL", Term: "от 7 недель", Summary: "Воронка сделок, складской и финансовый учёт, дашборды KPI и выгрузка отчётов."},
		{ID: 3, Title: "Мобильное приложение клиента и курьера", Category: "mobile", Price: 390000, DiscountPercent: 0, Rating: 4.7, IsAvailable: true, Stack: "React Native · REST API · Redis", Term: "от 8 недель", Summary: "Push-уведомления, трекинг заказов, геолокация и синхронизация с сервером."},
		{ID: 4, Title: "Шина интеграций API и Telegram-сервис", Category: "automation", Price: 160000, DiscountPercent: 10, Rating: 4.8, IsAvailable: true, Stack: "Python · FastAPI · Docker", Term: "от 3 недель", Summary: "Связка CRM, учёта, платёжных шлюзов и уведомлений для автоматизации заявок."},
		{ID: 5, Title: "BI-портал и аналитика продаж", Category: "web", Price: 230000, DiscountPercent: 10, Rating: 4.8, IsAvailable: true, Stack: "React · Python · ClickHouse", Term: "от 5 недель", Summary: "Сводные дашборды выручки, воронки конверсий, отчёты по подразделениям и экспорт данных."},
		{ID: 6, Title: "Система управления заказами и складом WMS", Category: "crm", Price: 420000, DiscountPercent: 0, Rating: 4.9, IsAvailable: true, Stack: "Go · PostgreSQL · React", Term: "от 9 недель", Summary: "Учёт остатков, сборка заказов, штрихкодирование, маршрутизация и контроль отгрузок."},
		{ID: 7, Title: "Мобильное приложение для бронирования и сервисов", Category: "mobile", Price: 360000, DiscountPercent: 5, Rating: 4.7, IsAvailable: true, Stack: "Flutter · Node.js · PostgreSQL", Term: "от 7 недель", Summary: "Онлайн-запись, календарь слотов, статусы заявок, оценки исполнителей и уведомления."},
		{ID: 8, Title: "Сервис автоматизации документооборота и webhooks", Category: "automation", Price: 195000, DiscountPercent: 10, Rating: 4.6, IsAvailable: true, Stack: "Node.js · RabbitMQ · PostgreSQL", Term: "от 4 недель", Summary: "Генерация счётов и актов, очереди событий, проверка статусов и интеграция с внешними API."},
	}

	promoCodes = map[string]float64{
		"MIKOV-15": 0.15,
		"START-10": 0.10,
	}

	feedbackMu      sync.Mutex
	feedbackRecords []FeedbackRecord
)

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func handleSolutions(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}

	category := strings.TrimSpace(strings.ToLower(r.URL.Query().Get("category")))
	if category == "" {
		writeJSON(w, http.StatusOK, solutions)
		return
	}

	filtered := make([]Solution, 0)
	for _, s := range solutions {
		if s.Category == category {
			filtered = append(filtered, s)
		}
	}
	writeJSON(w, http.StatusOK, filtered)
}

func handlePromo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
		return
	}

	var req PromoRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	code := strings.ToUpper(strings.TrimSpace(req.Code))
	if rate, ok := promoCodes[code]; ok {
		writeJSON(w, http.StatusOK, PromoResponse{
			Valid:    true,
			Code:     code,
			Discount: rate,
			Message:  "Промокод применён",
		})
		return
	}

	writeJSON(w, http.StatusOK, PromoResponse{
		Valid:    false,
		Code:     code,
		Discount: 0,
		Message:  "Неизвестный промокод. Используйте MIKOV-15 или START-10.",
	})
}

func handleFeedback(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		feedbackMu.Lock()
		defer feedbackMu.Unlock()
		writeJSON(w, http.StatusOK, feedbackRecords)
	case http.MethodPost:
		var req FeedbackRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
			return
		}
		req.Name = strings.TrimSpace(req.Name)
		if req.Name == "" {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": "name is required"})
			return
		}

		feedbackMu.Lock()
		rec := FeedbackRecord{
			ID:        len(feedbackRecords) + 1,
			Name:      req.Name,
			Email:     strings.TrimSpace(req.Email),
			Phone:     strings.TrimSpace(req.Phone),
			Message:   strings.TrimSpace(req.Message),
			Source:    strings.TrimSpace(req.Source),
			CreatedAt: time.Now().UTC(),
		}
		feedbackRecords = append(feedbackRecords, rec)
		feedbackMu.Unlock()

		log.Printf("Новая заявка #%d от %s (%s)", rec.ID, rec.Name, rec.Source)
		writeJSON(w, http.StatusCreated, rec)
	default:
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "method not allowed"})
	}
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/api/solutions", handleSolutions)
	mux.HandleFunc("/api/promo", handlePromo)
	mux.HandleFunc("/api/feedback", handleFeedback)
	mux.Handle("/", http.FileServer(http.Dir(".")))

	addr := ":" + port
	log.Printf("mikoverr's studio Go server listening on http://localhost%s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Fatal(err)
	}
}
