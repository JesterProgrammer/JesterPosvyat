#!/bin/bash

# Скрипт для настройки переменных окружения
# Использование: ./scripts/setup-env.sh

set -e

# Цвета для вывода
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

# Функция для генерации случайного пароля
generate_password() {
    openssl rand -base64 32 | tr -d "=+/" | cut -c1-25
}

# Функция для генерации JWT секрета
generate_jwt_secret() {
    openssl rand -base64 64 | tr -d "=+/" | cut -c1-64
}

log "Настройка переменных окружения для Student Tracker"

# Запрос домена
prompt "Введите ваш домен (например: example.com):"
read -r DOMAIN

if [[ -z "$DOMAIN" ]]; then
    warn "Домен не указан, используется localhost"
    DOMAIN="localhost"
fi

# Генерация паролей
DB_ROOT_PASSWORD=$(generate_password)
DB_PASSWORD=$(generate_password)
JWT_SECRET=$(generate_jwt_secret)

log "Генерируются случайные пароли..."

# Создание .env для фронтенда
log "Создание .env для фронтенда..."
cat > .env << EOF
# API настройки
VITE_API_URL=https://$DOMAIN:3001

# Настройки приложения
VITE_APP_NAME=Student Tracker
VITE_APP_VERSION=1.0.0

# Настройки разработки
VITE_DEV_PORT=5173

# Настройки для продакшена
VITE_BUILD_PATH=dist
EOF

# Создание .env для бэкенда
log "Создание .env для бэкенда..."
cat > backend/.env << EOF
# Настройки сервера
NODE_ENV=production
PORT=3001

# Настройки базы данных
DB_HOST=database
DB_PORT=3306
DB_NAME=student_tracker
DB_USERNAME=student_tracker_user
DB_PASSWORD=$DB_PASSWORD

# JWT настройки
JWT_SECRET=$JWT_SECRET

# CORS настройки
FRONTEND_URL=https://$DOMAIN

# Настройки безопасности
BCRYPT_ROUNDS=12

# Настройки загрузки файлов
UPLOAD_MAX_SIZE=10485760
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/gif

# Настройки логирования
LOG_LEVEL=info
LOG_FILE=logs/app.log

# Настройки email (настройте при необходимости)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_password
SMTP_FROM=noreply@$DOMAIN
EOF

# Создание .env для Docker Compose
log "Создание .env для Docker Compose..."
cat > .env.docker << EOF
# Настройки базы данных
DB_ROOT_PASSWORD=$DB_ROOT_PASSWORD
DB_NAME=student_tracker
DB_USERNAME=student_tracker_user
DB_PASSWORD=$DB_PASSWORD

# JWT Secret
JWT_SECRET=$JWT_SECRET

# Фронтенд URL
FRONTEND_URL=https://$DOMAIN

# Домен
DOMAIN=$DOMAIN
EOF

# Создание конфигурации nginx с SSL
log "Создание конфигурации nginx с SSL..."
mkdir -p ssl
cat > nginx-ssl.conf << EOF
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    # Логирование
    log_format main '\$remote_addr - \$remote_user [\$time_local] "\$request" '
                    '\$status \$body_bytes_sent "\$http_referer" '
                    '"\$http_user_agent" "\$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;

    # Базовые настройки
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 10M;

    # Сжатие
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Безопасность
    server_tokens off;
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # HTTP -> HTTPS редирект
    server {
        listen 80;
        server_name $DOMAIN;
        return 301 https://\$server_name\$request_uri;
    }

    # HTTPS сервер
    server {
        listen 443 ssl http2;
        server_name $DOMAIN;
        root /usr/share/nginx/html;
        index index.html;

        # SSL настройки
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES128-SHA256:ECDHE-RSA-AES256-SHA384;
        ssl_prefer_server_ciphers off;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 10m;

        # Обработка SPA маршрутов
        location / {
            try_files \$uri \$uri/ /index.html;
        }

        # Статические файлы
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)\$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # API проксирование
        location /api/ {
            proxy_pass http://backend:3001;
            proxy_http_version 1.1;
            proxy_set_header Upgrade \$http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host \$host;
            proxy_set_header X-Real-IP \$remote_addr;
            proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto \$scheme;
            proxy_cache_bypass \$http_upgrade;
            proxy_read_timeout 300s;
            proxy_connect_timeout 300s;
        }

        # Проверка здоровья
        location /health {
            access_log off;
            return 200 "healthy\\n";
            add_header Content-Type text/plain;
        }
    }
}
EOF

log "Генерация самоподписанного SSL сертификата..."
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout ssl/key.pem \
    -out ssl/cert.pem \
    -subj "/C=RU/ST=Moscow/L=Moscow/O=Student Tracker/CN=$DOMAIN"

# Установка правильных прав доступа
chmod 600 .env backend/.env .env.docker
chmod 400 ssl/key.pem
chmod 444 ssl/cert.pem

log "Настройка переменных окружения завершена!"
echo
echo -e "${BLUE}Созданные файлы:${NC}"
echo "  - .env (фронтенд)"
echo "  - backend/.env (бэкенд)"
echo "  - .env.docker (Docker Compose)"
echo "  - nginx-ssl.conf (Nginx с SSL)"
echo "  - ssl/cert.pem и ssl/key.pem (SSL сертификаты)"
echo
echo -e "${YELLOW}Важные пароли (сохраните их в безопасном месте):${NC}"
echo "  - DB Root Password: $DB_ROOT_PASSWORD"
echo "  - DB Password: $DB_PASSWORD"
echo "  - JWT Secret: ${JWT_SECRET:0:20}..."
echo
echo -e "${GREEN}Готово к развертыванию!${NC}"