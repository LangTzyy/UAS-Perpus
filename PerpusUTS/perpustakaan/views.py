from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import BasePermission
from rest_framework import status, permissions

from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, Buku, Peminjaman, Kategori
from .serializers import (
    UserSerializer,
    BukuSerializer,
    PeminjamanSerializer,
    KategoriSerializer,
    LoginJWTSerializer
)

class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'

class LoginJWTView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginJWTSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        nama = serializer.validated_data['nama']
        nim = serializer.validated_data['nim']

        try:
            user = User.objects.get(nama=nama, nim=nim)
        except User.DoesNotExist:
            return Response(
                {"error": "Nama atau NIM salah"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # ======================
        # HANYA ADMIN
        # ======================
        if user.role != 'admin':
            return Response(
                {"error": "Anda bukan admin"},
                status=status.HTTP_403_FORBIDDEN
            )

        # ======================
        # BUAT TOKEN JWT
        # ======================
        refresh = RefreshToken.for_user(user)

        # tambahan info di token (opsional, nilai plus)
        refresh['nama'] = user.nama
        refresh['role'] = user.role

        return Response(
            {
                "message": "Login admin berhasil",
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": user.id,
                    "nama": user.nama,
                    "nim": user.nim,
                    "role": user.role,
                }
            },
            status=status.HTTP_200_OK
        )

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer


class KategoriViewSet(viewsets.ModelViewSet):
    queryset = Kategori.objects.all()
    serializer_class = KategoriSerializer


class BukuViewSet(viewsets.ModelViewSet):
    queryset = Buku.objects.all()
    serializer_class = BukuSerializer


class PeminjamanViewSet(viewsets.ModelViewSet):
    queryset = Peminjaman.objects.all()
    serializer_class = PeminjamanSerializer

    # ======================
    # CREATE (PINJAM BUKU)
    # ======================
    def create(self, request, *args, **kwargs):
        user_id = request.data.get('user_id')
        buku_id = request.data.get('buku_id')
        jumlah = request.data.get('jumlah')

        # VALIDASI DATA WAJIB
        if not user_id or not buku_id or not jumlah:
            return Response(
                {"error": "user_id, buku_id, dan jumlah wajib diisi"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # VALIDASI USER
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {"error": "User tidak ditemukan"},
                status=status.HTTP_404_NOT_FOUND
            )

        if user.role != 'anggota':
            return Response(
                {"error": "Hanya anggota yang boleh meminjam buku"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # VALIDASI BUKU
        try:
            buku = Buku.objects.get(id=buku_id)
        except Buku.DoesNotExist:
            return Response(
                {"error": "Buku tidak ditemukan"},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            jumlah = int(jumlah)
        except ValueError:
            return Response(
                {"error": "Jumlah harus berupa angka"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if jumlah <= 0:
            return Response(
                {"error": "Jumlah pinjam tidak valid"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if buku.stok < jumlah:
            return Response(
                {"error": "Stok buku tidak mencukupi"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # KURANGI STOK
        buku.stok -= jumlah
        buku.save()

        return super().create(request, *args, **kwargs)

    # ======================
    # UPDATE (EDIT JUMLAH / STATUS)
    # ======================
    def update(self, request, *args, **kwargs):
        peminjaman = self.get_object()
        buku = peminjaman.buku

        jumlah_lama = peminjaman.jumlah
        status_lama = peminjaman.status

        jumlah_baru = request.data.get('jumlah', jumlah_lama)
        status_baru = request.data.get('status', status_lama)

        try:
            jumlah_baru = int(jumlah_baru)
        except ValueError:
            return Response(
                {"error": "Jumlah harus berupa angka"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if jumlah_baru <= 0:
            return Response(
                {"error": "Jumlah pinjam tidak valid"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ======================
        # JIKA JUMLAH DIUBAH
        # ======================
        if jumlah_baru != jumlah_lama:
            selisih = jumlah_baru - jumlah_lama

            if selisih > 0 and buku.stok < selisih:
                return Response(
                    {"error": "Stok buku tidak mencukupi"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            buku.stok -= selisih

        # ======================
        # JIKA STATUS DIKEMBALIKAN
        # ======================
        if status_lama == 'dipinjam' and status_baru == 'dikembalikan':
            buku.stok += jumlah_lama

        buku.save()
        return super().update(request, *args, **kwargs)

    # ======================
    # DELETE (HAPUS PEMINJAMAN)
    # ======================
    def destroy(self, request, *args, **kwargs):
        peminjaman = self.get_object()
        buku = peminjaman.buku

        # HANYA kembalikan stok JIKA MASIH DIPINJAM
        if peminjaman.status == 'dipinjam':
            buku.stok += peminjaman.jumlah
            buku.save()

        return super().destroy(request, *args, **kwargs)
