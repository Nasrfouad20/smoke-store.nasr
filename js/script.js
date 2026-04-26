/* ===================================================
   SMOKE STORE - Main JavaScript
   =================================================== */

// ── Auth State ──────────────────────────────────────
const Auth = {
  get user() { try { return JSON.parse(localStorage.getItem('ss_user')); } catch { return null; } },
  set user(v) { v ? localStorage.setItem('ss_user', JSON.stringify(v)) : localStorage.removeItem('ss_user'); },
  get isLoggedIn() { return !!this.user; },
  login(user) { this.user = user; updateAuthUI(); },
  logout() { this.user = null; updateAuthUI(); showToast('Logged out successfully', 'success'); }
};

function updateAuthUI() {
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  if (!loginBtn || !logoutBtn) return;
  if (Auth.isLoggedIn) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'inline-flex';
  } else {
    loginBtn.style.display = 'inline-flex';
    logoutBtn.style.display = 'none';
  }
}

// ── Cart ─────────────────────────────────────────────
const Cart = {
  get items() { try { return JSON.parse(localStorage.getItem('ss_cart')) || []; } catch { return []; } },
  set items(v) { localStorage.setItem('ss_cart', JSON.stringify(v)); },
  add(product) {
    const items = this.items;
    const existing = items.find(i => i.id === product.id);
    if (existing) { existing.qty++; }
    else { items.push({ ...product, qty: 1 }); }
    this.items = items;
    this.updateUI();
    showToast(`🛒 ${product.name} added to cart!`, 'success');
  },
  remove(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.updateUI();
    this.renderSidebar();
  },
  updateQty(id, delta) {
    const items = this.items;
    const item = items.find(i => i.id === id);
    if (item) {
      item.qty = Math.max(1, item.qty + delta);
      this.items = items;
      this.renderSidebar();
    }
    this.updateUI();
  },
  get total() { return this.items.reduce((s, i) => s + i.price * i.qty, 0); },
  get count() { return this.items.reduce((s, i) => s + i.qty, 0); },
  updateUI() {
    document.querySelectorAll('.cart-count').forEach(el => { el.textContent = this.count; el.style.display = this.count ? 'flex' : 'none'; });
  },
  renderSidebar() {
    const el = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    if (!el) return;
    if (!this.items.length) {
      el.innerHTML = `<div class="empty-cart"><div class="empty-cart-icon">🛒</div><p>Your cart is empty</p></div>`;
    } else {
      el.innerHTML = this.items.map(item => `
        <div class="cart-item">
          <div class="cart-item-img">${item.icon}</div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
            <div class="cart-item-controls">
              <button class="qty-btn" onclick="Cart.updateQty(${item.id}, -1)">−</button>
              <span class="qty-num">${item.qty}</span>
              <button class="qty-btn" onclick="Cart.updateQty(${item.id}, +1)">+</button>
            </div>
          </div>
          <button class="cart-remove" onclick="Cart.remove(${item.id})">🗑️</button>
        </div>`).join('');
    }
    if (totalEl) totalEl.textContent = `$${this.total.toFixed(2)}`;
  }
};

function openCart() {
  document.getElementById('cartSidebar')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('open');
  Cart.renderSidebar();
}

function closeCart() {
  document.getElementById('cartSidebar')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('open');
}

// ── Toast ─────────────────────────────────────────────
function showToast(msg, type = '') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.className = `toast ${type}`;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ── Mobile Nav ────────────────────────────────────────
function initHamburger() {
  const ham = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (!ham || !navLinks) return;
  ham.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    ham.classList.toggle('open');
  });
}

// ── Active Link ───────────────────────────────────────
function setActiveLink() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === page);
  });
}

