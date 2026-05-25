## Как запустить для демонстрации

1. Создайте `.env` по примеру `.env.example` и задайте свой `JWT_SECRET`. Ключ `LLM_API_KEY` можно оставить пустым или указать рабочий: при недоступности внешнего API сайт использует локальные ответы.
2. Убедитесь, что в `.env` указан путь к демонстрационной базе:

```env
DATABASE_URL=sqlite+aiosqlite:////app/data/database.db
```

3. Запустите backend и frontend для разработки:

```bash
docker compose up --build backend frontend-dev
```

4. Откройте сайт: [http://localhost:5173](http://localhost:5173).
5. Проверьте backend: [http://localhost:8000/health](http://localhost:8000/health).

Сценарий демонстрации: главная страница -> опросник -> три рекомендации -> roadmap -> регистрация/вход -> отметка темы -> профиль. Для обычного прохождения административная учётная запись не требуется.

Демо-сборка backend не устанавливает ML-библиотеки: рекомендации работают через стабильный fallback по ответам опросника. Необязательные зависимости ML-рекомендателя вынесены в `backend/requirements-ml.txt` и для сдачи не нужны.

## Optional ML-рекомендатель

Обычный запуск выше остается рекомендуемым для демонстрации. Для эксперимента с прежним SentenceTransformer-рекомендателем используйте отдельную ML-конфигурацию:

```bash
docker compose -f docker-compose.yml -f docker-compose.override.yml -f docker-compose.ml.yml up --build backend frontend-dev
```

ML-конфигурация переопределяет только backend, задаёт `ENABLE_ML_RECOMMENDER=true`, использует `backend/Dockerfile.ml`, Python 3.12 и CPU-only PyTorch из `backend/requirements-ml.txt`. CUDA/NVIDIA/Triton-зависимости для нее не требуются; версия `scikit-learn` закреплена под сохранённый артефакт рекомендателя. Сборка существенно тяжелее обычной, а при первом старте модели может потребоваться загрузка внешней SentenceTransformer-модели.

Проверить, загрузилась ли ML-модель:

```bash
curl http://localhost:8000/health
```

Если ответ содержит `"ml_models_ready": true`, модель готова и может участвовать в ранжировании. Если ML-пакеты или модель недоступны, backend остается рабочим: `/recommend/` автоматически возвращает 3 рекомендации через fallback по весам ответов.

## .env keys

Use `.env.example` as a template. Do not commit `.env` or real credentials.

```
LLM_API_KEY=
JWT_SECRET=replace_with_a_long_random_value
DATABASE_URL=sqlite+aiosqlite:////app/data/database.db
```

## Frontend development container

Проект frontend уже создан. Для dev-запуска используется Node 22 и зафиксированные npm-зависимости из `package-lock.json`; Bun для `frontend-dev` не требуется.

```bash
docker compose up --build backend frontend-dev
```

После запуска frontend доступен на `http://localhost:5173`, а запросы `/api/*` проксируются в backend-контейнер.
