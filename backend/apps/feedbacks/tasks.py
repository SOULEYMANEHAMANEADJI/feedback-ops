from __future__ import annotations

import csv
import io
import logging

from celery import shared_task

from .models import Feedback
from .services import get_user_account

logger = logging.getLogger(__name__)


@shared_task
def import_feedbacks_from_csv(csv_content: str, user_id: int) -> dict[str, int]:
    from django.contrib.auth import get_user_model

    User = get_user_model()
    user = User.objects.get(pk=user_id)
    account = get_user_account(user)

    reader = csv.DictReader(io.StringIO(csv_content))
    created = 0
    errors = 0

    for line_number, row in enumerate(reader, start=2):
        try:
            title = (row.get("title") or "").strip()
            description = (row.get("description") or "").strip()
            if not title or not description:
                raise ValueError("title and description are required")

            status = (row.get("status") or Feedback.StatusChoices.NEW).strip()
            if status not in Feedback.StatusChoices.values:
                raise ValueError(f"invalid status: {status}")

            priority_score_raw = (row.get("priority_score") or "0").strip()
            priority_score = int(priority_score_raw)

            assigned_to = None
            assigned_to_raw = (row.get("assigned_to") or "").strip()
            if assigned_to_raw:
                assigned_to = User.objects.filter(pk=assigned_to_raw).first()

            Feedback.objects.create(
                account=account,
                title=title,
                description=description,
                status=status,
                priority_score=priority_score,
                assigned_to=assigned_to,
            )
            created += 1
        except Exception as exc:  # pragma: no cover - defensive per-line CSV import
            errors += 1
            logger.warning("CSV import error at line %s: %s", line_number, exc)

    return {"created": created, "errors": errors}
