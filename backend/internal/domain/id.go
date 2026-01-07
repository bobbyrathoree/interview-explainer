package domain

import (
	"regexp"
	"strings"
)

// GenerateProblemID creates a deterministic, human-readable ID for a problem.
//
// Format: {source}-{identifier}
//
// Examples:
//   - LeetCode #207 "Course Schedule" → "leetcode-207-course-schedule"
//   - LeetCode #1 "Two Sum" → "leetcode-1-two-sum"
//   - Project Euler #67 → "euler-67"
//   - HackerRank "Array Sum" → "hackerrank-array-sum"
//   - Custom problem → "custom-my-problem-title"
//
// If sourceNumber is provided (e.g., "207"), it's included.
// The title is slugified and appended for readability.
func GenerateProblemID(source Source, sourceNumber string, title string) string {
	var parts []string

	// Source prefix
	switch source {
	case SourceLeetCode:
		parts = append(parts, "leetcode")
	case SourceProjectEuler:
		parts = append(parts, "euler")
	case SourceHackerRank:
		parts = append(parts, "hackerrank")
	case SourceCodeforces:
		parts = append(parts, "codeforces")
	default:
		parts = append(parts, "custom")
	}

	// Problem number if available
	if sourceNumber != "" {
		parts = append(parts, sourceNumber)
	}

	// Slugified title
	slug := slugify(title)
	if slug != "" {
		parts = append(parts, slug)
	}

	return strings.Join(parts, "-")
}

// slugify converts a string to a URL-friendly slug
func slugify(s string) string {
	// Convert to lowercase
	s = strings.ToLower(s)

	// Replace spaces and underscores with hyphens
	s = strings.ReplaceAll(s, " ", "-")
	s = strings.ReplaceAll(s, "_", "-")

	// Remove anything that's not alphanumeric or hyphen
	reg := regexp.MustCompile(`[^a-z0-9-]`)
	s = reg.ReplaceAllString(s, "")

	// Collapse multiple hyphens
	reg = regexp.MustCompile(`-+`)
	s = reg.ReplaceAllString(s, "-")

	// Trim hyphens from ends
	s = strings.Trim(s, "-")

	// Limit length
	if len(s) > 50 {
		s = s[:50]
		// Don't end on a hyphen
		s = strings.TrimRight(s, "-")
	}

	return s
}

// ExtractLeetCodeNumber tries to extract the problem number from a LeetCode URL or title
// Examples:
//   - "https://leetcode.com/problems/course-schedule/" → ""
//   - "207. Course Schedule" → "207"
//   - "#207 Course Schedule" → "207"
func ExtractLeetCodeNumber(s string) string {
	// Try to match patterns like "207." or "#207" at the start
	patterns := []string{
		`^(\d+)\.`,       // "207. Course Schedule"
		`^#(\d+)`,        // "#207 Course Schedule"
		`problems/(\d+)`, // URL with number (rare)
	}

	for _, pattern := range patterns {
		reg := regexp.MustCompile(pattern)
		matches := reg.FindStringSubmatch(s)
		if len(matches) > 1 {
			return matches[1]
		}
	}

	return ""
}

// GenerateCollectionID creates a deterministic, human-readable ID for a collection.
//
// Format: collection-{slugified-name}
//
// Examples:
//   - "Google Interview" → "collection-google-interview"
//   - "Arrays & Strings" → "collection-arrays-strings"
//   - "Examples" → "collection-examples"
func GenerateCollectionID(name string) string {
	slug := slugify(name)
	if slug == "" {
		return "collection-unnamed"
	}
	return "collection-" + slug
}
