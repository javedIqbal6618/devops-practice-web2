const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// MySQL Connection - DOCKER COMPOSE KE LIYE
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',     // Docker mein 'mysql', locally 'localhost'
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'yourpassword',
    database: process.env.DB_NAME || 'userdb',
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err);
        console.log('🔄 Trying alternative connection...');
        
        // Alternative connection - agar Docker nahi chal raha
        const db2 = mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'yourpassword',
            database: 'userdb',
            port: 3307  // ⚠️ Docker MySQL 3307 port par hai
        });
        
        db2.connect((err2) => {
            if (err2) {
                console.log('❌ Still cannot connect to MySQL');
                console.log('📌 Please run: docker-compose up -d');
            } else {
                console.log('✅ Connected to MySQL on port 3307');
                // db2 use karo aage
            }
        });
    } else {
        console.log('✅ Connected to MySQL database');
    }
});

// API endpoint
app.post('/api/register', (req, res) => {
    const { name, email, password } = req.body;
    
    // Pehle table create karo agar exist nahi karti
    const createTable = `CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;
    
    db.query(createTable, (err) => {
        if (err) console.log('Table creation error:', err);
        
        // Ab insert karo
        const sql = 'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';
        db.query(sql, [name, email, password], (err, result) => {
            if (err) {
                console.log('Insert error:', err);
                res.status(500).json({ success: false, message: 'Registration failed' });
            } else {
                res.json({ success: true, message: 'Registration successful' });
            }
        });
    });
});

app.listen(3000, () => {
    console.log('🚀 Server running on port 3000');
});