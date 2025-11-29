/**
 * CRAZY CARTS - Main JavaScript
 * Handles cart functionality, mobile menu, forms, and filtering
 */

// ============================================
// CART FUNCTIONALITY
// ============================================

class ShoppingCart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('crazycarts_cart')) || [];
        this.init();
    }

    init() {
        // DOM Elements
        this.cartBtn = document.getElementById('cartBtn');
        this.cartSidebar = document.getElementById('cartSidebar');
        this.cartOverlay = document.getElementById('cartOverlay');
        this.cartClose = document.getElementById('cartClose');
        this.cartCount = document.querySelector('.cart-count');
        this.cartItems = document.getElementById('cartItems');
        this.cartEmpty = document.getElementById('cartEmpty');
        this.cartFooter = document.getElementById('cartFooter');
        this.cartTotal = document.getElementById('cartTotal');

        // Event Listeners
        if (this.cartBtn) {
            this.cartBtn.addEventListener('click', () => this.openCart());
        }
        if (this.cartClose) {
            this.cartClose.addEventListener('click', () => this.closeCart());
        }
        if (this.cartOverlay) {
            this.cartOverlay.addEventListener('click', () => this.closeCart());
        }

        // Add to cart buttons
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => this.addItem(e));
        });

        // Update UI
        this.updateUI();
    }

    openCart() {
        this.cartSidebar?.classList.add('active');
        this.cartOverlay?.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeCart() {
        this.cartSidebar?.classList.remove('active');
        this.cartOverlay?.classList.remove('active');
        document.body.style.overflow = '';
    }

    addItem(e) {
        const btn = e.target;
        const productId = btn.dataset.product;
        const price = parseFloat(btn.dataset.price);
        
        // Get product info from the card
        const card = btn.closest('.shop-product-card, .accessory-card, .product-card');
        const name = card?.querySelector('.product-title, .product-name, h4')?.textContent || productId;
        
        // Check if item already exists
        const existingItem = this.items.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            this.items.push({
                id: productId,
                name: name,
                price: price,
                quantity: 1
            });
        }

        this.save();
        this.updateUI();
        this.showNotification(`${name} added to cart!`);
        
        // Button feedback
        const originalText = btn.textContent;
        btn.textContent = 'Added! ✓';
        btn.disabled = true;
        setTimeout(() => {
            btn.textContent = originalText;
            btn.disabled = false;
        }, 1500);
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.save();
        this.updateUI();
    }

    updateQuantity(productId, delta) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.save();
                this.updateUI();
            }
        }
    }

    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getTotalItems() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    save() {
        localStorage.setItem('crazycarts_cart', JSON.stringify(this.items));
    }

    updateUI() {
        // Update cart count
        const totalItems = this.getTotalItems();
        if (this.cartCount) {
            this.cartCount.textContent = totalItems;
        }

        // Update cart sidebar content
        if (this.items.length === 0) {
            if (this.cartEmpty) this.cartEmpty.style.display = 'flex';
            if (this.cartItems) this.cartItems.style.display = 'none';
            if (this.cartFooter) this.cartFooter.style.display = 'none';
        } else {
            if (this.cartEmpty) this.cartEmpty.style.display = 'none';
            if (this.cartItems) {
                this.cartItems.style.display = 'block';
                this.renderCartItems();
            }
            if (this.cartFooter) this.cartFooter.style.display = 'block';
            if (this.cartTotal) {
                this.cartTotal.textContent = `$${this.getTotal().toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
            }
        }
    }

    renderCartItems() {
        if (!this.cartItems) return;
        
        this.cartItems.innerHTML = this.items.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">🏎️</div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="cart.updateQuantity('${item.id}', -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="cart.updateQuantity('${item.id}', 1)">+</button>
                    </div>
                    <button class="cart-item-remove" onclick="cart.removeItem('${item.id}')">Remove</button>
                </div>
            </div>
        `).join('');
    }

    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.innerHTML = `
            <span>✓</span>
            <p>${message}</p>
        `;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: '#2a9d8f',
            color: 'white',
            padding: '16px 24px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: '3000',
            animation: 'slideIn 0.3s ease-out'
        });

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ============================================
// MOBILE MENU
// ============================================

class MobileMenu {
    constructor() {
        this.menuBtn = document.getElementById('mobileMenuBtn');
        this.navLinks = document.querySelector('.nav-links');
        this.isOpen = false;
        this.init();
    }

    init() {
        if (this.menuBtn) {
            this.menuBtn.addEventListener('click', () => this.toggle());
        }

        // Close menu when clicking a link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => this.close());
        });
    }

    toggle() {
        this.isOpen = !this.isOpen;
        this.menuBtn.classList.toggle('active', this.isOpen);
        
        if (this.navLinks) {
            if (this.isOpen) {
                this.navLinks.style.display = 'flex';
                this.navLinks.style.flexDirection = 'column';
                this.navLinks.style.position = 'absolute';
                this.navLinks.style.top = '70px';
                this.navLinks.style.left = '0';
                this.navLinks.style.right = '0';
                this.navLinks.style.background = 'white';
                this.navLinks.style.padding = '20px';
                this.navLinks.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            } else {
                this.navLinks.style.display = '';
            }
        }
    }

    close() {
        this.isOpen = false;
        this.menuBtn?.classList.remove('active');
        if (this.navLinks && window.innerWidth <= 768) {
            this.navLinks.style.display = '';
        }
    }
}

