const express = require('express');
const app = express();
const expressLayouts = require('express-ejs-layouts');
const path = require('path');

// Set the view engine and views directory
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Set up layouts
app.use(expressLayouts);
app.set('layout', 'layout');

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.render('index', {
    title: 'Welcome to',
    message: 'Your future starts here.'
  });
});

app.get('/about', (req, res) => {
  res.render('about');
});

// Use the port provided by Render or default to 3000
const PORT = process.env.PORT || 3000;

// IMPORTANT: Listen on 0.0.0.0 so Render can access it
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
