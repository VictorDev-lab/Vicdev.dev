const express = require('express');
const router = express.Router();
const db = require('../db');

// GET alle participants 
router.get('/participants', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM participants');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching participants:', err);
    res.status(500).send('Database error');
  }
});

// GET én participant 
router.get('/participants/:email', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM participants WHERE email = ?', [req.params.email]);
    if (rows.length === 0) return res.status(404).send('Participant not found');
    res.json(rows[0]);
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// POST ny participant 
router.post('/participants', async (req, res) => {
  const { email, firstname, lastname, dob } = req.body;
  try {
    await db.query(
      'INSERT INTO participants (email, firstname, lastname, dob) VALUES (?, ?, ?, ?)',
      [email, firstname, lastname, dob]
    );
    res.status(201).send('Participant added');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// PUT (oppdater) participant 
router.put('/participants/:email', async (req, res) => {
  const { firstname, lastname, dob } = req.body;
  try {
    await db.query(
      'UPDATE participants SET firstname = ?, lastname = ?, dob = ? WHERE email = ?',
      [firstname, lastname, dob, req.params.email]
    );
    res.send('Participant updated');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

// DELETE participant 
router.delete('/participants/:email', async (req, res) => {
  try {
    await db.query('DELETE FROM participants WHERE email = ?', [req.params.email]);
    res.send('Participant deleted');
  } catch (err) {
    res.status(500).send('Database error');
  }
});

module.exports = router;
