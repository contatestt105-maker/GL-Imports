// Variáveis Globais
let products = [];
let categories = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentProduct = null;

// Elementos DOM
const menuBtn = document.getElementById('menuBtn');
const closeMenuBtn = document.getElementById('closeMenuBtn');
const menuOverlay = document.getElementById('menuOverlay');
const sideMenu = document.getElementById('sideMenu');
const cartBtn = document.getElementById('cartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer = document.getElementById('cartDrawer');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const productsGrid = document.getElementById('productsGrid');
const categoryFilters = document.getElementById('categoryFilters');
const searchInput = document.getElementById('searchInput');
const productModal = document.getElementById('productModal');
const productModalOverlay = document.getElementById('productModalOverlay');
const closeProductModal = document.getElementById('closeProductModal');
const modalAddToCart = document.getElementById('modalAddToCart');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
const checkoutForm = document.getElementById('checkoutForm');
const deliveryType = document.getElementById('deliveryType');
const addressFields = document.getElementById('addressFields');

// Menu Lateral
menuBtn.addEventListener('click', () => {
    sideMenu.classList.add('active');
    menuOverlay.classList.add('active');
});

closeMenuBtn.addEventListener('click', () => {
    sideMenu.classList.remove('active');
    menuOverlay.classList.remove('active');
});

menuOverlay.addEventListener('click', () => {
    sideMenu.classList.remove('active');
    menuOverlay.classList.remove('active');
});

// Carrinho Lateral
cartBtn.addEventListener('click', () => {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    renderCart();
});

closeCartBtn.addEventListener('click', () => {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
});

cartOverlay.addEventListener('click', () => {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
});

// Modal de Produto
closeProductModal.addEventListener('click', () => {
    productModal.classList.remove('active');
    productModalOverlay.classList.remove('active');
});

productModalOverlay.addEventListener('click', () => {
    productModal.classList.remove('active');
    productModalOverlay.classList.remove('active');
});

// Modal de Checkout
closeCheckoutBtn.addEventListener('click', () => {
    checkoutModal.classList.remove('active');
});

checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    checkoutModal.classList.add('active');
});

deliveryType.addEventListener('change', (e) => {
    if (e.target.value === 'delivery') {
        addressFields.style.display = 'block';
        addressFields.querySelectorAll('input').forEach(input => {
            if (!input.id.includes('Reference')) {
                input.required = true;
            }
        });
    } else {
        addressFields.style.display = 'none';
        addressFields.querySelectorAll('input').forEach(input => {
            input.required = false;
        });
    }
});

// Máscaras
document.getElementById('customerPhone').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length <= 11) {
        value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
        value = value.replace(/(\d)(\d{4})$/, '$1-$2');
    }
    e.target.value = value;
});

document.getElementById('customerCep').addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length <= 8) {
        value = value.replace(/^(\d{5})(\d)/, '$1-$2');
    }
    e.target.value = value;
});

// Carregar Categorias
async function loadCategories() {
    try {
        const snapshot = await db.collection('categories').get();
        categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderCategoryFilters();
    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
    }
}

// Renderizar Filtros de Categoria
function renderCategoryFilters() {
    categoryFilters.innerHTML = `
        <button class="filter-btn active" data-category="all">
            <i class="fas fa-th"></i> Todos
        </button>
    `;
    
    categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.dataset.category = cat.id;
        btn.innerHTML = `<i class="fas fa-tag"></i> ${cat.name}`;
        btn.addEventListener('click', () => filterByCategory(cat.id));
        categoryFilters.appendChild(btn);
    });
    
    document.querySelector('.filter-btn[data-category="all"]').addEventListener('click', () => filterByCategory('all'));
}

