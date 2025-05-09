const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all home records 
router.get('/home', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM home');
    res.json(rows);
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// POST new home entry 
router.post('/home', async (req, res) => {
  const { email, country, city } = req.body;
  try {
    await db.query('INSERT INTO home (email, country, city) VALUES (?, ?, ?)', [email, country, city]);
    res.status(201).send('Home added');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// PUT update home 
router.put('/home/:email', async (req, res) => {
  const { country, city } = req.body;
  try {
    await db.query('UPDATE home SET country = ?, city = ? WHERE email = ?', [country, city, req.params.email]);
    res.send('Home updated');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// DELETE home 
router.delete('/home/:email', async (req, res) => {
  try {
    await db.query('DELETE FROM home WHERE email = ?', [req.params.email]);
    res.send('Home deleted');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

module.exports = router;

