/**
 * AgroCenter JavaScript
 * Refactored from whole.html
 * Handles product catalog, cart, login, and order management
 */

(function() {
    'use strict';

    // ---------- PRODUCT DATABASE (in INR ₹) ----------
    const allProducts = [
        { id: 101, name: 'Hybrid Tomato Seeds', category: 'Seeds', desc: 'High yield, 50g pack', price: 450, oldPrice: 600, icon: 'fa-seedling' },
        { id: 102, name: 'Basmati Rice Seeds', category: 'Seeds', desc: 'Premium quality, 5kg', price: 1200, oldPrice: 1500, icon: 'fa-seedling' },
        { id: 103, name: 'Marigold Seeds', category: 'Seeds', desc: 'Golden glow, 20g', price: 250, oldPrice: 350, icon: 'fa-seedling' },
        { id: 201, name: 'Power Tiller 7HP', category: 'Machinery', desc: 'Petrol Engine, Heavy Duty', price: 48500, oldPrice: 55000, icon: 'fa-tractor' },
        { id: 202, name: 'Manual Seed Drill', category: 'Machinery', desc: 'Single row precision', price: 4500, oldPrice: 6200, icon: 'fa-tractor' },
        { id: 203, name: 'Electric Grass Cutter', category: 'Machinery', desc: '1200W High Power', price: 8900, oldPrice: 11500, icon: 'fa-tractor' },
        { id: 301, name: 'NPK Fertilizer 19:19:19', category: 'Fertilizers', desc: 'Water soluble, 1kg', price: 180, oldPrice: 240, icon: 'fa-flask' },
        { id: 302, name: 'Organic Vermicompost', category: 'Fertilizers', desc: 'Pure Earthworm casting, 10kg', price: 550, oldPrice: 700, icon: 'fa-flask' },
        { id: 303, name: 'Neem Oil Concentrate', category: 'Fertilizers', desc: 'Pest control, 500ml', price: 320, oldPrice: 450, icon: 'fa-flask' },
        { id: 401, name: 'Garden Tool Kit', category: 'Tools', desc: '5 Piece Heavy Duty Set', price: 950, oldPrice: 1200, icon: 'fa-cut' },
        { id: 402, name: 'Steel Hand Hoe', category: 'Tools', desc: 'Forged steel with handle', price: 450, oldPrice: 600, icon: 'fa-cut' },
    ];

    // ---------- Application State ----------
    let currentProducts = [...allProducts];
    let cart = [];
    let loggedInUser = null;
    let orders = [];
    let userProfiles = {};
    
    // Load orders from localStorage if available
    const storedOrders = localStorage.getItem('orders');
    if (storedOrders) {
        orders = JSON.parse(storedOrders);
    }
    
    // Load user profiles from localStorage if available
    const storedProfiles = localStorage.getItem('userProfiles');
    if (storedProfiles) {
        userProfiles = JSON.parse(storedProfiles);
    }
    
    // Load products from localStorage if available
    const storedProducts = localStorage.getItem('products');
    if (storedProducts) {
        // Update both allProducts and currentProducts with stored data
        const products = JSON.parse(storedProducts);
        allProducts.length = 0; // Clear existing array
        allProducts.push(...products);
        currentProducts.length = 0; // Clear current products
        currentProducts.push(...products);
    }
    
    // Load login state from localStorage
    const storedUser = localStorage.getItem('loggedInUser');
    if (storedUser) {
        loggedInUser = storedUser;
    }

    // ---------- DOM Elements ----------
    const grid = document.getElementById('productGrid');
    const pageTitle = document.getElementById('currentPageTitle');
    const backLink = document.getElementById('backToAllLink');
    const adminPanel = document.getElementById('adminOrdersPanel');
    const orderListDiv = document.getElementById('orderList');
    const cartCountSpan = document.getElementById('cartCount');
    const cartItemsList = document.getElementById('cartItemsList');
    const cartTotalSpan = document.getElementById('cartTotalAmount');
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    const cartIcon = document.getElementById('cartIcon');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const loginModal = document.getElementById('loginModal');
    const loginTrigger = document.getElementById('loginTrigger');
    const registerTrigger = document.getElementById('registerTrigger');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const tabUser = document.getElementById('tabUser');
    const tabAdmin = document.getElementById('tabAdmin');
    const loginSubmit = document.getElementById('loginSubmitBtn');
    const loginUsername = document.getElementById('loginUsername');
    const loginPassword = document.getElementById('loginPassword');
    const userIcon = document.getElementById('userIcon');
    const userProfileModal = document.getElementById('userProfileModal');
    const closeProfileBtn = document.getElementById('closeProfileBtn');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');

    // ---------- Utility Functions ----------
    
    /**
     * Update user interface based on login status
     */
    function updateUserInterface() {
        if (loggedInUser) {
            // Update user links to show logged in user
            const userLinks = document.getElementById('userLinks');
            userLinks.innerHTML = `
                <span><i class="fas fa-user"></i> ${loggedInUser}</span>
                <a href="#" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</a>
            `;
            
            // Add logout event listener
            document.getElementById('logoutBtn').addEventListener('click', (e) => {
                e.preventDefault();
                loggedInUser = null;
                // Clear login state from localStorage
                localStorage.removeItem('loggedInUser');
                updateUserInterface();
                location.reload();
            });
        } else {
            // Reset to original login/register links
            const userLinks = document.getElementById('userLinks');
            userLinks.innerHTML = `
                <a href="#" id="loginTrigger"><i class="fas fa-sign-in-alt"></i> Login</a>
                <a href="#" id="registerTrigger"><i class="fas fa-user-plus"></i> Register</a>
            `;
            
            // Re-attach event listeners
            document.getElementById('loginTrigger').addEventListener('click', (e) => { 
                e.preventDefault(); 
                loginModal.classList.add('active'); 
            });
            
            document.getElementById('registerTrigger').addEventListener('click', (e) => { 
                e.preventDefault(); 
                alert('Registration open for all Indian farmers! Just login with any name for this demo.'); 
            });
        }
    }

    /**
     * Show user profile modal
     */
    function showUserProfile() {
        if (!loggedInUser) {
            loginModal.classList.add('active');
            return;
        }
        
        // If admin is logged in, redirect to admin dashboard
        if (loggedInUser === 'admin') {
            // Check if we're already on admin page
            if (window.location.pathname.includes('admin.html')) {
                // Already on admin page, do nothing
                return;
            } else {
                // Redirect to admin dashboard
                window.location.href = 'admin.html';
                return;
            }
        }
        
        // Show user profile for regular users
        const userOrders = orders.filter(o => o.user === loggedInUser);
        const currentCartItems = cart.length;
        
        // Get or create user profile
        if (!userProfiles[loggedInUser]) {
            userProfiles[loggedInUser] = {
                name: loggedInUser,
                email: `${loggedInUser.toLowerCase().replace(/\s+/g, '.')}@agrocenter.in`,
                phone: `+91-XXXXXX-XXXX`,
                address: 'Farm Address, Village, District, State - PINCODE',
                joinDate: new Date().toLocaleDateString('en-IN')
            };
            // Save user profiles to localStorage
            localStorage.setItem('userProfiles', JSON.stringify(userProfiles));
        }
        
        const profile = userProfiles[loggedInUser];
        
        // Update profile modal content
        const profileContent = document.getElementById('profileContent');
        profileContent.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <h3>${profile.name}</h3>
                <p>Member since ${profile.joinDate}</p>
            </div>
            
            <div class="profile-sections">
                <div class="profile-section">
                    <h4><i class="fas fa-user"></i> Personal Information</h4>
                    <div class="info-grid">
                        <div class="info-item">
                            <label>Email:</label>
                            <span>${profile.email}</span>
                        </div>
                        <div class="info-item">
                            <label>Phone:</label>
                            <span>${profile.phone}</span>
                        </div>
                        <div class="info-item">
                            <label>Address:</label>
                            <span>${profile.address}</span>
                        </div>
                    </div>
                </div>
                
                <div class="profile-section">
                    <h4><i class="fas fa-shopping-bag"></i> Order Summary</h4>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <strong>${userOrders.length}</strong>
                            <span>Total Orders</span>
                        </div>
                        <div class="stat-item">
                            <strong>${currentCartItems}</strong>
                            <span>Cart Items</span>
                        </div>
                        <div class="stat-item">
                            <strong>${formatINR(userOrders.reduce((sum, order) => sum + order.total, 0))}</strong>
                            <span>Total Spent</span>
                        </div>
                    </div>
                </div>
                
                <div class="profile-section">
                    <h4><i class="fas fa-history"></i> Recent Orders</h4>
                    <div class="orders-list">
                        ${userOrders.length === 0 ? 
                            '<p class="no-orders">No orders yet</p>' : 
                            userOrders.slice(-3).reverse().map(order => `
                                <div class="order-item">
                                    <div class="order-info">
                                        <strong>Order #${order.id}</strong>
                                        <span>${order.date}</span>
                                    </div>
                                    <div class="order-total">${formatINR(order.total)}</div>
                                </div>
                            `).join('')
                        }
                    </div>
                </div>
            </div>
        `;
        
        userProfileModal.classList.add('active');
        overlay.classList.add('active');
    }

    /**
     * Format number to Indian Currency format
     * @param {number} num - The number to format
     * @returns {string} Formatted Indian currency string
     */
    function formatINR(num) {
        return '₹' + num.toLocaleString('en-IN');
    }

    /**
     * Render products to the grid
     * @param {Array} productsArray - Array of products to render
     */
    function renderProducts(productsArray) {
        grid.innerHTML = '';
        if (productsArray.length === 0) {
            grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:3rem;">🌿 no products match</div>';
            return;
        }
        productsArray.forEach(p => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-img"><i class="fas ${p.icon}"></i></div>
                <span class="product-category">${p.category}</span>
                <div class="product-title">${p.name}</div>
                <div class="product-desc">${p.desc}</div>
                <div class="price-row">
                    <span class="current-price">${formatINR(p.price)}</span>
                    <span class="old-price">${formatINR(p.oldPrice)}</span>
                </div>
                <button class="add-to-cart" data-id="${p.id}"><i class="fas fa-cart-plus"></i> Add to cart</button>
            `;
            grid.appendChild(card);
        });
    }

    /**
     * Filter products by category
     * @param {string} cat - Category to filter by ('all' for all products)
     */
    function filterCategory(cat) {
        if (cat === 'all') {
            currentProducts = [...allProducts];
            pageTitle.innerText = 'All products';
            backLink.style.display = 'none';
        } else {
            const filtered = allProducts.filter(p => p.category.toLowerCase() === cat.toLowerCase());
            currentProducts = filtered;
            pageTitle.innerText = cat;
            backLink.style.display = 'inline-block';
        }
        renderProducts(currentProducts);
    }

    /**
     * Update cart UI and display
     */
    function updateCartUI() {
        const totalItems = cart.reduce((acc, i) => acc + i.quantity, 0);
        cartCountSpan.innerText = totalItems;
        cartItemsList.innerHTML = '';
        if (cart.length === 0) {
            cartItemsList.innerHTML = '<li style="text-align:center;">cart empty</li>';
        } else {
            cart.forEach((item, idx) => {
                const li = document.createElement('li');
                li.className = 'cart-item';
                li.innerHTML = `
                    <div class="cart-item-info">
                        <span>${item.name}</span>
                        <small>${formatINR(item.price)} x ${item.quantity}</small>
                    </div>
                    <button class="cart-item-remove" data-cartindex="${idx}"><i class="fas fa-trash-alt"></i></button>
                `;
                cartItemsList.appendChild(li);
            });
        }
        const total = cart.reduce((acc, i) => acc + (i.price * i.quantity), 0);
        cartTotalSpan.innerText = formatINR(total);

        // Add event listeners to remove buttons
        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.currentTarget.getAttribute('data-cartindex');
                if (index !== null) {
                    cart.splice(index, 1);
                    updateCartUI();
                }
            });
        });
    }

    /**
     * Add product to cart
     * @param {number} productId - ID of product to add
     */
    function addToCart(productId) {
        const product = allProducts.find(p => p.id === productId);
        if (!product) return;
        const existing = cart.find(item => item.id === productId);
        if (existing) existing.quantity += 1;
        else cart.push({ ...product, quantity: 1 });
        updateCartUI();
        cartSidebar.classList.add('active');
        overlay.classList.add('active');
    }

    /**
     * Place order with current cart items
     */
    function placeOrder() {
        if (cart.length === 0) { 
            alert('Your cart is empty'); 
            return; 
        }
        if (!loggedInUser) {
            alert('Please login as a user or admin to complete your purchase.');
            loginModal.classList.add('active');
            return;
        }
        const order = {
            id: 'IND-' + Date.now(),
            items: cart.map(i => ({ name: i.name, qty: i.quantity, price: i.price })),
            total: cart.reduce((acc,i) => acc + i.price * i.quantity, 0),
            user: loggedInUser,
            date: new Date().toLocaleString('en-IN'),
            status: 'pending'
        };
        orders.push(order);
        // Save orders to localStorage for admin dashboard access
        localStorage.setItem('orders', JSON.stringify(orders));
        alert(`Dhanyavad! Order placed successfully. Order ID: ${order.id}`);
        cart = [];
        updateCartUI();
        if (loggedInUser === 'admin') renderAdminOrders();
    }

    /**
     * Render admin orders panel with user management
     */
    function renderAdminOrders() {
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;
        const totalUsers = Object.keys(userProfiles).length;
        
        adminPanel.innerHTML = `
            <h3><i class="fas fa-tachometer-alt"></i> Admin Dashboard</h3>
            
            <!-- Statistics Dashboard -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin: 1rem 0;">
                <div style="background: white; padding: 1.5rem; border-radius: 20px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                    <i class="fas fa-rupee-sign" style="font-size: 2rem; color: var(--green-lime);"></i>
                    <h4>Total Revenue</h4>
                    <strong>${formatINR(totalRevenue)}</strong>
                </div>
                <div style="background: white; padding: 1.5rem; border-radius: 20px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                    <i class="fas fa-shopping-cart" style="font-size: 2rem; color: var(--soil);"></i>
                    <h4>Total Orders</h4>
                    <strong>${totalOrders}</strong>
                </div>
                <div style="background: white; padding: 1.5rem; border-radius: 20px; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                    <i class="fas fa-users" style="font-size: 2rem; color: var(--green-deep);"></i>
                    <h4>Total Users</h4>
                    <strong>${totalUsers}</strong>
                </div>
            </div>
            
            <!-- Admin Actions -->
            <div style="margin: 2rem 0;">
                <h4><i class="fas fa-cogs"></i> Admin Actions</h4>
                <div style="display: flex; gap: 1rem; margin-top: 1rem; flex-wrap: wrap;">
                    <button onclick="toggleProductManagement()" style="background: var(--green-lime); color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 25px; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-box"></i> Manage Products
                    </button>
                    <button onclick="toggleUserManagement()" style="background: var(--green-lime); color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 25px; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-users-cog"></i> Manage Users
                    </button>
                </div>
            </div>
            
            <!-- Product Management Section -->
            <div style="margin: 2rem 0;">
                <h4><i class="fas fa-box"></i> Product Management</h4>
                <div id="productManagementContainer">
                    ${renderProductManagement()}
                </div>
            </div>
            
            <!-- User Management Section -->
            <div style="margin: 2rem 0;">
                <h4><i class="fas fa-users"></i> Registered Users Management</h4>
                <div id="userManagementContainer">
                    ${renderUserManagement()}
                </div>
            </div>
            
            <!-- Recent Orders -->
            <div style="margin: 2rem 0;">
                <h4><i class="fas fa-clipboard-list"></i> Recent Orders</h4>
                <div class="order-list" id="orderList">
                    ${orders.length === 0 ? '<p>No orders yet</p>' : orders.map(o => `
                        <div class="order-card">
                            <div><strong>#${o.id}</strong><br><small>${o.date}</small></div>
                            <div style="flex:1; margin:0 1rem;">${o.items.map(i=>`${i.qty}× ${i.name}`).join(', ')}</div>
                            <div><strong>${formatINR(o.total)}</strong><br>By: ${o.user}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    /**
     * Render product management table
     */
    function renderProductManagement() {
        return `
            <div style="background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: var(--green-lime); color: white;">
                                <th style="padding: 1rem; text-align: left;">Product ID</th>
                                <th style="padding: 1rem; text-align: left;">Name</th>
                                <th style="padding: 1rem; text-align: left;">Category</th>
                                <th style="padding: 1rem; text-align: left;">Price</th>
                                <th style="padding: 1rem; text-align: left;">Old Price</th>
                                <th style="padding: 1rem; text-align: left;">Description</th>
                                <th style="padding: 1rem; text-align: center;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${allProducts.map(product => `
                                <tr style="border-bottom: 1px solid #f0f0f0;">
                                    <td style="padding: 1rem; font-weight: 600;">${product.id}</td>
                                    <td style="padding: 1rem;">
                                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                                            <i class="fas ${product.icon}" style="color: var(--green-deep);"></i>
                                            <span>${product.name}</span>
                                        </div>
                                    </td>
                                    <td style="padding: 1rem;">${product.category}</td>
                                    <td style="padding: 1rem; font-weight: 600; color: var(--soil);">${formatINR(product.price)}</td>
                                    <td style="padding: 1rem; color: #999; text-decoration: line-through;">${formatINR(product.oldPrice)}</td>
                                    <td style="padding: 1rem; color: #666; font-size: 0.9rem;">${product.desc}</td>
                                    <td style="padding: 1rem; text-align: center;">
                                        <button onclick="editProduct(${product.id})" style="background: var(--green-lime); color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 15px; cursor: pointer; margin: 0 0.2rem;">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button onclick="deleteProduct(${product.id})" style="background: #e74c3c; color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 15px; cursor: pointer; margin: 0 0.2rem;">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div style="padding: 1rem; border-top: 1px solid #f0f0f0;">
                    <button onclick="addNewProduct()" style="background: var(--green-lime); color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 25px; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-plus"></i> Add New Product
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Toggle product management view
     */
    function toggleProductManagement() {
        const container = document.getElementById('productManagementContainer');
        if (container.style.display === 'none') {
            container.style.display = 'block';
            container.innerHTML = renderProductManagement();
        } else {
            container.style.display = 'none';
        }
    }

    /**
     * Edit product information
     */
    function editProduct(productId) {
        const product = allProducts.find(p => p.id === productId);
        if (!product) return;
        
        const newName = prompt(`Edit product name:`, product.name);
        if (newName && newName !== product.name) {
            product.name = newName;
            
            const newPrice = prompt(`Edit product price (current: ${product.price}):`, product.price);
            if (newPrice && !isNaN(newPrice)) {
                product.price = parseFloat(newPrice);
            }
            
            const newDesc = prompt(`Edit product description:`, product.desc);
            if (newDesc && newDesc !== product.desc) {
                product.desc = newDesc;
            }
            
            alert('Product updated successfully!');
            renderProductManagement();
            renderProducts(currentProducts); // Refresh product display
        }
    }

    /**
     * Delete product
     */
    function deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            const index = allProducts.findIndex(p => p.id === productId);
            if (index > -1) {
                const productName = allProducts[index].name;
                allProducts.splice(index, 1);
                
                // Also remove from current products if it's there
                const currentIndex = currentProducts.findIndex(p => p.id === productId);
                if (currentIndex > -1) {
                    currentProducts.splice(currentIndex, 1);
                }
                
                alert(`${productName} has been deleted successfully!`);
                renderProductManagement();
                renderProducts(currentProducts); // Refresh product display
            }
        }
    }

    /**
     * Add new product
     */
    function addNewProduct() {
        const name = prompt('Enter product name:');
        if (!name) return;
        
        const category = prompt('Enter product category (Seeds, Machinery, Fertilizers, Tools):');
        if (!category) return;
        
        const price = prompt('Enter product price:');
        if (!price || isNaN(price)) return;
        
        const oldPrice = prompt('Enter old price (for discount display):');
        if (!oldPrice || isNaN(oldPrice)) return;
        
        const desc = prompt('Enter product description:');
        if (!desc) return;
        
        const newProduct = {
            id: Math.max(...allProducts.map(p => p.id)) + 1,
            name: name,
            category: category,
            desc: desc,
            price: parseFloat(price),
            oldPrice: parseFloat(oldPrice),
            icon: 'fa-seedling' // Default icon
        };
        
        allProducts.push(newProduct);
        alert(`${name} has been added successfully!`);
        renderProductManagement();
        renderProducts(currentProducts); // Refresh product display
    }
    /**
     * Render user management table
     */
    function renderUserManagement() {
        const users = Object.keys(userProfiles);
        if (users.length === 0) {
            return '<p style="text-align: center; padding: 2rem; color: #666;">No registered users yet</p>';
        }
        
        return `
            <div style="background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: var(--green-lime); color: white;">
                                <th style="padding: 1rem; text-align: left;">User Name</th>
                                <th style="padding: 1rem; text-align: left;">Email</th>
                                <th style="padding: 1rem; text-align: left;">Phone</th>
                                <th style="padding: 1rem; text-align: left;">Join Date</th>
                                <th style="padding: 1rem; text-align: left;">Orders</th>
                                <th style="padding: 1rem; text-align: left;">Total Spent</th>
                                <th style="padding: 1rem; text-align: center;">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(username => {
                                const profile = userProfiles[username];
                                const userOrders = orders.filter(o => o.user === username);
                                const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
                                
                                return `
                                    <tr style="border-bottom: 1px solid #f0f0f0;">
                                        <td style="padding: 1rem;">
                                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-user-circle" style="color: var(--green-deep);"></i>
                                                <strong>${profile.name}</strong>
                                            </div>
                                        </td>
                                        <td style="padding: 1rem; color: #666;">${profile.email}</td>
                                        <td style="padding: 1rem; color: #666;">${profile.phone}</td>
                                        <td style="padding: 1rem; color: #666;">${profile.joinDate}</td>
                                        <td style="padding: 1rem;">
                                            <span style="background: #e8f5e8; color: var(--green-deep); padding: 0.3rem 0.8rem; border-radius: 15px; font-weight: 600;">
                                                ${userOrders.length}
                                            </span>
                                        </td>
                                        <td style="padding: 1rem; font-weight: 600; color: var(--soil);">${formatINR(totalSpent)}</td>
                                        <td style="padding: 1rem; text-align: center;">
                                            <button onclick="viewUserDetails('${username}')" style="background: var(--green-lime); color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 15px; cursor: pointer; margin: 0 0.2rem;">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button onclick="editUser('${username}')" style="background: var(--soil); color: white; border: none; padding: 0.4rem 0.8rem; border-radius: 15px; cursor: pointer; margin: 0 0.2rem;">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    /**
     * Toggle user management view
     */
    function toggleUserManagement() {
        const container = document.getElementById('userManagementContainer');
        if (container.style.display === 'none') {
            container.style.display = 'block';
            container.innerHTML = renderUserManagement();
        } else {
            container.style.display = 'none';
        }
    }

    /**
     * View detailed user information
     */
    function viewUserDetails(username) {
        const profile = userProfiles[username];
        const userOrders = orders.filter(o => o.user === username);
        const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
        
        alert(`User Details:\n\nName: ${profile.name}\nEmail: ${profile.email}\nPhone: ${profile.phone}\nAddress: ${profile.address}\nJoin Date: ${profile.joinDate}\n\nOrder Summary:\nTotal Orders: ${userOrders.length}\nTotal Spent: ${formatINR(totalSpent)}\n\nRecent Orders:\n${userOrders.slice(-3).map(o => `#${o.id} - ${formatINR(o.total)}`).join('\n')}`);
    }

    /**
     * Edit user information (placeholder)
     */
    function editUser(username) {
        const profile = userProfiles[username];
        const newEmail = prompt(`Edit email for ${username}:`, profile.email);
        if (newEmail && newEmail !== profile.email) {
            userProfiles[username].email = newEmail;
            // Save to localStorage
            localStorage.setItem('userProfiles', JSON.stringify(userProfiles));
            alert('User email updated successfully!');
            renderAdminOrders(); // Refresh the admin panel
        }
    }

    /**
     * Search products based on query
     */
    function searchProducts(query) {
        if (!query.trim()) {
            // If search is empty, show all products
            currentProducts = [...allProducts];
            pageTitle.textContent = 'All Products';
            backLink.style.display = 'none';
        } else {
            // Filter products based on search query
            const searchTerm = query.toLowerCase().trim();
            currentProducts = allProducts.filter(product => 
                product.name.toLowerCase().includes(searchTerm) ||
                product.category.toLowerCase().includes(searchTerm) ||
                product.desc.toLowerCase().includes(searchTerm)
            );
            
            // Update page title to show search results
            pageTitle.textContent = `Search Results for "${query}"`;
            backLink.style.display = 'inline-block';
            
            // Show message if no results found
            if (currentProducts.length === 0) {
                pageTitle.innerHTML = `
                    <div class="search-results-header">
                        <h2>No Results Found</h2>
                        <p>We couldn't find any products matching "${query}"</p>
                    </div>
                `;
            }
        }
        
        renderProducts(currentProducts);
    }

    /**
     * Clear search and show all products
     */
    function clearSearch() {
        searchInput.value = '';
        currentProducts = [...allProducts];
        pageTitle.textContent = 'All Products';
        backLink.style.display = 'none';
        renderProducts(currentProducts);
    }
    const closeAll = () => {
        cartSidebar.classList.remove('active');
        overlay.classList.remove('active');
        loginModal.classList.remove('active');
        userProfileModal.classList.remove('active');
    };

    // ---------- Event Listeners ----------
    
    // Category navigation links
    document.querySelectorAll('.page-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            filterCategory(link.dataset.page);
        });
    });
    
    // Search functionality
    searchBtn.addEventListener('click', () => {
        const query = searchInput.value;
        searchProducts(query);
    });
    
    // Search on Enter key
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = searchInput.value;
            searchProducts(query);
        }
    });
    
    // Clear search on Escape key
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            clearSearch();
        }
    });
    
    // Back to all products link
    backLink.addEventListener('click', (e) => {
        e.preventDefault();
        clearSearch();
    });

    // Add to cart buttons (event delegation)
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
            const btn = e.target.closest('.add-to-cart');
            const id = parseInt(btn.getAttribute('data-id'));
            addToCart(id);
        }
    });

    // Cart icon click
    cartIcon.addEventListener('click', () => {
        cartSidebar.classList.add('active');
        overlay.classList.add('active');
    });

    // Close cart and overlay
    closeCartBtn.addEventListener('click', closeAll);
    overlay.addEventListener('click', closeAll);
    closeModalBtn.addEventListener('click', closeAll);

    // Checkout button
    checkoutBtn.addEventListener('click', placeOrder);

    // Login/Register triggers
    loginTrigger.addEventListener('click', (e) => { 
        e.preventDefault(); 
        loginModal.classList.add('active'); 
    });
    
    registerTrigger.addEventListener('click', (e) => { 
        e.preventDefault(); 
        alert('Registration open for all Indian farmers! Just login with any name for this demo.'); 
    });
    
    userIcon.addEventListener('click', showUserProfile);

    // Tab switching
    tabUser.addEventListener('click', () => {
        tabUser.classList.add('active');
        tabAdmin.classList.remove('active');
    });
    
    tabAdmin.addEventListener('click', () => {
        tabAdmin.classList.add('active');
        tabUser.classList.remove('active');
    });

    // Login submit
    loginSubmit.addEventListener('click', (e) => {
        e.preventDefault();
        const isAdmin = tabAdmin.classList.contains('active');
        const username = loginUsername.value.trim();
        const password = loginPassword.value.trim();
        
        // Input validation
        if (!username || !password) {
            alert('Please enter both username and password');
            return;
        }
        
        if (isAdmin) {
            // Check admin credentials: username: admin, password: admin123
            if (username === 'admin' && password === 'admin123') {
                loggedInUser = 'admin';
                // Save login state to localStorage for both main site and admin
                localStorage.setItem('loggedInUser', 'admin');
                localStorage.setItem('isAdminLoggedIn', 'true');
                alert('Logged in as Administrator');
                // Set admin session and redirect to admin dashboard
                window.location.href = 'admin.html';
                return; // Stop further execution
            } else {
                alert('Invalid Admin credentials.\n\nCorrect credentials:\nUsername: admin\nPassword: admin123');
                return;
            }
        } else {
            // For regular users, any username/password works for demo
            loggedInUser = username;
            // Save login state to localStorage
            localStorage.setItem('loggedInUser', username);
            alert(`Namaste ${username}! You are now logged in.`);
        }
        loginModal.classList.remove('active');
        updateUserInterface();
        if (loggedInUser === 'admin') {
            adminPanel.style.display = 'block';
            renderAdminOrders();
        } else {
            adminPanel.style.display = 'none';
        }
    });

    // Close profile modal
    closeProfileBtn.addEventListener('click', () => {
        userProfileModal.classList.remove('active');
        overlay.classList.remove('active');
    });

    // Make functions globally accessible for onclick handlers
    window.toggleProductManagement = toggleProductManagement;
    window.editProduct = editProduct;
    window.deleteProduct = deleteProduct;
    window.addNewProduct = addNewProduct;
    window.toggleUserManagement = toggleUserManagement;
    window.viewUserDetails = viewUserDetails;
    window.editUser = editUser;
    window.searchProducts = searchProducts;
    window.clearSearch = clearSearch;

    // ---------- Initialize Application ----------
    filterCategory('all');
    updateCartUI();
    
    // Update UI based on login state
    updateUserInterface();
    
    // Listen for localStorage changes (product updates from admin dashboard)
    window.addEventListener('storage', function(event) {
        if (event.key === 'products') {
            // Refresh products from localStorage
            const products = JSON.parse(event.newValue || '[]');
            allProducts.length = 0;
            allProducts.push(...products);
            currentProducts.length = 0;
            currentProducts.push(...products);
            
            // Re-render current view
            renderProducts(currentProducts);
        }
    });

})();
