package storage

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"time"

	"github.com/interview-explainer/backend/internal/domain"
)

// CreateCollection creates a new collection with a deterministic ID
func (db *DB) CreateCollection(c *domain.Collection) error {
	c.ID = domain.GenerateCollectionID(c.Name)
	c.CreatedAt = time.Now()
	c.UpdatedAt = time.Now()

	if c.Color == "" {
		c.Color = "#6366f1"
	}
	if c.Icon == "" {
		c.Icon = "folder"
	}

	_, err := db.Exec(`
		INSERT INTO collections (id, name, description, color, icon, position, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, c.ID, c.Name, c.Description, c.Color, c.Icon, c.Position, c.CreatedAt, c.UpdatedAt)

	return err
}

// GetCollection retrieves a collection by ID with problem count
func (db *DB) GetCollection(id string) (*domain.Collection, error) {
	var c domain.Collection
	var description sql.NullString

	err := db.QueryRow(`
		SELECT c.id, c.name, c.description, c.color, c.icon, c.position, c.created_at, c.updated_at,
		       COUNT(cp.problem_id) as problem_count
		FROM collections c
		LEFT JOIN collection_problems cp ON c.id = cp.collection_id
		WHERE c.id = ?
		GROUP BY c.id
	`, id).Scan(&c.ID, &c.Name, &description, &c.Color, &c.Icon, &c.Position, &c.CreatedAt, &c.UpdatedAt, &c.ProblemCount)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	if description.Valid {
		c.Description = description.String
	}

	return &c, nil
}

// ListCollections retrieves all collections with problem counts
func (db *DB) ListCollections() ([]domain.Collection, error) {
	rows, err := db.Query(`
		SELECT c.id, c.name, c.description, c.color, c.icon, c.position, c.created_at, c.updated_at,
		       COUNT(cp.problem_id) as problem_count
		FROM collections c
		LEFT JOIN collection_problems cp ON c.id = cp.collection_id
		GROUP BY c.id
		ORDER BY c.position, c.name
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var collections []domain.Collection
	for rows.Next() {
		var c domain.Collection
		var description sql.NullString
		if err := rows.Scan(&c.ID, &c.Name, &description, &c.Color, &c.Icon, &c.Position, &c.CreatedAt, &c.UpdatedAt, &c.ProblemCount); err != nil {
			return nil, err
		}
		if description.Valid {
			c.Description = description.String
		}
		collections = append(collections, c)
	}

	return collections, rows.Err()
}

// UpdateCollection updates an existing collection
func (db *DB) UpdateCollection(c *domain.Collection) error {
	c.UpdatedAt = time.Now()

	result, err := db.Exec(`
		UPDATE collections SET name = ?, description = ?, color = ?, icon = ?, position = ?, updated_at = ?
		WHERE id = ?
	`, c.Name, c.Description, c.Color, c.Icon, c.Position, c.UpdatedAt, c.ID)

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

// DeleteCollection deletes a collection by ID (junction table entries cascade)
func (db *DB) DeleteCollection(id string) error {
	result, err := db.Exec(`DELETE FROM collections WHERE id = ?`, id)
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

// AddProblemToCollection adds a problem to a collection (ignores duplicates)
func (db *DB) AddProblemToCollection(collectionID, problemID string) error {
	_, err := db.Exec(`
		INSERT OR IGNORE INTO collection_problems (collection_id, problem_id, added_at)
		VALUES (?, ?, ?)
	`, collectionID, problemID, time.Now())
	return err
}

// RemoveProblemFromCollection removes a problem from a collection
func (db *DB) RemoveProblemFromCollection(collectionID, problemID string) error {
	result, err := db.Exec(`
		DELETE FROM collection_problems WHERE collection_id = ? AND problem_id = ?
	`, collectionID, problemID)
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

// GetProblemsInCollection retrieves all problems in a collection
func (db *DB) GetProblemsInCollection(collectionID string) ([]domain.Problem, error) {
	rows, err := db.Query(`
		SELECT p.id, p.title, p.source, p.source_number, p.source_url, p.difficulty,
		       p.raw_text, p.screenshot_url, p.tags, p.created_at, p.updated_at
		FROM problems p
		INNER JOIN collection_problems cp ON p.id = cp.problem_id
		WHERE cp.collection_id = ?
		ORDER BY cp.added_at DESC
	`, collectionID)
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

// GetCollectionsForProblem retrieves all collections a problem belongs to
func (db *DB) GetCollectionsForProblem(problemID string) ([]domain.Collection, error) {
	rows, err := db.Query(`
		SELECT c.id, c.name, c.description, c.color, c.icon, c.position, c.created_at, c.updated_at
		FROM collections c
		INNER JOIN collection_problems cp ON c.id = cp.collection_id
		WHERE cp.problem_id = ?
		ORDER BY c.position, c.name
	`, problemID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var collections []domain.Collection
	for rows.Next() {
		var c domain.Collection
		var description sql.NullString
		if err := rows.Scan(&c.ID, &c.Name, &description, &c.Color, &c.Icon, &c.Position, &c.CreatedAt, &c.UpdatedAt); err != nil {
			return nil, err
		}
		if description.Valid {
			c.Description = description.String
		}
		collections = append(collections, c)
	}

	return collections, rows.Err()
}

// SetProblemCollections replaces all collections for a problem (bulk update)
func (db *DB) SetProblemCollections(problemID string, collectionIDs []string) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Remove existing associations
	_, err = tx.Exec(`DELETE FROM collection_problems WHERE problem_id = ?`, problemID)
	if err != nil {
		return err
	}

	// Add new associations
	for _, collectionID := range collectionIDs {
		_, err = tx.Exec(`
			INSERT INTO collection_problems (collection_id, problem_id, added_at)
			VALUES (?, ?, ?)
		`, collectionID, problemID, time.Now())
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}
