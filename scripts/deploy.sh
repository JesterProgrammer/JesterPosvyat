#!/bin/bash

# Скрипт развертывания Student Tracker на Ubuntu 22.04
# Использование: ./scripts/deploy.sh [production|development]

set -e  # Выход при ошибке

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Функция для логирования
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

# Проверка аргументов
ENVIRONMENT=${1:-production}
if [[ "$ENVIRONMENT" != "production" && "$ENVIRONMENT" != "development" ]]; then
    error "Неизвестная среда: $ENVIRONMENT. Используйте 'production' или 'development'"
fi

log "Начинаем развертывание в режиме: $ENVIRONMENT"

# Проверка root прав
if [[ $EUID -eq 0 ]]; then
    error "Не запускайте этот скрипт от имени root"
fi

# Проверка операционной системы
if [[ ! -f /etc/os-release ]]; then
    error "Невозможно определить операционную систему"
fi

source /etc/os-release
if [[ "$ID" != "ubuntu" ]]; then
    error "Этот скрипт предназначен для Ubuntu"
fi

log "Обнаружена система: $PRETTY_NAME"

# Обновление системы
log "Обновляем систему..."
sudo apt update
sudo apt upgrade -y

# Установка необходимых пакетов
log "Устанавливаем необходимые пакеты..."
sudo apt install -y \
    curl \
    wget \
    git \
    unzip \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release \
    ufw \
    fail2ban

# Установка Node.js
if ! command -v node &> /dev/null; then
    log "Устанавливаем Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt install -y nodejs
else
    log "Node.js уже установлен: $(node --version)"
fi

# Установка Docker
if ! command -v docker &> /dev/null; then
    log "Устанавливаем Docker..."
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt update
    sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
    sudo usermod -aG docker $USER
    log "Docker установлен. Перезапустите сессию для применения групп"
else
    log "Docker уже установлен: $(docker --version)"
fi

# Установка Docker Compose (standalone)
if ! command -v docker-compose &> /dev/null; then
    log "Устанавливаем Docker Compose..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
else
    log "Docker Compose уже установлен: $(docker-compose --version)"
fi

# Настройка firewall
log "Настраиваем firewall..."
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
if [[ "$ENVIRONMENT" == "development" ]]; then
    sudo ufw allow 3001/tcp  # Backend
    sudo ufw allow 5173/tcp  # Vite dev server
fi
sudo ufw --force enable

# Настройка fail2ban
log "Настраиваем fail2ban..."
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Создание пользователя для приложения
APP_USER="student-tracker"
if ! id "$APP_USER" &>/dev/null; then
    log "Создаем пользователя приложения: $APP_USER"
    sudo adduser --system --group --home /opt/student-tracker --shell /bin/bash $APP_USER
    sudo usermod -aG docker $APP_USER
fi

# Создание директорий
APP_DIR="/opt/student-tracker"
log "Создаем структуру директорий..."
sudo mkdir -p $APP_DIR/{app,data,logs,backups,ssl}
sudo chown -R $APP_USER:$APP_USER $APP_DIR

# Копирование файлов приложения
log "Копируем файлы приложения..."
sudo -u $APP_USER cp -r . $APP_DIR/app/
cd $APP_DIR/app

# Создание .env файлов
log "Настраиваем переменные окружения..."
if [[ ! -f .env ]]; then
    sudo -u $APP_USER cp .env.example .env
    warn "Создан файл .env. Обязательно отредактируйте его перед запуском!"
fi

if [[ ! -f backend/.env ]]; then
    sudo -u $APP_USER cp backend/.env.example backend/.env
    warn "Создан файл backend/.env. Обязательно отредактируйте его перед запуском!"
fi

# Генерация JWT секрета
if [[ "$ENVIRONMENT" == "production" ]]; then
    JWT_SECRET=$(openssl rand -base64 32)
    sudo -u $APP_USER sed -i "s/your_super_secure_jwt_secret_key_change_this_in_production/$JWT_SECRET/" backend/.env
    log "Сгенерирован JWT секрет"
fi

# Создание systemd сервиса
log "Создаем systemd сервис..."
sudo tee /etc/systemd/system/student-tracker.service > /dev/null <<EOF
[Unit]
Description=Student Tracker Application
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=$APP_DIR/app
User=$APP_USER
Group=$APP_USER

ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
ExecReload=/usr/local/bin/docker-compose restart

StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable student-tracker

# Настройка логротации
log "Настраиваем ротацию логов..."
sudo tee /etc/logrotate.d/student-tracker > /dev/null <<EOF
$APP_DIR/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 0644 $APP_USER $APP_USER
    postrotate
        sudo systemctl reload student-tracker
    endscript
}
EOF

# Создание скрипта бэкапа
log "Создаем скрипт бэкапа..."
sudo tee $APP_DIR/backup.sh > /dev/null <<'EOF'
#!/bin/bash
BACKUP_DIR="/opt/student-tracker/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql"

# Создание бэкапа базы данных
docker-compose exec -T database mysqldump -u root -p$DB_ROOT_PASSWORD student_tracker > $BACKUP_FILE

# Сжатие
gzip $BACKUP_FILE

# Удаление старых бэкапов (старше 30 дней)
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup created: ${BACKUP_FILE}.gz"
EOF

sudo chmod +x $APP_DIR/backup.sh
sudo chown $APP_USER:$APP_USER $APP_DIR/backup.sh

# Добавление задачи в cron для бэкапов
log "Настраиваем автоматические бэкапы..."
(sudo -u $APP_USER crontab -l 2>/dev/null; echo "0 2 * * * $APP_DIR/backup.sh") | sudo -u $APP_USER crontab -

log "Развертывание завершено!"
echo
echo -e "${BLUE}Следующие шаги:${NC}"
echo "1. Отредактируйте файлы .env и backend/.env"
echo "2. Настройте SSL сертификаты в директории $APP_DIR/ssl/"
echo "3. Запустите приложение: sudo systemctl start student-tracker"
echo "4. Проверьте статус: sudo systemctl status student-tracker"
echo "5. Просмотрите логи: sudo journalctl -u student-tracker -f"
echo
echo -e "${YELLOW}Важно: Обязательно измените пароли в .env файлах!${NC}"