// ── Products Data ─────────────────────────────────────
const PRODUCTS = [
  // Cigarettes
  { id: 1, name: 'Marlboro Red', category: 'cigarettes', price: 12.99, icon: '🚬', rating: 4.5, reviews: 234, badge: 'Popular' },
  { id: 2, name: 'Camel Original', category: 'cigarettes', price: 11.49, icon: '🚬', rating: 4.2, reviews: 187, badge: null },
  { id: 3, name: 'Winston Classic', category: 'cigarettes', price: 10.99, icon: '🚬', rating: 4.0, reviews: 143, badge: 'Sale' },
  { id: 4, name: 'Lucky Strike', category: 'cigarettes', price: 13.49, icon: '🚬', rating: 4.7, reviews: 312, badge: 'Best Seller' },
  // Tobacco
  { id: 5, name: 'Golden Virginia', category: 'tobacco', price: 18.99, icon: '🌿', rating: 4.6, reviews: 198, badge: 'Premium' },
  { id: 6, name: 'Drum Original', category: 'tobacco', price: 16.49, icon: '🌿', rating: 4.3, reviews: 156, badge: null },
  { id: 7, name: 'Pueblo Classic', category: 'tobacco', price: 15.99, icon: '🌿', rating: 4.1, reviews: 89, badge: 'Organic' },
  { id: 8, name: 'American Spirit', category: 'tobacco', price: 22.99, icon: '🌿', rating: 4.8, reviews: 421, badge: 'Best Seller' },
  // Vape
  { id: 9, name: 'Vuse Alto Pod', category: 'vape', price: 29.99, icon: '💨', rating: 4.5, reviews: 567, badge: 'New' },
  { id: 10, name: 'JUUL Starter Kit', category: 'vape', price: 34.99, icon: '💨', rating: 4.4, reviews: 489, badge: 'Popular' },
  { id: 11, name: 'Smok Nord 4', category: 'vape', price: 49.99, icon: '💨', rating: 4.7, reviews: 332, badge: 'Premium' },
  { id: 12, name: 'Elf Bar 600', category: 'vape', price: 8.99, icon: '💨', rating: 4.3, reviews: 892, badge: 'Sale' },
  // Shisha
  { id: 13, name: 'Al Fakher Mint', category: 'shisha', price: 24.99, icon: '🪔', rating: 4.8, reviews: 645, badge: 'Best Seller' },
  { id: 14, name: 'Starbuzz Blue Mist', category: 'shisha', price: 32.99, icon: '🪔', rating: 4.6, reviews: 234, badge: 'Premium' },
  { id: 15, name: 'Fumari Ambrosia', category: 'shisha', price: 28.99, icon: '🪔', rating: 4.5, reviews: 178, badge: null },
  { id: 16, name: 'Tangiers Cane Mint', category: 'shisha', price: 19.99, icon: '🪔', rating: 4.7, reviews: 389, badge: 'Popular' },
];

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
}

function createProductCard(p) {
  return `
    <div class="product-card" data-category="${p.category}" id="prod-${p.id}">
      <div class="product-img">
        ${p.badge ? `<div class="product-badge">${p.badge}</div>` : ''}
        <span style="font-size:4rem">${p.icon}</span>
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${renderStars(p.rating)}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-footer">
          <div class="product-price">$${p.price.toFixed(2)}</div>
          <button class="add-cart-btn" id="cartBtn-${p.id}"
            onclick="handleAddToCart(${p.id})">+ Cart</button>
        </div>
      </div>
    </div>`;
}

function handleAddToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  Cart.add(p);
  const btn = document.getElementById('cartBtn-' + id);
  if (btn) {
    btn.textContent = '✓ Added';
    btn.classList.add('added');
    setTimeout(() => { btn.textContent = '+ Cart'; btn.classList.remove('added'); }, 1500);
  }
}

// ── Products Page ──────────────────────────────────────
function initProductsPage() {
  const grid = document.getElementById('productsGrid');
  const tabs = document.querySelectorAll('.filter-tab');
  if (!grid) return;

  function renderProducts(cat = 'all') {
    const filtered = cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === cat);
    grid.innerHTML = filtered.map(createProductCard).join('');
  }

  renderProducts();
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const cat = tab.dataset.cat;
      renderProducts(cat);
    });
  });
}

// ── Home Featured Products ─────────────────────────────
function initHomeFeatured() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  const featured = PRODUCTS.filter(p => p.badge === 'Best Seller' || p.badge === 'Popular').slice(0, 4);
  grid.innerHTML = featured.map(createProductCard).join('');
}

// ── Filter tab for home best sellers ──────────────────
function initBestSellers() {
  const grid = document.getElementById('bestSellersGrid');
  if (!grid) return;
  const best = PRODUCTS.slice().sort((a, b) => b.reviews - a.reviews).slice(0, 4);
  grid.innerHTML = best.map(createProductCard).join('');
}

// ── Age Gate ──────────────────────────────────────────
function initAgeGate() {
  const gate = document.getElementById('ageGate');
  if (!gate) return;
  if (sessionStorage.getItem('ss_age_verified')) { gate.style.display = 'none'; return; }
  gate.style.display = 'flex';
}

function ageVerify(yes) {
  if (yes) {
    sessionStorage.setItem('ss_age_verified', '1');
    const gate = document.getElementById('ageGate');
    gate.style.opacity = '0';
    setTimeout(() => gate.remove(), 400);
  } else {
    window.location.href = 'https://www.google.com';
  }
}

