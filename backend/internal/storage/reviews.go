package storage

import (
	"database/sql"
	"encoding/json"
	"math"
	"time"

	"github.com/interview-explainer/backend/internal/domain"
)

// SM-2 Algorithm implementation
// https://en.wikipedia.org/wiki/SuperMemo#Description_of_SM-2_algorithm

// CreateOrUpdateReviewSchedule creates or updates a review schedule based on rating
func (db *DB) CreateOrUpdateReviewSchedule(problemID string, rating int) error {
	// Get existing schedule or create new
	schedule, err := db.GetReviewSchedule(problemID)
	if err != nil {
		return err
	}

	now := time.Now()

	if schedule == nil {
		// Create new schedule
		schedule = &domain.ReviewSchedule{
			ProblemID:    problemID,
			EaseFactor:   2.5,
			IntervalDays: 1,
			NextReview:   now,
			ReviewCount:  0,
			LastRating:   0,
		}
	}

	// Apply SM-2 algorithm
	schedule.ReviewCount++
	schedule.LastRating = rating
	schedule.UpdatedAt = now

	// Convert 1-5 rating to 0-5 SM-2 quality
	quality := rating // Already 1-5, good enough

	// Update ease factor (minimum 1.3)
	schedule.EaseFactor = schedule.EaseFactor + (0.1 - float64(5-quality)*(0.08+float64(5-quality)*0.02))
	if schedule.EaseFactor < 1.3 {
		schedule.EaseFactor = 1.3
	}

	// Calculate new interval
	if quality < 3 {
		// Reset interval on poor performance
		schedule.IntervalDays = 1
	} else {
		switch schedule.ReviewCount {
		case 1:
			schedule.IntervalDays = 1
		case 2:
			schedule.IntervalDays = 6
		default:
			schedule.IntervalDays = int(math.Round(float64(schedule.IntervalDays) * schedule.EaseFactor))
		}
	}

	// Set next review date
	schedule.NextReview = now.AddDate(0, 0, schedule.IntervalDays)

	// Upsert
	_, err = db.Exec(`
		INSERT INTO review_schedules (problem_id, ease_factor, interval_days, next_review, review_count, last_rating, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(problem_id) DO UPDATE SET
			ease_factor = excluded.ease_factor,
			interval_days = excluded.interval_days,
			next_review = excluded.next_review,
			review_count = excluded.review_count,
			last_rating = excluded.last_rating,
			updated_at = excluded.updated_at
	`, schedule.ProblemID, schedule.EaseFactor, schedule.IntervalDays, schedule.NextReview, schedule.ReviewCount, schedule.LastRating, schedule.UpdatedAt)

	return err
}

// GetReviewSchedule retrieves the review schedule for a problem
func (db *DB) GetReviewSchedule(problemID string) (*domain.ReviewSchedule, error) {
	var s domain.ReviewSchedule

	err := db.QueryRow(`
		SELECT problem_id, ease_factor, interval_days, next_review, review_count, last_rating, updated_at
		FROM review_schedules WHERE problem_id = ?
	`, problemID).Scan(&s.ProblemID, &s.EaseFactor, &s.IntervalDays, &s.NextReview, &s.ReviewCount, &s.LastRating, &s.UpdatedAt)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}

	return &s, nil
}

// ReviewQueueItem represents a problem in the review queue with additional info
type ReviewQueueItem struct {
	Problem        domain.Problem         `json:"problem"`
	ReviewSchedule *domain.ReviewSchedule `json:"review_schedule,omitempty"`
	DaysOverdue    int                    `json:"days_overdue"`
	Status         string                 `json:"status"` // overdue, due_today, upcoming, new
}

// GetReviewQueue retrieves problems due for review
func (db *DB) GetReviewQueue() ([]ReviewQueueItem, error) {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	// Get all problems with their review schedules
	rows, err := db.Query(`
		SELECT
			p.id, p.title, p.source, p.source_number, p.source_url, p.difficulty, p.raw_text, p.screenshot_url, p.tags, p.created_at, p.updated_at,
			r.ease_factor, r.interval_days, r.next_review, r.review_count, r.last_rating, r.updated_at as r_updated_at
		FROM problems p
		LEFT JOIN review_schedules r ON p.id = r.problem_id
		ORDER BY
			CASE
				WHEN r.next_review IS NULL THEN 2  -- New problems
				WHEN r.next_review < ? THEN 0      -- Overdue
				WHEN date(r.next_review) = date(?) THEN 1  -- Due today
				ELSE 3  -- Upcoming
			END,
			r.next_review ASC
	`, today, today)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var items []ReviewQueueItem
	for rows.Next() {
		var p domain.Problem
		var tagsJSON string
		var sourceNumber sql.NullString
		var r domain.ReviewSchedule
		var ef sql.NullFloat64
		var intervalDays, reviewCount, lastRating sql.NullInt64
		var nextReviewTime sql.NullTime
		var rUpdatedTime sql.NullTime

		if err := rows.Scan(
			&p.ID, &p.Title, &p.Source, &sourceNumber, &p.SourceURL, &p.Difficulty, &p.RawText, &p.ScreenshotURL, &tagsJSON, &p.CreatedAt, &p.UpdatedAt,
			&ef, &intervalDays, &nextReviewTime, &reviewCount, &lastRating, &rUpdatedTime,
		); err != nil {
			return nil, err
		}

		if sourceNumber.Valid {
			p.SourceNumber = sourceNumber.String
		}

		// Parse tags
		if err := json.Unmarshal([]byte(tagsJSON), &p.Tags); err != nil {
			p.Tags = []string{}
		}

		item := ReviewQueueItem{Problem: p}

		// If there's a review schedule, populate it
		if ef.Valid {
			r.ProblemID = p.ID
			r.EaseFactor = ef.Float64
			r.IntervalDays = int(intervalDays.Int64)
			r.NextReview = nextReviewTime.Time
			r.ReviewCount = int(reviewCount.Int64)
			r.LastRating = int(lastRating.Int64)
			r.UpdatedAt = rUpdatedTime.Time
			item.ReviewSchedule = &r

			// Calculate days overdue and status
			daysUntilDue := int(r.NextReview.Sub(today).Hours() / 24)
			if daysUntilDue < 0 {
				item.DaysOverdue = -daysUntilDue
				item.Status = "overdue"
			} else if daysUntilDue == 0 {
				item.Status = "due_today"
			} else {
				item.Status = "upcoming"
			}
		} else {
			item.Status = "new"
		}

		items = append(items, item)
	}

	return items, rows.Err()
}
