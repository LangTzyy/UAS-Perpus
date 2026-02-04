from django.contrib import admin
from .models import (
    User, Buku, Kategori,
    Peminjaman
)

admin.site.register(User)
admin.site.register(Kategori)
admin.site.register(Buku)
admin.site.register(Peminjaman)