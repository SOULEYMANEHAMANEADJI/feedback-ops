from django.apps import AppConfig
from pathlib import Path


class CoreConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.core"
    label = "core"
    verbose_name = "Core"
    # Explicit filesystem path to avoid namespace package collisions after refactor
    path = str(Path(__file__).resolve().parent)
