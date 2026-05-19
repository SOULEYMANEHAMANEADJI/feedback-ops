from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import RegisterSerializer, UsernameOrEmailTokenObtainPairSerializer
from .services import register_user_with_account


class LoginView(TokenObtainPairView):
    serializer_class = UsernameOrEmailTokenObtainPairSerializer

    @extend_schema(summary="Obtain JWT token pair")
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class RefreshView(TokenRefreshView):
    @extend_schema(summary="Refresh JWT access token")
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)


class RegisterView(APIView):
    @extend_schema(summary="Register a user and create an organization")
    def post(self, request: Request, *args, **kwargs) -> Response:
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tokens = register_user_with_account(**serializer.validated_data)

        return Response(
            {
                "access": tokens["access"],
                "refresh": tokens["refresh"],
                "username": tokens["user"].username,
                "email": tokens["user"].email,
                "account_id": tokens["account"].id,
            },
            status=status.HTTP_201_CREATED,
        )
