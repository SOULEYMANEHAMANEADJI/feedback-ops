from __future__ import annotations

from typing import TypedDict

from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework_simplejwt.tokens import RefreshToken

from apps.feedbacks.models import Account

User = get_user_model()


class RegisterResult(TypedDict):
    user: User
    account: Account
    refresh: str
    access: str


def register_user_with_account(*, email: str, username: str, password: str) -> RegisterResult:
    with transaction.atomic():
        user = User.objects.create_user(username=username, email=email, password=password)
        account = Account.objects.create(name=username, owner=user)
        refresh = RefreshToken.for_user(user)

    return {
        "user": user,
        "account": account,
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }