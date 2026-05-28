CREATE DATABASE pharmacy;
USE pharmacy;

CREATE TABLE Employee (
    employee_id INT AUTO_INCREMENT PRIMARY KEY,
    e_lastname VARCHAR(60) NOT NULL,
    e_firstname VARCHAR(60) NOT NULL,
    e_position VARCHAR(60) NOT NULL,
    e_phone VARCHAR(20),
    e_email VARCHAR(80) NOT NULL UNIQUE, 
    e_password VARCHAR(255) NOT NULL,    
    e_status VARCHAR(20) DEFAULT 'працює'
);

CREATE TABLE Manufacturer (
    manufacturer_id INT AUTO_INCREMENT PRIMARY KEY,
    mn_name VARCHAR(80) NOT NULL,
    mn_country VARCHAR(60) NOT NULL,
    mn_email VARCHAR(80)
);

CREATE TABLE Supplier (
    supplier_id INT AUTO_INCREMENT PRIMARY KEY,
    s_name VARCHAR(80) NOT NULL,
    s_contact_person VARCHAR(80),
    s_phone VARCHAR(20),
    s_address VARCHAR(120),
    s_email VARCHAR(80)
);

CREATE TABLE Medicine (
    medicine_id INT AUTO_INCREMENT PRIMARY KEY,
    m_name VARCHAR(80) NOT NULL,
    m_form VARCHAR(60) NOT NULL,
    m_expiration DATE NOT NULL,
    m_annotation TEXT,
    m_price DECIMAL(10,2) NOT NULL,
    m_quantity INT NOT NULL,
    manufacturer_id INT,
    m_age_limit INT,
    m_dosage VARCHAR(60),
    m_package_count INT,
    m_volume DECIMAL(10,2),
    m_weight DECIMAL(10,2),
    m_prescription BOOLEAN,
    m_storage TEXT,
    FOREIGN KEY (manufacturer_id) REFERENCES Manufacturer(manufacturer_id)
);

CREATE TABLE Reservation (
    reservation_id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT,
    medicine_id INT,
    reservation_datetime DATETIME NOT NULL,
    reservation_end DATETIME NOT NULL,
    reservation_quantity INT NOT NULL,
    reservation_status ENUM('активне','скасоване','завершене') NOT NULL,
    FOREIGN KEY (client_id) REFERENCES Client(client_id),
    FOREIGN KEY (medicine_id) REFERENCES Medicine(medicine_id)
);

CREATE TABLE Client (
    client_id INT AUTO_INCREMENT PRIMARY KEY,
    c_lastname VARCHAR(60) NOT NULL,
    c_firstname VARCHAR(60) NOT NULL,
    c_patronymic VARCHAR(60) NOT NULL,
    c_phone VARCHAR(20) NOT NULL,
    c_email VARCHAR(80)
);

INSERT INTO Manufacturer (mn_name, mn_country, mn_email) VALUES
('Дарниця','Україна','info@darnytsia.ua'),
('Фармак','Україна','office@farmak.ua'),
('Артеріум','Україна','info@arterium.ua'),
('Борщагівський ХФЗ','Україна','info@bhfz.ua'),
('Київмедпрепарат','Україна','office@kievmed.ua'),
('Bayer','Німеччина','info@bayer.com'),
('Pfizer','США','info@pfizer.com'),
('Novartis','Швейцарія','info@novartis.com'),
('Sanofi','Франція','info@sanofi.com'),
('Teva','Ізраїль','info@teva.com');

INSERT INTO Employee (e_lastname, e_firstname, e_position, e_phone, e_email, e_password) VALUES 
('Балабанов', 'Богдан', 'адміністратор', '+380974947176', 'admin@apteka.ua', 'admin777'),
('Петренко', 'Ігор', 'фармацевт', '+380501234567', 'petrenko@apteka.ua', 'cashier123');

INSERT INTO Client (c_lastname,c_firstname,c_patronymic,c_phone,c_email) VALUES
('Шевченко','Олег','Іванович','+380931112233','shev@gmail.com'),
('Коваль','Марія','Петрівна','+380671234567','koval@gmail.com'),
('Петренко','Ігор','Олександрович','+380501998877','petro@gmail.com'),
('Сидоренко','Анна','Ігорівна','+380931556677','anna@gmail.com'),
('Гнатюк','Олексій','Васильович','+380671778899','gnat@gmail.com'),
('Романенко','Олена','Петрівна','+380991112233','rom@gmail.com'),
('Лисенко','Іван','Сергійович','+380501223344','lys@gmail.com'),
('Мельник','Тетяна','Іванівна','+380931334455','mel@gmail.com'),
('Бойко','Руслан','Олегович','+380671445566','boyko@gmail.com'),
('Дяченко','Віталій','Петрович','+380991556677','dyach@gmail.com');

