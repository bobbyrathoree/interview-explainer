package api

import (
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/interview-explainer/backend/internal/domain"
	"github.com/interview-explainer/backend/internal/storage"
)

// Response helpers

func writeJSON(w http.ResponseWriter, status int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(data)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

// Problem handlers

func ListProblems(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		source := r.URL.Query().Get("source")
		difficulty := r.URL.Query().Get("difficulty")
		search := r.URL.Query().Get("search")

		problems, err := db.ListProblems(source, difficulty, search)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		if problems == nil {
			problems = []domain.Problem{}
		}

		writeJSON(w, http.StatusOK, problems)
	}
}

func GetProblem(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		problem, err := db.GetProblem(id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if problem == nil {
			writeError(w, http.StatusNotFound, "problem not found")
			return
		}

		writeJSON(w, http.StatusOK, problem)
	}
}

func CreateProblem(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var problem domain.Problem
		if err := json.NewDecoder(r.Body).Decode(&problem); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if problem.Title == "" {
			writeError(w, http.StatusBadRequest, "title is required")
			return
		}

		if problem.Source == "" {
			problem.Source = domain.SourceOther
		}
		if problem.Difficulty == "" {
			problem.Difficulty = domain.DifficultyMedium
		}
		if problem.Tags == nil {
			problem.Tags = []string{}
		}

		if err := db.CreateProblem(&problem); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusCreated, problem)
	}
}

func UpdateProblem(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		var problem domain.Problem
		if err := json.NewDecoder(r.Body).Decode(&problem); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		problem.ID = id

		if err := db.UpdateProblem(&problem); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusOK, problem)
	}
}

func DeleteProblem(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		if err := db.DeleteProblem(id); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

// Explanation handlers

func ListExplanations(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		problemID := r.URL.Query().Get("problem_id")

		explanations, err := db.ListExplanations(problemID)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		if explanations == nil {
			explanations = []domain.Explanation{}
		}

		writeJSON(w, http.StatusOK, explanations)
	}
}

func GetExplanation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		explanation, err := db.GetExplanation(id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if explanation == nil {
			writeError(w, http.StatusNotFound, "explanation not found")
			return
		}

		// Also fetch annotations for this explanation
		annotations, err := db.ListAnnotations(id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		response := map[string]interface{}{
			"explanation": explanation,
			"annotations": annotations,
		}

		writeJSON(w, http.StatusOK, response)
	}
}

func CreateExplanation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var explanation domain.Explanation
		if err := json.NewDecoder(r.Body).Decode(&explanation); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if explanation.ProblemID == "" {
			writeError(w, http.StatusBadRequest, "problem_id is required")
			return
		}

		if err := db.CreateExplanation(&explanation); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusCreated, explanation)
	}
}

func UpdateExplanation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		var explanation domain.Explanation
		if err := json.NewDecoder(r.Body).Decode(&explanation); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		explanation.ID = id

		if err := db.UpdateExplanation(&explanation); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		// If rating was updated, update review schedule
		if explanation.Rating != nil {
			existing, _ := db.GetExplanation(id)
			if existing != nil {
				if err := db.CreateOrUpdateReviewSchedule(existing.ProblemID, *explanation.Rating); err != nil {
					// Log error but don't fail the request
				}
			}
		}

		writeJSON(w, http.StatusOK, explanation)
	}
}

func DeleteExplanation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		if err := db.DeleteExplanation(id); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

// Annotation handlers

func CreateAnnotation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var annotation domain.Annotation
		if err := json.NewDecoder(r.Body).Decode(&annotation); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if annotation.ExplanationID == "" {
			writeError(w, http.StatusBadRequest, "explanation_id is required")
			return
		}
		if annotation.Content == "" {
			writeError(w, http.StatusBadRequest, "content is required")
			return
		}
		if annotation.Type == "" {
			annotation.Type = domain.AnnotationTypeNote
		}

		if err := db.CreateAnnotation(&annotation); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusCreated, annotation)
	}
}

func UpdateAnnotation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		var annotation domain.Annotation
		if err := json.NewDecoder(r.Body).Decode(&annotation); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		annotation.ID = id

		if err := db.UpdateAnnotation(&annotation); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusOK, annotation)
	}
}

func DeleteAnnotation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		if err := db.DeleteAnnotation(id); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

// Review queue handler

func GetReviewQueue(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		items, err := db.GetReviewQueue()
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		if items == nil {
			items = []storage.ReviewQueueItem{}
		}

		writeJSON(w, http.StatusOK, items)
	}
}

// GenerateExplanation is intentionally not implemented.
// This project does NOT use an external AI API. Instead, explanations are created by:
// 1. User posts a screenshot in a Claude Code CLI session
// 2. Claude/agents analyze the image and create explanation JSON
// 3. The JSON is saved via POST /api/explanations
// This endpoint exists only for potential future use.
func GenerateExplanation(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotImplemented, "AI generation handled via Claude Code CLI, not this endpoint")
	}
}

// Collection handlers

func ListCollections(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		collections, err := db.ListCollections()
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		if collections == nil {
			collections = []domain.Collection{}
		}

		writeJSON(w, http.StatusOK, collections)
	}
}

func GetCollection(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		collection, err := db.GetCollection(id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}
		if collection == nil {
			writeError(w, http.StatusNotFound, "collection not found")
			return
		}

		writeJSON(w, http.StatusOK, collection)
	}
}

func CreateCollection(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var collection domain.Collection
		if err := json.NewDecoder(r.Body).Decode(&collection); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if collection.Name == "" {
			writeError(w, http.StatusBadRequest, "name is required")
			return
		}

		if err := db.CreateCollection(&collection); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusCreated, collection)
	}
}

func UpdateCollection(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		var collection domain.Collection
		if err := json.NewDecoder(r.Body).Decode(&collection); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		collection.ID = id

		if err := db.UpdateCollection(&collection); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		writeJSON(w, http.StatusOK, collection)
	}
}

func DeleteCollection(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		if err := db.DeleteCollection(id); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

func GetCollectionProblems(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		problems, err := db.GetProblemsInCollection(id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		if problems == nil {
			problems = []domain.Problem{}
		}

		writeJSON(w, http.StatusOK, problems)
	}
}

func AddProblemToCollection(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		collectionID := chi.URLParam(r, "id")

		var body struct {
			ProblemID string `json:"problem_id"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if body.ProblemID == "" {
			writeError(w, http.StatusBadRequest, "problem_id is required")
			return
		}

		if err := db.AddProblemToCollection(collectionID, body.ProblemID); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

func RemoveProblemFromCollection(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		collectionID := chi.URLParam(r, "id")
		problemID := chi.URLParam(r, "problemId")

		if err := db.RemoveProblemFromCollection(collectionID, problemID); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}

func GetProblemCollections(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		collections, err := db.GetCollectionsForProblem(id)
		if err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		if collections == nil {
			collections = []domain.Collection{}
		}

		writeJSON(w, http.StatusOK, collections)
	}
}

func SetProblemCollections(db *storage.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		id := chi.URLParam(r, "id")

		var body struct {
			CollectionIDs []string `json:"collection_ids"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
			writeError(w, http.StatusBadRequest, "invalid request body")
			return
		}

		if err := db.SetProblemCollections(id, body.CollectionIDs); err != nil {
			writeError(w, http.StatusInternalServerError, err.Error())
			return
		}

		w.WriteHeader(http.StatusNoContent)
	}
}