// Filtrar por Categoria
function filterByCategory(categoryId) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-category="${categoryId}"]`).classList.add('active');
    
    if (categoryId === 'all') {
        renderProducts(products);
    } else {
        const filtered = products.filter(p => p.categoryId === categoryId);
        renderProducts(filtered);
    }
}

// Buscar Produtos
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
    );
    renderProducts(filtered);
});

// Carregar Produtos
async function loadProducts() {
    try {
        db.collection('products').onSnapshot(snapshot => {
            products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            renderProducts(products);
        });
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
    }
}

// Renderizar Produtos
function renderProducts(productsToRender) {
    if (productsToRender.length === 0) {
        productsGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--cinza); padding: 40px;">Nenhum produto encontrado</p>';
        return;
    }
    
    productsGrid.innerHTML = productsToRender.map(product => {
        const stockClass = product.stock === 0 ? 'out' : product.stock <= 3 ? 'critical' : product.stock <= 10 ? 'low' : 'available';
        const stockText = product.stock === 0 ? 'Esgotado' : product.stock <= 3 ? `Últimas ${product.stock} unidades` : product.stock <= 10 ? `${product.stock} em estoque` : 'Disponível';
        
        return `
            <div class="product-card" onclick="openProductModal('${product.id}')">
                <img src="${product.imageUrl || 'logo.png'}" alt="${product.name}" class="product-image">
                <div class="product-details">
                    <span class="product-category-badge">${getCategoryName(product.categoryId)}</span>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">R$ ${parseFloat(product.price).toFixed(2).replace('.', ',')}</div>
                    <span class="product-stock ${stockClass}">${stockText}</span>
                    <button class="btn-view-product" ${product.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-eye"></i> Ver Produto
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Obter Nome da Categoria
function getCategoryName(categoryId) {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Sem Categoria';
}

// Abrir Modal de Produto
function openProductModal(productId) {
    currentProduct = products.find(p => p.id === productId);
    if (!currentProduct || currentProduct.stock === 0) return;
    
    document.getElementById('modalProductImage').src = currentProduct.imageUrl || 'logo.png';
    document.getElementById('modalProductCategory').textContent = getCategoryName(currentProduct.categoryId);
    document.getElementById('modalProductName').textContent = currentProduct.name;
    document.getElementById('modalProductDescription').textContent = currentProduct.description;
    document.getElementById('modalProductPrice').textContent = `R$ ${parseFloat(currentProduct.price).toFixed(2).replace('.', ',')}`;
    
    const stockClass = currentProduct.stock <= 3 ? 'critical' : currentProduct.stock <= 10 ? 'low' : 'available';
    const stockText = currentProduct.stock <= 3 ? `Últimas ${currentProduct.stock} unidades` : currentProduct.stock <= 10 ? `${currentProduct.stock} em estoque` : 'Disponível';
    document.getElementById('modalProductStock').className = `product-stock ${stockClass}`;
    document.getElementById('modalProductStock').textContent = stockText;
    
    productModal.classList.add('active');
    productModalOverlay.classList.add('active');
}

// Adicionar ao Carrinho
modalAddToCart.addEventListener('click', () => {
    if (!currentProduct) return;
    
    const existingItem = cart.find(item => item.id === currentProduct.id);
    
    if (existingItem) {
        if (existingItem.quantity < currentProduct.stock) {
            existingItem.quantity++;
        } else {
            alert('Estoque insuficiente!');
            return;
        }
    } else {
        cart.push({
            id: currentProduct.id,
            name: currentProduct.name,
            price: currentProduct.price,
            imageUrl: currentProduct.imageUrl,
            quantity: 1,
            stock: currentProduct.stock
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    productModal.classList.remove('active');
    productModalOverlay.classList.remove('active');
    
    // Feedback visual
    cartBtn.style.transform = 'scale(1.2)';
    setTimeout(() => cartBtn.style.transform = 'scale(1)', 300);
});

// Renderizar Carrinho
function renderCart() {
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        cartTotal.textContent = 'R$ 0,00';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.imageUrl || 'logo.png'}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">R$ ${parseFloat(item.price).toFixed(2).replace('.', ',')}</div>
                <div class="cart-item-controls">
                    <button class="cart-item-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                    <span class="cart-item-quantity">${item.quantity}</span>
                    <button class="cart-item-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// Atualizar Quantidade
function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    if (item.quantity > item.stock) {
        alert('Estoque insuficiente!');
        item.quantity = item.stock;
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

// Remover do Carrinho
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

// Atualizar Contador do Carrinho
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
}

// Enviar Pedido
checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    const delivery = deliveryType.value;
    const payment = document.getElementById('paymentMethod').value;
    const notes = document.getElementById('customerNotes').value;
    
    let message = `🛍️ *NOVO PEDIDO - GL IMPORTS*\n\n`;
    message += `👤 *Cliente:* ${name}\n`;
    message += `📱 *WhatsApp:* ${phone}\n`;
    message += `🚚 *Entrega:* ${delivery === 'delivery' ? 'Entrega' : 'Retirada na Loja'}\n\n`;
    
    if (delivery === 'delivery') {
        const address = document.getElementById('customerAddress').value;
        const number = document.getElementById('customerNumber').value;
        const cep = document.getElementById('customerCep').value;
        const neighborhood = document.getElementById('customerNeighborhood').value;
        const reference = document.getElementById('customerReference').value;
        
        message += `📍 *Endereço:*\n`;
        message += `${address}, ${number}\n`;
        message += `Bairro: ${neighborhood}\n`;
        message += `CEP: ${cep}\n`;
        if (reference) message += `Referência: ${reference}\n`;
        message += `\n`;
    }
    
    message += `💳 *Pagamento:* ${payment.toUpperCase()}\n\n`;
    message += `📦 *Produtos:*\n`;
    
    cart.forEach(item => {
        message += `• ${item.quantity}x ${item.name} - R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}\n`;
    });
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    message += `\n💰 *Total: R$ ${total.toFixed(2).replace('.', ',')}*\n`;
    
    if (notes) {
        message += `\n📝 *Observações:* ${notes}`;
    }
    
    const whatsappUrl = `https://wa.me/5588921684808?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    // Limpar carrinho
    cart = [];
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    checkoutModal.classList.remove('active');
    checkoutForm.reset();
    alert('Pedido enviado! Você será redirecionado para o WhatsApp.');
});

// Inicializar
loadCategories();
loadProducts();
updateCartCount();
