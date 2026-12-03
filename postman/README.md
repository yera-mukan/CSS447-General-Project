# Postman

В этой папке две независимые коллекции:

| Файл | Что описывает |
|---|---|
| `backend.postman_collection.json` | API backend-сервиса: auth, загрузка, OCR-статус, поиск, правки, экспорт, удаление |
| `ocr-app.postman_collection.json` | Прямые запросы к OCR-сервису (`POST /tesseract`, health, status) |

## Импорт backend-коллекции

1. Postman → **Import** → выбери:
   - `postman/backend.postman_collection.json`
   - `postman/backend.postman_environment.json`
2. В правом верхнем углу выбери окружение **CSS447 Backend**.
3. Проверь `baseUrl`. По умолчанию:
   ```
   http://16.16.167.0:8000
   ```
   Для локального запуска через SSH-туннель поставь `http://127.0.0.1:8000`.
4. При необходимости поменяй `email` и `password` (пароль минимум 8 символов).

## Порядок запуска

1. `00. Health` → `Health` — проверка API и БД.
2. `01. Auth` → `Register` — создаёт пользователя. Повторный запуск вернёт `409`, это нормально.
3. `01. Auth` → `Login` — тест-скрипт сохранит токен в переменную `token`.
4. `02. Documents` → `Upload image` — загружает `sample.png` из корня репозитория и сохраняет ID в `docId`.
5. `02. Documents` → `Get document` — запускай, пока `status` не станет `ready` (обычно 2–5 секунд).
6. Дальше можно проверить:
   - `Get original image`
   - `Search` (переменная `q`, по умолчанию `garbage`)
   - `Patch document`
   - `Export text`
   - `Delete document`

`Retry failed OCR` имеет смысл только если документ в статусе `failed`; иначе API вернёт `409`.

## Переменные

Коллекция использует:

| Переменная | Где задаётся | Назначение |
|---|---|---|
| `baseUrl` | окружение / коллекция | адрес API |
| `email` | окружение / коллекция | логин |
| `password` | окружение / коллекция | пароль |
| `token` | автоматически после `Login` | Bearer-токен |
| `docId` | автоматически после `Upload` / `List` / `Search` | ID документа |
| `q` | окружение / коллекция | поисковый запрос |

Авторизация задана на уровне коллекции: `Bearer {{token}}`. У `Health`, `Register` и `Login` стоит `noauth`.

## Файл для загрузки

В `Upload image` поле `file` указывает на `../sample.png` — файл лежит в корне репозитория. Если Postman не смог подставить путь, выбери `sample.png` вручную в поле `file`.

## OCR-коллекция

`ocr-app.postman_collection.json` + `ocr-lab.postman_environment.json` — отдельная коллекция для прямых запросов к OCR. В `POST /tesseract` обязательны:

- `file` — изображение;
- `options` — JSON-строка, например:
  ```json
  {"languages":["eng"],"pageSegmentationMethod":3}
  ```
