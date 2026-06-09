const sql = require('mssql');

const dbConfig = {
    user: 'sa',
    password: 'your_password', // SV nhớ tự sửa pass
    server: 'localhost',
    database: 'HungChatDB',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

let connectionPool = null;

const initDbConnection = async () => {
    try {
        connectionPool = await sql.connect(dbConfig);
        console.log('[DB] Kết nối ngon lành tới HungChatDB rồi nhe.');
    } catch (err) {
        console.error('[DB] Toang rồi ông giáo ạ, lỗi kết nối DB:', err);
    }
};

const getPool = () => connectionPool;

module.exports = { initDbConnection, getPool, sql };
