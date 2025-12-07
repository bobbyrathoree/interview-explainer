package storage

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/interview-explainer/backend/internal/domain"
)

// CreateExplanation creates a new explanation
func (db *DB) CreateExplanation(e *domain.Explanation) error {
	e.ID = uuid.New().String()
	e.CreatedAt = time.Now()
	e.UpdatedAt = time.Now()

	// Get the latest version for this problem
	var maxVersion int
	err := db.QueryRow(`SELECT COALESCE(MAX(version), 0) FROM explanations WHERE problem_id = ?`, e.ProblemID).Scan(&maxVersion)
	if err != nil {
		return err
	}
	e.Version = maxVersion + 1

	blocksJSON, err := json.Marshal(e.Blocks)
	if err != nil {
		return fmt.Errorf("failed to marshal blocks: %w", err)
	}

	stepMode := 0
	if e.StepMode {
		stepMode = 1
	}

	_, err = db.Exec(`
		INSERT INTO explanations (id, problem_id, version, blocks, rating, step_mode, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, e.ID, e.ProblemID, e.Version, string(blocksJSON), e.Rating, stepMode, e.CreatedAt, e.UpdatedAt)

	return err
}

// GetExplanation retrieves an explanation by ID
func (db *DB) GetExplanation(id string) (*domain.Explanation, error) {
	var e domain.Explanation
	var blocksJSON string
	var stepMode int

	err := db.QueryRow(`
		SELECT id, problem_id, version, blocks, rating, step_mode, created_at, updated_at
		FROM explanations WHERE id = ?
	`, id).Scan(&e.ID, &e.ProblemID, &e.Version, &blocksJSON, &e.Rating, &stepMode, &e.CreatedAt, &e.UpdatedAt)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	if err := json.Unmarshal([]byte(blocksJSON), &e.Blocks); err != nil {
		return nil, fmt.Errorf("failed to unmarshal blocks: %w", err)
	}

	e.StepMode = stepMode == 1

	return &e, nil
}

// GetLatestExplanation retrieves the latest explanation for a problem
func (db *DB) GetLatestExplanation(problemID string) (*domain.Explanation, error) {
	var e domain.Explanation
	var blocksJSON string
	var stepMode int

	err := db.QueryRow(`
		SELECT id, problem_id, version, blocks, rating, step_mode, created_at, updated_at
		FROM explanations WHERE problem_id = ?
		ORDER BY version DESC LIMIT 1
	`, problemID).Scan(&e.ID, &e.ProblemID, &e.Version, &blocksJSON, &e.Rating, &stepMode, &e.CreatedAt, &e.UpdatedAt)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	if err := json.Unmarshal([]byte(blocksJSON), &e.Blocks); err != nil {
		return nil, fmt.Errorf("failed to unmarshal blocks: %w", err)
	}

	e.StepMode = stepMode == 1

	return &e, nil
}

// ListExplanations retrieves all explanations, optionally filtered by problem
func (db *DB) ListExplanations(problemID string) ([]domain.Explanation, error) {
	query := `SELECT id, problem_id, version, blocks, rating, step_mode, created_at, updated_at FROM explanations`
	args := []interface{}{}

	if problemID != "" {
		query += ` WHERE problem_id = ?`
		args = append(args, problemID)
	}

	query += ` ORDER BY created_at DESC`

	rows, err := db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var explanations []domain.Explanation
	for rows.Next() {
		var e domain.Explanation
		var blocksJSON string
		var stepMode int

		if err := rows.Scan(&e.ID, &e.ProblemID, &e.Version, &blocksJSON, &e.Rating, &stepMode, &e.CreatedAt, &e.UpdatedAt); err != nil {
			return nil, err
		}
		if err := json.Unmarshal([]byte(blocksJSON), &e.Blocks); err != nil {
			return nil, fmt.Errorf("failed to unmarshal blocks: %w", err)
		}
		e.StepMode = stepMode == 1
		explanations = append(explanations, e)
	}

	return explanations, rows.Err()
}

// UpdateExplanation updates an existing explanation
func (db *DB) UpdateExplanation(e *domain.Explanation) error {
	e.UpdatedAt = time.Now()

	blocksJSON, err := json.Marshal(e.Blocks)
	if err != nil {
		return fmt.Errorf("failed to marshal blocks: %w", err)
	}

	stepMode := 0
	if e.StepMode {
		stepMode = 1
	}

	result, err := db.Exec(`
		UPDATE explanations SET blocks = ?, rating = ?, step_mode = ?, updated_at = ?
		WHERE id = ?
	`, string(blocksJSON), e.Rating, stepMode, e.UpdatedAt, e.ID)

	if err != nil {
		return err
	}

	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}

	return nil
}

// DeleteExplanation deletes an explanation by ID
func (db *DB) DeleteExplanation(id string) error {
	result, err := db.Exec(`DELETE FROM explanations WHERE id = ?`, id)
	if err != nil {
		return err
	}

	rows, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}

	return nil
}
