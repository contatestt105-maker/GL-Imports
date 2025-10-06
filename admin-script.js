const ADMIN_USER = 'gabriellalojavz45';
const ADMIN_PASS = '9237gabriellasite';
let products = [];
let categories = [];
let currentEditId = null;

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;
    if (user === ADMIN_USER && pass === ADMIN_PASS) {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'flex';
        loadData();
    } else {
        alert('Usuário ou senha incorretos!');
    }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    location.reload();
});

document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('adminMenu').classList.toggle('active');
});

document.querySelectorAll('.menu-list a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = e.currentTarget.dataset.page;
        document.querySelectorAll('.menu-list a').forEach(a => a.classList.remove('active'));
        e.currentTarget.classList.add('active');
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
        document.getElementById(page + 'Page').classList.add('active');
        document.getElementById('pageTitle').textContent = e.currentTarget.textContent.trim();
        document.getElementById('adminMenu').classList.remove('active');
    });
});

document.getElementById('addProductBtn').addEventListener('click', () => {
    currentEditId = null;
    document.getElementById('productModalTitle').textContent = 'Novo Produto';
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('imagePreview').innerHTML = '';
    loadCategoriesSelect();
    document.getElementById('productModal').classList.add('active');
});

document.getElementById('addCategoryBtn').addEventListener('click', () => {
    currentEditId = null;
    document.getElementById('categoryModalTitle').textContent = 'Nova Categoria';
    document.getElementById('categoryForm').reset();
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryModal').classList.add('active');
});

document.getElementById('productImage').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('imagePreview').innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    try {
        const id = document.getElementById('productId').value;
        const name = document.getElementById('productName').value;
        const description = document.getElementById('productDescription').value;
        const price = parseFloat(document.getElementById('productPrice').value);
        const stock = parseInt(document.getElementById('productStock').value);
        const categoryId = document.getElementById('productCategory').value;
        const imageFile = document.getElementById('productImage').files[0];
        
        if (!name || !description || !price || !stock || !categoryId) {
            alert('Preencha todos os campos obrigatórios!');
            return;
        }
        
        let imageUrl = 'logo.png';
        
        if (imageFile) {
            // Converter imagem para Base64
            imageUrl = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.readAsDataURL(imageFile);
            });
        } else if (id) {
            const product = products.find(p => p.id === id);
            imageUrl = product ? product.imageUrl : 'logo.png';
        }
        
        const data = { name, description, price, stock, categoryId, imageUrl };
        
        if (id) {
            await db.collection('products').doc(id).update(data);
            alert('Produto atualizado com sucesso!');
        } else {
            await db.collection('products').add(data);
            alert('Produto cadastrado com sucesso!');
        }
        
        closeModal('productModal');
        document.getElementById('productForm').reset();
        loadProducts();
    } catch (error) {
        console.error('Erro ao salvar produto:', error);
        alert('Erro ao salvar produto: ' + error.message);
    }
});

document.getElementById('categoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value;
    
    if (id) {
        await db.collection('categories').doc(id).update({ name });
    } else {
        await db.collection('categories').add({ name });
    }
    
    closeModal('categoryModal');
    loadCategories();
});

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function loadData() {
    loadProducts();
    loadCategories();
}

async function loadProducts() {
    db.collection('products').onSnapshot(snapshot => {
        products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderProducts();
        updateStats();
    });
}

async function loadCategories() {
    db.collection('categories').onSnapshot(snapshot => {
        categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderCategories();
        updateStats();
    });
}

