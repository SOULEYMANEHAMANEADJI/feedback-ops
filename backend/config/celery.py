"""Celery application bootstrap for Feedback Ops."""

import os
import sys
from pathlib import Path

# Ensure the backend project root is on sys.path so `config` is importable
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

app = Celery("config")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()
