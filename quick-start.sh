#!/bin/bash

# Quick start script for Student Tracker development
# Usage: ./quick-start.sh

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${GREEN}[INFO] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

prompt() {
    echo -e "${BLUE}$1${NC}"
}

log "🚀 Student Tracker - Quick Start"

# Check Node.js
if ! command -v node &> /dev/null; then
    warn "Node.js не установлен. Пожалуйста, установите Node.js 18+"
    exit 1
fi

log "Установка зависимостей фронтенда..."
npm install

log "Установка зависимостей бэкенда..."
cd backend
npm install
cd ..

# Check if .env files exist
if [[ ! -f .env ]]; then
    log "Создание .env файла для фронтенда..."
    cp .env.example .env
    warn "Отредактируйте .env файл при необходимости"
fi

if [[ ! -f backend/.env ]]; then
    log "Создание .env файла для бэкенда..."
    cp backend/.env.example backend/.env
    warn "ВАЖНО: Отредактируйте backend/.env с вашими настройками базы данных"
fi

log "✅ Настройка завершена!"
echo
echo -e "${BLUE}Следующие шаги:${NC}"
echo "1. Настройте базу данных (MariaDB/MySQL)"
echo "2. Отредактируйте backend/.env с настройками БД"
echo "3. Запустите фронтенд: npm run dev"
echo "4. Запустите бэкенд: cd backend && npm run dev"
echo
echo -e "${GREEN}Порты:${NC}"
echo "- Фронтенд: http://localhost:5173"
echo "- Бэкенд API: http://localhost:3001"
echo
echo -e "${YELLOW}Для продакшена используйте: ./scripts/deploy.sh${NC}"