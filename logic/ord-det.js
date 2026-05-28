async function loadDetail() {
    const params = new URLSearchParams(window.location.search);
    const idsStr = params.get('ids'); 
    const detailsContainer = document.getElementById('details');

    if (!idsStr) {
        detailsContainer.innerHTML = "Помилка: ID замовлень відсутні";
        return;
    }

    const ids = idsStr.split(',');

    try {
        const res = await fetch(`http://localhost:3000/api/orders`);
        if (!res.ok) throw new Error("Сервер не відповідає");
        
        const all = await res.json();

        const orderItems = all.filter(o => ids.includes(String(o.order_id)));
        
        if(orderItems.length > 0) {
            const main = orderItems[0];
            const total = orderItems.reduce((sum, i) => sum + (Number(i.medicine_price) * Number(i.order_qty)), 0);
            
            detailsContainer.innerHTML = `
                <div class="info-row"><span class="label">Замовлення:</span> <span>ЗАМ-${main.order_id}</span></div>
                <div class="info-row"><span class="label">Клієнт:</span> <span>${main.client_surname} ${main.client_name}</span></div>
                <div class="info-row"><span class="label">Статус:</span> <span style="color:#27ae60; font-weight:bold;">${main.order_status}</span></div>
                
                <div style="margin-top:20px; font-weight:bold; color:#1e4a2f;">Товари у чеку:</div>
                <div class="items-box">
                    ${orderItems.map(i => `
                        <div class="info-row" style="border-bottom: 1px solid #eee; padding: 5px 0;">
                            <span>${i.medicine_name} (x${i.order_qty})</span>
                            <span>${(i.medicine_price * i.order_qty).toFixed(2)} грн</span>
                        </div>
                    `).join('')}
                </div>
                <div class="total-row">
                    <span>РАЗОМ:</span>
                    <span>${total.toFixed(2)} грн</span>
                </div>
            `;
        } else {
            detailsContainer.innerHTML = "Замовлення не знайдено.";
        }
    } catch (err) {
        console.error(err);
        detailsContainer.innerHTML = "Помилка завантаження даних.";
    }
}

window.onload = loadDetail;