function loadCategoriesSelect() {
    const select = document.getElementById('productCategory');
    select.innerHTML = '<option value="">Selecione...</option>';
    categories.forEach(cat => {
        select.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

function renderProducts() {
    const list = document.getElementById('productsList');
    if (products.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--cinza-escuro); padding: 20px;">Nenhum produto cadastrado</p>';
        return;
    }
    list.innerHTML = products.map(p => `
        <div class="product-item">
            <img src="${p.imageUrl || 'logo.png'}" class="product-image">
            <div class="product-info">
                <div class="product-name">${p.name}</div>
                <div class="product-price">R$ ${p.price.toFixed(2).replace('.', ',')}</div>
                <div class="product-stock">Estoque: ${p.stock}</div>
                <div class="product-actions">
                    <button class="btn-edit" onclick="editProduct('${p.id}')">Editar</button>
                    <button class="btn-delete" onclick="deleteProduct('${p.id}')">Excluir</button>
                </div>
            </div>
        </div>
    `).join('');
}

function renderCategories() {
    const list = document.getElementById('categoriesList');
    if (categories.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--cinza-escuro); padding: 20px;">Nenhuma categoria cadastrada</p>';
        return;
    }
    list.innerHTML = categories.map(c => `
        <div class="category-item">
            <span class="category-name">${c.name}</span>
            <div style="display: flex; gap: 8px;">
                <button class="btn-edit" onclick="editCategory('${c.id}')">Editar</button>
                <button class="btn-delete" onclick="deleteCategory('${c.id}')">Excluir</button>
            </div>
        </div>
    `).join('');
}

function updateStats() {
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('totalCategories').textContent = categories.length;
    document.getElementById('lowStock').textContent = products.filter(p => p.stock <= 10).length;
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('productModalTitle').textContent = 'Editar Produto';
    document.getElementById('productId').value = id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    loadCategoriesSelect();
    document.getElementById('productCategory').value = product.categoryId;
    if (product.imageUrl) {
        document.getElementById('imagePreview').innerHTML = `<img src="${product.imageUrl}" alt="Preview">`;
    }
    document.getElementById('productModal').classList.add('active');
}

function editCategory(id) {
    const category = categories.find(c => c.id === id);
    if (!category) return;
    
    document.getElementById('categoryModalTitle').textContent = 'Editar Categoria';
    document.getElementById('categoryId').value = id;
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categoryModal').classList.add('active');
}

async function deleteProduct(id) {
    if (confirm('Deseja realmente excluir este produto?')) {
        await db.collection('products').doc(id).delete();
    }
}

async function deleteCategory(id) {
    if (confirm('Deseja realmente excluir esta categoria?')) {
        await db.collection('categories').doc(id).delete();
    }
}


// ESTOQUE
function loadStockPage() {
    loadStockCategoryFilter();
    renderStockList('all');
}

function loadStockCategoryFilter() {
    const select = document.getElementById('stockCategoryFilter');
    select.innerHTML = '<option value="all">Todas as Categorias</option>';
    categories.forEach(cat => {
        select.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });
}

document.getElementById('stockCategoryFilter').addEventListener('change', (e) => {
    renderStockList(e.target.value);
});

function renderStockList(categoryFilter) {
    const list = document.getElementById('stockList');
    let filteredProducts = products;
    
    if (categoryFilter !== 'all') {
        filteredProducts = products.filter(p => p.categoryId === categoryFilter);
    }
    
    if (filteredProducts.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--cinza-escuro); padding: 20px;">Nenhum produto encontrado</p>';
        return;
    }
    
    list.innerHTML = filteredProducts.map(p => {
        const categoryName = categories.find(c => c.id === p.categoryId)?.name || 'Sem Categoria';
        const stockClass = p.stock === 0 ? 'out' : p.stock <= 3 ? 'critical' : p.stock <= 10 ? 'low' : 'ok';
        const stockColor = p.stock === 0 ? '#ef4444' : p.stock <= 3 ? '#f59e0b' : p.stock <= 10 ? '#f59e0b' : '#10b981';
        
        return `
            <div class="product-item">
                <img src="${p.imageUrl || 'logo.png'}" class="product-image">
                <div class="product-info">
                    <div class="product-name">${p.name}</div>
                    <div style="font-size: 0.85rem; color: var(--cinza); margin-bottom: 4px;">${categoryName}</div>
                    <div style="font-size: 1rem; font-weight: 700; color: ${stockColor};">Estoque: ${p.stock}</div>
                    <div class="product-actions">
                        <button class="btn-edit" onclick="openStockModal('${p.id}')" style="width: 100%;">Editar Estoque</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function openStockModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('stockProductId').value = product.id;
    document.getElementById('stockProductName').value = product.name;
    document.getElementById('stockCurrentValue').value = product.stock;
    document.getElementById('stockNewValue').value = product.stock;
    document.getElementById('stockModal').classList.add('active');
}

document.getElementById('stockForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    try {
        const productId = document.getElementById('stockProductId').value;
        const newStock = parseInt(document.getElementById('stockNewValue').value);
        
        if (newStock < 0) {
            alert('O estoque não pode ser negativo!');
            return;
        }
        
        await db.collection('products').doc(productId).update({ stock: newStock });
        
        alert('Estoque atualizado com sucesso!');
        closeModal('stockModal');
        document.getElementById('stockForm').reset();
        
        // Atualizar a lista
        const categoryFilter = document.getElementById('stockCategoryFilter').value;
        renderStockList(categoryFilter);
    } catch (error) {
        console.error('Erro ao atualizar estoque:', error);
        alert('Erro ao atualizar estoque: ' + error.message);
    }
});

// Atualizar quando mudar de página para Estoque
document.querySelectorAll('.menu-list a').forEach(link => {
    link.addEventListener('click', (e) => {
        const page = e.currentTarget.dataset.page;
        if (page === 'stock') {
            setTimeout(() => loadStockPage(), 100);
        }
    });
});
