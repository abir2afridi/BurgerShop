// Enhanced Foody Website Functionality
class FoodyApp {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('foody-cart')) || [];
        this.currentSlide = 0;
        this.maxSlides = 4;
        this.searchData = [
            { id: 1, name: 'Healthy Bowl', price: 5.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=200&fit=crop' },
            { id: 2, name: 'Healthy Bread', price: 3.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop' },
            { id: 3, name: 'Healthy Pasta', price: 4.00, category: 'vegetarian', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=200&fit=crop' },
            { id: 4, name: 'Healthy Salad', price: 6.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop' },
            { id: 5, name: 'Pizza Margherita', price: 8.00, category: 'vegetarian', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=200&fit=crop' },
            { id: 6, name: 'Chocolate Cake', price: 4.50, category: 'dessert', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop' }
        ];
        this.init();
    }

    init() {
        this.updateCartDisplay();
        this.setupEventListeners();
        this.hideLoadingOverlay();
        this.setupIntersectionObserver();
        this.setupFilterTabs();
    }

    hideLoadingOverlay() {
        setTimeout(() => {
            const overlay = document.getElementById('loading-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.style.display = 'none', 300);
            }
        }, 1500);
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Search functionality
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.performSearch();
            });
        }

        // Mobile menu
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', this.toggleMobileMenu);
        }

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(modal => {
                    if (modal.style.display === 'flex') {
                        this.closeModal(modal.id);
                    }
                });
            }
        });
    }

    setupFilterTabs() {
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.filterItems(e.target.dataset.filter));
        });
    }

    filterItems(filter) {
        // Update active tab
        document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        // Filter cards
        document.querySelectorAll('.category-card').forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.style.display = 'block';
                card.style.animation = 'fadeInUp 0.5s ease-out';
            } else {
                card.style.display = 'none';
            }
        });
    }

    handleNavigation(e) {
        e.preventDefault();
        const target = e.target;
        const section = target.dataset.section;

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        target.classList.add('active');

        // Scroll to section
        this.scrollToSection(section);
    }

    scrollToSection(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Cart functionality
    addToCart(id, name, price, image) {
        const existingItem = this.cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id,
                name,
                price,
                image,
                quantity: 1
            });
        }

        this.saveCart();
        this.updateCartDisplay();
        this.showNotification(`${name} added to cart! 🛒`, 'success');
        this.animateCartButton();
    }

    removeFromCart(id) {
        this.cart = this.cart.filter(item => item.id !== id);
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartItems();
        this.showNotification('Item removed from cart', 'info');
    }

    updateQuantity(id, change) {
        const item = this.cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(id);
                return;
            }
            this.saveCart();
            this.updateCartDisplay();
            this.renderCartItems();
        }
    }

    saveCart() {
        localStorage.setItem('foody-cart', JSON.stringify(this.cart));
    }

    updateCartDisplay() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Update header cart count
        const headerCartCount = document.getElementById('header-cart-count');
        if (headerCartCount) {
            headerCartCount.textContent = totalItems;
            headerCartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }

        // Update cart modal
        const cartCount = document.getElementById('cart-count');
        const cartTotal = document.getElementById('cart-total');
        
        if (cartCount) cartCount.textContent = totalItems;
        if (cartTotal) cartTotal.textContent = totalPrice.toFixed(2);

        // Show/hide cart footer
        const cartFooter = document.getElementById('cart-footer');
        if (cartFooter) {
            cartFooter.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    renderCartItems() {
        const cartItemsContainer = document.getElementById('cart-items');
        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <button class="browse-btn" onclick="app.closeModal('cart-modal')">Browse Menu</button>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p class="item-price">$${item.price.toFixed(2)}</p>
                </div>
                <div class="quantity-controls">
                    <button onclick="app.updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="app.updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-item" onclick="app.removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    animateCartButton() {
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.2)';
            cartBtn.style.background = '#26de81';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1)';
                cartBtn.style.background = '';
            }, 300);
        }
    }

    // Search functionality
    handleSearch(query) {
        if (query.length < 2) {
            document.getElementById('search-results').innerHTML = '';
            return;
        }

        const results = this.searchData.filter(item =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase())
        );

        this.renderSearchResults(results);
    }

    renderSearchResults(results) {
        const resultsContainer = document.getElementById('search-results');
        if (!resultsContainer) return;

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p class="no-results">No results found</p>';
            return;
        }

        resultsContainer.innerHTML = results.map(item => `
            <div class="search-result-item" onclick="app.addToCart(${item.id}, '${item.name}', ${item.price}, '${item.image}')">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
                <div class="result-details">
                    <h4>${item.name}</h4>
                    <p class="result-price">$${item.price.toFixed(2)}</p>
                    <span class="result-category">${item.category}</span>
                </div>
                <button class="add-to-cart-search">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `).join('');
    }

    // Slider functionality
    slideCards(direction) {
        const cards = document.getElementById('category-cards');
        if (!cards) return;

        const cardWidth = 200; // Card width + gap
        
        if (direction === 'next' && this.currentSlide < this.maxSlides - 1) {
            this.currentSlide++;
        } else if (direction === 'prev' && this.currentSlide > 0) {
            this.currentSlide--;
        }

        const translateX = -this.currentSlide * cardWidth;
        cards.style.transform = `translateX(${translateX}px)`;
    }

    // Modal functionality
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            modal.style.animation = 'fadeIn 0.3s ease-out';
            document.body.style.overflow = 'hidden';

            if (modalId === 'cart-modal') {
                this.renderCartItems();
            }
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }, 300);
        }
    }

    // Quick view functionality
    quickView(itemId) {
        const item = this.searchData.find(item => item.id === itemId);
        if (!item) return;

        const quickViewDetails = document.getElementById('quick-view-details');
        if (quickViewDetails) {
            quickViewDetails.innerHTML = `
                <div class="quick-view-image">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                </div>
                <div class="quick-view-info">
                    <h2>${item.name}</h2>
                    <p class="quick-view-price">$${item.price.toFixed(2)}</p>
                    <p class="quick-view-category">Category: ${item.category}</p>
                    <div class="rating">⭐⭐⭐⭐⭐ (4.8)</div>
                    <p class="description">Fresh and delicious ${item.name.toLowerCase()} made with premium ingredients. Perfect for a healthy meal!</p>
                    <div class="quick-view-actions">
                        <button class="add-to-cart-large" onclick="app.addToCart(${item.id}, '${item.name}', ${item.price}, '${item.image}'); app.closeModal('quick-view-modal')">
                            Add to Cart - $${item.price.toFixed(2)}
                        </button>
                    </div>
                </div>
            `;
        }

        this.openModal('quick-view-modal');
    }

    // Notification system
    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        container.appendChild(notification);

        // Auto remove after 4 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 4000);
    }

    // Feature info
    showFeatureInfo(feature) {
        const messages = {
            analytics: 'Advanced sales analytics help you track your business performance! 📊',
            mobile: 'Download our mobile app for the best food ordering experience! 📱'
        };
        this.showNotification(messages[feature] || 'Feature coming soon!', 'info');
    }

    // Sign in functionality
    handleSignIn() {
        this.showNotification('Sign in functionality will be available soon! 👤', 'info');
    }

    // Mobile menu toggle
    toggleMobileMenu() {
        const navMenu = document.querySelector('.nav-menu');
        if (navMenu) {
            navMenu.classList.toggle('mobile-active');
        }
    }

    // Intersection Observer for animations
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'fadeInUp 0.6s ease-out';
                    entry.target.style.opacity =// Enhanced Foody Website Functionality
