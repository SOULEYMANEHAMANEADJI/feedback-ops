from __future__ import annotations

from django.core.exceptions import PermissionDenied
from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework.exceptions import Throttled

from .models import Account, Feedback, FeedbackHistory

User = get_user_model()

PLAN_FEEDBACK_LIMITS: dict[str, int | None] = {
    Account.PlanChoices.FREE: 10,
    Account.PlanChoices.PRO: None,
}


def get_user_account(user: User) -> Account:
    return Account.objects.filter(owner=user).first()


def get_account_plan_limit(account: Account) -> int | None:
    return PLAN_FEEDBACK_LIMITS.get(account.plan)


def get_account_feedback_usage(account: Account) -> int:
    return account.feedbacks.count()


def assert_feedback_quota_available(account: Account) -> None:
    limit = get_account_plan_limit(account)
    if limit is None:
        return

    usage = get_account_feedback_usage(account)
    if usage >= limit:
        raise Throttled(detail="Quota reached. Upgrade your plan to add more feedbacks.")


def create_feedback_for_user(*, serializer, user: User) -> Feedback:
    if user.is_superuser:
        account = get_user_account(user)
        if account is None:
            raise PermissionDenied("Organization account not found.")
        feedback = serializer.save(account=account)
        create_feedback_history(
            feedback=feedback,
            old_status=feedback.status,
            new_status=feedback.status,
            changed_by=user,
        )
        return feedback

    with transaction.atomic():
        account = Account.objects.select_for_update().filter(owner=user).first()
        if account is None:
            raise PermissionDenied("Organization account not found.")

        assert_feedback_quota_available(account)

        feedback = serializer.save(account=account)
        create_feedback_history(
            feedback=feedback,
            old_status=feedback.status,
            new_status=feedback.status,
            changed_by=user,
        )
        return feedback


def update_feedback_for_user(*, serializer, user: User) -> Feedback:
    feedback = serializer.instance
    old_status = feedback.status
    updated_feedback = serializer.save()

    if updated_feedback.status != old_status:
        create_feedback_history(
            feedback=updated_feedback,
            old_status=old_status,
            new_status=updated_feedback.status,
            changed_by=user,
        )

    return updated_feedback


def create_feedback_history(*, feedback: Feedback, old_status: str, new_status: str, changed_by: User) -> FeedbackHistory:
    return FeedbackHistory.objects.create(
        feedback=feedback,
        old_status=old_status,
        new_status=new_status,
        changed_by=changed_by,
    )
