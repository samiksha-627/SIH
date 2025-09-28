document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.includes('dashboard.html')) {
        initDashboard();
    } else if (path.includes('product.html')) {
        initProductPage();
    }
});

// --- Dashboard Page Logic ---
async function initDashboard() {
    const tableBody = document.getElementById('product-table-body');
    const searchInput = document.getElementById('search-input');
    const loadingIndicator = document.getElementById('loading-indicator');

    async function loadProducts(searchTerm = '') {
        loadingIndicator.classList.remove('hidden');
        tableBody.innerHTML = '';
        try {
            const data = await api.getProducts(searchTerm);
            renderProductTable(data.products);
        } catch (error) {
            tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-red-500 p-4">Error loading products: ${error.message}</td></tr>`;
        } finally {
            loadingIndicator.classList.add('hidden');
        }
    }

    function renderProductTable(products) {
        if (products.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="text-center p-4">No products found.</td></tr>';
            return;
        }
        
        products.forEach(p => {
            const row = `
                <tr class="border-b">
                    <td class="py-2 px-4">${p.name}</td>
                    <td class="py-2 px-4 font-mono">${p.unique_id}</td>
                    <td class="py-2 px-4">${p.supplier}</td>
                    <td class="py-2 px-4 text-center">
                        <span class="px-2 py-1 text-xs font-semibold rounded-full ${p.is_installed ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}">
                            ${p.is_installed ? 'Installed' : 'Not Installed'}
                        </span>
                    </td>
                    <td class="py-2 px-4 text-center">
                        <a href="product.html?uid=${p.unique_id}" class="text-blue-600 hover:underline">View/Edit</a>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    }

    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            loadProducts(e.target.value);
        }
    });

    loadProducts();
}


// --- Product Page Logic ---
async function initProductPage() {
    const params = new URLSearchParams(window.location.search);
    const uniqueId = params.get('uid');
    const isNew = params.get('new');

    const form = document.getElementById('product-form');
    const formButtons = document.getElementById('form-buttons');
    const loadingIndicator = document.getElementById('loading-indicator');
    const productContent = document.getElementById('product-content');
    const pageTitle = document.getElementById('page-title');
    const installedCheckbox = document.getElementById('is_installed');
    const installationFields = document.getElementById('installation-fields');
    
    const user = JSON.parse(localStorage.getItem('user'));
    const isSupervisor = user && (user.role === 'supervisor' || user.role === 'admin');
    
    installedCheckbox.addEventListener('change', () => {
        installationFields.classList.toggle('hidden', !installedCheckbox.checked);
    });
    
    if (isNew) {
        pageTitle.textContent = 'Create New Product';
        setupFormForCreate();
        loadingIndicator.classList.add('hidden');
        productContent.classList.remove('hidden');
    } else if (uniqueId) {
        try {
            const product = await api.getProductByUniqueId(uniqueId);
            populateForm(product);
            setupFormForViewEdit(product, isSupervisor);
        } catch (error) {
            productContent.innerHTML = `<p class="text-red-500 text-center">${error.message}</p>`;
        } finally {
            loadingIndicator.classList.add('hidden');
            productContent.classList.remove('hidden');
        }
    }

    function populateForm(product) {
        document.getElementById('name').value = product.name;
        document.getElementById('unique_id').value = product.unique_id;
        document.getElementById('supplier').value = product.supplier;
        document.getElementById('railway_region').value = product.railway_region;
        document.getElementById('lot_number').value = product.lot_number;
        document.getElementById('is_installed').checked = product.is_installed;
        document.getElementById('nearest_station').value = product.nearest_station || '';
        document.getElementById('combination_number').value = product.combination_number || '';
        
        document.getElementById('qr-code-img').src = product.qr_code_url;
        document.getElementById('qr-unique-id').textContent = product.unique_id;

        const statusIndicator = document.getElementById('status-indicator');
        const statusText = document.getElementById('status-text');
        statusIndicator.className = `w-4 h-4 rounded-full ${product.is_installed ? 'bg-green-500' : 'bg-red-500'}`;
        statusText.textContent = product.is_installed ? 'Installed' : 'Not Installed';
        document.getElementById('last-updated').textContent = new Date(product.updated_at).toLocaleString();

        if (product.is_installed) {
            installationFields.classList.remove('hidden');
        }
    }

    function setupFormForCreate() {
        formButtons.innerHTML = `<button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">Create Product</button>`;
        form.addEventListener('submit', handleCreate);
    }

    function setupFormForViewEdit(product, canEdit) {
        if (canEdit) {
            formButtons.innerHTML = `<button type="submit" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg">Save Changes</button>`;
            form.addEventListener('submit', (e) => handleUpdate(e, product.id));
        } else {
            // Read-only mode for public view
            Array.from(form.elements).forEach(el => el.disabled = true);
        }
    }

    async function handleCreate(e) {
        e.preventDefault();
        const productData = getFormData();
        try {
            await api.createProduct(productData);
            alert('Product created successfully!');
            window.location.href = 'dashboard.html';
        } catch (error) {
            alert(`Error creating product: ${error.message}`);
        }
    }

    async function handleUpdate(e, productId) {
        e.preventDefault();
        const productData = getFormData();
        try {
            await api.updateProduct(productId, productData);
            alert('Product updated successfully!');
            window.location.href = 'dashboard.html';
        } catch (error) {
            alert(`Error updating product: ${error.message}`);
        }
    }
    
    function getFormData() {
        return {
            name: document.getElementById('name').value,
            unique_id: document.getElementById('unique_id').value,
            supplier: document.getElementById('supplier').value,
            railway_region: document.getElementById('railway_region').value,
            lot_number: document.getElementById('lot_number').value,
            is_installed: document.getElementById('is_installed').checked,
            nearest_station: document.getElementById('nearest_station').value,
            combination_number: document.getElementById('combination_number').value,
        };
    }
}