// ============================================
// FORM HANDLING
// ============================================

class FormHandler {
    constructor() {
        this.init();
    }

    init() {
        // Newsletter form
        const newsletterForm = document.getElementById('newsletterForm');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => this.handleNewsletter(e));
        }

        // Contact form
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => this.handleContact(e));
        }
    }

    handleNewsletter(e) {
        e.preventDefault();
        const email = e.target.querySelector('input[type="email"]').value;
        
        // Simulate submission
        this.showSuccess('Thanks for subscribing! 🎉');
        e.target.reset();
    }

    handleContact(e) {
        e.preventDefault();
        
        // Simulate submission
        this.showSuccess('Message sent! We\'ll get back to you soon.');
        e.target.reset();
    }

    showSuccess(message) {
        const notification = document.createElement('div');
        notification.className = 'form-notification';
        notification.innerHTML = `<p>${message}</p>`;
        
        Object.assign(notification.style, {
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            background: '#2a9d8f',
            color: 'white',
            padding: '16px 24px',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: '3000',
            animation: 'slideIn 0.3s ease-out'
        });

        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

// ============================================
// PRODUCT FILTERING (Shop Page)
// ============================================

class ProductFilter {
    constructor() {
        this.categoryFilter = document.getElementById('categoryFilter');
        this.sortFilter = document.getElementById('sortFilter');
        this.priceFilter = document.getElementById('priceFilter');
        this.products = document.querySelectorAll('.shop-product-card');
        this.init();
    }

    init() {
        if (this.categoryFilter) {
            this.categoryFilter.addEventListener('change', () => this.filter());
        }
        if (this.sortFilter) {
            this.sortFilter.addEventListener('change', () => this.filter());
        }
        if (this.priceFilter) {
            this.priceFilter.addEventListener('change', () => this.filter());
        }
    }

    filter() {
        const category = this.categoryFilter?.value || 'all';
        const price = this.priceFilter?.value || 'all';

        this.products.forEach(product => {
            const productCategory = product.dataset.category;
            const productPrice = parseFloat(product.dataset.price);
            
            let showCategory = category === 'all' || productCategory === category;
            let showPrice = true;

            if (price !== 'all') {
                if (price === '0-500') showPrice = productPrice < 500;
                else if (price === '500-1000') showPrice = productPrice >= 500 && productPrice < 1000;
                else if (price === '1000-1500') showPrice = productPrice >= 1000 && productPrice < 1500;
                else if (price === '1500+') showPrice = productPrice >= 1500;
            }

            product.style.display = (showCategory && showPrice) ? '' : 'none';
        });
    }
}

// ============================================
// NEWS FILTERING
// ============================================

class NewsFilter {
    constructor() {
        this.filterTabs = document.querySelectorAll('.filter-tab');
        this.newsCards = document.querySelectorAll('.news-card, .event-card-large');
        this.init();
    }

    init() {
        this.filterTabs.forEach(tab => {
            tab.addEventListener('click', () => this.filter(tab));
        });
    }

    filter(activeTab) {
        const filter = activeTab.dataset.filter;

        // Update active tab
        this.filterTabs.forEach(tab => tab.classList.remove('active'));
        activeTab.classList.add('active');

        // Filter items
        this.newsCards.forEach(card => {
            const category = card.dataset.category;
            if (filter === 'all' || category === filter) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    }
}

// ============================================
// SMOOTH SCROLL
// ============================================

class SmoothScroll {
    constructor() {
        this.init();
    }

    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
}

// ============================================
// SCROLL ANIMATIONS
// ============================================

class ScrollAnimations {
    constructor() {
        this.init();
    }

    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observe elements
        document.querySelectorAll('.product-card, .feature-card, .event-card, .news-card, .shop-product-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            observer.observe(el);
        });
    }
}

// Add animation class styles
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .qty-btn {
        width: 24px;
        height: 24px;
        border: 1px solid #dee2e6;
        background: white;
        border-radius: 4px;
        cursor: pointer;
        font-weight: bold;
    }
    
    .qty-btn:hover {
        background: #f1f3f5;
    }
    
    .cart-item-quantity {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
    }
`;
document.head.appendChild(style);

// ============================================
// INITIALIZE EVERYTHING
// ============================================

let cart;

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    cart = new ShoppingCart();
    new MobileMenu();
    new FormHandler();
    new ProductFilter();
    new NewsFilter();
    new SmoothScroll();
    new ScrollAnimations();

    console.log('🏎️ Crazy Carts website loaded!');
});

// Make cart available globally for inline onclick handlers
window.cart = cart;

