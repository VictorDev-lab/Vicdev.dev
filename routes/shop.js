const express = require("express");
const router = express.Router();
const db = require("../db");
const fs = require("fs");
const path = require("path");


/* ------------------------
   SHOP PAGE
-------------------------*/

router.get("/shop", async (req, res) => {

  try {

    const [products] = await db.query("SELECT * FROM products");

    res.render("shop", {
      title: "Keyboard Shop",
      products,
      layout: "shop-layout"
    });

  } catch (err) {

    console.error(err);
    res.status(500).send("Database error");

  }

});


/* ------------------------
   PRODUCT PAGE
-------------------------*/

router.get("/product/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM products WHERE id = ?",
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).render("shop", {
        title: "Product Not Found",
        products: [],
        layout: "shop-layout"
      });
    }

    res.render("product", {
      title: rows[0].name,
      product: rows[0],
      layout: "shop-layout"
    });
  } catch (err) {
    console.error("Product fetch error:", err);
    res.status(500).send("Database error");
  }
});


/* ------------------------
   ADMIN ADD PRODUCT
-------------------------*/

// Validation helper
function validateProduct(data) {
  const errors = [];

  // Validate name
  if (!data.name || typeof data.name !== 'string') {
    errors.push('Product name is required');
  } else if (data.name.trim().length < 3) {
    errors.push('Product name must be at least 3 characters');
  } else if (data.name.trim().length > 100) {
    errors.push('Product name must be less than 100 characters');
  }

  // Validate price
  if (!data.price || isNaN(parseFloat(data.price))) {
    errors.push('Valid price is required');
  } else if (parseFloat(data.price) <= 0) {
    errors.push('Price must be greater than 0');
  } else if (parseFloat(data.price) > 99999) {
    errors.push('Price is too high');
  }

  // Validate type
  if (!data.type || typeof data.type !== 'string' || data.type.trim().length === 0) {
    errors.push('Keyboard type is required (e.g., Mechanical, Membrane)');
  } else if (data.type.trim().length > 50) {
    errors.push('Type must be less than 50 characters');
  }

  // Validate description
  if (!data.description || typeof data.description !== 'string') {
    errors.push('Product description is required');
  } else if (data.description.trim().length < 10) {
    errors.push('Description must be at least 10 characters');
  } else if (data.description.trim().length > 1000) {
    errors.push('Description must be less than 1000 characters');
  }

  // Validate sound profile
  if (!data.sound_profile || typeof data.sound_profile !== 'string' || data.sound_profile.trim().length === 0) {
    errors.push('Sound profile is required (e.g., Quiet, Clicky)');
  } else if (data.sound_profile.trim().length > 50) {
    errors.push('Sound profile must be less than 50 characters');
  }

  // Validate layout support
  if (!data.layout_support || typeof data.layout_support !== 'string' || data.layout_support.trim().length === 0) {
    errors.push('Layout support is required (e.g., 60%, 75%, Full Size)');
  } else if (data.layout_support.trim().length > 50) {
    errors.push('Layout support must be less than 50 characters');
  }

  return errors;
}

function validateImageFile(file) {
  const errors = [];
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

  if (file) {
    // Check file size
    if (file.size > maxSize) {
      errors.push('Image file size must be less than 5MB');
    }

    // Check file extension
    const ext = path.extname(file.name).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      errors.push('Image must be JPG, PNG, WebP, or GIF format');
    }

    // Check MIME type
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedMimes.includes(file.mimetype)) {
      errors.push('Invalid image file type');
    }
  }

  return errors;
}

router.get("/admin/add-product", (req, res) => {
  res.render("add-product", {
    title: "Add Product",
    success: req.query.success === "1",
    layout: "shop-layout"
  });
});

router.post("/admin/add-product", async (req, res) => {
  try {
    const {
      name,
      type,
      price,
      description,
      sound_profile,
      layout_support
    } = req.body;

    // Validate input data
    const validationErrors = validateProduct({
      name,
      type,
      price,
      description,
      sound_profile,
      layout_support
    });

    // Validate image if provided
    let imageValidationErrors = [];
    if (req.files && req.files.image) {
      imageValidationErrors = validateImageFile(req.files.image);
    }

    const allErrors = [...validationErrors, ...imageValidationErrors];
    if (allErrors.length > 0) {
      return res.status(400).render("add-product", {
        title: "Add Product",
        error: allErrors.join('; '),
        formData: req.body,
        layout: "shop-layout"
      });
    }

    // Process uploaded image if present
    let imageUrl = null;
    if (req.files && req.files.image) {
      const image = req.files.image;
      const imagesDir = path.join(__dirname, "../public/images");
      if (!fs.existsSync(imagesDir)) {
        fs.mkdirSync(imagesDir, { recursive: true });
      }
      const filename = `${Date.now()}-${image.name.replace(/[^a-z0-9\.\-]/gi, "_")}`;
      const savePath = path.join(imagesDir, filename);
      await image.mv(savePath);
      imageUrl = `/images/${filename}`;
    } else if (req.body.image_url) {
      imageUrl = req.body.image_url;
    }

    // Insert product with trimmed data
    const [result] = await db.query(
      `INSERT INTO products
      (name, type, price, description, sound_profile, layout_support, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        type.trim(),
        parseFloat(price),
        description.trim(),
        sound_profile.trim(),
        layout_support.trim(),
        imageUrl
      ]
    );

    console.log(`Product #${result.insertId} created successfully: ${name}`);
    res.redirect("/admin/add-product?success=1");

  } catch (err) {
    console.error('Add product error:', err);
    res.status(500).render("add-product", {
      title: "Add Product",
      error: "Database error. Please try again.",
      formData: req.body,
      layout: "shop-layout"
    });
  }
});


module.exports = router;