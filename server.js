require('dotenv').config();

const express = require('express');
const app = express();
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const mysql = require('mysql2/promise');

const db = require('./db');

// quick ping to make sure the pool can reach the database; failure
// will be logged but won't crash the server.  On Render, make sure you
// set the matching environment variables (DB_HOST, DB_USER, DB_PASSWORD,
// DB_NAME) in the dashboard; otherwise most routes will return 500.
if (process.env.DB_HOST) {
  db.query('SELECT 1')
    .then(() => console.log('✅ Database connected'))
    .catch((err) => console.error('❌ DB connection failed:', err));
} else {
  console.warn('⚠️  No DB_HOST defined, skipping initial connectivity check.');
} 

app.use(fileUpload());
app.use(expressLayouts);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create MySQL session store
// create session store with same env variables as our main pool
// Note: we previously used DB_PASS here but the rest of the code uses
// DB_PASSWORD; unifying to avoid mismatch in production.
const sessionStore = new MySQLStore({
  expiration: 24 * 60 * 60 * 1000, // 24 hours
  createDatabaseTable: true,
  schema: {
    tableName: 'sessions',
    columnNames: {
      session_id: 'session_id',
      expires: 'expires',
      data: 'data'
    }
  }
}, require('mysql2/promise').createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || 'rootpass',
  database: process.env.DB_NAME || 'vicdev'
}));

// Session configuration with MySQL store
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
  store: sessionStore,
  resave: false,
  saveUninitialized: true,
  cookie: { 
    secure: false,
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layout');


/* ------------------------
   MAIN PAGES
-------------------------*/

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
    title: 'Stocks Portfolio'
  });
});

app.get('/crypto', (req, res) => {
  res.render('crypto', {
    title: 'Crypto Portfolio'
  });
});

app.get('/keyboard', (req, res) => {
  res.render('keyboard', {
    title: 'Keyboard Guide'
  });
});

app.get('/files/vicdev.docx', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'files', 'vicdev.docx'));
});


/* ------------------------
   ROUTE IMPORTS
-------------------------*/

const participantRoutes = require('./routes/participants');
const homeRoutes = require('./routes/home');
const workRoutes = require('./routes/work');
const shopRoutes = require('./routes/shop');
const cartRoutes = require('./routes/cart');


/* ------------------------
   USE ROUTES
-------------------------*/

app.use('/api', participantRoutes);
app.use('/api', homeRoutes);
app.use('/api', workRoutes);

app.use('/', shopRoutes);
app.use('/', cartRoutes);


/* ------------------------
   START SERVER
-------------------------*/

const PORT = process.env.PORT || 3000;

// global error handler (must come after routes)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500);
  // render a simple error page if view exists, otherwise send text
  if (req.app.get('view engine') === 'ejs') {
    res.render('error', { message: 'Something went wrong' });
  } else {
    res.send('Internal Server Error');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});