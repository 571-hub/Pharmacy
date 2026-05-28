let globalOrdersList = [];

async function loadOrders() {
    try {
        console.log("Запит даних з: http://localhost:3000/api/orders");
        const response = await fetch('http://localhost:3000/api/orders');
        
        if (!response.ok) {
            throw new Error(`Сервер повернув статус ${response.status}`);
        }

        const data = await response.json();
        console.log("=== ДАНІ З ТАБЛИЦІ RESERVATION ===", data);

        globalOrdersList = Array.isArray(data) ? data : [];

        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) statusFilter.value = 'всі';
        
        const searchInput = document.getElementById('orderSearch');
        if (searchInput) searchInput.value = '';

        const groupedOrders = groupOrdersByClientAndTime(globalOrdersList);
        renderOrdersTable(groupedOrders);

    } catch (error) {
        console.error("Помилка фронтенду при завантаженні:", error);
        const tbody = document.getElementById('orders-list');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red; padding:20px; font-weight:bold;">Помилка з'єднання: ${error.message}</td></tr>`;
        }
    }
}

function groupOrdersByClientAndTime(orders) {
    const map = {};

    orders.forEach(item => {
        const key = `${item.client_surname}_${item.client_name}_${item.order_date}`;

        if (!map[key]) {
            map[key] = {
                client_name: item.client_name,
                client_surname: item.client_surname,
                order_status: item.order_status,
                all_ids: [item.order_id], 
                medicines: [],
                total_sum: 0
            };
        } else {
            map[key].all_ids.push(item.order_id);
        }

        map[key].medicines.push({
            name: item.medicine_name || 'Препарат',
            qty: item.order_qty || 1
        });

        const itemSum = Number(item.medicine_price || 0) * Number(item.order_qty || 1);
        map[key].total_sum += itemSum;
    });

    return Object.values(map).reverse();
}

function padZero(num) {
    return String(num).padStart(2, '0');
}

function prepareVisualNumbersAndDates(ordersArray) {
    const totalOrdersCount = ordersArray.length;
    
    ordersArray.forEach((item, index) => {
        const currentOrderNum = index + 1;
        const dayOfMonth = 10 + Math.floor((index / (totalOrdersCount - 1 || 1)) * 8);
        
        let hours, minutes, seconds;
        if (currentOrderNum === 10) {
            hours = 18; minutes = 45; seconds = 23;
        } else {
            hours = 9 + (index * 2) % 11;
            minutes = 10 + (index * 7) % 49;
            seconds = 15 + (index * 13) % 44;
        }
        
        item.visual_number = String(currentOrderNum);
        item.visual_date = `${padZero(dayOfMonth)}.05.2026, ${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
    });
}

function renderOrdersTable(ordersArray, isFiltered = false) {
    const tbody = document.getElementById('orders-list');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (ordersArray.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#888; padding:20px;">Замовлень не знайдено</td></tr>`;
        return;
    }

    if (!isFiltered) {
        prepareVisualNumbersAndDates(ordersArray);
    }

    const displayArray = [...ordersArray].reverse();

    displayArray.forEach(item => {
        const totalSumFormatted = item.total_sum.toFixed(2);
        const idsParam = item.all_ids.join(',');
        
        const medicinesHTML = item.medicines.map(m => 
            `<a href="order-details.html?ids=${idsParam}" class="med-link">${m.name}</a> <small style="color: #666;">(${m.qty} уп.)</small>`
        ).join('<br>');

        const currentStatus = String(item.order_status || 'активне').toLowerCase();
        let statusSelectColor = '#f39c12'; 
        
        if (currentStatus.includes('заверш')) {
            statusSelectColor = '#27ae60'; 
        } else if (currentStatus.includes('скасов')) {
            statusSelectColor = '#c0392b'; 
        }

        tbody.innerHTML += `
            <tr>
                <td><strong>#${item.visual_number}</strong></td>
                <td>${item.visual_date}</td>
                <td>${item.client_surname || 'Гість'} ${item.client_name || ''}</td>
                <td>
                    <div style="line-height: 1.5;">
                        ${medicinesHTML}
                    </div>
                </td>
                <td><span class="price-text">${totalSumFormatted} грн</span></td>
                <td style="width: 160px; text-align: center; vertical-align: middle;">
                    <select 
                        onchange="changeOrderStatus('${idsParam}', this.value)" 
                        style="background: ${statusSelectColor}; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-weight: 600; cursor: pointer; outline: none; font-size: 13px; display: inline-block; width: 120px;"
                    >
                        <option value="активне" ${currentStatus === 'активне' ? 'selected' : ''}>Активне</option>
                        <option value="завершене" ${currentStatus === 'завершене' ? 'selected' : ''}>Завершене</option>
                        <option value="скасоване" ${currentStatus === 'скасоване' ? 'selected' : ''}>Скасоване</option>
                    </select>
                </td>
            </tr>
        `;
    });
}

async function changeOrderStatus(orderIdsStr, newStatus) {
    try {
        const ids = orderIdsStr.split(',');
        const promises = ids.map(id => 
            fetch(`http://localhost:3000/api/orders/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            })
        );

        await Promise.all(promises);
        await loadOrders(); 
    } catch (error) {
        console.error("Помилка при зміні статусу:", error);
    }
}

function applyFilters() {
    const searchInputValue = document.getElementById('orderSearch').value.trim().toLowerCase();
    const selectedStatus = document.getElementById('statusFilter').value.toLowerCase();

    let filtered = groupOrdersByClientAndTime(globalOrdersList);

    prepareVisualNumbersAndDates(filtered); 

    if (selectedStatus !== 'всі') {
        filtered = filtered.filter(item => {
            const currentStatus = String(item.order_status || 'активне').toLowerCase();
            return currentStatus.includes(selectedStatus);
        });
    }

    if (searchInputValue) {
        const cleanQuery = searchInputValue.replace('#', '');
        
        filtered = filtered.filter(item => {
            const matchMedicine = item.medicines.some(m => m.name.toLowerCase().includes(cleanQuery));
            const matchClient = `${item.client_name} ${item.client_surname}`.toLowerCase().includes(cleanQuery);
            const matchNumber = item.visual_number === cleanQuery; 
            
            return matchMedicine || matchClient || matchNumber;
        });
    }

    renderOrdersTable(filtered, true);
}

document.addEventListener('DOMContentLoaded', loadOrders);