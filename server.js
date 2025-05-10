require('dotenv').config(); // Load environment variables

const express = require('express');
const app = express();
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const fileUpload = require('express-fileupload');
const db = require('./db'); // Import the MySQL pool
db.query('SELECT 1')
  .then(() => console.log('✅ Database connected'))
  .catch((err) => console.error('❌ DB connection failed:', err));


app.use(fileUpload());
app.use(expressLayouts);
app.use(express.json()); // For parsing JSON in POST requests
app.use(express.urlencoded({ extended: true })); // For form data

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layout');

// Routes

app.get('/', (req, res) => {
  res.render('index', {
    title: 'Welcome to VicDev',
    message: 'Your future starts here.'
  });
});

app.get('/about', (req, res) => {
  const accessCode = req.query.code;
  if (accessCode === '2003') {
    res.render('about', { title: 'About Victor' });
  } else {
    res.redirect('/');
  }
});

app.get('/stocks', (req, res) => {
  res.render('stocks', {
    title: 'Stocks Portfolio',
    message: 'Track my stock investments and performance.'
  });
});

app.get('/crypto', (req, res) => {
  res.render('crypto', {
    title: 'Crypto Portfolio',
    message: 'Track my crypto investments.'
  });
});

app.get('/files/vicdev.docx', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'files', 'vicdev.docx'));
});
// Route imports
const participantRoutes = require('./routes/participants');
const homeRoutes = require('./routes/home');
const workRoutes = require('./routes/work');

// Use route modules
app.use('/api', participantRoutes);
app.use('/api', homeRoutes);
app.use('/api', workRoutes);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
