-- Problems table
CREATE TABLE IF NOT EXISTS problems (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'other',
    source_url TEXT,
    difficulty TEXT NOT NULL DEFAULT 'medium',
    raw_text TEXT,
    screenshot_url TEXT,
    tags TEXT NOT NULL DEFAULT '[]', -- JSON array
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Explanations table
CREATE TABLE IF NOT EXISTS explanations (
    id TEXT PRIMARY KEY,
    problem_id TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    blocks TEXT NOT NULL DEFAULT '[]', -- JSON array of ExplanationBlock
    rating INTEGER, -- 1-5 stars, nullable
    step_mode INTEGER NOT NULL DEFAULT 0, -- boolean
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);

-- Annotations table
CREATE TABLE IF NOT EXISTS annotations (
    id TEXT PRIMARY KEY,
    explanation_id TEXT NOT NULL,
    block_index INTEGER NOT NULL,
    type TEXT NOT NULL DEFAULT 'note', -- note, question, highlight
    content TEXT NOT NULL,
    resolved INTEGER NOT NULL DEFAULT 0, -- boolean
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

-- Full-text search for problems
CREATE VIRTUAL TABLE IF NOT EXISTS problems_fts USING fts5(
    title,
    raw_text,
    tags,
    content='problems',
    content_rowid='rowid'
);

-- Triggers to keep FTS in sync
CREATE TRIGGER IF NOT EXISTS problems_ai AFTER INSERT ON problems BEGIN
    INSERT INTO problems_fts(rowid, title, raw_text, tags)
    VALUES (NEW.rowid, NEW.title, NEW.raw_text, NEW.tags);
END;

CREATE TRIGGER IF NOT EXISTS problems_ad AFTER DELETE ON problems BEGIN
    INSERT INTO problems_fts(problems_fts, rowid, title, raw_text, tags)
    VALUES ('delete', OLD.rowid, OLD.title, OLD.raw_text, OLD.tags);
END;

CREATE TRIGGER IF NOT EXISTS problems_au AFTER UPDATE ON problems BEGIN
    INSERT INTO problems_fts(problems_fts, rowid, title, raw_text, tags)
    VALUES ('delete', OLD.rowid, OLD.title, OLD.raw_text, OLD.tags);
    INSERT INTO problems_fts(rowid, title, raw_text, tags)
    VALUES (NEW.rowid, NEW.title, NEW.raw_text, NEW.tags);
END;