class FoodyApp {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('foody-cart')) || [];
        this.currentSlide = 0;
        this.maxSlides = 4;
        this.searchData = [
            { id: 1, name: 'Healthy Bowl', price: 5.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=200&fit=crop' },
            { id: 2, name: 'Healthy Bread', price: 3.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop' },
            { id: 3, name: 'Healthy Pasta', price: 4.00, category: 'vegetarian', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=200&fit=crop' },
            { id: 4, name: 'Healthy Salad', price: 6.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop' },
        ];
        this.init();
    }

    init() {
        this.updateCartDisplay();
        this.setupEventListeners();
        this.hideLoadingOverlay();
        this.setupIntersectionObserver();
        this.setupFilterTabs();
    }

    hideLoadingOverlay() {
        setTimeout(() => {
            const overlay = document.getElementById('loading-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.style.display = 'none', 300);
            }
        }, 1500);
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Search functionality
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        }

        // Mobile menu
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', this.toggleMobileMenu);
        }

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });
    }

    setupFilterTabs() {
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.filterItems(e.target.dataset.filter));
        });
    }

    filterItems(filter) {
        document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        document.querySelectorAll('.category-card').forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    handleNavigation(e) {
        e.preventDefault();
        const target = e.target;
        const section = target.dataset.section;

        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        target.classList.add('active');

        this.scrollToSection(section);
    }

    scrollToSection(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    addToCart(id, name, price, image) {
        const existingItem = this.cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({ id, name, price, image, quantity: 1 });
        }

        this.saveCart();
        this.updateCartDisplay();
        this.showNotification(`${name} added to cart! 🛒`, 'success');
        this.animateCartButton();
    }

    removeFromCart(id) {
        this.cart = this.cart.filter(item => item.id !== id);
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartItems();
    }

    updateQuantity(id, change) {
        const item = this.cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(id);
                return;
            }
            this.saveCart();
            this.updateCartDisplay();
            this.renderCartItems();
        }
    }

    saveCart() {
        localStorage.setItem('foody-cart', JSON.stringify(this.cart));
    }

    updateCartDisplay() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        const headerCartCount = document.getElementById('header-cart-count');
        if (headerCartCount) {
            headerCartCount.textContent = totalItems;
            headerCartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }

        const cartCount = document.getElementById('cart-count');
        const cartTotal = document.getElementById('cart-total');
        
        if (cartCount) cartCount.textContent = totalItems;
        if (cartTotal) cartTotal.textContent = totalPrice.toFixed(2);

        const cartFooter = document.getElementById('cart-footer');
        if (cartFooter) {
            cartFooter.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    renderCartItems() {
        const cartItemsContainer = document.getElementById('cart-items');
        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <button class="browse-btn" onclick="app.closeModal('cart-modal')">Browse Menu</button>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p class="item-price">$${item.price.toFixed(2)}</p>
                </div>
                <div class="quantity-controls">
                    <button onclick="app.updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="app.updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-item" onclick="app.removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    animateCartButton() {
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.2)';
            setTimeout(() => cartBtn.style.transform = 'scale(1)', 300);
        }
    }

    handleSearch(query) {
        if (query.length < 2) {
            document.getElementById('search-results').innerHTML = '';
            return;
        }

        const results = this.searchData.filter(item =>
            item.name.toLowerCase().includes(query.toLowerCase())
        );

        this.renderSearchResults(results);
    }

    renderSearchResults(results) {
        const resultsContainer = document.getElementById('search-results');
        if (!resultsContainer) return;

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p class="no-results">No results found</p>';
            return;
        }

        resultsContainer.innerHTML = results.map(item => `
            <div class="search-result-item" onclick="app.addToCart(${item.id}, '${item.name}', ${item.price}, '${item.image}')">
                <img src="${item.image}" alt="${item.name}">
                <div class="result-details">
                    <h4>${item.name}</h4>
                    <p class="result-price">$${item.price.toFixed(2)}</p>
                </div>
            </div>
        `).join('');
    }

    slideCards(direction) {
        const cards = document.getElementById('category-cards');
        if (!cards) return;

        const cardWidth = 200;
        
        if (direction === 'next' && this.currentSlide < this.maxSlides - 1) {
            this.currentSlide++;
        } else if (direction === 'prev' && this.currentSlide > 0) {
            this.currentSlide--;
        }

        const translateX = -this.currentSlide * cardWidth;
        cards.style.transform = `translateX(${translateX}px)`;
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';

            if (modalId === 'cart-modal') {
                this.renderCartItems();
            }
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    quickView(itemId) {
        const item = this.searchData.find(item => item.id === itemId);
        if (!item) return;

        const quickViewDetails = document.getElementById('quick-view-details');
        if (quickViewDetails) {
            quickViewDetails.innerHTML = `
                <div class="quick-view-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="quick-view-info">
                    <h2>${item.name}</h2>
                    <p class="quick-view-price">$${item.price.toFixed(2)}</p>
                    <button class="add-to-cart-large" onclick="app.addToCart(${item.id}, '${item.name}', ${item.price}, '${item.image}'); app.closeModal('quick-view-modal')">
                        Add to Cart
                    </button>
                </div>
            `;
        }

        this.openModal('quick-view-modal');
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        container.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 4000);
    }

    showFeatureInfo(feature) {
        const messages = {
            analytics: 'Advanced sales analytics! 📊',
            mobile: 'Mobile app coming soon! 📱'
        };
        this.showNotification(messages[feature] || 'Feature coming soon!');
    }

    handleSignIn() {
        this.showNotification('Sign in coming soon! 👤');
    }

    toggleMobileMenu() {
        const navMenu = document.querySelector('.nav-menu');
        if (navMenu) {
            navMenu.classList.toggle('mobile-active');
        }
    }

    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.category-card, .sidebar-section').forEach(el => {
            observer.observe(el);
        });
    }
}

