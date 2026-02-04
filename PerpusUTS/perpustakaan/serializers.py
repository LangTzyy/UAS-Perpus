from rest_framework import serializers
from .models import User, Buku, Kategori, Peminjaman

class LoginJWTSerializer(serializers.Serializer):
    nama = serializers.CharField()
    nim = serializers.CharField()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = '__all__'


class KategoriSerializer(serializers.ModelSerializer):
    class Meta:
        model = Kategori
        fields = '__all__'


class BukuSerializer(serializers.ModelSerializer):
    kategori_nama = serializers.CharField(write_only=True)
    kategori = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Buku
        fields = [
            'id',
            'judul_buku',
            'penerbit',
            'tahun_terbit',
            'stok',
            'kategori',
            'kategori_nama'
        ]

    def create(self, validated_data):
        nama_kategori = validated_data.pop('kategori_nama')
        kategori = Kategori.objects.get(nama_kategori=nama_kategori)
        validated_data['kategori'] = kategori
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'kategori_nama' in validated_data:
            nama_kategori = validated_data.pop('kategori_nama')
            instance.kategori = Kategori.objects.get(
                nama_kategori=nama_kategori
            )

        return super().update(instance, validated_data)


class PeminjamanSerializer(serializers.ModelSerializer):
    user = serializers.CharField(source='user.nama', read_only=True)
    buku = serializers.CharField(source='buku.judul_buku', read_only=True)

    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='user',
        write_only=True
    )
    buku_id = serializers.PrimaryKeyRelatedField(
        queryset=Buku.objects.all(),
        source='buku',
        write_only=True
    )

    class Meta:
        model = Peminjaman
        fields = [
            'id',
            'user', 'user_id',
            'buku', 'buku_id',
            'jumlah',
            'tgl_pinjam',
            'status'
        ]
