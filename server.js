const express = require('express');
const app = express();
const expressLayouts = require('express-ejs-layouts');
const path = require('path');

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as view engine and views directory
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Routes
app.get('/', (req, res) => {
  res.render('index', {
    title: 'Welcome to',
    message: 'Your future starts here.'
  });
});

app.get('/about', (req, res) => {
  res.render('about', { title: 'About Me' });
});

app.get('/crypto', (req, res) => {
  res.render('crypto', { title: 'Crypto Info' });
});

app.get('/stocks', (req, res) => {
  res.render('stocks', { title: 'Stock Market' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
