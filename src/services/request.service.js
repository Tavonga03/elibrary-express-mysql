const pool = require('../config/db');

class RequestService {
    async createRequest(userId, title, authorName, reason) {
        const sql = 'INSERT INTO book_requests (user_id, title, author_name, reason) VALUES (?, ?, ?, ?)';
        const [result] = await pool.execute(sql, [userId, title, authorName, reason]);
        return result.insertId;
    }
    async getAllRequests() {
        const sql = 'SELECT book_requests.*, users.name AS member_name FROM book_requests JOIN users ON book_requests.user_id = users.id';
        const [rows] = await pool.execute(sql);
        return rows;
    }
    // TUGAS 2
    async updateStatus(id, status) {
        const sql = 'UPDATE book_requests SET status = ? WHERE id = ?';
        const [result] = await pool.execute(sql, [status, id]);
        return result.affectedRows > 0;
    }
}
module.exports = new RequestService();
