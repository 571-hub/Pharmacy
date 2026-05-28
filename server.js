const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '********',
    database: 'pharmacy'
});

db.getConnection((err, connection) => {
    if (err) {
        console.error('Помилка підключення:', err);
    } else {
        console.log('MySQL підключено успішно');
        connection.release();
    }
});

const formatUserData = (row) => ({
    id: row.employee_id,
    firstname: row.e_firstname,
    lastname: row.e_lastname,
    position: row.e_position,
    phone: row.e_phone,
    email: row.e_email,
    status: row.e_status
});

const formatClientData = (row) => ({
    client_id: row.client_id,
    c_firstname: row.c_firstname || '',
    c_lastname: row.c_lastname || '',
    c_patronymic: row.c_patronymic || '',
    c_phone: row.c_phone || '—',
    c_email: row.c_email || '—',
    total_spent: row.total_spent || 0,
    discount_percent: row.discount_percent || 0
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const sql = `SELECT * FROM Employee WHERE e_email = ? AND e_password = ? LIMIT 1`;
    db.query(sql, [email, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ error: 'Невірний email або пароль' });
        res.json({ user: formatUserData(results[0]) });
    });
});

app.get('/api/medicines', (req, res) => {
    const sql = `
        SELECT m.*, mn.mn_name as mn_name, mn.mn_country, mn.mn_email 
        FROM Medicine m
        LEFT JOIN Manufacturer mn ON m.manufacturer_id = mn.manufacturer_id
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/medicines', (req, res) => {
    const { m_name, m_form, m_expiration, m_price, m_quantity, manufacturer_id, m_dosage, m_storage } = req.body;
    
    const sql = `INSERT INTO Medicine 
        (m_name, m_form, m_expiration, m_price, m_quantity, manufacturer_id, m_dosage, m_storage) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        
    db.query(sql, [
        m_name || null, 
        m_form || 'Таблетки', 
        m_expiration || null, 
        m_price || 0, 
        m_quantity || 0, 
        manufacturer_id || null, 
        m_dosage || null, 
        m_storage || 'кімнатна температура'
    ], (err, result) => {
        if (err) {
            console.error('Помилка MySQL при додаванні ліків:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, id: result.insertId });
    });
});

app.delete('/api/medicines/:id', (req, res) => {
    const sql = `DELETE FROM Medicine WHERE medicine_id = ?`;
    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/manufacturers', (req, res) => {
    const sql = `SELECT * FROM Manufacturer`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/api/suppliers', (req, res) => {
    const sql = `SELECT * FROM Supplier`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/suppliers', (req, res) => {
    const { s_name, s_contact_person, s_phone, s_address, s_email } = req.body;
    const sql = `INSERT INTO Supplier (s_name, s_contact_person, s_phone, s_address, s_email) VALUES (?, ?, ?, ?, ?)`;
    db.query(sql, [s_name, s_contact_person, s_phone, s_address, s_email], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, id: result.insertId });
    });
});

app.delete('/api/suppliers/:id', (req, res) => {
    const sql = `DELETE FROM Supplier WHERE supplier_id = ?`;
    db.query(sql, [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.get('/api/clients', (req, res) => {
    const sql = `
        SELECT 
            c.*, 
            IFNULL(SUM(m.m_price * r.reservation_quantity), 0) as total_spent
        FROM Client c
        LEFT JOIN Reservation r ON c.client_id = r.client_id AND r.reservation_status = 'завершене'
        LEFT JOIN Medicine m ON r.medicine_id = m.medicine_id
        GROUP BY c.client_id
    `;
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Помилка SQL в роуті клієнтів:', err.message);
            return res.status(500).json({ error: err.message });
        }
        
        const mockExtended = results.map(row => {
            let pct = 0;
            if (row.total_spent >= 5000) pct = 15;
            else if (row.total_spent >= 2000) pct = 10;
            else if (row.total_spent >= 500) pct = 5;
            
            return formatClientData({
                ...row,
                discount_percent: pct
            });
        });
        
        res.json(mockExtended);
    });
});

app.delete('/api/clients/:id', (req, res) => {
    const sql = `DELETE FROM Client WHERE client_id = ?`;
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            console.error('Помилка видалення клієнта:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true });
    });
});

app.get('/api/orders', (req, res) => {
    const sql = `
        SELECT 
            r.reservation_id AS order_id,
            r.reservation_datetime AS order_date,
            r.reservation_quantity AS order_qty,
            r.reservation_status AS order_status,
            c.c_firstname AS client_name,
            c.c_lastname AS client_surname,
            m.m_name AS medicine_name,
            m.m_price AS medicine_price
        FROM Reservation r
        LEFT JOIN Client c ON r.client_id = c.client_id
        LEFT JOIN Medicine m ON r.medicine_id = m.medicine_id
        ORDER BY r.reservation_id DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Помилка SQL в роуті замовлень:', err.message);
            return res.status(500).json({ error: err.message });
        }
        console.log(`З бази зчитано ${results.length} бронювань`);
        res.json(results);
    });
});

app.put('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['активне', 'скасоване', 'завершене'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Некоректний статус замовлення' });
    }

    const sql = `UPDATE Reservation SET reservation_status = ? WHERE reservation_id = ?`;
    db.query(sql, [status, id], (err, result) => {
        if (err) {
            console.error('Помилка оновлення статусу Reservation:', err.message);
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, message: 'Статус успішно змінено в БД' });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Сервер успішно запущено на http://localhost:${PORT}`);
});