from __future__ import annotations

from rest_framework import permissions, status, viewsets
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from drf_spectacular.utils import extend_schema

from apps.core.permissions import IsOrganizationMember

from .models import Account, Comment, Feedback, FeedbackHistory
from .serializers import (
    AccountSerializer,
    CommentSerializer,
    FeedbackHistorySerializer,
    FeedbackListSerializer,
    FeedbackSerializer,
)
from .services import (
    create_feedback_for_user,
    get_account_feedback_usage,
    get_account_plan_limit,
    get_user_account,
    update_feedback_for_user,
)
from .tasks import import_feedbacks_from_csv


class AccountViewSet(viewsets.ModelViewSet):
    queryset = Account.objects.all()
    serializer_class = AccountSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return super().get_queryset()
        return super().get_queryset().filter(owner=user)

    def perform_create(self, serializer: AccountSerializer) -> None:
        serializer.save(owner=self.request.user)


class FeedbackViewSet(viewsets.ModelViewSet):
    queryset = Feedback.objects.select_related("account", "assigned_to")
    permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]

    def get_serializer_class(self):
        if self.action == "list":
            return FeedbackListSerializer
        return FeedbackSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()

        if not user.is_superuser:
            queryset = queryset.filter(account__owner=user)

        status_filter = self.request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        search_query = self.request.query_params.get("search")
        if search_query:
            queryset = queryset.filter(title__icontains=search_query)

        return queryset.order_by("-created_at")

    def perform_create(self, serializer: FeedbackSerializer) -> None:
        create_feedback_for_user(serializer=serializer, user=self.request.user)

    def perform_update(self, serializer: FeedbackSerializer) -> None:
        update_feedback_for_user(serializer=serializer, user=self.request.user)

    @extend_schema(summary="List feedbacks")
    def list(self, request: Request, *args, **kwargs) -> Response:  # type: ignore[override]
        response = super().list(request, *args, **kwargs)
        account = get_user_account(request.user)

        if account is None:
            response["X-Plan-Limit"] = "unlimited"
            response["X-Plan-Usage"] = str(len(response.data))
            return response

        limit = get_account_plan_limit(account)
        response["X-Plan-Limit"] = "unlimited" if limit is None else str(limit)
        response["X-Plan-Usage"] = str(get_account_feedback_usage(account))
        return response

    @extend_schema(summary="Retrieve a feedback")
    def retrieve(self, request: Request, *args, **kwargs) -> Response:  # type: ignore[override]
        return super().retrieve(request, *args, **kwargs)

    @extend_schema(summary="Create a feedback")
    def create(self, request: Request, *args, **kwargs) -> Response:  # type: ignore[override]
        return super().create(request, *args, **kwargs)

    @extend_schema(summary="Update a feedback")
    def update(self, request: Request, *args, **kwargs) -> Response:  # type: ignore[override]
        return super().update(request, *args, **kwargs)

    @extend_schema(summary="Partially update a feedback")
    def partial_update(self, request: Request, *args, **kwargs) -> Response:  # type: ignore[override]
        return super().partial_update(request, *args, **kwargs)

    @extend_schema(summary="Delete a feedback")
    def destroy(self, request: Request, *args, **kwargs) -> Response:  # type: ignore[override]
        return super().destroy(request, *args, **kwargs)


class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.select_related("feedback", "author", "feedback__account")
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return super().get_queryset()
        return super().get_queryset().filter(feedback__account__owner=user)

    def perform_create(self, serializer: CommentSerializer) -> None:
        serializer.save(author=self.request.user)


class FeedbackHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = FeedbackHistory.objects.select_related(
        "feedback",
        "feedback__account",
        "changed_by",
    )
    serializer_class = FeedbackHistorySerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return super().get_queryset()
        return super().get_queryset().filter(feedback__account__owner=user)


class FeedbackCSVImportView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]
    parser_classes = [MultiPartParser, FormParser]

    @extend_schema(summary="Import feedbacks from CSV")
    def post(self, request: Request, *args, **kwargs) -> Response:
        upload = request.FILES.get("file")
        if upload is None:
            return Response({"detail": "A CSV file is required."}, status=status.HTTP_400_BAD_REQUEST)

        csv_content = upload.read().decode("utf-8")
        task = import_feedbacks_from_csv.delay(csv_content, request.user.id)
        return Response(
            {"detail": "CSV import started.", "task_id": task.id},
            status=status.HTTP_202_ACCEPTED,
        )
