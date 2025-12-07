package storage

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
	"github.com/interview-explainer/backend/internal/domain"
)

// CreateAnnotation creates a new annotation
func (db *DB) CreateAnnotation(a *domain.Annotation) error {
	a.ID = uuid.New().String()
	a.CreatedAt = time.Now()
	a.UpdatedAt = time.Now()

	resolved := 0
	if a.Resolved {
		resolved = 1
	}

	_, err := db.Exec(`
		INSERT INTO annotations (id, explanation_id, block_index, type, content, resolved, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, a.ID, a.ExplanationID, a.BlockIndex, a.Type, a.Content, resolved, a.CreatedAt, a.UpdatedAt)

	return err
}

// GetAnnotation retrieves an annotation by ID
func (db *DB) GetAnnotation(id string) (*domain.Annotation, error) {
	var a domain.Annotation
	var resolved int

	err := db.QueryRow(`
		SELECT id, explanation_id, block_index, type, content, resolved, created_at, updated_at
		FROM annotations WHERE id = ?
	`, id).Scan(&a.ID, &a.ExplanationID, &a.BlockIndex, &a.Type, &a.Content, &resolved, &a.CreatedAt, &a.UpdatedAt)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	a.Resolved = resolved == 1

	return &a, nil
}

// ListAnnotations retrieves all annotations for an explanation
func (db *DB) ListAnnotations(explanationID string) ([]domain.Annotation, error) {
	rows, err := db.Query(`
		SELECT id, explanation_id, block_index, type, content, resolved, created_at, updated_at
		FROM annotations WHERE explanation_id = ?
		ORDER BY block_index, created_at
	`, explanationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var annotations []domain.Annotation
	for rows.Next() {
		var a domain.Annotation
		var resolved int

		if err := rows.Scan(&a.ID, &a.ExplanationID, &a.BlockIndex, &a.Type, &a.Content, &resolved, &a.CreatedAt, &a.UpdatedAt); err != nil {
			return nil, err
		}
		a.Resolved = resolved == 1
		annotations = append(annotations, a)
	}

	return annotations, rows.Err()
}

// UpdateAnnotation updates an existing annotation
func (db *DB) UpdateAnnotation(a *domain.Annotation) error {
	a.UpdatedAt = time.Now()

	resolved := 0
	if a.Resolved {
		resolved = 1
	}

	result, err := db.Exec(`
		UPDATE annotations SET content = ?, resolved = ?, updated_at = ?
		WHERE id = ?
	`, a.Content, resolved, a.UpdatedAt, a.ID)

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

// DeleteAnnotation deletes an annotation by ID
func (db *DB) DeleteAnnotation(id string) error {
	result, err := db.Exec(`DELETE FROM annotations WHERE id = ?`, id)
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

// GetUnresolvedQuestions retrieves unresolved questions for an explanation
func (db *DB) GetUnresolvedQuestions(explanationID string) ([]domain.Annotation, error) {
	rows, err := db.Query(`
		SELECT id, explanation_id, block_index, type, content, resolved, created_at, updated_at
		FROM annotations
		WHERE explanation_id = ? AND type = 'question' AND resolved = 0
		ORDER BY block_index, created_at
	`, explanationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var annotations []domain.Annotation
	for rows.Next() {
		var a domain.Annotation
		var resolved int

		if err := rows.Scan(&a.ID, &a.ExplanationID, &a.BlockIndex, &a.Type, &a.Content, &resolved, &a.CreatedAt, &a.UpdatedAt); err != nil {
			return nil, err
		}
		a.Resolved = resolved == 1
		annotations = append(annotations, a)
	}

	return annotations, rows.Err()
}
