const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const tableBody = document.getElementById('suppliers-table-body');
    loadSuppliers();

    if (tableBody) {
        document.getElementById('sup-search').addEventListener('input', (e) => {
            searchSuppliers(e.target.value.toLowerCase());
        });
    }
});

let allSuppliers = [];

async function loadSuppliers() {
    try {
        const response = await fetch(`${API_URL}/suppliers`);
        allSuppliers = await response.json();
        const tableBody = document.getElementById('suppliers-table-body');
        if (tableBody) renderSuppliers(allSuppliers);
    } catch (error) {
        console.error('Помилка завантаження:', error);
    }
}

function renderSuppliers(data) {
    const tableBody = document.getElementById('suppliers-table-body');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    data.forEach(sup => {
        tableBody.innerHTML += `
            <tr>
                <td><strong>${sup.s_name}</strong></td>
                <td>${sup.s_contact_person || '-'}</td>
                <td>${sup.s_phone || '-'}</td>
                <td><span class="contact-info">${sup.s_email || '-'}</span></td>
                <td>${sup.s_address || '-'}</td>
                <td style="display: flex; justify-content: center; align-items: center; gap: 5px;">
                    <button class="btn-action btn-order-small" title="Оформити замовлення" 
                            onclick="goToOrderPage(${sup.supplier_id}, '${sup.s_name}')">
                        <i class="fas fa-cart-plus"></i> Замовити
                    </button>
                    <button class="btn-action btn-delete-small" title="Видалити" 
                            onclick="deleteSupplier(${sup.supplier_id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

function searchSuppliers(query) {
    const filtered = allSuppliers.filter(s => 
        s.s_name.toLowerCase().includes(query) || 
        (s.s_address && s.s_address.toLowerCase().includes(query))
    );
    renderSuppliers(filtered);
}

async function deleteSupplier(id) {
    if (!confirm('Ви впевнені, що хочете видалити цього постачальника?')) return;
    try {
        const response = await fetch(`${API_URL}/suppliers/${id}`, { method: 'DELETE' });
        if (response.ok) loadSuppliers();
    } catch (error) {
        alert('Помилка при видаленні');
    }
}

function goToOrderPage(id, name) {
    window.location.href = `order_supplier.html?id=${id}&name=${encodeURIComponent(name)}`;
}

window.submitSupplierOrder = async (orderData) => {
    if (allSuppliers.length === 0) {
        await loadSuppliers();
    }

    const session = JSON.parse(localStorage.getItem('employeeSession'));
    const urlParams = new URLSearchParams(window.location.search);
    const supplierId = urlParams.get('id');

    const supplier = allSuppliers.find(s => s.supplier_id == supplierId);

    const medSelect = document.getElementById('med-select');
    const medicineName = medSelect.options[medSelect.selectedIndex].textContent;

    if (!supplier) {
        alert("Помилка: Постачальника не знайдено в базі даних.");
        return;
    }

    const finalOrder = {
        ...orderData,
        id: Date.now(),
        employee_id: session ? session.id : 'unknown',
        order_date: new Date().toISOString(),
        s_name: supplier.s_name,
        s_contact: supplier.s_contact_person || 'Не вказано',
        s_email: supplier.s_email || 'Не вказано',
        m_name: medicineName,
        status: 'В обробці'
    };

    try {
        let localOrders = JSON.parse(localStorage.getItem('my_supply_orders')) || [];
        localOrders.push(finalOrder);
        localStorage.setItem('my_supply_orders', JSON.stringify(localOrders));

        alert('Замовлення успішно надіслано!');
        window.location.href = 'my-ord.html'; 
    } catch (error) {
        console.error('Помилка:', error);
    }
};