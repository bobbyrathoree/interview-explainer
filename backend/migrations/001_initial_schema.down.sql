-- Drop triggers
DROP TRIGGER IF EXISTS problems_au;
DROP TRIGGER IF EXISTS problems_ad;
DROP TRIGGER IF EXISTS problems_ai;

-- Drop FTS table
DROP TABLE IF EXISTS problems_fts;

-- Drop indexes
DROP INDEX IF EXISTS idx_review_schedules_next_review;
DROP INDEX IF EXISTS idx_annotations_explanation_id;
DROP INDEX IF EXISTS idx_explanations_problem_id;
DROP INDEX IF EXISTS idx_problems_created_at;
DROP INDEX IF EXISTS idx_problems_difficulty;
DROP INDEX IF EXISTS idx_problems_source;

-- Drop tables
DROP TABLE IF EXISTS review_schedules;
DROP TABLE IF EXISTS annotations;
DROP TABLE IF EXISTS explanations;
DROP TABLE IF EXISTS problems;
