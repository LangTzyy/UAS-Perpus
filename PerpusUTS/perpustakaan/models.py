from django.db import models
from datetime import date


# ======================
# USER
# ======================
class User(models.Model):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('anggota', 'Anggota'),
    )

    nim = models.CharField(max_length=20, unique=True)
    nama = models.CharField(max_length=100)
    alamat = models.TextField()
    no_hp = models.CharField(max_length=15)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)

    def __str__(self):
        return self.nama


# ======================
# KATEGORI
# ======================
class Kategori(models.Model):
    nama_kategori = models.CharField(max_length=100)

    def __str__(self):
        return self.nama_kategori


# ======================
# BUKU
# ======================
class Buku(models.Model):
    judul_buku = models.CharField(max_length=200)
    kategori = models.ForeignKey(Kategori, on_delete=models.CASCADE)
    penerbit = models.CharField(max_length=100)
    tahun_terbit = models.IntegerField()
    stok = models.IntegerField()

    def __str__(self):
        return self.judul_buku


# ======================
# PEMINJAMAN
# ======================
class Peminjaman(models.Model):
    STATUS_CHOICES = (
        ('dipinjam', 'Dipinjam'),
        ('dikembalikan', 'Dikembalikan'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    buku = models.ForeignKey(Buku, on_delete=models.CASCADE)
    jumlah = models.IntegerField(default=1)
    tgl_pinjam = models.DateField(default=date.today)
    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='dipinjam'
    )

    def __str__(self):
        return f"{self.user.nama} - {self.buku.judul_buku}"

