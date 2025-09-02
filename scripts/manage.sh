#!/bin/bash

# Скрипт управления приложением Student Tracker
# Использование: ./scripts/manage.sh [start|stop|restart|status|logs|backup|update]

set -e

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Настройки
APP_DIR="/opt/student-tracker/app"
COMPOSE_FILE="docker-compose.yml"
COMPOSE_PROD_FILE="docker-compose.prod.yml"

log() {
    echo -e "${GREEN}[INFO] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

# Функция для проверки прав
check_permissions() {
    if [[ ! -w "$APP_DIR" ]]; then
        error "Нет прав на запись в $APP_DIR"
    fi
}

# Переход в директорию приложения
cd "$APP_DIR" || error "Директория $APP_DIR не найдена"

case "${1:-help}" in
    "start")
        log "Запуск приложения..."
        if [[ -f "$COMPOSE_PROD_FILE" ]]; then
            docker-compose -f "$COMPOSE_FILE" -f "$COMPOSE_PROD_FILE" up -d
        else
            docker-compose up -d
        fi
        log "Приложение запущено"
        ;;
        
    "stop")
        log "Остановка приложения..."
        docker-compose down
        log "Приложение остановлено"
        ;;
        
    "restart")
        log "Перезапуск приложения..."
        docker-compose restart
        log "Приложение перезапущено"
        ;;
        
    "status")
        log "Статус приложения:"
        docker-compose ps
        echo
        log "Использование ресурсов:"
        docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"
        ;;
        
    "logs")
        SERVICE="${2:-}"
        if [[ -n "$SERVICE" ]]; then
            log "Логи сервиса $SERVICE:"
            docker-compose logs -f "$SERVICE"
        else
            log "Логи всех сервисов:"
            docker-compose logs -f
        fi
        ;;
        
    "backup")
        log "Создание резервной копии..."
        BACKUP_DIR="/opt/student-tracker/backups"
        DATE=$(date +%Y%m%d_%H%M%S)
        BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql"
        
        mkdir -p "$BACKUP_DIR"
        
        # Бэкап базы данных
        docker-compose exec -T database mysqldump \
            -u root -p"$DB_ROOT_PASSWORD" \
            --single-transaction \
            --routines \
            --triggers \
            student_tracker > "$BACKUP_FILE"
        
        # Сжатие
        gzip "$BACKUP_FILE"
        
        # Удаление старых бэкапов (старше 30 дней)
        find "$BACKUP_DIR" -name "*.gz" -mtime +30 -delete
        
        log "Резервная копия создана: ${BACKUP_FILE}.gz"
        ;;
        
    "restore")
        BACKUP_FILE="${2:-}"
        if [[ -z "$BACKUP_FILE" || ! -f "$BACKUP_FILE" ]]; then
            error "Укажите путь к файлу резервной копии"
        fi
        
        warn "Это действие заменит текущую базу данных. Продолжить? (y/N)"
        read -r confirm
        if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
            log "Восстановление отменено"
            exit 0
        fi
        
        log "Восстановление из резервной копии: $BACKUP_FILE"
        
        # Если файл сжат, распаковываем
        if [[ "$BACKUP_FILE" == *.gz ]]; then
            zcat "$BACKUP_FILE" | docker-compose exec -T database mysql -u root -p"$DB_ROOT_PASSWORD" student_tracker
        else
            cat "$BACKUP_FILE" | docker-compose exec -T database mysql -u root -p"$DB_ROOT_PASSWORD" student_tracker
        fi
        
        log "Восстановление завершено"
        ;;
        
    "update")
        log "Обновление приложения..."
        
        # Создаем бэкап перед обновлением
        log "Создание резервной копии перед обновлением..."
        ./scripts/manage.sh backup
        
        # Остановка приложения
        docker-compose down
        
        # Обновление образов
        log "Обновление Docker образов..."
        docker-compose pull
        
        # Пересборка образов
        log "Пересборка образов..."
        docker-compose build --no-cache
        
        # Запуск обновленного приложения
        log "Запуск обновленного приложения..."
        ./scripts/manage.sh start
        
        # Проверка здоровья
        log "Проверка работоспособности..."
        sleep 10
        curl -f http://localhost/health || warn "Проверка здоровья не прошла"
        
        log "Обновление завершено"
        ;;
        
    "health")
        log "Проверка работоспособности..."
        
        # Проверка контейнеров
        if ! docker-compose ps | grep -q "Up"; then
            error "Некоторые контейнеры не запущены"
        fi
        
        # Проверка HTTP эндпоинтов
        if curl -f -s http://localhost/health > /dev/null; then
            log "Frontend: OK"
        else
            warn "Frontend: FAIL"
        fi
        
        if curl -f -s http://localhost/api/health > /dev/null; then
            log "Backend: OK"
        else
            warn "Backend: FAIL"
        fi
        
        # Проверка базы данных
        if docker-compose exec database mysqladmin ping -h localhost --silent; then
            log "Database: OK"
        else
            warn "Database: FAIL"
        fi
        ;;
        
    "clean")
        warn "Это действие удалит все неиспользуемые Docker образы и контейнеры. Продолжить? (y/N)"
        read -r confirm
        if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
            log "Очистка отменена"
            exit 0
        fi
        
        log "Очистка Docker..."
        docker system prune -f
        docker volume prune -f
        log "Очистка завершена"
        ;;
        
    "ssl")
        DOMAIN="${2:-localhost}"
        log "Генерация нового SSL сертификата для домена: $DOMAIN"
        
        mkdir -p ssl
        openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
            -keyout ssl/key.pem \
            -out ssl/cert.pem \
            -subj "/C=RU/ST=Moscow/L=Moscow/O=Student Tracker/CN=$DOMAIN"
        
        chmod 400 ssl/key.pem
        chmod 444 ssl/cert.pem
        
        log "SSL сертификат создан"
        log "Перезапустите приложение для применения изменений"
        ;;
        
    "help"|*)
        echo -e "${BLUE}Student Tracker - Скрипт управления${NC}"
        echo
        echo "Использование: $0 [команда] [параметры]"
        echo
        echo "Команды:"
        echo "  start                 Запустить приложение"
        echo "  stop                  Остановить приложение"
        echo "  restart               Перезапустить приложение"
        echo "  status                Показать статус контейнеров"
        echo "  logs [service]        Показать логи (всех сервисов или конкретного)"
        echo "  backup                Создать резервную копию базы данных"
        echo "  restore <file>        Восстановить из резервной копии"
        echo "  update                Обновить приложение"
        echo "  health                Проверить работоспособность"
        echo "  clean                 Очистить неиспользуемые Docker ресурсы"
        echo "  ssl [domain]          Сгенерировать SSL сертификат"
        echo "  help                  Показать эту справку"
        echo
        echo "Примеры:"
        echo "  $0 start"
        echo "  $0 logs backend"
        echo "  $0 restore /path/to/backup.sql.gz"
        echo "  $0 ssl example.com"
        ;;
esac