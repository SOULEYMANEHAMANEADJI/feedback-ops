from __future__ import annotations

from django.db.models import Model
from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOrganizationMember(BasePermission):
    message = "You do not belong to this organization."

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False

        if request.user.is_superuser:
            return True

        if getattr(view, "basename", None) == "account" and request.method not in SAFE_METHODS:
            return True

        if request.method in SAFE_METHODS:
            return True

        account = self._get_account_from_request_data(request)
        if account is not None:
            return account.owner_id == request.user.id

        return request.user.owned_accounts.exists()

    def has_object_permission(self, request, view, obj: object) -> bool:
        if request.user.is_superuser:
            return True

        account = self._resolve_account(obj)
        return account is not None and account.owner_id == request.user.id

    def _get_account_from_request_data(self, request):
        from apps.feedbacks.models import Account, Feedback

        account_id = request.data.get("account") or request.data.get("account_id")
        if account_id:
            try:
                return Account.objects.get(pk=account_id)
            except Account.DoesNotExist:
                return None

        feedback_id = request.data.get("feedback") or request.data.get("feedback_id")
        if feedback_id:
            try:
                feedback = Feedback.objects.select_related("account").get(pk=feedback_id)
            except Feedback.DoesNotExist:
                return None
            return feedback.account

        return None

    def _resolve_account(self, obj: object):
        from apps.feedbacks.models import Account, Comment, Feedback, FeedbackHistory

        if isinstance(obj, Account):
            return obj

        if isinstance(obj, Feedback):
            return obj.account

        if isinstance(obj, Comment):
            return obj.feedback.account

        if isinstance(obj, FeedbackHistory):
            return obj.feedback.account

        account = getattr(obj, "account", None)
        if isinstance(account, Model):
            return account

        feedback = getattr(obj, "feedback", None)
        if feedback is not None:
            return getattr(feedback, "account", None)

        return None
