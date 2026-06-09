const express = require('express');
const router = express.Router();
const dbManager = require('../database/sql-config');

// Lấy danh sách tin nhắn
router.get('/load', async (req, res) => {
    try {
        const pool = dbManager.getPool();
        const rs = await pool.request()
            .query('SELECT * FROM ConversationLogs ORDER BY TimestampAt ASC');
        res.json(rs.recordset);
    } catch (e) {
        console.log('Lỗi lấy data:', e);
        res.status(500).json({ error: 'Lỗi server ròi' });
    }
});

// Gửi tin mới
router.post('/send', async (req, res) => {
    try {
        const { author, content } = req.body;
        const pool = dbManager.getPool();
        const rs = await pool.request()
            .input('Role', dbManager.sql.VarChar, author)
            .input('Text', dbManager.sql.NVarChar, content)
            .query('INSERT INTO ConversationLogs (ParticipantType, MessageBody) OUTPUT INSERTED.* VALUES (@Role, @Text)');
        res.status(201).json(rs.recordset[0]);
    } catch (e) {
        console.log('Lỗi gửi tin:', e);
        res.status(500).json({ error: 'Gửi thất bại' });
    }
});

// Sửa tin
router.put('/edit/:logId', async (req, res) => {
    try {
        const { logId } = req.params;
        const { newContent } = req.body;
        const pool = dbManager.getPool();
        await pool.request()
            .input('Id', dbManager.sql.Int, logId)
            .input('Text', dbManager.sql.NVarChar, newContent)
            .query('UPDATE ConversationLogs SET MessageBody = @Text, HasBeenEdited = 1 WHERE LogID = @Id');
        res.json({ success: true });
    } catch (e) {
        console.log('Lỗi sửa tin:', e);
        res.status(500).json({ error: 'Sửa thất bại' });
    }
});

// Xóa sạch bách
router.delete('/wipe', async (req, res) => {
    try {
        const pool = dbManager.getPool();
        await pool.request().query('DELETE FROM ConversationLogs');
        res.json({ success: true, message: 'Đã xóa sạch bách' });
    } catch (e) {
        console.log('Lỗi xóa:', e);
        res.status(500).json({ error: 'Xóa thất bại' });
    }
});

module.exports = router;