// Global functions for onclick handlers
function addToCart(id, name, price, image) {
    app.addToCart(id, name, price, image);
}

function openModal(modalId) {
    app.openModal(modalId);
}

function closeModal(modalId) {
    app.closeModal(modalId);
}

function slideCards(direction) {
    app.slideCards(direction);
}

function quickView(itemId) {
    app.quickView(itemId);
}

function showNotification(message, type) {
    app.showNotification(message, type);
}

function showFeatureInfo(feature) {
    app.showFeatureInfo(feature);
}

function handleSignIn() {
    app.handleSignIn();
}

function scrollToSection(sectionId) {
    app.scrollToSection(sectionId);
}

// Initialize app
let app;
document.addEventListener('DOMContentLoaded', function() {
    app = new FoodyApp();
});// Enhanced Foody Website Functionality
class FoodyApp {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('foody-cart')) || [];
        this.currentSlide = 0;
        this.maxSlides = 4;
        this.searchData = [
            { id: 1, name: 'Healthy Bowl', price: 5.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=200&fit=crop' },
            { id: 2, name: 'Healthy Bread', price: 3.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop' },
            { id: 3, name: 'Healthy Pasta', price: 4.00, category: 'vegetarian', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=200&fit=crop' },
            { id: 4, name: 'Healthy Salad', price: 6.00, category: 'healthy', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop' },
            { id: 5, name: 'Pizza Margherita', price: 8.00, category: 'vegetarian', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=200&fit=crop' },
            { id: 6, name: 'Chocolate Cake', price: 4.50, category: 'dessert', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200&h=200&fit=crop' }
        ];
        this.init();
    }

    init() {
        this.updateCartDisplay();
        this.setupEventListeners();
        this.hideLoadingOverlay();
        this.setupIntersectionObserver();
        this.setupFilterTabs();
    }

    hideLoadingOverlay() {
        setTimeout(() => {
            const overlay = document.getElementById('loading-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
                setTimeout(() => overlay.style.display = 'none', 300);
            }
        }, 1500);
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Search functionality
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.performSearch();
            });
        }

        // Mobile menu
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => this.toggleMobileMenu());
        }

        // Close modals when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(modal => {
                    if (modal.style.display === 'flex') {
                        this.closeModal(modal.id);
                    }
                });
            }
        });
    }

    setupFilterTabs() {
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', (e) => this.filterItems(e.target.dataset.filter));
        });
    }

    filterItems(filter) {
        // Update active tab
        document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
        const activeTab = document.querySelector(`[data-filter="${filter}"]`);
        if (activeTab) activeTab.classList.add('active');

        // Filter cards
        document.querySelectorAll('.category-card').forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.style.display = 'block';
                card.style.animation = 'fadeInUp 0.5s ease-out';
            } else {
                card.style.display = 'none';
            }
        });
    }

    handleNavigation(e) {
        e.preventDefault();
        const target = e.target;
        const section = target.dataset.section;

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        target.classList.add('active');

        // Scroll to section
        this.scrollToSection(section);
    }

    scrollToSection(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Cart functionality
    addToCart(id, name, price, image) {
        const existingItem = this.cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id,
                name,
                price,
                image,
                quantity: 1
            });
        }

        this.saveCart();
        this.updateCartDisplay();
        this.showNotification(`${name} added to cart! 🛒`, 'success');
        this.animateCartButton();
    }

    removeFromCart(id) {
        this.cart = this.cart.filter(item => item.id !== id);
        this.saveCart();
        this.updateCartDisplay();
        this.renderCartItems();
        this.showNotification('Item removed from cart', 'info');
    }

    updateQuantity(id, change) {
        const item = this.cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(id);
                return;
            }
            this.saveCart();
            this.updateCartDisplay();
            this.renderCartItems();
        }
    }

    saveCart() {
        localStorage.setItem('foody-cart', JSON.stringify(this.cart));
    }

    updateCartDisplay() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        // Update header cart count
        const headerCartCount = document.getElementById('header-cart-count');
        if (headerCartCount) {
            headerCartCount.textContent = totalItems;
            headerCartCount.style.display = totalItems > 0 ? 'block' : 'none';
        }

        // Update cart modal
        const cartCount = document.getElementById('cart-count');
        const cartTotal = document.getElementById('cart-total');
        
        if (cartCount) cartCount.textContent = totalItems;
        if (cartTotal) cartTotal.textContent = totalPrice.toFixed(2);

        // Show/hide cart footer
        const cartFooter = document.getElementById('cart-footer');
        if (cartFooter) {
            cartFooter.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    renderCartItems() {
        const cartItemsContainer = document.getElementById('cart-items');
        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                    <button class="browse-btn" onclick="app.closeModal('cart-modal')">Browse Menu</button>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p class="item-price">$${item.price.toFixed(2)}</p>
                </div>
                <div class="quantity-controls">
                    <button onclick="app.updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="app.updateQuantity(${item.id}, 1)">+</button>
                </div>
                <button class="remove-item" onclick="app.removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
    }

    animateCartButton() {
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.2)';
            cartBtn.style.background = '#26de81';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1)';
                cartBtn.style.background = '';
            }, 300);
        }
    }

    // Search functionality
    handleSearch(query) {
        if (query.length < 2) {
            document.getElementById('search-results').innerHTML = '';
            return;
        }

        const results = this.searchData.filter(item =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.category.toLowerCase().includes(query.toLowerCase())
        );

        this.renderSearchResults(results);
    }

    renderSearchResults(results) {
        const resultsContainer = document.getElementById('search-results');
        if (!resultsContainer) return;

        if (results.length === 0) {
            resultsContainer.innerHTML = '<p class="no-results">No results found</p>';
            return;
        }

        resultsContainer.innerHTML = results.map(item => `
            <div class="search-result-item" onclick="app.addToCart(${item.id}, '${item.name}', ${item.price}, '${item.image}')">
                <img src="${item.image}" alt="${item.name}" loading="lazy">
                <div class="result-details">
                    <h4>${item.name}</h4>
                    <p class="result-price">$${item.price.toFixed(2)}</p>
                    <span class="result-category">${item.category}</span>
                </div>
                <button class="add-to-cart-search">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `).join('');
    }

    performSearch() {
        const query = document.getElementById('search-input').value;
        if (query.trim()) {
            this.handleSearch(query);
        }
    }

    // Slider functionality
    slideCards(direction) {
        const cards = document.getElementById('category-cards');
        if (!cards) return;

        const cardWidth = 200; // Card width + gap
        
        if (direction === 'next' && this.currentSlide < this.maxSlides - 1) {
            this.currentSlide++;
        } else if (direction === 'prev' && this.currentSlide > 0) {
            this.currentSlide--;
        }

        const translateX = -this.currentSlide * cardWidth;
        cards.style.transform = `translateX(${translateX}px)`;
    }

    // Modal functionality
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            modal.style.animation = 'fadeIn 0.3s ease-out';
            document.body.style.overflow = 'hidden';

            if (modalId === 'cart-modal') {
                this.renderCartItems();
            }
        }
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }, 300);
        }
    }

    // Quick view functionality
    quickView(itemId) {
        const item = this.searchData.find(item => item.id === itemId);
        if (!item) return;

        const quickViewDetails = document.getElementById('quick-view-details');
        if (quickViewDetails) {
            quickViewDetails.innerHTML = `
                <div class="quick-view-image">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                </div>
                <div class="quick-view-info">
                    <h2>${item.name}</h2>
                    <p class="quick-view-price">$${item.price.toFixed(2)}</p>
                    <p class="quick-view-category">Category: ${item.category}</p>
                    <div class="rating">⭐⭐⭐⭐⭐ (4.8)</div>
                    <p class="description">Fresh and delicious ${item.name.toLowerCase()} made with premium ingredients. Perfect for a healthy meal!</p>
                    <div class="quick-view-actions">
                        <button class="add-to-cart-large" onclick="app.addToCart(${item.id}, '${item.name}', ${item.price}, '${item.image}'); app.closeModal('quick-view-modal')">
                            Add to Cart - $${item.price.toFixed(2)}
                        </button>
                    </div>
                </div>
            `;
        }

        this.openModal('quick-view-modal');
    }

    // Notification system
    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;

        container.appendChild(notification);

        // Auto remove after 4 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 4000);
    }

    // Feature info
    showFeatureInfo(feature) {
        const messages = {
            analytics: 'Advanced sales analytics help you track your business performance! 📊',
            mobile: 'Download our mobile app for the best food ordering experience! 📱'
        };
        this.showNotification(messages[feature] || 'Feature coming soon!', 'info');
    }

    // Sign in functionality
    handleSignIn() {
        this.showNotification('Sign in functionality will be available soon! 👤', 'info');
    }

    // Mobile menu toggle
    toggleMobileMenu() {
        const navMenu = document.querySelector('.nav-menu');
        if (navMenu) {
            navMenu.classList.toggle('mobile-active');
        }
    }

    // Intersection Observer for animations
    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = 'fadeInUp 0.6s ease-out';
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observe elements for animation
        document.querySelectorAll('.category-card, .category-mini, .team-member, .food-item, .sidebar-section').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            observer.observe(el);
        });
    }

    // Checkout functionality
    handleCheckout() {
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty!', 'info');
            return;
        }
        
        this.showNotification('Checkout functionality coming soon! 🛒', 'info');
    }
}

