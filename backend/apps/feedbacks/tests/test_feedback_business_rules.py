from __future__ import annotations

import factory
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.feedbacks.models import Account, Feedback, FeedbackHistory

User = get_user_model()


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        skip_postgeneration_save = True

    username = factory.Sequence(lambda n: f"business-user{n}")
    email = factory.LazyAttribute(lambda obj: f"{obj.username}@example.com")

    @factory.post_generation
    def password(self, create: bool, extracted: str | None, **kwargs: object) -> None:
        password = extracted or "password123"
        self.set_password(password)
        if create:
            self.save(update_fields=["password"])


class AccountFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Account

    name = factory.Sequence(lambda n: f"Business Account {n}")
    slug = factory.Sequence(lambda n: f"business-account-{n}")
    owner = factory.SubFactory(UserFactory)
    plan = Account.PlanChoices.FREE


class FeedbackFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Feedback

    account = factory.SubFactory(AccountFactory)
    title = factory.Sequence(lambda n: f"Business Feedback {n}")
    description = "A sample feedback"
    status = Feedback.StatusChoices.NEW
    priority_score = 1


@pytest.mark.django_db
def test_feedback_creation_is_blocked_when_quota_is_reached() -> None:
    user = UserFactory()
    account = AccountFactory(owner=user)
    for index in range(10):
        FeedbackFactory(account=account, title=f"Existing {index}")

    client = APIClient()
    client.force_authenticate(user=user)

    response = client.post(
        "/api/v1/feedbacks/",
        {
            "title": "Blocked by quota",
            "description": "The account has already reached the free limit",
            "status": Feedback.StatusChoices.NEW,
            "priority_score": 2,
        },
        format="json",
    )

    assert response.status_code == 429
    assert Feedback.objects.filter(account=account).count() == 10


@pytest.mark.django_db
def test_feedback_creation_creates_history_entry() -> None:
    user = UserFactory()
    AccountFactory(owner=user)
    client = APIClient()
    client.force_authenticate(user=user)

    response = client.post(
        "/api/v1/feedbacks/",
        {
            "title": "Bug report",
            "description": "Something is broken",
            "status": Feedback.StatusChoices.NEW,
            "priority_score": 3,
        },
        format="json",
    )

    assert response.status_code == 201
    assert FeedbackHistory.objects.count() == 1
    history = FeedbackHistory.objects.get()
    assert history.old_status == Feedback.StatusChoices.NEW
    assert history.new_status == Feedback.StatusChoices.NEW


@pytest.mark.django_db
def test_superuser_can_bypass_quota_limit() -> None:
    user = UserFactory(is_superuser=True)
    account = AccountFactory(owner=user, plan=Account.PlanChoices.FREE)
    for index in range(10):
        FeedbackFactory(account=account, title=f"Existing {index}")

    client = APIClient()
    client.force_authenticate(user=user)

    response = client.post(
        "/api/v1/feedbacks/",
        {
            "title": "Superuser feedback above limit",
            "description": "Superuser should bypass quota",
            "status": Feedback.StatusChoices.NEW,
            "priority_score": 2,
        },
        format="json",
    )

    assert response.status_code == 201
    assert Feedback.objects.filter(account=account).count() == 11