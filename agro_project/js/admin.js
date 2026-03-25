/**
 * AgroCenter Admin Dashboard JavaScript
 * Handles all admin functionality including navigation, data management, and UI interactions
 */

// Import shared data and functions from main script
// Note: In a real application, this would be properly modularized

(function() {
    'use strict';

    // Check if admin is logged in
    function checkAdminAuth() {
        // In a real app, this would check session/cookies
        // For demo, we'll use localStorage
        const isAdmin = localStorage.getItem('isAdminLoggedIn');
        if (!isAdmin) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    }

    // Initialize admin dashboard
    function initAdminDashboard() {
        if (!checkAdminAuth()) return;
        
        // Load initial data
        loadDashboardData();
        renderProductsTable();
        renderUsersTable();
        renderOrdersTable();
        
        // Show dashboard section by default
        showSection('dashboard');
    }

    // Navigation
    function showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Show selected section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Add active class to corresponding nav link
        const targetLink = document.querySelector(`[href="#${sectionName}"]`);
        if (targetLink) {
            targetLink.classList.add('active');
        }
        
        // Load section-specific data
        switch(sectionName) {
            case 'dashboard':
                loadDashboardData();
                break;
            case 'products':
                renderProductsTable();
                break;
            case 'users':
                renderUsersTable();
                break;
            case 'orders':
                renderOrdersTable();
                break;
        }
    }

    // Load dashboard statistics
    function loadDashboardData() {
        // Get data from localStorage or use defaults
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const users = JSON.parse(localStorage.getItem('userProfiles') || '{}');
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        
        // Calculate statistics
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;
        const totalUsers = Object.keys(users).length;
        const totalProducts = products.length;
        
        // Update dashboard stats
        document.getElementById('totalRevenue').textContent = formatINR(totalRevenue);
        document.getElementById('totalOrders').textContent = totalOrders;
        document.getElementById('totalUsers').textContent = totalUsers;
        document.getElementById('totalProducts').textContent = totalProducts;
        
        // Load recent orders
        loadRecentOrders(orders);
        
        // Load new users
        loadNewUsers(users);
    }

    // Load recent orders for dashboard
    function loadRecentOrders(orders) {
        const recentOrdersList = document.getElementById('recentOrdersList');
        const recentOrders = orders.slice(-5).reverse();
        
        if (recentOrders.length === 0) {
            recentOrdersList.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">No recent orders</p>';
            return;
        }
        
        recentOrdersList.innerHTML = recentOrders.map(order => `
            <div class="order-item">
                <div class="order-info">
                    <strong>#${order.id}</strong>
                    <span>${order.date}</span>
                </div>
                <div class="order-amount">${formatINR(order.total)}</div>
            </div>
        `).join('');
    }

    // Load new users for dashboard
    function loadNewUsers(users) {
        const newUsersList = document.getElementById('newUsersList');
        const userList = Object.keys(users).slice(-5).reverse();
        
        if (userList.length === 0) {
            newUsersList.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">No new users</p>';
            return;
        }
        
        newUsersList.innerHTML = userList.map(username => {
            const user = users[username];
            return `
                <div class="user-item">
                    <div class="user-info">
                        <strong>${user.name}</strong>
                        <span>Joined: ${user.joinDate}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Render products table
    function renderProductsTable() {
        const products = JSON.parse(localStorage.getItem('products') || getDefaultProducts());
        const productsTable = document.getElementById('productsTable');
        
        if (products.length === 0) {
            productsTable.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">No products found</p>';
            return;
        }
        
        productsTable.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Old Price</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(product => `
                        <tr>
                            <td>${product.id}</td>
                            <td>
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <i class="fas ${product.icon}" style="color: #1f4d2e;"></i>
                                    ${product.name}
                                </div>
                            </td>
                            <td>${product.category}</td>
                            <td style="font-weight: 600; color: #28a745;">${formatINR(product.price)}</td>
                            <td style="color: #6c757d; text-decoration: line-through;">${formatINR(product.oldPrice)}</td>
                            <td>${product.desc}</td>
                            <td>
                                <div class="action-buttons">
                                    <button class="btn-action edit" onclick="editProduct(${product.id})" title="Edit">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button class="btn-action delete" onclick="deleteProduct(${product.id})" title="Delete">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    // Render users table
    function renderUsersTable() {
        const users = JSON.parse(localStorage.getItem('userProfiles') || '{}');
        const usersTable = document.getElementById('usersTable');
        const userList = Object.keys(users);
        
        if (userList.length === 0) {
            usersTable.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">No users found</p>';
            return;
        }
        
        usersTable.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Username</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Join Date</th>
                        <th>Orders</th>
                        <th>Total Spent</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${userList.map(username => {
                        const user = users[username];
                        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
                        const userOrders = orders.filter(o => o.user === username);
                        const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
                        
                        return `
                            <tr>
                                <td><strong>${username}</strong></td>
                                <td>${user.name}</td>
                                <td>${user.email}</td>
                                <td>${user.phone}</td>
                                <td>${user.joinDate}</td>
                                <td><span class="badge">${userOrders.length}</span></td>
                                <td style="font-weight: 600; color: #28a745;">${formatINR(totalSpent)}</td>
                                <td>
                                    <div class="action-buttons">
                                        <button class="btn-action view" onclick="viewUserDetails('${username}')" title="View Details">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        <button class="btn-action edit" onclick="editUser('${username}')" title="Edit">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }

    // Render orders table
    function renderOrdersTable() {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const ordersTable = document.getElementById('ordersTable');
        
        if (orders.length === 0) {
            ordersTable.innerHTML = '<p style="text-align: center; color: #6c757d; padding: 2rem;">No orders found</p>';
            return;
        }
        
        ordersTable.innerHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(order => {
                        const status = order.status || 'pending';
                        return `
                            <tr>
                                <td><strong>${order.id}</strong></td>
                                <td>${order.date}</td>
                                <td>${order.user}</td>
                                <td>${order.items.map(i => `${i.qty}× ${i.name}`).join(', ')}</td>
                                <td style="font-weight: 600; color: #28a745;">${formatINR(order.total)}</td>
                                <td><span class="badge status-${status}">${status.charAt(0).toUpperCase() + status.slice(1)}</span></td>
                                <td>
                                    <div class="action-buttons">
                                        <button class="btn-action view" onclick="viewOrderDetails('${order.id}')" title="View Details">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        ${status === 'pending' ? `
                                            <button class="btn-action accept" onclick="acceptOrder('${order.id}')" title="Accept Order">
                                                <i class="fas fa-check"></i>
                                            </button>
                                        ` : ''}
                                        ${status === 'processing' ? `
                                            <button class="btn-action complete" onclick="completeOrder('${order.id}')" title="Complete Order">
                                                <i class="fas fa-truck"></i>
                                            </button>
                                        ` : ''}
                                    </div>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    }

    // Product management functions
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
        
        const products = JSON.parse(localStorage.getItem('products') || getDefaultProducts());
        const newProduct = {
            id: Math.max(...products.map(p => p.id)) + 1,
            name: name,
            category: category,
            desc: desc,
            price: parseFloat(price),
            oldPrice: parseFloat(oldPrice),
            icon: 'fa-seedling'
        };
        
        products.push(newProduct);
        localStorage.setItem('products', JSON.stringify(products));
        
        alert(`${name} has been added successfully!`);
        renderProductsTable();
    }

    function editProduct(productId) {
        const products = JSON.parse(localStorage.getItem('products') || getDefaultProducts());
        const product = products.find(p => p.id === productId);
        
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
            
            localStorage.setItem('products', JSON.stringify(products));
            
            alert('Product updated successfully!');
            renderProductsTable();
            renderProducts(currentProducts); // Refresh product display
        }
    }

    function deleteProduct(productId) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        
        const products = JSON.parse(localStorage.getItem('products') || getDefaultProducts());
        const index = products.findIndex(p => p.id === productId);
        
        if (index > -1) {
            const productName = products[index].name;
            products.splice(index, 1);
            localStorage.setItem('products', JSON.stringify(products));
            
            alert(`${productName} has been deleted successfully!`);
            renderProductsTable();
            renderProducts(currentProducts); // Refresh product display
        }
    }

    // Order management functions
    function acceptOrder(orderId) {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const order = orders.find(o => o.id === orderId);
        
        if (!order) return;
        
        if (confirm(`Accept order ${orderId}? This will change status to 'Processing'.`)) {
            order.status = 'processing';
            localStorage.setItem('orders', JSON.stringify(orders));
            alert(`Order ${orderId} has been accepted and is now being processed!`);
            renderOrdersTable();
        }
    }

    function completeOrder(orderId) {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const order = orders.find(o => o.id === orderId);
        
        if (!order) return;
        
        if (confirm(`Complete order ${orderId}? This will change status to 'Delivered'.`)) {
            order.status = 'delivered';
            localStorage.setItem('orders', JSON.stringify(orders));
            alert(`Order ${orderId} has been marked as delivered!`);
            renderOrdersTable();
        }
    }

    function viewOrderDetails(orderId) {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const order = orders.find(o => o.id === orderId);
        
        if (!order) return;
        
        const status = order.status || 'pending';
        alert(`Order Details:\n\nOrder ID: ${order.id}\nDate: ${order.date}\nCustomer: ${order.user}\nStatus: ${status.charAt(0).toUpperCase() + status.slice(1)}\nItems:\n${order.items.map(i => `${i.qty}× ${i.name}`).join('\n')}\nTotal: ${formatINR(order.total)}`);
    }

    // User management functions
    function viewUserDetails(username) {
        const users = JSON.parse(localStorage.getItem('userProfiles') || '{}');
        const user = users[username];
        
        if (!user) return;
        
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const userOrders = orders.filter(o => o.user === username);
        const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
        
        alert(`User Details:\n\nName: ${user.name}\nEmail: ${user.email}\nPhone: ${user.phone}\nAddress: ${user.address}\nJoin Date: ${user.joinDate}\n\nOrder Summary:\nTotal Orders: ${userOrders.length}\nTotal Spent: ${formatINR(totalSpent)}`);
    }

    function editUser(username) {
        const users = JSON.parse(localStorage.getItem('userProfiles') || '{}');
        const user = users[username];
        
        if (!user) return;
        
        const newEmail = prompt(`Edit email for ${username}:`, user.email);
        if (newEmail && newEmail !== user.email) {
            user.email = newEmail;
            localStorage.setItem('userProfiles', JSON.stringify(users));
            alert('User email updated successfully!');
            renderUsersTable();
        }
    }

    // Utility functions
    function formatINR(num) {
        return '₹' + num.toLocaleString('en-IN');
    }

    function getDefaultProducts() {
        return JSON.stringify([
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
        ]);
    }

    // Logout function
    function logout() {
        if (confirm('Are you sure you want to logout?')) {
            // Clear all login states
            localStorage.removeItem('isAdminLoggedIn');
            localStorage.removeItem('loggedInUser');
            window.location.href = 'index.html';
        }
    }

    // Make functions globally accessible
    window.showSection = showSection;
    window.addNewProduct = addNewProduct;
    window.editProduct = editProduct;
    window.deleteProduct = deleteProduct;
    window.acceptOrder = acceptOrder;
    window.completeOrder = completeOrder;
    window.viewOrderDetails = viewOrderDetails;
    window.logout = logout;

    // Initialize dashboard when page loads
    document.addEventListener('DOMContentLoaded', initAdminDashboard);

})();
