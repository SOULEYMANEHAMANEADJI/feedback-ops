from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Account, Comment, Feedback, FeedbackHistory

User = get_user_model()


class AccountSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=255, label="Name")
    slug = serializers.CharField(required=False, allow_blank=True, label="Slug")
    plan = serializers.ChoiceField(choices=Account.PlanChoices.choices, label="Plan")
    owner = serializers.PrimaryKeyRelatedField(read_only=True, label="Owner")

    class Meta:
        model = Account
        fields = ["id", "name", "slug", "owner", "plan"]


class FeedbackSerializer(serializers.ModelSerializer):
    account = serializers.PrimaryKeyRelatedField(
        queryset=Account.objects.all(),
        required=False,
        label="Account",
    )
    title = serializers.CharField(max_length=255, label="Title")
    description = serializers.CharField(label="Description")
    status = serializers.ChoiceField(choices=Feedback.StatusChoices.choices, label="Status")
    priority_score = serializers.IntegerField(min_value=0, label="Priority score")
    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        allow_null=True,
        required=False,
        label="Assigned user",
    )
    created_at = serializers.DateTimeField(read_only=True, label="Created at")
    updated_at = serializers.DateTimeField(read_only=True, label="Updated at")

    class Meta:
        model = Feedback
        fields = [
            "id",
            "account",
            "title",
            "description",
            "status",
            "priority_score",
            "assigned_to",
            "created_at",
            "updated_at",
        ]


class FeedbackListSerializer(serializers.ModelSerializer):
    title = serializers.CharField(label="Title")
    status = serializers.ChoiceField(choices=Feedback.StatusChoices.choices, label="Status")
    priority_score = serializers.IntegerField(label="Priority score")
    created_at = serializers.DateTimeField(read_only=True, label="Created at")

    class Meta:
        model = Feedback
        fields = ["id", "title", "status", "priority_score", "created_at"]


class CommentSerializer(serializers.ModelSerializer):
    feedback = serializers.PrimaryKeyRelatedField(queryset=Feedback.objects.all(), label="Feedback")
    author = serializers.PrimaryKeyRelatedField(read_only=True, label="Author")
    text = serializers.CharField(label="Text")
    is_internal = serializers.BooleanField(label="Internal")
    created_at = serializers.DateTimeField(read_only=True, label="Created at")

    class Meta:
        model = Comment
        fields = ["id", "feedback", "author", "text", "is_internal", "created_at"]


class FeedbackHistorySerializer(serializers.ModelSerializer):
    feedback = serializers.PrimaryKeyRelatedField(queryset=Feedback.objects.all(), label="Feedback")
    old_status = serializers.ChoiceField(choices=Feedback.StatusChoices.choices, label="Old status")
    new_status = serializers.ChoiceField(choices=Feedback.StatusChoices.choices, label="New status")
    changed_by = serializers.PrimaryKeyRelatedField(read_only=True, label="Changed by")
    changed_at = serializers.DateTimeField(read_only=True, label="Changed at")

    class Meta:
        model = FeedbackHistory
        fields = ["id", "feedback", "old_status", "new_status", "changed_by", "changed_at"]
