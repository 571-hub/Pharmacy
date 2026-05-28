document.addEventListener('DOMContentLoaded', () => {
    loadManufacturers();
    loadMedicines();

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('m_expiration').setAttribute('min', today);
});

let allMeds = [];

async function loadManufacturers() {
    try {
        const response = await fetch('http://localhost:3000/api/manufacturers');
        const list = await response.json();
        
        const selectAdd = document.getElementById('manufacturer_id');
        selectAdd.innerHTML = list.map(m => `<option value="${m.manufacturer_id}">${m.mn_name}</option>`).join('');

        const selectFilter = document.getElementById('filter-manufacturer');
        selectFilter.innerHTML = '<option value="all">Усі виробники</option>' + 
            list.map(m => `<option value="${m.mn_name}">${m.mn_name}</option>`).join('');
            
    } catch (err) { console.error('Помилка завантаження виробників:', err); }
}

async function loadMedicines() {
    try {
        const response = await fetch('http://localhost:3000/api/medicines');
        allMeds = await response.json();
        renderTable(allMeds);
    } catch (err) { console.error('Помилка завантаження ліків:', err); }
}

function renderTable(data) {
    const tbody = document.getElementById('medicines-list');
    tbody.innerHTML = '';

    data.forEach(m => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="font-weight:600; cursor: pointer; color: #1e4a2f; transition: 0.3s;" 
                onclick="window.location.href='product-info.html?name=${encodeURIComponent(m.m_name)}'"
                onmouseover="this.style.textDecoration='underline'" 
                onmouseout="this.style.textDecoration='none'">
                <i class="fas fa-info-circle" style="font-size: 0.8rem; opacity: 0.5;"></i> ${m.m_name}
            </td>
            <td><span class="status-badge" style="background:#e8f4fd; color:#2980b9; padding: 4px 8px; border-radius: 5px;">${m.m_form}</span></td>
            <td>${m.m_dosage || '---'}</td>
            <td>
                <div style="font-size: 0.85rem;">
                    <b>${m.mn_name || 'Невідомо'}</b><br>
                    <small style="color: #666;">${m.mn_country || ''} | ${m.mn_email || ''}</small>
                </div>
            </td>
            <td><b style="color: #27ae60;">${m.m_price} грн</b></td>
            <td>${m.m_quantity} уп.</td>
            <td><i class="fas fa-thermometer-half"></i> ${m.m_storage || 'кімнатна'}</td>
            <td>${new Date(m.m_expiration).toLocaleDateString()}</td>
            <td>
                <button onclick="deleteMedicine(${m.medicine_id})" style="color:#e74c3c; border:none; background:none; cursor:pointer;">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function applyFilters() {
    const selectedMn = document.getElementById('filter-manufacturer').value;
    const selectedForm = document.getElementById('filter-form').value;
    const searchTerm = document.getElementById('search-input').value.toLowerCase();

    const filtered = allMeds.filter(m => {
        const matchesName = m.m_name.toLowerCase().includes(searchTerm);
        const matchesMn = (selectedMn === 'all') || (m.mn_name === selectedMn);
        const matchesForm = (selectedForm === 'all') || (m.m_form.toLowerCase() === selectedForm.toLowerCase());
        
        return matchesName && matchesMn && matchesForm;
    });

    renderTable(filtered);
}

async function addMedicine() {
    const expirationInput = document.getElementById('m_expiration').value;
    const dosageRaw = document.getElementById('m_dosage').value;
    const storageInput = document.getElementById('m_storage').value;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(expirationInput);

    const data = {
        m_name: document.getElementById('m_name').value,
        m_form: document.getElementById('m_form').value,
        m_expiration: expirationInput,
        m_price: parseFloat(document.getElementById('m_price').value),
        m_quantity: parseInt(document.getElementById('m_quantity').value),
        m_dosage: dosageRaw,
        m_storage: storageInput,
        manufacturer_id: parseInt(document.getElementById('manufacturer_id').value)
    };

    if(!data.m_name) return alert('Вкажіть назву');
    if(isNaN(data.m_price) || data.m_price < 0) return alert('Ціна не може бути нижче 0');
    if(isNaN(data.m_quantity) || data.m_quantity < 0) return alert('Кількість не може бути нижче 0');
    
    if(dosageRaw && !isNaN(dosageRaw) && parseFloat(dosageRaw) < 0) {
        return alert('Дозування не може бути нижче 0');
    }

    if(!expirationInput) return alert('Вкажіть термін дії');
    if(selectedDate < today) {
        return alert('Термін дії не може бути в минулому');
    }

    try {
        const res = await fetch('http://localhost:3000/api/medicines', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });

        if(res.ok) {
            alert('Препарат успішно додано');
            await loadMedicines();

            document.getElementById('m_name').value = '';
            document.getElementById('m_price').value = '';
            document.getElementById('m_quantity').value = '';
            document.getElementById('m_dosage').value = '';
            document.getElementById('m_expiration').value = '';
        } else {
            const errData = await res.json();
            alert('Помилка сервера: ' + errData.error);
        }
    } catch (err) { 
        console.error('Помилка при додаванні:', err); 
        alert('Не вдалося з’єднатися з сервером');
    }
}

async function deleteMedicine(id) {
    if(confirm('Видалити цей препарат?')) {
        try {
            const res = await fetch(`http://localhost:3000/api/medicines/${id}`, { method: 'DELETE' });
            if (res.ok) loadMedicines();
        } catch (err) { console.error('Помилка при видаленні:', err); }
    }
}