const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDbConnection } = require('./database/sql-config');
const chatApi = require('./api/message-api');

// Khởi tạo app
const app = express();
const PORT = 3000;

// Cấu hình linh tinh
app.use(cors());
app.use(express.json());

// Phục vụ file tĩnh (CSS, JS, HTML) từ thư mục frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Khai báo route API
app.use('/api/v1/conversations', chatApi);

// Nếu vào trang chủ thì ném ra index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Chạy server
app.listen(PORT, async () => {
    console.log(`[SERVER] Đang chạy ngon ở port ${PORT} nha.`);
    // Gọi thử kết nối db luôn cho nóng
    await initDbConnection();
});
