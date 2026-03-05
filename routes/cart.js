const express = require('express');
const router = express.Router();
const db = require('../db');

// Helper function to get cart items
async function getCartItems(sessionId) {
  const [rows] = await db.query(`
    SELECT c.id as cart_id, c.quantity, p.*
    FROM cart c
    JOIN products p ON c.product_id = p.id
    WHERE c.session_id = ?
    ORDER BY c.created_at DESC
  `, [sessionId]);
  return rows;
}

// Helper function to get cart total
async function getCartTotal(sessionId) {
  const [rows] = await db.query(`
    SELECT SUM(c.quantity * p.price) as total
    FROM cart c
    JOIN products p ON c.product_id = p.id
    WHERE c.session_id = ?
  `, [sessionId]);
  return rows && rows[0] && rows[0].total ? parseFloat(rows[0].total) : 0;
}

/* ------------------------
   CART PAGE
-------------------------*/

router.get('/cart', async (req, res) => {
  try {
    const sessionId = req.sessionID;
    console.log('Cart page loaded. Session ID:', sessionId);
    
    const cartItems = await getCartItems(sessionId);
    console.log('Cart items retrieved:', cartItems.length, 'items');
    
    const total = await getCartTotal(sessionId);
    console.log('Cart total:', total);

    res.render('cart', {
      title: 'Shopping Cart',
      cartItems,
      total,
      itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      layout: 'shop-layout'
    });
  } catch (err) {
    console.error('Cart error:', err);
    res.status(500).send('Database error: ' + err.message);
  }
});

/* ------------------------
   ADD TO CART
-------------------------*/

router.post('/cart/add/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    let { quantity = 1 } = req.body;
    const sessionId = req.sessionID;

    // Validate product ID
    if (!productId || isNaN(parseInt(productId))) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID'
      });
    }

    // Validate and parse quantity
    quantity = parseInt(quantity);
    if (isNaN(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be at least 1'
      });
    }
    if (quantity > 100) {
      return res.status(400).json({
        success: false,
        error: 'Maximum quantity is 100 items'
      });
    }

    console.log('Adding to cart:', { productId, quantity, sessionId });

    // Check if product exists
    const [products] = await db.query('SELECT id, name FROM products WHERE id = ?', [productId]);
    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Check if item already in cart
    const [existing] = await db.query(
      'SELECT id, quantity FROM cart WHERE session_id = ? AND product_id = ?',
      [sessionId, productId]
    );

    if (existing.length > 0) {
      // Update quantity
      const newQuantity = existing[0].quantity + quantity;
      if (newQuantity > 100) {
        return res.status(400).json({
          success: false,
          error: 'Total quantity would exceed maximum (100)'
        });
      }
      await db.query(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [newQuantity, existing[0].id]
      );
    } else {
      // Add new item
      await db.query(
        'INSERT INTO cart (session_id, product_id, quantity) VALUES (?, ?, ?)',
        [sessionId, productId, quantity]
      );
    }

    const cartItems = await getCartItems(sessionId);
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      message: `Added ${quantity} ${products[0].name} to cart`,
      itemCount
    });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to add item to cart. Please try again.'
    });
  }
});

/* ------------------------
   UPDATE CART QUANTITY
-------------------------*/

router.post('/cart/update/:cartId', async (req, res) => {
  try {
    const { cartId } = req.params;
    const { quantity } = req.body;
    const sessionId = req.sessionID;

    if (quantity <= 0) {
      // Remove item
      await db.query('DELETE FROM cart WHERE id = ? AND session_id = ?', [cartId, sessionId]);
    } else {
      // Update quantity
      await db.query(
        'UPDATE cart SET quantity = ? WHERE id = ? AND session_id = ?',
        [quantity, cartId, sessionId]
      );
    }

    const cartItems = await getCartItems(sessionId);
    const total = await getCartTotal(sessionId);
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      total,
      itemCount
    });
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/* ------------------------
   REMOVE FROM CART
-------------------------*/

router.post('/cart/remove/:cartId', async (req, res) => {
  try {
    const { cartId } = req.params;
    const sessionId = req.sessionID;

    await db.query('DELETE FROM cart WHERE id = ? AND session_id = ?', [cartId, sessionId]);

    const cartItems = await getCartItems(sessionId);
    const total = await getCartTotal(sessionId);
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      total,
      itemCount
    });
  } catch (err) {
    console.error('Remove from cart error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

/* ------------------------
   CHECKOUT PAGE
-------------------------*/

router.get('/checkout', async (req, res) => {
  try {
    const sessionId = req.sessionID;
    const cartItems = await getCartItems(sessionId);
    const total = await getCartTotal(sessionId);

    if (cartItems.length === 0) {
      return res.redirect('/cart');
    }

    res.render('checkout', {
      title: 'Checkout',
      cartItems,
      total,
      layout: 'shop-layout'
    });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).send('Database error');
  }
});

/* ------------------------
   PLACE ORDER
-------------------------*/

// Email validation helper
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validation helper
function validateCheckout(data) {
  const errors = [];

  // Validate customer name
  if (!data.customer_name || typeof data.customer_name !== 'string') {
    errors.push('Customer name is required');
  } else if (data.customer_name.trim().length < 2) {
    errors.push('Customer name must be at least 2 characters');
  } else if (data.customer_name.trim().length > 100) {
    errors.push('Customer name must be less than 100 characters');
  }

  // Validate email
  if (!data.customer_email || typeof data.customer_email !== 'string') {
    errors.push('Email is required');
  } else if (!isValidEmail(data.customer_email.trim())) {
    errors.push('Please enter a valid email address');
  }

  // Validate address
  if (!data.customer_address || typeof data.customer_address !== 'string') {
    errors.push('Shipping address is required');
  } else if (data.customer_address.trim().length < 5) {
    errors.push('Shipping address must be at least 5 characters');
  } else if (data.customer_address.trim().length > 500) {
    errors.push('Shipping address must be less than 500 characters');
  }

  return errors;
}

router.post('/checkout', async (req, res) => {
  try {
    const sessionId = req.sessionID;
    const { customer_name, customer_email, customer_address } = req.body;

    // Validate input
    const validationErrors = validateCheckout({ customer_name, customer_email, customer_address });
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        errors: validationErrors
      });
    }

    // Get cart items
    const cartItems = await getCartItems(sessionId);
    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Your cart is empty. Please add items before checking out.'
      });
    }

    const total = await getCartTotal(sessionId);

    // Validate total is positive
    if (total <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid cart total. Please try again.'
      });
    }

    // Create order with trimmed data
    const [orderResult] = await db.query(
      'INSERT INTO orders (customer_name, customer_email, customer_address, total_amount) VALUES (?, ?, ?, ?)',
      [
        customer_name.trim(),
        customer_email.trim().toLowerCase(),
        customer_address.trim(),
        total
      ]
    );

    const orderId = orderResult.insertId;

    // Add order items
    for (const item of cartItems) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.id, item.quantity, item.price]
      );
    }

    // Clear cart
    await db.query('DELETE FROM cart WHERE session_id = ?', [sessionId]);

    console.log(`Order #${orderId} created successfully for ${customer_email}`);

    res.json({
      success: true,
      orderId,
      message: 'Order placed successfully! Thank you for your purchase.'
    });
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to process order. Please try again later.'
    });
  }
});

module.exports = router;