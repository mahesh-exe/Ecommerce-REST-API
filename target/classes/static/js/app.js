/* ======================================
   ShopNova – E-Commerce App Logic
   app.js
====================================== */

const API_BASE = 'http://localhost:8080';

// ===== STATE =====
let cart = [];
let products = [];

// ===== DOM REFS =====
const productGrid         = document.getElementById('product-grid');
const cartSidebar         = document.getElementById('cart-sidebar');
const cartOverlay         = document.getElementById('cart-overlay');
const cartItemsContainer  = document.getElementById('cart-items');
const cartEmptyMsg        = document.getElementById('cart-empty-msg');
const cartCount           = document.getElementById('cart-count');
const cartTotal           = document.getElementById('cart-total');
const cartFooter          = document.getElementById('cart-footer');
const checkoutBtn         = document.getElementById('checkout-btn');
const emptyState          = document.getElementById('empty-state');
const apiStatus           = document.getElementById('api-status');
const productCountLabel   = document.getElementById('product-count-label');
const toastContainer      = document.getElementById('toast-container');

// Modal
const addProductOverlay   = document.getElementById('add-product-overlay');
const addProductForm      = document.getElementById('add-product-form');
const modalCloseBtn       = document.getElementById('modal-close-btn');
const fabAddProduct       = document.getElementById('fab-add-product');

// ===== EMOJI POOL for product icons =====
const PRODUCT_EMOJIS = ['📦', '🎮', '👟', '📱', '💻', '🎧', '⌚', '📷', '🖥️', '🛒', '🎒', '🔑', '💡', '🎁', '🧴', '🪑'];
function getEmoji(name) {
  let hash = 0;
  for (let c of name) hash = (hash << 5) - hash + c.charCodeAt(0);
  return PRODUCT_EMOJIS[Math.abs(hash) % PRODUCT_EMOJIS.length];
}

// ===========================
//  API HELPERS
// ===========================

async function apiFetch(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try {
      const err = await response.json();
      errMsg = err.message || err.error || errMsg;
    } catch (_) {}
    throw new Error(errMsg);
  }
  // 204 no content
  if (response.status === 204) return null;
  return response.json();
}

// ===========================
//  LOAD PRODUCTS
// ===========================

async function loadProducts() {
  // Show skeleton
  productGrid.innerHTML = Array(6).fill('<div class="product-card skeleton"></div>').join('');
  emptyState.classList.add('hidden');
  productCountLabel.textContent = 'Loading products...';

  try {
    products = await apiFetch('/products');
    setApiStatus(true);

    if (!products || products.length === 0) {
      productGrid.innerHTML = '';
      emptyState.classList.remove('hidden');
      productCountLabel.textContent = '0 products';
      return;
    }

    productCountLabel.textContent = `${products.length} product${products.length !== 1 ? 's' : ''} available`;
    renderProducts(products);
  } catch (err) {
    setApiStatus(false);
    productGrid.innerHTML = '';
    emptyState.classList.remove('hidden');
    productCountLabel.textContent = 'Could not load products';
    showToast('Connection Error', `Could not reach API: ${err.message}`, 'error');
  }
}

function renderProducts(list) {
  productGrid.innerHTML = '';
  list.forEach((product, i) => {
    const card = createProductCard(product, i);
    productGrid.appendChild(card);
  });
}

function createProductCard(product, index) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.style.animationDelay = `${index * 0.07}s`;

  const inStock = product.stockQuantity > 0;
  const emoji = getEmoji(product.productName);
  const price = parseFloat(product.price).toFixed(2);

  card.innerHTML = `
    <div class="product-card-icon">${emoji}</div>
    <div class="product-name">${escapeHtml(product.productName)}</div>
    <div class="product-description">Category: <strong>${escapeHtml(product.category || '—')}</strong></div>
    <div class="product-footer">
      <span class="product-price">$${price}</span>
      <span class="product-stock ${inStock ? 'in-stock' : 'out-of-stock'}">
        ${inStock ? `${product.stockQuantity} in stock` : 'Out of stock'}
      </span>
    </div>
    <button class="btn-add-cart" id="add-cart-${product.productId}" ${!inStock ? 'disabled' : ''} data-id="${product.productId}">
      ${inStock ? '🛒 Add to Cart' : '✕ Out of Stock'}
    </button>
  `;

  card.querySelector('.btn-add-cart').addEventListener('click', () => addToCart(product));
  return card;
}

// ===========================
//  CART LOGIC
// ===========================

function addToCart(product) {
  const existing = cart.find(item => item.productId === product.productId);
  if (existing) {
    showToast('Already in Cart', `"${product.productName}" is already in your cart.`, 'info');
    animateCartBtn();
    return;
  }
  cart.push({ ...product });
  renderCart();
  animateCartBtn();
  showToast('Added to Cart', `"${product.productName}" added successfully! 🎉`, 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.productId !== productId);
  renderCart();
}

