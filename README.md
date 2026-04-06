# Game Store

Учебный проект магазина видеоигр с отдельным frontend и backend.

- Backend: Spring Boot 3, Spring Security, JWT, Spring Data JPA, Swagger
- Frontend: React + Vite + TypeScript
- База данных: PostgreSQL
- Роли: `ADMIN` и `USER`

## Что уже реализовано

- регистрация и вход по JWT
- две роли: пользователь и администратор
- полный CRUD для игр
- Swagger UI для REST API
- ORM через JPA/Hibernate
- раздельные клиентская и серверная части
- режим разработки с отдельным frontend
- режим одной точки входа, когда frontend собирается в backend

## Что нужно установить

Самый простой и переносимый вариант для нового компьютера:

- Java 17
- Maven 3.9+
- Node.js 20+
- npm 10+
- Docker Desktop или любой Docker с `docker compose`

Если Docker не хотите использовать, можно поставить PostgreSQL локально и запустить проект без контейнеров.

## Быстрый старт с нуля

Это основной рекомендуемый путь. Он лучше всего подходит для Windows, macOS и Linux.

### 1. Клонируйте проект

```bash
git clone <repo-url>
cd game-store
```

### 2. Поднимите PostgreSQL в Docker

Из корня проекта:

```bash
docker compose up -d
```

Контейнер создаст БД со следующими параметрами:

- host: `localhost`
- port: `5432`
- database: `gamestore`
- username: `postgres`
- password: `postgres`

### 3. Запустите backend

Backend работает на Spring Boot и читает настройки БД из переменных окружения.

#### Windows PowerShell

```powershell
$env:SPRING_PROFILES_ACTIVE="external-db"
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/gamestore"
$env:SPRING_DATASOURCE_USERNAME="postgres"
$env:SPRING_DATASOURCE_PASSWORD="postgres"
mvn spring-boot:run
```

#### macOS / Linux

```bash
export SPRING_PROFILES_ACTIVE=external-db
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/gamestore
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=postgres
mvn spring-boot:run
```

После старта backend будет доступен по адресу:

- API: [http://localhost:8080](http://localhost:8080)
- Swagger: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)

### 4. Запустите frontend отдельно

Откройте второй терминал:

```bash
cd frontend
npm install
npm run dev
```

Frontend будет доступен по адресу:

- UI: [http://localhost:5173](http://localhost:5173)

Vite уже проксирует запросы `/api` на `http://localhost:8080`, поэтому дополнительная настройка не нужна.

## Готовые учетные данные администратора

При первом запуске backend автоматически создаёт администратора:

- username: `admin`
- password: `admin123`

Обычный пользователь создаётся через регистрацию.

## Как работать с ролями

- `USER`
  - может зарегистрироваться и войти
  - может смотреть список игр и отдельную игру
- `ADMIN`
  - может делать `create`, `read`, `update`, `delete` для игр

Публичные endpoints:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/games`
- `GET /api/games/{id}`

Только для `ADMIN`:

- `POST /api/games`
- `PUT /api/games/{id}`
- `DELETE /api/games/{id}`

JWT нужно передавать в заголовке:

```text
Authorization: Bearer <token>
```

## Если Docker не используете

Можно запускать проект с локально установленным PostgreSQL.

### 1. Создайте базу данных

```sql
CREATE DATABASE gamestore;
```

### 2. Укажите параметры подключения

#### Windows PowerShell

```powershell
$env:SPRING_PROFILES_ACTIVE="external-db"
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/gamestore"
$env:SPRING_DATASOURCE_USERNAME="<your_user>"
$env:SPRING_DATASOURCE_PASSWORD="<your_password>"
mvn spring-boot:run
```

#### macOS / Linux

```bash
export SPRING_PROFILES_ACTIVE=external-db
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/gamestore
export SPRING_DATASOURCE_USERNAME=<your_user>
export SPRING_DATASOURCE_PASSWORD=<your_password>
mvn spring-boot:run
```

## Вариант без внешней PostgreSQL

По умолчанию backend умеет стартовать с профилем `embedded-pg`:

```bash
mvn spring-boot:run
```

Этот режим удобен для быстрого локального запуска, но на некоторых Windows-машинах встроенный PostgreSQL может упираться в права доступа к файлам. Поэтому для нового компьютера и для README рекомендуется путь через Docker или обычный установленный PostgreSQL.

## Режим одной точки входа

Если нужно, чтобы frontend раздавался самим Spring Boot, соберите клиент в статические файлы backend.

### 1. Соберите frontend

```bash
cd frontend
npm install
npm run build
```

Сборка попадёт в `src/main/resources/static`.

### 2. Запустите backend

```bash
mvn spring-boot:run
```

После этого всё приложение будет открываться по одному адресу:

- [http://localhost:8080](http://localhost:8080)

## Полезные команды

### Собрать backend

```bash
mvn clean package
```

### Остановить контейнер с БД

```bash
docker compose down
```

### Остановить контейнер с БД и удалить volume

```bash
docker compose down -v
```

### Проверка требований проекта

В репозиторий добавлен smoke-check для Windows PowerShell:

```powershell
.\verify.ps1
```

Он проверяет:

- регистрацию пользователя
- выдачу JWT
- роли `USER` и `ADMIN`
- запрет CRUD для обычного пользователя
- полный CRUD для администратора
- доступность Swagger и OpenAPI

## Частые проблемы

### Порт `8080` уже занят

Остановите старый backend-процесс или измените `server.port`.

### Порт `5173` уже занят

Остановите другой Vite-процесс или измените порт в `frontend/vite.config.ts`.

### Ошибка подключения к БД

Проверьте:

- запущен ли `docker compose`
- существует ли база `gamestore`
- совпадают ли `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`

### CORS при запуске frontend не на `localhost:5173`

Разрешённые адреса задаются в `SecurityConfig`. Если frontend будет запускаться с другого хоста или порта, обновите список `allowedOrigins`.

## Минимальный сценарий проверки после установки

1. Откройте `http://localhost:5173`
2. Войдите как `admin / admin123`
3. Добавьте игру
4. Измените игру
5. Удалите игру
6. Откройте `http://localhost:8080/swagger-ui.html`
7. Убедитесь, что `GET /api/games` работает без авторизации

## Для продакшена

Перед реальным развёртыванием обязательно:

- смените `JWT_SECRET`
- отключите тестового администратора через `app.seed-admin=false`
- задайте собственные логин и пароль к PostgreSQL
- используйте отдельную production-конфигурацию
