.PHONY: setup db-reset dev test lint format help

help:
	@echo "Available commands:"
	@echo "  make setup     - Install dependencies and setup environment"
	@echo "  make db:reset  - Reset database (drop and recreate)"
	@echo "  make dev       - Start development environment"
	@echo "  make test      - Run tests"
	@echo "  make lint      - Run linter"
	@echo "  make format    - Format code"

setup:
	@if [ ! -f .env ]; then cp .env.example .env; fi
	npm install
	docker-compose up -d

db:reset:
	docker-compose down -v
	docker-compose up -d postgres
	@echo "Waiting for postgres..."
	@sleep 5
	@echo "Database reset complete"

dev:
	docker-compose up -d
	npm run dev:start

test:
	npm run test

lint:
	npm run lint

format:
	npm run format