function renderCart() {
  // Update count badge
  cartCount.textContent = cart.length;
  cartCount.classList.add('bump');
  setTimeout(() => cartCount.classList.remove('bump'), 400);

  // Clear container (keep empty msg)
  Array.from(cartItemsContainer.children).forEach(child => {
    if (child.id !== 'cart-empty-msg') child.remove();
  });

  if (cart.length === 0) {
    cartEmptyMsg.style.display = 'flex';
    cartEmptyMsg.style.flexDirection = 'column';
    cartEmptyMsg.style.alignItems = 'center';
    checkoutBtn.disabled = true;
    cartTotal.textContent = '$0.00';
    return;
  }

  cartEmptyMsg.style.display = 'none';
  checkoutBtn.disabled = false;

  let total = 0;
  cart.forEach(item => {
    total += parseFloat(item.price);
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.setAttribute('data-id', item.productId);
    el.innerHTML = `
      <div class="cart-item-icon">${getEmoji(item.productName)}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${escapeHtml(item.productName)}</div>
        <div class="cart-item-price">$${parseFloat(item.price).toFixed(2)}</div>
      </div>
      <button class="cart-item-remove" aria-label="Remove ${escapeHtml(item.productName)} from cart">✕</button>
    `;
    el.querySelector('.cart-item-remove').addEventListener('click', () => removeFromCart(item.productId));
    cartItemsContainer.appendChild(el);
  });

  cartTotal.textContent = `$${total.toFixed(2)}`;
}

function animateCartBtn() {
  const btn = document.getElementById('cart-toggle-btn');
  btn.style.transform = 'scale(1.25)';
  setTimeout(() => btn.style.transform = '', 300);
}

// ===========================
//  CHECKOUT
// ===========================

async function placeOrder() {
  if (cart.length === 0) return;

  const quantity = parseInt(document.getElementById('order-quantity').value, 10) || 1;
  if (quantity < 1) {
    showToast('Invalid Quantity', 'Please enter a valid quantity (minimum 1).', 'error');
    return;
  }

  checkoutBtn.disabled = true;
  checkoutBtn.innerHTML = '<span>Placing Order...</span>';

  try {
    // Place one order per cart item
    const orderPromises = cart.map(item =>
      apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({ productId: item.productId, quantity }),
      })
    );

    await Promise.all(orderPromises);

    showToast('Order Placed! 🎉', `${cart.length} item(s) ordered successfully.`, 'success');
    cart = [];
    renderCart();
    closeCart();
    await loadProducts(); // Refresh stock
  } catch (err) {
    showToast('Order Failed', err.message, 'error');
  } finally {
    checkoutBtn.disabled = false;
    checkoutBtn.innerHTML = '<span>Place Order</span><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
  }
}

// ===========================
//  ADD PRODUCT
// ===========================

async function handleAddProduct(e) {
  e.preventDefault();

  const productName  = document.getElementById('prod-name').value.trim();
  const category     = document.getElementById('prod-category').value.trim();
  const price        = parseFloat(document.getElementById('prod-price').value);
  const stock        = parseInt(document.getElementById('prod-stock').value, 10);

  if (!productName) { showToast('Validation Error', 'Product name is required.', 'error'); return; }
  if (!category)    { showToast('Validation Error', 'Category is required.', 'error'); return; }
  if (isNaN(price) || price <= 0) { showToast('Validation Error', 'Please enter a valid price greater than 0.', 'error'); return; }
  if (isNaN(stock) || stock < 0) { showToast('Validation Error', 'Please enter a valid stock quantity.', 'error'); return; }

  const submitBtn = document.getElementById('add-product-submit-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Adding...';

  try {
    await apiFetch('/products', {
      method: 'POST',
      body: JSON.stringify({ productName, category, price, stockQuantity: stock }),
    });
    showToast('Product Added!', `"${productName}" has been added to the store.`, 'success');
    addProductForm.reset();
    closeModal();
    await loadProducts();
  } catch (err) {
    showToast('Error Adding Product', err.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Add Product';
  }
}

// ===========================
//  CART OPEN / CLOSE
// ===========================

function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

// ===========================
//  MODAL OPEN / CLOSE
// ===========================

function openModal() {
  addProductOverlay.classList.remove('hidden');
}

function closeModal() {
  addProductOverlay.classList.add('hidden');
}

// ===========================
//  TOAST SYSTEM
// ===========================

function showToast(title, message, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <div class="toast-content">
      <div class="toast-title">${escapeHtml(title)}</div>
      <div class="toast-msg">${escapeHtml(message)}</div>
    </div>
  `;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 4000);
}

// ===========================
//  API STATUS
// ===========================

function setApiStatus(online) {
  apiStatus.className = `nav-status ${online ? 'online' : 'offline'}`;
  apiStatus.innerHTML = `<span class="status-dot"></span> ${online ? 'API Online' : 'API Offline'}`;
}

// ===========================
//  UTILITY
// ===========================

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ===========================
//  NAVBAR SCROLL EFFECT
// ===========================

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
});

// ===========================
//  EVENT LISTENERS
// ===========================

document.getElementById('cart-toggle-btn').addEventListener('click', openCart);
document.getElementById('cart-close-btn').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
checkoutBtn.addEventListener('click', placeOrder);
fabAddProduct.addEventListener('click', openModal);
modalCloseBtn.addEventListener('click', closeModal);
addProductOverlay.addEventListener('click', e => { if (e.target === addProductOverlay) closeModal(); });
addProductForm.addEventListener('submit', handleAddProduct);
document.getElementById('scroll-to-products').addEventListener('click', () => {
  document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
});

// Keyboard accessibility
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeCart();
    closeModal();
  }
});

// ===========================
//  INIT
// ===========================
loadProducts();
