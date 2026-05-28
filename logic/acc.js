document.addEventListener('DOMContentLoaded', () => {
    console.log('--- Скрипт аккаунта запущен ---');

    const sessionData = localStorage.getItem('employeeSession');
    console.log('Сырые данные из localStorage:', sessionData);

    if (!sessionData) {
        console.error('Ошибка: Сессия не найдена! Перенаправляю на вход.');
        window.location.replace('sign.html');
        return;
    }

    try {
        const user = JSON.parse(sessionData);
        console.log('Распознанный объект пользователя:', user);

        const setText = (id, value) => {
            const el = document.getElementById(id);
            if (el) {
                el.textContent = value || '—';
            } else {
                console.warn(`Предупреждение: Элемент с ID "${id}" не найден в HTML`);
            }
        };

        setText('acc-id', user.id);
        setText('acc-firstname', user.firstname);
        setText('acc-lastname', user.lastname);
        setText('acc-fullname', `${user.lastname} ${user.firstname}`);
        setText('acc-email', user.email);
        setText('acc-phone', user.phone);
        setText('acc-position', user.position);

        const roleLabel = document.getElementById('acc-role-label');
        if (roleLabel) {
            roleLabel.innerHTML = `<i class="fas fa-briefcase"></i> ${user.position || 'Персонал'}`;
        }

        console.log('Все данные успешно подставлены в HTML');

    } catch (err) {
        console.error('Критическая ошибка при чтении JSON:', err);
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            localStorage.removeItem('employeeSession');
            window.location.replace('sign.html');
        };
    }
});