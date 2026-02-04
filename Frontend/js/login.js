const backendURL = "http://127.0.0.1:8000";  // Ganti sesuai URL Django backend

    document.getElementById('loginForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        document.getElementById('spinner').classList.add('active');

        const nama = document.getElementById('nama').value;
        const nim = document.getElementById('nim').value;

        try {
            const response = await fetch(`${backendURL}/api/login/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nama, nim })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('access_token', data.access);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = "http://127.0.0.1:5500/pages/index.html"; // path dashboard frontend
            } else {
                document.getElementById('error').innerText = data.error || 'Login gagal';
            }
        } catch (err) {
            document.getElementById('error').innerText = 'Terjadi kesalahan';
        } finally {
            document.getElementById('spinner').classList.remove('active');
        }
    });