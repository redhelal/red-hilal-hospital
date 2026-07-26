// server.js (الكود الكامل للباك أند)
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2'); // تأكدي من تثبيتها عبر الـ Terminal
const path = require('path');
const app = express();

// إعدادات استقبال البيانات من الفورم
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// تشغيل السيرفر ليقرأ ملفات الفرونت أند تلقائياً (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// 1. الاتصال بقاعدة بيانات المستشفى
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // اسم مستخدم قاعدة البيانات عندك
    password: '',      // الباسورد الخاص بقاعدة البيانات
    database: 'hospital_db' // اسم قاعدة البيانات اللي عملتيها
});

db.connect((err) => {
    if (err) {
        console.error('فشل الاتصال بقاعدة البيانات:', err);
        return;
    }
    console.log('تم الاتصال بقاعدة البيانات بنجاح.');
});

// 2. استقبال البيانات المحدثة من كارت الحجز الكبير (اللي في الصورة عندك)
app.post('/api/book-appointment', (req, res) => {
    const { patient_name, patient_phone, clinic_name, doctor_name, appointment_date, appointment_time } = req.body;
    
    const query = `INSERT INTO appointments (patient_name, patient_phone, clinic_name, doctor_name, appointment_date, appointment_time, status) 
                   VALUES (?, ?, ?, ?, ?, ?, 'Pending')`;
                   
    db.query(query, [patient_name, patient_phone, clinic_name, doctor_name, appointment_date, appointment_time], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("عذراً، حدث خطأ أثناء الحجز.");
        }
        res.send("<h2>تم استلام طلب الحجز بنجاح! سيتواصل معك الاستقبال للتأكيد.</h2>");
    });
});

// 3. كود لوحة التحكم لجلب جميع الحجوزات للاستقبال
app.get('/api/admin/appointments', (req, res) => {
    const query = `SELECT * FROM appointments ORDER BY appointment_date DESC, appointment_time DESC`;
    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 4. تحديث حالة الحجز من لوحة التحكم
app.post('/api/admin/update-status', (req, res) => {
    const { appointment_id, new_status } = req.body;
    const query = `UPDATE appointments SET status = ? WHERE id = ?`;
    db.query(query, [new_status, appointment_id], (err, result) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: true });
    });
});

// تشغيل السيرفر على بورت 3000
app.listen(3000, () => {
    console.log('السيرفر يعمل بنجاح على http://localhost:3000');
});