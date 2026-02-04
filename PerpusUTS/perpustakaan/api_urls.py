from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    UserViewSet,
    BukuViewSet,
    PeminjamanViewSet,
    KategoriViewSet,
    LoginJWTView
)

router = DefaultRouter()
router.register('users', UserViewSet)
router.register('kategori', KategoriViewSet)
router.register('buku', BukuViewSet)
router.register('peminjaman', PeminjamanViewSet)

urlpatterns = [
    path('login/', LoginJWTView.as_view(), name='login-jwt'),
]

urlpatterns += router.urls
