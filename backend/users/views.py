from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAdminUser, IsAuthenticated, AllowAny
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.hashers import make_password
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi
import requests
import zeep
from zeep.transports import Transport

from users.models import User
from users.serializers import UserSerializer, RegisterUserSerializer


class UserApiViewSet(ModelViewSet):
    """
    CRUD completo de usuarios gestionado por administradores.
    """
    permission_classes = [IsAdminUser]
    serializer_class = UserSerializer
    queryset = User.objects.all()

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        if "password" in data and data["password"]:
            data["password"] = make_password(data["password"])
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def partial_update(self, request, *args, **kwargs):
        """
        CORRECCIÓN DE SEGURIDAD 2:
        Únicamente se encripta y actualiza la contraseña si viene explícitamente en el cuerpo
        de la petición (request.data). Si no viene, la contraseña existente permanece intacta.
        """
        data = request.data.copy()
        if "password" in data:
            if data["password"]:
                data["password"] = make_password(data["password"])
            else:
                data.pop("password", None)

        instance = self.get_object()
        serializer = self.get_serializer(instance, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs):
        data = request.data.copy()
        if "password" in data:
            if data["password"]:
                data["password"] = make_password(data["password"])
            else:
                data.pop("password", None)

        instance = self.get_object()
        serializer = self.get_serializer(instance, data=data, partial=kwargs.get('partial', False))
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data)


class UserView(APIView):
    """
    Endpoint para obtener los datos personales del usuario autenticado (GET /api/v1/auth/me/).
    CORRECCIÓN DE SEGURIDAD 1:
    La contraseña y su hash nunca se exponen al cliente (write_only=True).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class RegisterUserView(ModelViewSet):
    """
    Endpoint para el registro público de nuevos usuarios (Manual Páginas 33-34).
    """
    permission_classes = [AllowAny]
    serializer_class = RegisterUserSerializer
    queryset = User.objects.all()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'message': 'Usuario registrado exitosamente',
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'telefono': user.telefono,
            }
        }, status=status.HTTP_201_CREATED)


_country_soap_client = None

def get_country_soap_client():
    global _country_soap_client
    if _country_soap_client is None:
        session = requests.Session()
        session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        transport = Transport(session=session, timeout=10)
        wsdl = 'http://webservices.oorsprong.org/websamples.countryinfo/CountryInfoService.wso?WSDL'
        _country_soap_client = zeep.Client(wsdl=wsdl, transport=transport)
    return _country_soap_client


class SoapCountryView(APIView):
    """
    Consumo SOAP (Unidad 3):
    Consume el servicio web SOAP público CountryInfoService mediante la librería Zeep.
    Permite consultar información de países por su código ISO (ej: MX, US, ES, CA, AR, JP).
    """
    permission_classes = [AllowAny]

    @swagger_auto_schema(
        operation_description="Consulta información de un país consumiendo un Web Service SOAP público con Zeep.",
        manual_parameters=[
            openapi.Parameter(
                'code',
                openapi.IN_QUERY,
                description="Código ISO de 2 letras del país (ej: MX, US, ES, CA, AR, JP)",
                type=openapi.TYPE_STRING,
                default='MX'
            )
        ]
    )
    def get(self, request):
        country_code = request.query_params.get('code', 'MX').strip().upper()

        try:
            client = get_country_soap_client()
            info = client.service.FullCountryInfo(sCountryISOCode=country_code)

            if not info or not getattr(info, 'sName', None) or info.sName == "Country not found in the database":
                return Response({
                    'status': 'error',
                    'message': f"No se encontró información para el código ISO '{country_code}'."
                }, status=status.HTTP_404_NOT_FOUND)

            return Response({
                'status': 'success',
                'service': 'CountryInfoService (SOAP via Zeep)',
                'iso_code': getattr(info, 'sISOCode', country_code),
                'country_name': getattr(info, 'sName', ''),
                'capital': getattr(info, 'sCapitalCity', ''),
                'phone_code': getattr(info, 'sPhoneCode', ''),
                'continent_code': getattr(info, 'sContinentCode', ''),
                'currency_iso': getattr(info, 'sCurrencyISOCode', ''),
                'flag_url': getattr(info, 'sCountryFlag', '')
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({
                'status': 'error',
                'message': f"Error al consumir el servicio SOAP: {str(e)}"
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