INSERT INTO Medicine (m_name,m_form,m_expiration,m_annotation,m_price,m_quantity,manufacturer_id,m_age_limit,m_dosage,m_package_count,m_volume,m_weight,m_prescription,m_storage) VALUES
('Парацетамол','таблетки','2027-01-01',NULL,50,100,1,12,'500 мг',10,NULL,NULL,0,'сухе місце'),
('Нурофен','таблетки','2026-05-01',NULL,120,50,6,12,'200 мг',10,NULL,NULL,0,'сухе місце'),
('Ібупрофен','таблетки','2026-09-01',NULL,90,70,3,12,'200 мг',10,NULL,NULL,0,'сухе місце'),
('Аспірин','таблетки','2027-03-01',NULL,60,80,7,12,'500 мг',10,NULL,NULL,0,'сухе місце'),
('Цитрамон','таблетки','2026-12-01',NULL,55,60,2,12,'500 мг',10,NULL,NULL,0,'сухе місце'),
('Анальгін','таблетки','2027-02-01',NULL,45,90,1,12,'500 мг',10,NULL,NULL,0,'сухе місце'),
('Но-шпа','таблетки','2026-08-01',NULL,150,40,9,12,'40 мг',10,NULL,NULL,0,'сухе місце'),
('Декатилен','таблетки','2026-11-01',NULL,130,30,3,6,'10 мг',20,NULL,NULL,0,'сухе місце'),
('Амоксиклав','таблетки','2026-10-01',NULL,220,25,8,18,'500 мг',10,NULL,NULL,1,'сухе місце'),
('Лоратадин','таблетки','2027-04-01',NULL,80,60,10,12,'10 мг',10,NULL,NULL,0,'сухе місце'),
('Ереспал','сироп','2026-07-01',NULL,140,20,5,6,'2 мг/мл',1,150,NULL,0,'темне місце'),
('Панадол','таблетки','2027-06-01',NULL,100,50,9,12,'500 мг',10,NULL,NULL,0,'сухе місце');

INSERT INTO Reservation (client_id, medicine_id, reservation_datetime, reservation_end, reservation_quantity, reservation_status) VALUES
(1, 1, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 2, 'активне'),
(2, 2, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(3, 3, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'завершене'),
(4, 4, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 2, 'скасоване'),
(5, 5, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(6, 6, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(7, 7, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'завершене'),
(8, 8, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(9, 9, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'скасоване'),
(10, 10, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 2, 'активне'),

(1, 3, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(5, 9, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(5, 8, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 2, 'активне'),
(6, 12, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 3, 'активне'),
(8, 10, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне'),
(9, 5, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 2, 'активне'),
(9, 7, NOW(), DATE_ADD(NOW(), INTERVAL 3 DAY), 1, 'активне');

INSERT INTO Supplier (s_name, s_contact_person, s_phone, s_address, s_email) VALUES
('ТОВ Аптека-Сервіс','Іваненко О.О.','+380671112233','м. Київ, вул. Шевченка 10','apteka@service.ua'),
('ТОВ Медпостач','Петренко І.В.','+380501234567','м. Харків, вул. Сумська 25','med@post.ua'),
('ТОВ Фармдистриб’юшн','Коваль М.П.','+380931112233','м. Львів, вул. Франка 12','farm@dist.ua'),
('ТОВ Ліки України','Сидоренко А.В.','+380671234567','м. Дніпро, вул. Центральна 5','liky@ua.ua'),
('ТОВ Фарма Логістика','Гнатюк О.С.','+380991234567','м. Одеса, вул. Морська 7','log@pharma.ua'),
('ТОВ Медикал Трейд','Романенко Д.В.','+380931234567','м. Полтава, вул. Європейська 9','trade@med.ua'),
('ТОВ Аптекар','Лисенко І.О.','+380671998877','м. Чернігів, вул. Миру 3','aptekar@ua.ua'),
('ТОВ Здоров’я','Мельник Т.П.','+380501112233','м. Запоріжжя, вул. Перемоги 15','zdor@ua.ua'),
('ТОВ Фарм-Груп','Бойко Р.С.','+380931998877','м. Вінниця, вул. Київська 20','group@pharma.ua'),
('ТОВ Лекхім','Дяченко В.А.','+380671556677','м. Житомир, вул. Лесі Українки 8','lekhim@ua.ua');
 