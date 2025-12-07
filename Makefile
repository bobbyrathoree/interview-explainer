.PHONY: dev dev-backend dev-frontend build test clean

# Development
dev: dev-backend dev-frontend

dev-backend:
	@echo "Starting Go backend..."
	cd backend && go run ./cmd/server

dev-frontend:
	@echo "Starting Next.js frontend..."
	cd web && npm run dev

# Build
build: build-backend build-frontend

build-backend:
	@echo "Building Go backend..."
	cd backend && go build -o ../bin/server ./cmd/server

build-frontend:
	@echo "Building Next.js frontend..."
	cd web && npm run build

# Test
test: test-backend test-frontend

test-backend:
	@echo "Testing Go backend..."
	cd backend && go test ./...

test-frontend:
	@echo "Testing Next.js frontend..."
	cd web && npm test

# Clean
clean:
	rm -rf bin/
	rm -rf web/.next
	rm -rf web/node_modules

# Install dependencies
install:
	cd backend && go mod download
	cd web && npm install

# Database
db-reset:
	rm -f data/interview-explainer.db*

# Run both in parallel (requires concurrently or similar)
dev-all:
	@echo "Starting both backend and frontend..."
	(cd backend && go run ./cmd/server) & (cd web && npm run dev)
