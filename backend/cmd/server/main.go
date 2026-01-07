package main

import (
	"log"
	"net/http"
	"os"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"

	"github.com/interview-explainer/backend/internal/api"
	"github.com/interview-explainer/backend/internal/storage"
)

func main() {
	// Initialize database
	dbPath := os.Getenv("DATABASE_PATH")
	if dbPath == "" {
		dbPath = "./data/interview-explainer.db"
	}

	db, err := storage.NewDB(dbPath)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Run migrations
	if err := db.Migrate(); err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}

	// Seed default collections
	if err := db.SeedExamplesCollection(); err != nil {
		log.Printf("Warning: Failed to seed Examples collection: %v", err)
	}

	// Create router
	r := chi.NewRouter()

	// Middleware
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.RequestID)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Health check
	r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("ok"))
	})

	// API routes
	r.Route("/api", func(r chi.Router) {
		// Problems
		r.Route("/problems", func(r chi.Router) {
			r.Get("/", api.ListProblems(db))
			r.Post("/", api.CreateProblem(db))
			r.Get("/{id}", api.GetProblem(db))
			r.Put("/{id}", api.UpdateProblem(db))
			r.Delete("/{id}", api.DeleteProblem(db))
			r.Get("/{id}/collections", api.GetProblemCollections(db))
			r.Put("/{id}/collections", api.SetProblemCollections(db))
		})

		// Collections
		r.Route("/collections", func(r chi.Router) {
			r.Get("/", api.ListCollections(db))
			r.Post("/", api.CreateCollection(db))
			r.Get("/{id}", api.GetCollection(db))
			r.Put("/{id}", api.UpdateCollection(db))
			r.Delete("/{id}", api.DeleteCollection(db))
			r.Get("/{id}/problems", api.GetCollectionProblems(db))
			r.Post("/{id}/problems", api.AddProblemToCollection(db))
			r.Delete("/{id}/problems/{problemId}", api.RemoveProblemFromCollection(db))
		})

		// Explanations
		r.Route("/explanations", func(r chi.Router) {
			r.Get("/", api.ListExplanations(db))
			r.Post("/", api.CreateExplanation(db))
			r.Get("/{id}", api.GetExplanation(db))
			r.Put("/{id}", api.UpdateExplanation(db))
			r.Delete("/{id}", api.DeleteExplanation(db))
		})

		// Annotations
		r.Route("/annotations", func(r chi.Router) {
			r.Post("/", api.CreateAnnotation(db))
			r.Put("/{id}", api.UpdateAnnotation(db))
			r.Delete("/{id}", api.DeleteAnnotation(db))
		})

		// Review queue
		r.Get("/review-queue", api.GetReviewQueue(db))

		// AI generation (will be implemented with Claude API)
		r.Post("/generate", api.GenerateExplanation(db))
	})

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting server on :%s", port)
	if err := http.ListenAndServe(":"+port, r); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
