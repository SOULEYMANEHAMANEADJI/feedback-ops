from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AccountViewSet,
    CommentViewSet,
    FeedbackCSVImportView,
    FeedbackHistoryViewSet,
    FeedbackViewSet,
)

router = DefaultRouter()
router.register(r"accounts", AccountViewSet, basename="account")
router.register(r"comments", CommentViewSet, basename="comment")
router.register(r"history", FeedbackHistoryViewSet, basename="feedback-history")
router.register(r"feedbacks", FeedbackViewSet, basename="feedback")

urlpatterns = [
    path("feedbacks/import-csv/", FeedbackCSVImportView.as_view(), name="feedback-import-csv"),
    path("", include(router.urls)),
]
