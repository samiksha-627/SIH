const db = require('../db/db');
const qrService = require('../services/qrService');

// Create a new product
exports.createProduct = async (req, res) => {
    const { name, unique_id, supplier, railway_region, lot_number, is_installed, nearest_station, combination_number } = req.body;

    try {
        const result = await db.query(
            `INSERT INTO products (name, unique_id, supplier, railway_region, lot_number, is_installed, nearest_station, combination_number)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [name, unique_id, supplier, railway_region, lot_number, is_installed, nearest_station, combination_number]
        );
        const newProduct = result.rows[0];
        res.status(201).json(newProduct);
    } catch (error) {
        console.error(error);
        if (error.code === '23505') {
            return res.status(400).json({ message: 'A product with this Unique ID already exists.' });
        }
        res.status(500).json({ message: 'Server error while creating product.' });
    }
};

// Get a single product by its unique_id (for QR scan)
exports.getProductByUniqueId = async (req, res) => {
    try {
        const { uniqueId } = req.params;
        const productResult = await db.query('SELECT * FROM products WHERE unique_id = $1', [uniqueId]);

        if (productResult.rows.length === 0) {
            return res.status(404).json({ message: 'Product not found.' });
        }
        
        const product = productResult.rows[0];
        
        const maintenanceLogsResult = await db.query(
            'SELECT * FROM maintenance_logs WHERE product_id = $1 ORDER BY maintenance_date DESC',
            [product.id]
        );
        
        const qrCodeDataUrl = await qrService.generateQrCodeDataUrl(`${process.env.FRONTEND_URL || 'http://localhost:5500/frontend'}/product.html?uid=${product.unique_id}`);

        res.json({
            ...product,
            maintenance_logs: maintenanceLogsResult.rows,
            qr_code_url: qrCodeDataUrl
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while fetching product.' });
    }
};

// Get all products with search and pagination
exports.getAllProducts = async (req, res) => {
    try {
        const { search = '', page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        const productsResult = await db.query(
            `SELECT * FROM products 
             WHERE name ILIKE $1 OR unique_id ILIKE $1 OR supplier ILIKE $1
             ORDER BY updated_at DESC
             LIMIT $2 OFFSET $3`,
            [`%${search}%`, limit, offset]
        );
        
        const totalResult = await db.query(
            'SELECT COUNT(*) FROM products WHERE name ILIKE $1 OR unique_id ILIKE $1 OR supplier ILIKE $1',
            [`%${search}%`]
        );

        res.json({
            products: productsResult.rows,
            total: parseInt(totalResult.rows[0].count, 10),
            page: parseInt(page, 10),
            limit: parseInt(limit, 10)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while fetching products.' });
    }
};

// Update a product
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, unique_id, supplier, railway_region, lot_number, is_installed, nearest_station, combination_number } = req.body;
        
        const result = await db.query(
            `UPDATE products SET name = $1, unique_id = $2, supplier = $3, railway_region = $4, lot_number = $5, is_installed = $6, nearest_station = $7, combination_number = $8, updated_at = NOW()
             WHERE id = $9 RETURNING *`,
            [name, unique_id, supplier, railway_region, lot_number, is_installed, nearest_station, combination_number, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Product not found.' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while updating product.' });
    }
};


// Delete a product
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Product not found.' });
        }
        res.json({ message: 'Product deleted successfully.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while deleting product.' });
    }
};

// Add a maintenance log
exports.addMaintenanceLog = async (req, res) => {
    try {
        const { id } = req.params; // This is product_id
        const { supervisor_name, maintenance_date, comment } = req.body;
        
        const result = await db.query(
            'INSERT INTO maintenance_logs (product_id, supervisor_name, maintenance_date, comment) VALUES ($1, $2, $3, $4) RETURNING *',
            [id, supervisor_name, maintenance_date, comment]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error while adding maintenance log.' });
    }
};
