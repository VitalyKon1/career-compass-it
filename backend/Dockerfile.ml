FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1
ENV ENABLE_ML_RECOMMENDER=true

WORKDIR /app/

COPY ./backend/requirements.txt /app/backend/requirements.txt
COPY ./backend/requirements-ml.txt /app/backend/requirements-ml.txt
RUN pip install --no-cache-dir -r backend/requirements-ml.txt

COPY ./backend/data /app/data
COPY ./backend/app /app/backend/app

WORKDIR /app/backend/

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
