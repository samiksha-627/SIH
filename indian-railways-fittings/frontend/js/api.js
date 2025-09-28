const API_BASE_URL = 'http://localhost:3000/api';

async function request(endpoint, method = 'GET', body = null) {
    const headers = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('token');
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        method,
        headers,
    };

    if (body) {
        config.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'An API error occurred');
        }
        if (response.status === 204) { // No Content
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

// --- Auth API ---
const api = {
    login: (username, password) => request('/auth/login', 'POST', { username, password }),
    
    // --- Product API ---
    getProducts: (search = '') => request(`/products?search=${search}`),
    getProductByUniqueId: (uid) => request(`/products/${uid}`),
    createProduct: (productData) => request('/products', 'POST', productData),
    updateProduct: (id, productData) => request(`/products/${id}`, 'PUT', productData),
    deleteProduct: (id) => request(`/products/${id}`, 'DELETE'),
};