// ── Login Page ────────────────────────────────────────
function initLoginPage() {
  const form = document.getElementById('loginForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const email = form.email.value.trim();
    const pass = form.password.value.trim();

    // Validate email
    const emailErr = document.getElementById('emailErr');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailErr.style.display = 'block';
      form.email.classList.add('error');
      valid = false;
    } else {
      emailErr.style.display = 'none';
      form.email.classList.remove('error');
    }

    // Validate password
    const passErr = document.getElementById('passErr');
    if (pass.length < 6) {
      passErr.style.display = 'block';
      form.password.classList.add('error');
      valid = false;
    } else {
      passErr.style.display = 'none';
      form.password.classList.remove('error');
    }

    if (!valid) return;

    // Simulate login
    const user = { name: email.split('@')[0], email, avatar: '👤' };
    Auth.login(user);
    showToast('Welcome back! 🎉', 'success');
    setTimeout(() => { window.location.href = 'profile.html'; }, 1000);
  });
}

// ── Register ───────────────────────────────────────────
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const name = form.fname?.value.trim();
    const email = form.email.value.trim();
    const pass = form.password.value.trim();

    const emailErr = document.getElementById('emailErr');
    const passErr = document.getElementById('passErr');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailErr.style.display = 'block';
      form.email.classList.add('error');
      valid = false;
    } else { emailErr.style.display = 'none'; form.email.classList.remove('error'); }

    if (pass.length < 6) {
      passErr.style.display = 'block';
      form.password.classList.add('error');
      valid = false;
    } else { passErr.style.display = 'none'; form.password.classList.remove('error'); }

    if (!valid) return;
    const user = { name: name || email.split('@')[0], email };
    Auth.login(user);
    showToast('Account created! Welcome 🎉', 'success');
    setTimeout(() => { window.location.href = 'profile.html'; }, 1000);
  });
}

// ── Profile Page ───────────────────────────────────────
function initProfilePage() {
  if (!document.getElementById('profileName')) return;
  if (!Auth.isLoggedIn) { window.location.href = 'login.html'; return; }
  const u = Auth.user;
  document.getElementById('profileName').textContent = u.name;
  document.getElementById('profileEmail').textContent = u.email;
  document.getElementById('profileNameInfo').textContent = u.name;
  document.getElementById('profileEmailInfo').textContent = u.email;
}

// ── Admin Page ─────────────────────────────────────────
function initAdminPage() {
  if (!document.getElementById('adminProductTable')) return;
  renderAdminProducts();

  // Add product form
  const form = document.getElementById('addProductForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.prodName.value;
      const category = form.prodCategory.value;
      const price = parseFloat(form.prodPrice.value);
      const icons = { cigarettes: '🚬', tobacco: '🌿', vape: '💨', shisha: '🪔' };
      const newP = { id: Date.now(), name, category, price, icon: icons[category] || '📦', rating: 4.0, reviews: 0, badge: 'New' };
      PRODUCTS.push(newP);
      renderAdminProducts();
      form.reset();
      showToast('Product added successfully!', 'success');
    });
  }

  // Nav items
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
      const target = item.dataset.target;
      if (target) document.getElementById(target).style.display = 'block';
    });
  });
}

function renderAdminProducts() {
  const table = document.getElementById('adminProductTable');
  if (!table) return;
  table.innerHTML = PRODUCTS.map(p => `
    <tr>
      <td>${p.icon} ${p.name}</td>
      <td style="text-transform:capitalize">${p.category}</td>
      <td>$${p.price.toFixed(2)}</td>
      <td>${renderStars(p.rating)}</td>
      <td><div class="action-btns">
        <button class="btn-edit" onclick="showToast('Edit coming soon','')">Edit</button>
        <button class="btn-del" onclick="adminDeleteProduct(${p.id})">Delete</button>
      </div></td>
    </tr>`).join('');
}

function adminDeleteProduct(id) {
  if (confirm('Delete this product?')) {
    const idx = PRODUCTS.findIndex(p => p.id === id);
    if (idx > -1) PRODUCTS.splice(idx, 1);
    renderAdminProducts();
    showToast('Product deleted', 'error');
  }
}

// ── Contact Form ────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('Message sent! We\'ll reply soon 📧', 'success');
    form.reset();
  });
}

// ── Scroll Animation ────────────────────────────────────
function initScrollAnimation() {
  const cards = document.querySelectorAll('.product-card, .category-card, .offer-card, .mvv-card, .stat-card');
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  cards.forEach(c => {
    c.style.opacity = '0';
    c.style.transform = 'translateY(20px)';
    c.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    obs.observe(c);
  });
}

// ── Boot ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  initHamburger();
  setActiveLink();
  Cart.updateUI();
  initAgeGate();
  initScrollAnimation();
  initHomeFeatured();
  initBestSellers();
  initProductsPage();
  initLoginPage();
  initRegisterForm();
  initProfilePage();
  initAdminPage();
  initContactForm();

  // Logout button
  document.getElementById('logoutBtn')?.addEventListener('click', () => Auth.logout());

  // Cart button
  document.getElementById('cartToggleBtn')?.addEventListener('click', openCart);
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
});
