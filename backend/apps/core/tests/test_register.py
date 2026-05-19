from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.feedbacks.models import Account

User = get_user_model()


@pytest.mark.django_db
def test_register_creates_user_account_and_tokens() -> None:
    client = APIClient()

    response = client.post(
        "/api/v1/auth/register/",
        {
            "email": "register-user@example.com",
            "username": "register-user",
            "password": "Password123!",
        },
        format="json",
    )

    assert response.status_code == 201
    assert response.data["access"]
    assert response.data["refresh"]
    assert response.data["username"] == "register-user"
    assert response.data["email"] == "register-user@example.com"
    assert User.objects.filter(username="register-user").exists()
    assert Account.objects.filter(owner__username="register-user").count() == 1
    assert response.data["account_id"] == Account.objects.get(owner__username="register-user").id
