from celery import Celery
import os
from core.config import settings

# Initialize Celery
celery_app = Celery(
    "worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

celery_app.conf.task_routes = {
    "app.worker.test_celery": "main-queue",
}

celery_app.conf.update(task_track_started=True)

@celery_app.task(acks_late=True)
def test_celery(word: str) -> str:
    return f"test task return {word}"
