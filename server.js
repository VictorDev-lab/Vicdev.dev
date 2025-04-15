const express = require('express');
const path = require('path');
const app = express();
const expressLayouts = require('express-ejs-layouts');

// Set view engine
app.set('view engine', 'ejs');

// Set layout middleware
app.use(expressLayouts);
app.set('layout', 'layout'); // will look for views/layout.ejs

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
  res.render('index');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
