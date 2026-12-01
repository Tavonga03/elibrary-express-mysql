const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function runMigration() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    });

    console.log('🔄 Memulai proses migrasi...');

    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    await connection.changeUser({ database: process.env.DB_NAME });
    console.log(`✅ Database "${process.env.DB_NAME}" siap.`);

    await connection.query(`DROP TABLE IF EXISTS book_requests`);
    await connection.query(`DROP TABLE IF EXISTS books`);
    await connection.query(`DROP TABLE IF EXISTS authors`);
    await connection.query(`DROP TABLE IF EXISTS users`);
    console.log('🗑️ Tabel lama dibersihkan.');

    await connection.query(`
        CREATE TABLE users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role ENUM('admin', 'member') DEFAULT 'member'
        );
    `);
    console.log('✅ Tabel "users" berhasil dibuat.');

    await connection.query(`
        CREATE TABLE authors (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL
        );
    `);
    console.log('✅ Tabel "authors" berhasil dibuat.');

    await connection.query(`
        CREATE TABLE books (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(150) NOT NULL,
            author_id INT,
            published_year INT,
            stock INT DEFAULT 0,
            FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE CASCADE
        );
    `);
    console.log('✅ Tabel "books" berhasil dibuat dengan Relasi Cascade.');

    await connection.query(`
        CREATE TABLE book_requests (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            title VARCHAR(150) NOT NULL,
            author_name VARCHAR(100) NOT NULL,
            reason TEXT,
            status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `);
    console.log('✅ Tabel "book_requests" berhasil dibuat.');

    const hashedAdminPass = await bcrypt.hash('admin123', 10);
    await connection.query(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
        ['Administrator', 'admin@elibrary.com', hashedAdminPass, 'admin']
    );
    console.log('👑 Akun Admin default sukses dibuat (admin@elibrary.com / admin123).');

    await connection.end();
    console.log('🏁 Migrasi Selesai.');
}

runMigration().catch(err => {
    console.error('❌ Migrasi Gagal:', err);
});
