document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            try {
                const response = await fetch('http://localhost:3000/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok && data.user) {

                    localStorage.setItem('employeeSession', JSON.stringify(data.user));

                    window.location.replace('index.html');
                } else {
                    alert(data.error);
                }
            } catch (err) {
                alert('Помилка: Сервер не відповідає');
            }
        });
    }
});