// Global functions for onclick handlers
function addToCart(id, name, price, image) {
    app.addToCart(id, name, price, image);
}

function openModal(modalId) {
    app.openModal(modalId);
}

function closeModal(modalId) {
    app.closeModal(modalId);
}

function slideCards(direction) {
    app.slideCards(direction);
}

function quickView(itemId) {
    app.quickView(itemId);
}

function showNotification(message, type) {
    app.showNotification(message, type);
}

function showFeatureInfo(feature) {
    app.showFeatureInfo(feature);
}

function handleSignIn() {
    app.handleSignIn();
}

function scrollToSection(sectionId) {
    app.scrollToSection(sectionId);
}

function handleCheckout() {
    app.handleCheckout();
}

// Initialize app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', function() {
    app = new FoodyApp();
});

// Additional utility functions
window.addEventListener('load', function() {
    // Smooth scrolling polyfill for older browsers
    if (!('scrollBehavior' in document.documentElement.style)) {
        const smoothScrollTo = (element) => {
            const targetPosition = element.offsetTop;
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            const duration = 1000;
            let start = null;

            const animation = (currentTime) => {
                if (start === null) start = currentTime;
                const timeElapsed = currentTime - start;
                const run = ease(timeElapsed, startPosition, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            };

            const ease = (t, b, c, d) => {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            };

            requestAnimationFrame(animation);
        };

        // Override the scrollToSection function for older browsers
        app.scrollToSection = function(sectionId) {
            const element = document.getElementById(sectionId);
            if (element) {
                smoothScrollTo(element);
            }
        };
    }
});

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    app.showNotification('Something went wrong. Please refresh the page.', 'error');
});