from __future__ import annotations

import factory
import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.feedbacks.models import Account, Feedback

User = get_user_model()


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        skip_postgeneration_save = True

    username = factory.Sequence(lambda n: f"user{n}")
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

    name = factory.Sequence(lambda n: f"Account {n}")
    slug = factory.Sequence(lambda n: f"account-{n}")
    owner = factory.SubFactory(UserFactory)
    plan = Account.PlanChoices.FREE


class FeedbackFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Feedback

    account = factory.SubFactory(AccountFactory)
    title = factory.Sequence(lambda n: f"Feedback {n}")
    description = "A sample feedback"
    status = Feedback.StatusChoices.NEW
    priority_score = 1


@pytest.mark.django_db
def test_list_feedbacks_filtered_by_account() -> None:
    user_one = UserFactory()
    user_two = UserFactory()
    account_one = AccountFactory(owner=user_one)
    account_two = AccountFactory(owner=user_two)
    FeedbackFactory(account=account_one, title="Visible feedback")
    FeedbackFactory(account=account_two, title="Hidden feedback")

    client = APIClient()
    client.force_authenticate(user=user_one)

    response = client.get("/api/v1/feedbacks/")

    assert response.status_code == 200
    titles = [item["title"] for item in response.data["results"]]
    assert titles == ["Visible feedback"]
    assert response.headers["X-Plan-Limit"] == "10"
    assert response.headers["X-Plan-Usage"] == "1"
