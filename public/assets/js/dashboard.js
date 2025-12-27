/**
 * Dashboard Page Functionality
 * User dashboard with orders and listings management - PERSONALIZED FOR LOGGED-IN USERS ONLY
 */
async function init() {
    try {
        // Wait for auth to be fully initialized
        await new Promise(resolve => {
            if (window.SWAPIT_AUTH_READY && window.swapitAuth) {
                resolve();
            } else {
                const checkAuth = setInterval(() => {
                    if (window.SWAPIT_AUTH_READY && window.swapitAuth) {
                        clearInterval(checkAuth);
                        resolve();
                    }
                }, 50);
            }
        });

        // Check session with server - REQUIRED FOR DASHBOARD ACCESS
        const user = await window.swapitAuth.checkSession();
        
        if (!user) {
            // Redirect to login if not authenticated - Dashboard is PRIVATE
            if (window.showToast) {
                window.showToast('Please login to access your dashboard', 'warning', 'Authentication Required');
                setTimeout(() => window.location.href = 'login.html', 2000);
            } else {
                alert('Please login to access your dashboard');
                window.location.href = 'login.html';
            }
            return;
        }

        // Personalize dashboard with user data
        const userName = user.full_name || user.email.split('@')[0];
        document.getElementById('welcomeTitle').textContent = `Welcome back, ${userName}!`;
        document.getElementById('welcomeText').textContent = `Here's what's happening with your account today`;

        // Update user avatar if available
        const userAvatar = document.getElementById('userAvatar');
        if (user.avatar_url) {
            userAvatar.src = user.avatar_url;
        } else {
            // Show default initials avatar if no profile picture
            const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
            userAvatar.style.display = 'none';
            const avatarContainer = userAvatar.parentElement;
            avatarContainer.innerHTML = `
                <div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #7ef9ff, #5b7cfe); display: flex; align-items: center; justify-content: center; font-weight: 700; color: #0a0b10; font-size: 0.9rem;">
                    ${initials}
                </div>
            `;
        }

        // Load user's personal data
        loadUserListings();
        loadUserStats();

        // Setup logout button
        document.getElementById('logoutBtn').addEventListener('click', async () => {
            try {
                await window.swapitAuth.signOut();
                if (window.showToast) {
                    window.showToast('You have been logged out successfully', 'success', 'Logged Out');
                    setTimeout(() => window.location.href = '../home.html', 1500);
                } else {
                    alert('Logged out successfully');
                    window.location.href = '../home.html';
                }
            } catch (error) {
                console.error('Logout error:', error);
                if (window.showToast) {
                    window.showToast('Failed to logout. Please try again.', 'error', 'Logout Failed');
                } else {
                    alert('Failed to logout. Please try again.');
                }
            }
        });
    } catch (err) {
        console.error('Dashboard initialization error:', err);
        window.location.href = 'login.html';
    }
}

/**
 * Load user's listings from database
 */
async function loadUserListings() {
    const container = document.getElementById('listingsContainer');
    container.innerHTML = '<div style="text-align:center;padding:2rem"><i class="fas fa-spinner fa-spin" style="color:#7ef9ff"></i></div>';
    
    try {
        const response = await fetch('/api/items.php?action=my_listings', { credentials: 'include' });
        const data = await response.json();
        
        if (!data.success || !data.items || data.items.length === 0) {
            container.innerHTML = `
              <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <p>You don't have any listings yet</p>
                <a href="add-listing.html" class="btn btn--primary" style="margin-top: 1rem;">
                  <i class="fas fa-plus"></i>
                  Create Your First Listing
                </a>
              </div>
            `;
            return;
        }

        container.innerHTML = '';
        data.items.forEach(item => {
            const imageUrl = item.image_urls?.[0] || 'https://placehold.co/100x100?text=No+Image';
            const statusClass = item.status === 'available' ? 'active' : 'pending';
            const listingCard = document.createElement('div');
            listingCard.className = 'listing-card';
            listingCard.innerHTML = `
              <div class="listing-card-image">
                <img src="${imageUrl}" alt="${item.title}" onerror="this.src='https://placehold.co/100x100'">
              </div>
              <div class="listing-card-content">
                <div class="listing-card-title">${item.title}</div>
                <div class="listing-card-meta">
                  GHS ${parseFloat(item.price).toFixed(2)}/day • ${item.location}
                </div>
                <span class="listing-status ${statusClass}">${item.status}</span>
              </div>
            `;
            container.appendChild(listingCard);
        });
        
        // Update active listings count
        document.getElementById('activeListings').textContent = data.items.filter(i => i.status === 'available').length;
    } catch (error) {
        console.error('Error loading listings:', error);
        container.innerHTML = '<div class="empty-state"><p>Error loading listings</p></div>';
    }
}

/**
 * Load user stats from API
 */
async function loadUserStats() {
    try {
        // Load outgoing requests (borrows)
        const borrowsRes = await fetch('/api/requests.php?action=outgoing', { credentials: 'include' });
        const borrowsData = await borrowsRes.json();
        const totalBorrows = borrowsData.success ? borrowsData.requests.length : 0;
        document.getElementById('totalBorrows').textContent = totalBorrows;

        // Load incoming requests (items lent)
        const lentRes = await fetch('/api/requests.php?action=incoming', { credentials: 'include' });
        const lentData = await lentRes.json();
        const itemsLent = lentData.success ? lentData.requests.filter(r => r.status === 'completed').length : 0;
        document.getElementById('itemsLent').textContent = itemsLent;

        // Load user rating
        const reviewsRes = await fetch('/api/reviews.php?action=received', { credentials: 'include' });
        const reviewsData = await reviewsRes.json();
        const rating = reviewsData.success && reviewsData.average_rating ? reviewsData.average_rating : '5.0';
        document.getElementById('userRating').textContent = rating;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

/**
 * Edit listing
 */
window.editListing = function(index) {
    if (window.showToast) {
        window.showToast('Edit functionality coming soon!', 'info', 'Coming Soon');
    } else {
        alert('Edit functionality coming soon!');
    }
};

/**
 * Delete listing
 */
window.deleteListing = function(index) {
    if (confirm('Are you sure you want to delete this listing?')) {
        const items = JSON.parse(localStorage.getItem('swapit_pending_items') || '[]');
        const deletedItem = items[index];
        items.splice(index, 1);
        localStorage.setItem('swapit_pending_items', JSON.stringify(items));
        
        if (window.showToast) {
            window.showToast(deletedItem.title + ' deleted successfully', 'success', 'Listing Deleted');
        } else {
            alert('Listing deleted');
        }
        
        loadUserListings();
        loadUserStats();
    }
};

/**
 * Initialize dashboard when DOM is ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
