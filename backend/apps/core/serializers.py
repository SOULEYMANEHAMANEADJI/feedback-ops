from __future__ import annotations

from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UsernameOrEmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        identifier = attrs.get(self.username_field)
        password = attrs.get("password")

        user = User.objects.filter(Q(username=identifier) | Q(email=identifier)).first()
        if user is None:
            raise serializers.ValidationError("No active account found with the given credentials")

        authenticated_user = authenticate(
            request=self.context.get("request"),
            username=user.get_username(),
            password=password,
        )

        if authenticated_user is None:
            raise serializers.ValidationError("No active account found with the given credentials")

        data = super().validate({"username": authenticated_user.get_username(), "password": password})
        data["username"] = authenticated_user.get_username()
        data["email"] = authenticated_user.email
        data["is_superuser"] = authenticated_user.is_superuser
        return data


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField(label="Email")
    username = serializers.CharField(max_length=150, label="Username")
    password = serializers.CharField(write_only=True, style={"input_type": "password"}, label="Password")

    def validate_email(self, value: str) -> str:
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate_username(self, value: str) -> str:
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("A user with this username already exists.")
        return value
