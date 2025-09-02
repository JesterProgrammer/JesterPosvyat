# Student Tracker - Руководство по развертыванию на Ubuntu 22.04

## Обзор

Student Tracker - это современная система управления студентами с QR-кодами для регистрации и отметки присутствия. Система состоит из React фронтенда, Node.js бэкенда и MariaDB базы данных.

## Архитектура

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React SPA     │◄──►│   Express API   │◄──►│   MariaDB       │
│   (Frontend)    │    │   (Backend)     │    │   (Database)    │
│   Port: 80/443  │    │   Port: 3001    │    │   Port: 3306    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
          │                       │                       │
          └───────────────────────┼───────────────────────┘
                                  │
                    ┌─────────────────┐
                    │   Nginx Proxy   │
                    │   SSL/TLS       │
                    └─────────────────┘
```

## Системные требования

### Минимальные требования:
- **OS**: Ubuntu 22.04 LTS
- **RAM**: 2 GB
- **CPU**: 1 vCPU
- **Диск**: 20 GB SSD
- **Сеть**: 1 Gbps

### Рекомендуемые требования:
- **OS**: Ubuntu 22.04 LTS
- **RAM**: 4 GB
- **CPU**: 2 vCPU
- **Диск**: 40 GB SSD
- **Сеть**: 1 Gbps

## Быстрое развертывание

### Автоматическая установка

1. **Загрузите проект на сервер:**
```bash
git clone <repository-url> /opt/student-tracker
cd /opt/student-tracker
```

2. **Запустите автоматическую установку:**
```bash
chmod +x scripts/deploy.sh
sudo ./scripts/deploy.sh production
```

3. **Настройте переменные окружения:**
```bash
chmod +x scripts/setup-env.sh
./scripts/setup-env.sh
```

4. **Запустите приложение:**
```bash
sudo systemctl start student-tracker
sudo systemctl status student-tracker
```

## Ручная установка

### Шаг 1: Подготовка системы

```bash
# Обновление системы
sudo apt update && sudo apt upgrade -y

# Установка базовых пакетов
sudo apt install -y curl wget git unzip software-properties-common \
    apt-transport-https ca-certificates gnupg lsb-release ufw fail2ban
```

### Шаг 2: Установка Docker

```bash
# Добавление репозитория Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Установка Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Установка Docker Compose (standalone)
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Добавление пользователя в группу docker
sudo usermod -aG docker $USER
```

### Шаг 3: Настройка Firewall

```bash
# Настройка UFW
sudo ufw --force reset
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

# Настройка fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### Шаг 4: Настройка приложения

```bash
# Создание пользователя приложения
sudo adduser --system --group --home /opt/student-tracker --shell /bin/bash student-tracker
sudo usermod -aG docker student-tracker

# Создание директорий
sudo mkdir -p /opt/student-tracker/{app,data,logs,backups,ssl}
sudo chown -R student-tracker:student-tracker /opt/student-tracker

# Копирование файлов
sudo -u student-tracker cp -r . /opt/student-tracker/app/
cd /opt/student-tracker/app
```

### Шаг 5: Конфигурация переменных окружения

```bash
# Запуск скрипта настройки
./scripts/setup-env.sh

# Или ручная настройка
cp .env.example .env
cp backend/.env.example backend/.env

# Редактирование файлов конфигурации
nano .env
nano backend/.env
```

### Шаг 6: Запуск приложения

```bash
# Сборка и запуск
docker-compose up -d

# Проверка статуса
docker-compose ps
```

## Конфигурация

### Переменные окружения

#### Frontend (.env)
```env
VITE_API_URL=https://your-domain.com:3001
VITE_APP_NAME=Student Tracker
VITE_APP_VERSION=1.0.0
```

#### Backend (backend/.env)
```env
NODE_ENV=production
PORT=3001
DB_HOST=database
DB_PORT=3306
DB_NAME=student_tracker
DB_USERNAME=student_tracker_user
DB_PASSWORD=your_secure_password
JWT_SECRET=your_jwt_secret
FRONTEND_URL=https://your-domain.com
BCRYPT_ROUNDS=12
```

#### Docker Compose (.env.docker)
```env
DB_ROOT_PASSWORD=root_password
DB_NAME=student_tracker
DB_USERNAME=student_tracker_user
DB_PASSWORD=db_password
JWT_SECRET=jwt_secret
FRONTEND_URL=https://your-domain.com
DOMAIN=your-domain.com
```

### SSL сертификаты

#### Использование Let's Encrypt:
```bash
# Установка Certbot
sudo apt install snapd
sudo snap install core; sudo snap refresh core
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot

# Получение сертификата
sudo certbot certonly --standalone -d your-domain.com

# Копирование сертификатов
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem /opt/student-tracker/ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem /opt/student-tracker/ssl/key.pem
sudo chown student-tracker:student-tracker /opt/student-tracker/ssl/*
```

## Управление приложением

### Основные команды

