package domain

import (
	"encoding/json"
	"time"
)

// Source represents where a problem came from
type Source string

const (
	SourceLeetCode     Source = "leetcode"
	SourceProjectEuler Source = "project_euler"
	SourceHackerRank   Source = "hackerrank"
	SourceCodeforces   Source = "codeforces"
	SourceOther        Source = "other"
)

// Difficulty represents problem difficulty
type Difficulty string

const (
	DifficultyEasy   Difficulty = "easy"
	DifficultyMedium Difficulty = "medium"
	DifficultyHard   Difficulty = "hard"
)

// Problem represents a coding problem
type Problem struct {
	ID            string     `json:"id"`
	Title         string     `json:"title"`
	Source        Source     `json:"source"`
	SourceNumber  string     `json:"source_number,omitempty"` // e.g., "207" for LeetCode #207
	SourceURL     string     `json:"source_url,omitempty"`
	Difficulty    Difficulty `json:"difficulty"`
	RawText       string     `json:"raw_text,omitempty"`
	ScreenshotURL string     `json:"screenshot_url,omitempty"`
	Tags          []string   `json:"tags"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}

// Explanation represents an AI-generated explanation of a problem
type Explanation struct {
	ID        string             `json:"id"`
	ProblemID string             `json:"problem_id"`
	Version   int                `json:"version"`
	Blocks    []ExplanationBlock `json:"blocks"`
	Rating    *int               `json:"rating,omitempty"` // 1-5 stars
	StepMode  bool               `json:"step_mode"`
	CreatedAt time.Time          `json:"created_at"`
	UpdatedAt time.Time          `json:"updated_at"`
}

// BlockType represents the type of explanation block
type BlockType string

const (
	BlockTypeProblemStatement BlockType = "problem_statement"
	BlockTypeProse            BlockType = "prose"
	BlockTypeCode             BlockType = "code"
	BlockTypeInsight          BlockType = "insight"
	BlockTypeComplexity       BlockType = "complexity"
	BlockTypeExample          BlockType = "example"
	BlockTypePattern          BlockType = "pattern"
	BlockTypeInterviewTip     BlockType = "interview_tip"
	BlockTypeComparison       BlockType = "comparison"
	BlockTypeVisualization    BlockType = "visualization"
	BlockTypeStep             BlockType = "step"
)

// ExplanationBlock is a single block in an explanation
type ExplanationBlock struct {
	Type    BlockType       `json:"type"`
	Content json.RawMessage `json:"content"`
	Order   int             `json:"order"`
}

// Block content types

type ProseContent struct {
	Text string `json:"text"`
}

type CodeContent struct {
	Language   string      `json:"language"`
	Code       string      `json:"code"`
	Highlights []LineRange `json:"highlights,omitempty"`
}

type LineRange struct {
	Start int `json:"start"`
	End   int `json:"end"`
}

type InsightContent struct {
	Title   string `json:"title"`
	Content string `json:"content"`
}

type ComplexityContent struct {
	Time        string `json:"time"`
	Space       string `json:"space"`
	Explanation string `json:"explanation"`
}

type ExampleContent struct {
	Input  string      `json:"input"`
	Output string      `json:"output"`
	Trace  []TraceStep `json:"trace,omitempty"`
}

type TraceStep struct {
	Description string          `json:"description"`
	State       json.RawMessage `json:"state"`
}

type PatternContent struct {
	Name        string `json:"name"`
	Description string `json:"description"`
}

type InterviewTipContent struct {
	Content string `json:"content"`
}

type ProblemStatementContent struct {
	Description string    `json:"description"`
	Examples    []Example `json:"examples"`
	Constraints []string  `json:"constraints"`
}

type Example struct {
	Input       string `json:"input"`
	Output      string `json:"output"`
	Explanation string `json:"explanation,omitempty"`
}

type ComparisonContent struct {
	Approaches []Approach `json:"approaches"`
}

type Approach struct {
	Name        string `json:"name"`
	Time        string `json:"time"`
	Space       string `json:"space"`
	Pros        string `json:"pros,omitempty"`
	Cons        string `json:"cons,omitempty"`
	Code        string `json:"code,omitempty"`
	Implemented bool   `json:"implemented,omitempty"`
	IsOptimal   bool   `json:"is_optimal"`
}

type VisualizationContent struct {
	VizType      string              `json:"viz_type"` // array, matrix, tree, graph, stack, heap, linked_list
	InitialState json.RawMessage     `json:"initial_state"`
	Steps        []VisualizationStep `json:"steps"`
}

type VisualizationStep struct {
	Description  string          `json:"description"`
	CodeLine     int             `json:"code_line,omitempty"`
	StateChanges json.RawMessage `json:"state_changes"`
	Highlights   []Highlight     `json:"highlights,omitempty"`
}

type Highlight struct {
	Indices []int  `json:"indices,omitempty"`
	Nodes   []string `json:"nodes,omitempty"`
	Color   string `json:"color"`
}

type StepContent struct {
	Title  string             `json:"title"`
	Blocks []ExplanationBlock `json:"blocks"`
}

// Annotation represents a user annotation on an explanation block
type Annotation struct {
	ID            string         `json:"id"`
	ExplanationID string         `json:"explanation_id"`
	BlockIndex    int            `json:"block_index"`
	Type          AnnotationType `json:"type"`
	Content       string         `json:"content"`
	Resolved      bool           `json:"resolved"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
}

type AnnotationType string

const (
	AnnotationTypeNote      AnnotationType = "note"
	AnnotationTypeQuestion  AnnotationType = "question"
	AnnotationTypeHighlight AnnotationType = "highlight"
)

// ReviewSchedule represents spaced repetition data for a problem
type ReviewSchedule struct {
	ProblemID    string    `json:"problem_id"`
	EaseFactor   float64   `json:"ease_factor"`   // SM-2: starts at 2.5
	IntervalDays int       `json:"interval_days"` // days until next review
	NextReview   time.Time `json:"next_review"`
	ReviewCount  int       `json:"review_count"`
	LastRating   int       `json:"last_rating"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// Collection represents a group of related problems (many-to-many relationship)
type Collection struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	Description  string    `json:"description,omitempty"`
	Color        string    `json:"color"`
	Icon         string    `json:"icon"`
	Position     int       `json:"position"`
	ProblemCount int       `json:"problem_count,omitempty"` // Computed field
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}
