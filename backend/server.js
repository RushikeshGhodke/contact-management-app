const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection - HARDCODED (for simplicity)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'your_password',  // Change this
  database: 'contact_db'
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL database');
  
  // Create table if not exists
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL,
      phone VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.query(createTableQuery, (err) => {
    if (err) {
      console.error('Error creating table:', err);
    } else {
      console.log('Contacts table ready');
    }
  });
});

// GET - Get all contacts
app.get('/api/contacts', (req, res) => {
  const query = 'SELECT * FROM contacts ORDER BY created_at DESC';
  
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err });
    }
    res.json(results);
  });
});

// GET - Get single contact
app.get('/api/contacts/:id', (req, res) => {
  const query = 'SELECT * FROM contacts WHERE id = ?';
  
  db.query(query, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json(results[0]);
  });
});

// POST - Create new contact
app.post('/api/contacts', (req, res) => {
  const { name, email, phone } = req.body;
  
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  const query = 'INSERT INTO contacts (name, email, phone) VALUES (?, ?, ?)';
  
  db.query(query, [name, email, phone], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err });
    }
    res.status(201).json({
      message: 'Contact created successfully',
      id: result.insertId,
      contact: { id: result.insertId, name, email, phone }
    });
  });
});

// PUT - Update contact
app.put('/api/contacts/:id', (req, res) => {
  const { name, email, phone } = req.body;
  
  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  const query = 'UPDATE contacts SET name = ?, email = ?, phone = ? WHERE id = ?';
  
  db.query(query, [name, email, phone, req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({
      message: 'Contact updated successfully',
      contact: { id: req.params.id, name, email, phone }
    });
  });
});

// DELETE - Delete contact
app.delete('/api/contacts/:id', (req, res) => {
  const query = 'DELETE FROM contacts WHERE id = ?';
  
  db.query(query, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ error: 'Database error', details: err });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({ message: 'Contact deleted successfully' });
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
