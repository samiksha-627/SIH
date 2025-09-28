const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, isSupervisorOrAdmin } = require('../middleware/authMiddleware');

// --- Public Route for QR Code Scan ---
// @route   GET api/products/:uniqueId
// @desc    Get a single product's details by its unique ID
// @access  Public
router.get('/:uniqueId', productController.getProductByUniqueId);


// --- Protected Routes (Require Login) ---

// @route   POST api/products
// @desc    Create a new product
// @access  Private (Supervisor or Admin)
router.post('/', verifyToken, isSupervisorOrAdmin, productController.createProduct);

// @route   GET api/products
// @desc    Get all products with pagination and search
// @access  Private (Supervisor or Admin)
router.get('/', verifyToken, isSupervisorOrAdmin, productController.getAllProducts);

// @route   PUT api/products/:id
// @desc    Update a product by its primary key (id)
// @access  Private (Supervisor or Admin)
router.put('/:id', verifyToken, isSupervisorOrAdmin, productController.updateProduct);

// @route   DELETE api/products/:id
// @desc    Delete a product by its primary key (id)
// @access  Private (Admin only)
router.delete('/:id', verifyToken, isSupervisorOrAdmin, productController.deleteProduct);

// @route   POST api/products/:id/maintenance
// @desc    Add a maintenance log to a product
// @access  Private (Supervisor or Admin)
router.post('/:id/maintenance', verifyToken, isSupervisorOrAdmin, productController.addMaintenanceLog);

module.exports = router;