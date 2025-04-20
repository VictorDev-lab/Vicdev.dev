const express = require('express');
const app = express();
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const fileUpload = require('express-fileupload');

// Configure middleware FIRST
app.use(fileUpload());
app.use(expressLayouts);

// Single static files configuration
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layout');

// Routes (make sure these are added in the correct order)

// Home route
app.get('/', (req, res) => {
  res.render('index', {
    title: 'Welcome to VicDev',
    message: 'Your future starts here.'
  });
});

// About route with access code protection
app.get('/about', (req, res) => {
  const accessCode = req.query.code;

  if (accessCode === '2003') {
    res.render('about', {
      title: 'About Victor'
    });
  } else {
    res.redirect('/');
  }
});

// Stocks route (Ensure you have stocks.ejs file in the views folder)
app.get('/stocks', (req, res) => {
  res.render('stocks', {
    title: 'Stocks Portfolio',
    message: 'Track my stock investments and performance.'
  });
});

// Crypto route (Ensure you have crypto.ejs file in the views folder)
app.get('/crypto', (req, res) => {
  res.render('crypto', {
    title: 'Crypto Portfolio',
    message: 'Track my crypto investments.'
  });
});

// Additional routes can go here as needed
// For example, the CV download route (if relevant):
app.get('/files/vicdev.docx', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'files', 'vicdev.docx'));
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
