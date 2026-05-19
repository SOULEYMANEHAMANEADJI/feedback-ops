from django.apps import AppConfig
from pathlib import Path


class FeedbacksConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.feedbacks"
    label = "feedbacks"
    verbose_name = "Feedbacks"
    # Explicit filesystem path to avoid namespace package collisions after refactor
    path = str(Path(__file__).resolve().parent)
