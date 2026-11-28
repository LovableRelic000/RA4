from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from users.models import User


class UserSerializer(serializers.ModelSerializer):
    """
    Serializador para el modelo User.
    Incluye los campos estándar, el campo extra 'telefono', y asegura
    que el campo 'password' sea write_only para proteger las credenciales.
    """
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'telefono',
            'password',
            'is_active',
            'is_staff'
        ]
        extra_kwargs = {
            # CORRECCIÓN DE SEGURIDAD 1:
            # write_only=True garantiza que la contraseña / hash NUNCA aparezca
            # en las respuestas de la API (GET, POST, PUT, PATCH ni en /auth/me/).
            'password': {
                'write_only': True,
                'required': False
            }
        }


class RegisterUserSerializer(serializers.ModelSerializer):
    """
    Serializador para el registro público de nuevos usuarios (Manual Págs. 33-34).
    """
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'telefono']
        extra_kwargs = {
            'password': {'write_only': True},
            'telefono': {'required': False},
            'first_name': {'required': False},
            'last_name': {'required': False},
        }

    def validate_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError("La contraseña debe tener al menos 8 caracteres.")
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data['password'] = make_password(password)
        return super().create(validated_data)
