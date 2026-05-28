const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    loadClients();

    const searchInput = document.getElementById('search-client-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchClients();
        });
    }
});

let allClients = []; 
let currentClients = [];

async function loadClients() {
    try {
        const response = await fetch(`${API_URL}/clients`);
        allClients = await response.json();
        currentClients = [...allClients];
        renderTable();
    } catch (error) {
        console.error('Помилка завантаження клієнтів:', error);
    }
}

function renderTable() {
    const tbody = document.getElementById('clients-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (currentClients.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#888;">Клієнтів не знайдено</td></tr>`;
        return;
    }

    currentClients.forEach((client) => {
        const tr = document.createElement('tr');

        const lastName = client.c_lastname || '';
        const firstName = client.c_firstname || '';
        const patronymic = client.c_patronymic || '';
        const phone = client.c_phone || '—';
        const email = client.c_email || '—';
        const id = client.client_id;

        tr.innerHTML = `
            <td>${lastName} ${firstName} ${patronymic}</td>
            <td>${phone}</td>
            <td>${email}</td>
            <td style="text-align: center;">
                <button class="btn-delete" onclick="deleteClient(${id}, event)" title="Видалити">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function searchClients() {
    const term = document.getElementById('search-client-input').value.toLowerCase().trim();
    if (!term) {
        currentClients = [...allClients];
    } else {
        currentClients = allClients.filter(c => {
            const fullName = `${c.c_lastname || ''} ${c.c_firstname || ''} ${c.c_patronymic || ''}`.toLowerCase();
            const phone = (c.c_phone || '').toLowerCase();
            return fullName.includes(term) || phone.includes(term);
        });
    }
    renderTable();
}

async function deleteClient(id, event) {
    if (event) event.stopPropagation();
    if (confirm('Видалити цього клієнта з бази?')) {
        try {
            const response = await fetch(`${API_URL}/clients/${id}`, { method: 'DELETE' });
            if (response.ok) {
                alert('Клієнта успішно видалено');
                loadClients();
            } else {
                const errData = await response.json();
                alert('Помилка видалення: ' + (errData.error || 'Невідома помилка'));
            }
        } catch (error) {
            console.error('Помилка при видаленні клієнта:', error);
        }
    }
}