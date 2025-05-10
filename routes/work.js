const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all work records 
router.get('/work', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM work');
    res.json(rows);
  } catch (err) {
    console.log('error', err)
    res.status(500).send('Database error');
  }
});

// POST new work entry 
router.post('/work', async (req, res) => {
  const { email, companyname, salary, currency } = req.body;
  try {
    await db.query(
      'INSERT INTO work (email, companyname, salary, currency) VALUES (?, ?, ?, ?)',
      [email, companyname, salary, currency]
    );
    res.status(201).send('Work added');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// PUT update work 
router.put('/work/:email', async (req, res) => {
  const { companyname, salary, currency } = req.body;
  try {
    await db.query(
      'UPDATE work SET companyname = ?, salary = ?, currency = ? WHERE email = ?',
      [companyname, salary, currency, req.params.email]
    );
    res.send('Work updated');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// DELETE work 
router.delete('/work/:email', async (req, res) => {
  try {
    await db.query('DELETE FROM work WHERE email = ?', [req.params.email]);
    res.send('Work deleted');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

module.exports = router;
