package storage

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	"github.com/interview-explainer/backend/internal/domain"
)

// CreateProblem creates a new problem with a deterministic ID
func (db *DB) CreateProblem(p *domain.Problem) error {
	// Generate deterministic ID based on source, number, and title
	p.ID = domain.GenerateProblemID(p.Source, p.SourceNumber, p.Title)
	p.CreatedAt = time.Now()
	p.UpdatedAt = time.Now()

	tagsJSON, err := json.Marshal(p.Tags)
	if err != nil {
		return fmt.Errorf("failed to marshal tags: %w", err)
	}

	_, err = db.Exec(`
		INSERT INTO problems (id, title, source, source_number, source_url, difficulty, raw_text, screenshot_url, tags, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, p.ID, p.Title, p.Source, p.SourceNumber, p.SourceURL, p.Difficulty, p.RawText, p.ScreenshotURL, string(tagsJSON), p.CreatedAt, p.UpdatedAt)

	return err
}

// GetProblem retrieves a problem by ID
func (db *DB) GetProblem(id string) (*domain.Problem, error) {
	var p domain.Problem
	var tagsJSON string
	var sourceNumber sql.NullString

	err := db.QueryRow(`
		SELECT id, title, source, source_number, source_url, difficulty, raw_text, screenshot_url, tags, created_at, updated_at
		FROM problems WHERE id = ?
	`, id).Scan(&p.ID, &p.Title, &p.Source, &sourceNumber, &p.SourceURL, &p.Difficulty, &p.RawText, &p.ScreenshotURL, &tagsJSON, &p.CreatedAt, &p.UpdatedAt)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	if sourceNumber.Valid {
		p.SourceNumber = sourceNumber.String
	}

	if err := json.Unmarshal([]byte(tagsJSON), &p.Tags); err != nil {
		return nil, fmt.Errorf("failed to unmarshal tags: %w", err)
	}

	return &p, nil
}

// ListProblems retrieves all problems with optional filtering
func (db *DB) ListProblems(source string, difficulty string, search string) ([]domain.Problem, error) {
	query := `SELECT id, title, source, source_number, source_url, difficulty, raw_text, screenshot_url, tags, created_at, updated_at FROM problems WHERE 1=1`
	args := []interface{}{}

	if source != "" {
		query += ` AND source = ?`
		args = append(args, source)
	}
	if difficulty != "" {
		query += ` AND difficulty = ?`
		args = append(args, difficulty)
	}
	if search != "" {
		query += ` AND id IN (SELECT rowid FROM problems_fts WHERE problems_fts MATCH ?)`
		args = append(args, search)
	}

	query += ` ORDER BY created_at DESC`

	rows, err := db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var problems []domain.Problem
	for rows.Next() {
		var p domain.Problem
		var tagsJSON string
		var sourceNumber sql.NullString
		if err := rows.Scan(&p.ID, &p.Title, &p.Source, &sourceNumber, &p.SourceURL, &p.Difficulty, &p.RawText, &p.ScreenshotURL, &tagsJSON, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		if sourceNumber.Valid {
			p.SourceNumber = sourceNumber.String
		}
		if err := json.Unmarshal([]byte(tagsJSON), &p.Tags); err != nil {
			return nil, fmt.Errorf("failed to unmarshal tags: %w", err)
		}
		problems = append(problems, p)
	}

	return problems, rows.Err()
}

// UpdateProblem updates an existing problem
func (db *DB) UpdateProblem(p *domain.Problem) error {
	p.UpdatedAt = time.Now()

	tagsJSON, err := json.Marshal(p.Tags)
	if err != nil {
		return fmt.Errorf("failed to marshal tags: %w", err)
	}

	result, err := db.Exec(`
		UPDATE problems SET title = ?, source = ?, source_number = ?, source_url = ?, difficulty = ?, raw_text = ?, screenshot_url = ?, tags = ?, updated_at = ?
		WHERE id = ?
	`, p.Title, p.Source, p.SourceNumber, p.SourceURL, p.Difficulty, p.RawText, p.ScreenshotURL, string(tagsJSON), p.UpdatedAt, p.ID)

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

// DeleteProblem deletes a problem by ID
func (db *DB) DeleteProblem(id string) error {
	result, err := db.Exec(`DELETE FROM problems WHERE id = ?`, id)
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
