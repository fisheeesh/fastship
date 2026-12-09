COMPOSE := docker compose
PYTHON  := server/venv/bin/python
SERVER  := cd server &&
UI      := cd ui &&

.DEFAULT_GOAL := help
.PHONY: help up down restart logs ps seed reset install dev dev-api dev-worker dev-ui test typecheck lint build client migrate

help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage: make \033[36m<target>\033[0m\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2 } /^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) }' $(MAKEFILE_LIST)

##@ Docker (everything in containers)

up: ## Build and start the full stack, then load demo data
	$(COMPOSE) up -d --build --wait
	$(COMPOSE) exec api python -m app.scripts.seed
	@echo ""
	@echo "  Web app   http://localhost:5173"
	@echo "  API docs  http://localhost:8000/docs"
	@echo "  Inbox     http://localhost:8025  (Mailpit)"
	@echo ""

down: ## Stop the stack (keeps the database volume)
	$(COMPOSE) down

restart: ## Rebuild and restart the stack
	$(COMPOSE) up -d --build --wait

logs: ## Follow logs from every service
	$(COMPOSE) logs -f --tail=100

ps: ## Show running services
	$(COMPOSE) ps

seed: ## Load demo accounts and shipments (idempotent)
	$(COMPOSE) exec api python -m app.scripts.seed

reset: ## Stop the stack and delete the database volume
	$(COMPOSE) down -v

##@ Local development (needs PostgreSQL and Redis running, see server/.env.example)

install: ## Create the Python venv and install backend + frontend dependencies
	cd server && python3 -m venv venv && venv/bin/pip install -r requirements-dev.txt
	$(UI) npm ci

dev: ## Run API, Celery worker and web app together (Ctrl+C stops all)
	@$(MAKE) -j3 dev-api dev-worker dev-ui

dev-api: ## Run the API with auto-reload on :8000
	$(SERVER) venv/bin/uvicorn app.main:app --reload --reload-dir app --port 8000

dev-worker: ## Run the Celery worker
	$(SERVER) venv/bin/celery -A app.worker.tasks worker --loglevel=info

dev-ui: ## Run the web app with hot reload on :5173
	$(UI) npm run dev

migrate: ## Apply Alembic migrations to the database in server/.env
	$(SERVER) venv/bin/alembic upgrade head

##@ Quality

test: ## Run the backend test suite
	$(SERVER) venv/bin/python -m pytest -q

typecheck: ## Type-check the web app
	$(UI) npm run typecheck

build: ## Production build of the web app
	$(UI) npm run build

client: ## Regenerate the typed API client from the running API's OpenAPI schema
	$(UI) npm run generate:api
