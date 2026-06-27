const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');
const app = express();
const PORT = process.env.PORT || 3000;

const DB_PATH = path.join(__dirname, 'db.json');

// Danh sách tài khoản được phép đăng nhập (Tạm thời)
// Đã thêm tài khoản "man" theo ảnh bạn gửi
const ALLOWED_USERS = {
    'admin': '123',
    'man': '123'
};

// --- Middleware ---
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Các hàm trợ giúp đọc/ghi DB (Giữ nguyên) ---
async function readDB() {
    try {
        const data = await fs.readFile(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return { members: [] };
    }
}

async function writeDB(data) {
    try {
        await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error("Lỗi khi ghi vào db.json:", error);
    }
}


// --- CÁC TUYẾN ĐƯỜNG (ROUTES) ---

// 1. Trang chủ (/) sẽ hiển thị trang login.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

// 2. Xử lý khi người dùng GỬI form đăng nhập
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    // Logic kiểm tra ĐĂNG NHẬP
    if (ALLOWED_USERS[username] && ALLOWED_USERS[username] === password) {
        console.log(`Đăng nhập thành công với tài khoản: ${username}`);
        res.redirect('/giapha');
    } else {
        console.log('Đăng nhập thất bại! Thông tin sai.');
        res.redirect('/?error=1');
    }
});

// 3. Trang Gia Phả (sau khi đăng nhập thành công)
app.get('/giapha', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'giapha.html'));
});

// 4. Trang Thêm thành viên
app.get('/them', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'them-thanh-vien.html'));
});

// 5. Xử lý khi GỬI form Thêm thành viên
app.post('/them', async (req, res) => {
    const data = await readDB();
    const { hoTen, ngay, thang, nam, noiSinh, gioiTinh, diaChi, daMat } = req.body;
    
    const newMember = {
        id: crypto.randomUUID(),
        hoTen: hoTen,
        ngaySinh: `${ngay}/${thang}/${nam}`,
        noiSinh: noiSinh,
        gioiTinh: gioiTinh,
        diaChi: diaChi,
        daMat: daMat === 'on' ? true : false
    };
    
    data.members.push(newMember);
    await writeDB(data);
    
    res.redirect('/giapha');
});

// 6. API: Endpoint để JavaScript LẤY dữ liệu
app.get('/api/giapha', async (req, res) => {
    const data = await readDB();
    res.json(data);
});

// 7. Trang đăng ký (cập nhật để xử lý thông tin nhận được)
app.get('/register', (req, res) => {
    res.send(`
        <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
            <h2>Chức năng Đăng ký chưa được triển khai</h2>
            <p>Hiện tại, bạn chỉ có thể đăng nhập bằng các tài khoản sau:</p>
            <ul>
                <li>Tên đăng nhập: <strong>admin</strong> | Mật khẩu: <strong>123</strong></li>
                <li>Tên đăng nhập: <strong>man</strong> | Mật khẩu: <strong>123</strong></li>
            </ul>
            <a href="/" style="display: inline-block; margin-top: 20px; padding: 10px 20px; background-color: #8b4513; color: white; text-decoration: none; border-radius: 5px;">Quay lại Trang Đăng nhập</a>
        </div>
    `);
});

// Khởi động server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
