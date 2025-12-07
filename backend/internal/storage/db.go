package storage

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"

	_ "github.com/mattn/go-sqlite3"
)

// DB wraps the SQLite database connection
type DB struct {
	*sql.DB
}

// NewDB creates a new database connection
func NewDB(path string) (*DB, error) {
	// Ensure directory exists
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, fmt.Errorf("failed to create database directory: %w", err)
	}

	// Enable foreign keys and WAL mode for better performance
	dsn := fmt.Sprintf("%s?_foreign_keys=on&_journal_mode=WAL", path)

	db, err := sql.Open("sqlite3", dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	// Test connection
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return &DB{db}, nil
}

// Migrate runs the initial schema setup
func (db *DB) Migrate() error {
	schema := `
-- Problems table
CREATE TABLE IF NOT EXISTS problems (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'other',
    source_number TEXT,
    source_url TEXT,
    difficulty TEXT NOT NULL DEFAULT 'medium',
    raw_text TEXT,
    screenshot_url TEXT,
    tags TEXT NOT NULL DEFAULT '[]',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Explanations table
CREATE TABLE IF NOT EXISTS explanations (
    id TEXT PRIMARY KEY,
    problem_id TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    blocks TEXT NOT NULL DEFAULT '[]',
    rating INTEGER,
    step_mode INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);

-- Annotations table
CREATE TABLE IF NOT EXISTS annotations (
    id TEXT PRIMARY KEY,
    explanation_id TEXT NOT NULL,
    block_index INTEGER NOT NULL,
    type TEXT NOT NULL DEFAULT 'note',
    content TEXT NOT NULL,
    resolved INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (explanation_id) REFERENCES explanations(id) ON DELETE CASCADE
);

-- Review schedule table (for spaced repetition)
CREATE TABLE IF NOT EXISTS review_schedules (
    problem_id TEXT PRIMARY KEY,
    ease_factor REAL NOT NULL DEFAULT 2.5,
    interval_days INTEGER NOT NULL DEFAULT 1,
    next_review DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    review_count INTEGER NOT NULL DEFAULT 0,
    last_rating INTEGER NOT NULL DEFAULT 0,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_problems_source ON problems(source);
CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_problems_created_at ON problems(created_at);
CREATE INDEX IF NOT EXISTS idx_explanations_problem_id ON explanations(problem_id);
CREATE INDEX IF NOT EXISTS idx_annotations_explanation_id ON annotations(explanation_id);
CREATE INDEX IF NOT EXISTS idx_review_schedules_next_review ON review_schedules(next_review);
`
	_, err := db.Exec(schema)
	if err != nil {
		return fmt.Errorf("failed to run migrations: %w", err)
	}

	// Create FTS table if it doesn't exist
	fts := `
CREATE VIRTUAL TABLE IF NOT EXISTS problems_fts USING fts5(
    title,
    raw_text,
    tags,
    content='problems',
    content_rowid='rowid'
);
`
	_, err = db.Exec(fts)
	if err != nil {
		// FTS might not be available, log but continue
		fmt.Printf("Warning: Could not create FTS table: %v\n", err)
	}

	return nil
}

// Close closes the database connection
func (db *DB) Close() error {
	return db.DB.Close()
}
