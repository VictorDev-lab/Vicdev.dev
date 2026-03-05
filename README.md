# 🎮 VicDev - Portfolio + Keyboard Shop

A full-stack e-commerce platform combining a personal portfolio site with a functional keyboard shop. Built with Node.js, Express, MySQL, and vanilla JavaScript.

## 🌟 Features

### Portfolio Section
- **Home Page** - Welcome and introduction
- **About Page** - Personal information (access code protected)
- **Stocks Portfolio** - Track stock performance
- **Crypto Portfolio** - Monitor cryptocurrency holdings
- **Keyboard Guide** - Educational keyboard switch guide

### E-Commerce Shop
- **Product Gallery** - Browse keyboards with images and details
- **Shopping Cart** - Session-persistent shopping cart (24-hour expiration)
- **Product Management** - Admin panel for adding products with image uploads
- **Checkout Flow** - Multi-step checkout with order confirmation
- **Order Management** - Stores all orders in MySQL database

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, Express 5.1 |
| **Frontend** | EJS templating, Vanilla JavaScript |
| **Database** | MySQL 5.7+ with express-mysql-session |
| **File Upload** | express-fileupload |
| **Session Management** | express-session with MySQL persistence |
| **Styling** | Responsive CSS with animations |

## 📋 Prerequisites

- Node.js (v14+)
- MySQL (v5.7+)
- npm or yarn

## ⚙️ Installation & Setup

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd Vicdev.dev
npm install
```

### 2. Database Setup

Create a MySQL database:
```sql
CREATE DATABASE vicdev;
USE vicdev;
```

Then run the schema:
```bash
mysql -u root -p vicdev < schema.sql
```

### 3. Environment Configuration

Create a `.env` file in the root directory:
```env
# Server
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=your_password
DB_NAME=vicdev

# Session
SESSION_SECRET=your-super-secret-key-change-this-in-production
```

### 4. Run the Application

**Development** (with auto-reload):
```bash
npm run dev
```

**Production**:
```bash
npm start
```

Then visit: [http://localhost:3000](http://localhost:3000)

## 📂 Project Structure

```
├── server.js              # Main Express app + middleware
├── db.js                  # MySQL connection pool
├── package.json           # Dependencies
├── schema.sql             # Database tables setup
│
├── routes/
│   ├── shop.js           # Product management & display
│   ├── cart.js           # Shopping cart & checkout
│   ├── home.js           # API routes
│   ├── work.js           # API routes
│   └── participants.js    # API routes
│
├── views/                # EJS templates
│   ├── layout.ejs        # Main layout wrapper
│   ├── shop-layout.ejs   # Shop-specific layout
│   ├── index.ejs         # Home page
│   ├── about.ejs         # About page
│   ├── shop.ejs          # Product gallery
│   ├── cart.ejs          # Shopping cart
│   ├── checkout.ejs      # Order form
│   ├── stocks.ejs        # Stock portfolio
│   ├── crypto.ejs        # Crypto portfolio
│   ├── keyboard.ejs      # Keyboard guide
│   └── *.css             # Stylesheets
│
└── public/               # Static assets
    ├── styles.css        # Global styles
    ├── about.js          # Page-specific JS
    ├── weather.js        # Weather API integration
    └── files/            # Download files
```

## 🔄 API Routes

### Shop Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/shop` | Display all products |
| GET | `/product/:id` | View product details |
| POST | `/admin/add-product` | Add new product (with image) |

### Cart Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/cart` | View shopping cart |
| POST | `/cart/add/:productId` | Add item to cart |
| POST | `/cart/update/:productId` | Update item quantity |
| DELETE | `/cart/remove/:productId` | Remove item from cart |
| GET | `/checkout` | Checkout page |
| POST | `/checkout` | Place order |

### Portfolio Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Home page |
| GET | `/about?code=2003` | About page (access code: 2003) |
| GET | `/stocks` | Stock portfolio |
| GET | `/crypto` | Crypto portfolio |
| GET | `/keyboard` | Keyboard guide |

## 🛒 Shopping Cart Features

- **Session-Based Persistence**: Cart data stored in MySQL for 24-hour retention
- **AJAX Add-to-Cart**: Smooth product addition without page reload
- **Quantity Controls**: Update item quantities on cart page
- **Real-Time Totals**: Automatic price calculation
- **Order Confirmation**: Beautiful success modal on checkout
- **Responsive Design**: Works on desktop, tablet, and mobile

## 📊 Database Schema

### Products Table
- `id` - Product ID (Primary Key)
- `name` - Product name
- `description` - Detailed description
- `price` - Product price
- `image_url` - Path to product image

### Cart Table
- `session_id` - Session ID (Foreign Key)
- `productId` - Product ID (Foreign Key)
- `quantity` - Item quantity

### Orders Table
- `id` - Order ID (Primary Key)
- `session_id` - Associated session
- `customer_name` - Customer name
- `email` - Customer email
- `address` - Shipping address
- `total` - Order total
- `created_at` - Timestamp

### Sessions Table
- `session_id` - Session ID (Primary Key)
- `expires` - Expiration timestamp
- `data` - Session data (JSON)

## 🎨 UI/UX Highlights

- **Gradient Backgrounds**: Professional orange/brown color scheme (#cf7725)
- **Smooth Animations**: Fade-in and slide-up transitions
- **Responsive Grid**: Products adapt to screen size
- **Sticky Controls**: Cart total and checkout button stay visible while scrolling
- **Loading States**: Visual feedback on form submission
- **Success Modals**: Confirmation dialogs with animations
- **Mobile Optimization**: Breakpoints at 768px for smaller screens

## 🔒 Security Features

- **Session Cookies**: HTTP-only, secure session handling
- **SQL Injection Prevention**: Parameterized queries with MySQL2
- **CORS Ready**: Can be extended with CORS middleware
- **Environment Variables**: Sensitive credentials in `.env`
- **Access Control**: Protected routes (e.g., `/about?code=2003`)

## 🚀 Deployment

The application is production-ready and can be deployed to:
- **Render.com** - Node.js hosting
- **Railway.app** - Container platform
- **DigitalOcean** - VPS hosting
- **AWS EC2** - Cloud infrastructure

(Update hosting details here when deployed)

## 📝 Admin Usage

### Add a Product
1. Navigate to `/admin/add-product` (in shop routes)
2. Fill in product details (name, description, price)
3. Upload a product image
4. Submit the form
5. Product appears on `/shop` page

### View Orders
Check MySQL `orders` table for all placed orders with customer info and totals.

## 🐛 Troubleshooting

### Cart Not Persisting
- Ensure MySQL session store is running
- Check `.env` database credentials
- Verify `express-mysql-session` is installed

### Images Not Uploading
- Check `/public` directory permissions
- Verify `express-fileupload` middleware is loaded
- Ensure file size is under 50MB (default limit)

### Session Expiring Too Fast
- Increase `maxAge` in `server.js` session config
- Default: 24 hours (1000 * 60 * 60 * 24)

## 📈 Future Enhancements

- [ ] User accounts and authentication
- [ ] Password-based admin login
- [ ] Email order confirmations
- [ ] Product search and filtering
- [ ] Payment gateway integration (Stripe)
- [ ] Admin dashboard with analytics
- [ ] Product reviews and ratings
- [ ] Inventory management
- [ ] Newsletter subscription
- [ ] Social sharing buttons

## 📄 License

ISC - See package.json for details

## 👨‍💻 Author

Victor

---

**Last Updated**: January 2025  
**Status**: ✅ Production Ready