```bash
# Запуск
sudo systemctl start student-tracker

# Остановка
sudo systemctl stop student-tracker

# Перезапуск
sudo systemctl restart student-tracker

# Статус
sudo systemctl status student-tracker

# Логи
sudo journalctl -u student-tracker -f
```

### Использование скрипта управления

```bash
# Статус приложения
./scripts/manage.sh status

# Просмотр логов
./scripts/manage.sh logs

# Создание резервной копии
./scripts/manage.sh backup

# Обновление приложения
./scripts/manage.sh update

# Проверка работоспособности
./scripts/manage.sh health
```

## Мониторинг

### Prometheus + Grafana

```bash
# Запуск стека мониторинга
docker-compose -f docker-compose.monitoring.yml up -d

# Доступ к интерфейсам:
# Grafana: http://your-server:3000 (admin/admin)
# Prometheus: http://your-server:9090
# AlertManager: http://your-server:9093
```

### Основные метрики для мониторинга:

- **Системные метрики**: CPU, Memory, Disk, Network
- **Метрики приложения**: Response time, Request rate, Error rate
- **Метрики базы данных**: Connections, Query performance, Storage
- **Метрики контейнеров**: Docker stats, Container health

## Резервное копирование

### Автоматическое резервное копирование

Резервные копии создаются автоматически каждый день в 2:00 AM через cron:

```bash
# Просмотр задач cron
sudo -u student-tracker crontab -l

# Ручное создание резервной копии
./scripts/manage.sh backup
```

### Восстановление из резервной копии

```bash
# Восстановление
./scripts/manage.sh restore /path/to/backup.sql.gz
```

## Безопасность

### Настройки безопасности:

1. **Firewall**: UFW с минимальными открытыми портами
2. **Fail2ban**: Защита от brute-force атак
3. **SSL/TLS**: HTTPS с современными шифрами
4. **Rate limiting**: Ограничение запросов к API
5. **CSP**: Content Security Policy headers
6. **JWT**: Безопасная аутентификация

### Рекомендации по безопасности:

- Регулярно обновляйте систему и зависимости
- Используйте сильные пароли
- Настройте мониторинг безопасности
- Проводите регулярные аудиты безопасности
- Ограничьте SSH доступ по ключам

## Устранение неполадок

### Проверка состояния сервисов

```bash
# Проверка Docker контейнеров
docker-compose ps

# Проверка логов
docker-compose logs backend
docker-compose logs frontend
docker-compose logs database

# Проверка портов
sudo netstat -tulpn | grep -E '(80|443|3001|3306)'

# Проверка дискового пространства
df -h

# Проверка памяти
free -h
```

### Частые проблемы и решения

#### 1. Ошибка подключения к базе данных
```bash
# Проверка состояния базы данных
docker-compose exec database mysqladmin ping

# Проверка логов базы данных
docker-compose logs database
```

#### 2. Проблемы с SSL сертификатами
```bash
# Проверка сертификатов
openssl x509 -in ssl/cert.pem -text -noout

# Обновление сертификатов
./scripts/manage.sh ssl your-domain.com
```

#### 3. Высокое использование ресурсов
```bash
# Мониторинг ресурсов
docker stats

# Очистка неиспользуемых ресурсов
./scripts/manage.sh clean
```

## Обновление

### Обновление приложения

```bash
# Автоматическое обновление
./scripts/manage.sh update

# Ручное обновление
git pull origin main
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Обновление системы

```bash
# Обновление Ubuntu
sudo apt update && sudo apt upgrade -y

# Обновление Docker
sudo apt update && sudo apt install docker-ce docker-ce-cli containerd.io
```

## Масштабирование

### Горизонтальное масштабирование

Для увеличения производительности можно:

1. **Добавить дополнительные экземпляры backend**:
```yaml
# В docker-compose.prod.yml
backend:
  deploy:
    replicas: 3
```

2. **Использовать внешний балансировщик нагрузки**:
- Nginx Proxy Manager
- HAProxy
- Cloudflare Load Balancer

3. **Разделить базу данных**:
- Master-Slave репликация
- Кластер MariaDB

### Вертикальное масштабирование

Увеличение ресурсов сервера:
- CPU: 2+ ядра
- RAM: 8+ GB
- SSD: 100+ GB

## Поддержка

### Логи и отладка

```bash
# Системные логи
sudo journalctl -u student-tracker -f

# Логи приложения
docker-compose logs -f

# Логи nginx
docker-compose exec frontend tail -f /var/log/nginx/access.log
docker-compose exec frontend tail -f /var/log/nginx/error.log
```

### Контакты и поддержка

- **Документация**: См. README.md
- **Issues**: GitHub Issues
- **Мониторинг**: Grafana Dashboard

## Заключение

После завершения развертывания ваше приложение Student Tracker будет доступно по адресу:
- **Frontend**: https://your-domain.com
- **API**: https://your-domain.com/api
- **Мониторинг**: http://your-server:3000 (если включен)

Убедитесь, что все сервисы работают корректно, и проведите тестирование основных функций приложения.