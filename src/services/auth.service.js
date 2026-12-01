const pool = require('../config/db');
const bcrypt = require('bcrypt');

class AuthService {
    async register(name, email, password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
        const [result] = await pool.execute(sql, [name, email, hashedPassword, 'member']);
        return result.insertId;
    }
    async findUserByEmail(email) {
        const sql = 'SELECT * FROM users WHERE email = ?';
        const [rows] = await pool.execute(sql, [email]);
        return rows[0];
    }
}
module.exports = new AuthService();
