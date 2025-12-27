/**
 * Browse Page - Discover Items from Database
 * Connects to API for real item discovery with filtering
 */
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('itemsGrid');
  if (!grid) return;

  let allItems = [];
  
  const filterCategory = document.getElementById('filterCategory');
  const filterLocation = document.getElementById('filterLocation');
  const filterMin = document.getElementById('filterMin');
  const filterMax = document.getElementById('filterMax');
  const sortBy = document.getElementById('sortBy');
  const pageSearch = document.getElementById('pageSearch');

  // Load items from API
  async function loadItems() {
    grid.innerHTML = '<div style="padding:40px;text-align:center;color:#7ef9ff"><i class="fas fa-spinner fa-spin" style="font-size:2rem"></i><p style="margin-top:1rem">Loading items...</p></div>';
    
    try {
      const response = await fetch('/api/items.php?action=list', {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.success && data.items) {
        allItems = data.items;
        render();
      } else {
        grid.innerHTML = '<div style="padding:40px;text-align:center;color:#ff6b6b">Failed to load items</div>';
      }
    } catch (error) {
      console.error('Error loading items:', error);
      grid.innerHTML = '<div style="padding:40px;text-align:center;color:#ff6b6b">Error connecting to server</div>';
    }
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[s]);
  }

  function matches(item) {
    const cat = filterCategory.value.toLowerCase();
    const loc = filterLocation.value.toLowerCase();
    const min = parseFloat(filterMin.value);
    const max = parseFloat(filterMax.value);
    const q = pageSearch.value.trim().toLowerCase();

    if (cat && item.category_name.toLowerCase() !== cat) return false;
    if (loc && !item.location.toLowerCase().includes(loc)) return false;

    const price = parseFloat(item.price);
    if (!isNaN(min) && price < min) return false;
    if (!isNaN(max) && price > max) return false;

    if (q) {
      const title = (item.title || '').toLowerCase();
      const desc = (item.description || '').toLowerCase();
      if (!title.includes(q) && !desc.includes(q)) return false;
    }

    return true;
  }

  function render() {
    let visible = allItems.filter(matches);

    const sortVal = sortBy.value;
    if (sortVal === 'price-low') visible.sort((a,b) => parseFloat(a.price) - parseFloat(b.price));
    if (sortVal === 'price-high') visible.sort((a,b) => parseFloat(b.price) - parseFloat(a.price));
    if (sortVal === 'recent') visible.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    grid.innerHTML = '';
    
    if (visible.length === 0) {
      grid.innerHTML = '<div style="padding:40px;text-align:center;color:#9aa5c3"><i class="fas fa-search" style="font-size:3rem;opacity:0.5;margin-bottom:1rem;display:block"></i>No items found — try changing filters.</div>';
      return;
    }

    visible.forEach(item => {
      const imageUrl = item.image_urls && item.image_urls.length > 0 
        ? item.image_urls[0] 
        : 'https://placehold.co/400x300?text=No+Image';
      
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <img class="card__thumb" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(item.title)}" onerror="this.src='https://placehold.co/400x300?text=No+Image'">
        <div class="card__badge ${item.condition_status.toLowerCase().replace(' ', '-')}">${escapeHtml(item.condition_status)}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description ? item.description.substring(0, 80) + '...' : '')}</p>
        <div class="card__meta">
          <span class="card__price">GHS ${parseFloat(item.price).toFixed(2)}/day</span>
          <span class="card__location"><i class="fas fa-map-marker-alt"></i> ${escapeHtml(item.location)}</span>
        </div>
        <div class="card__owner">
          <i class="fas fa-user-circle"></i> ${escapeHtml(item.owner_name)}
        </div>
        <div class="card__actions">
          <button class="btn btn--primary btn--sm" onclick="openRequestModal(${item.id})">
            <i class="fas fa-hand-paper"></i> Request
          </button>
          <button class="btn btn--secondary btn--sm" onclick="addToWishlist(${item.id})">
            <i class="fas fa-heart"></i>
          </button>
          <button class="btn btn--secondary btn--sm" onclick="addToCart(${item.id})">
            <i class="fas fa-cart-plus"></i>
          </button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // Attach event listeners
  [filterCategory, filterLocation, filterMin, filterMax, sortBy].forEach(el => {
    if (el) {
      el.addEventListener('change', render);
      el.addEventListener('input', render);
    }
  });

  if (pageSearch) {
    pageSearch.addEventListener('input', debounce(render, 250));
  }

  const navSearch = document.querySelector('#navSearch');
  if (navSearch) {
    navSearch.addEventListener('input', debounce(() => {
      if (pageSearch) pageSearch.value = navSearch.value;
      render();
    }, 250));
  }

  function debounce(fn, wait) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  }

  // Store items globally for modal access
  window.browseItems = () => allItems;
  
  // Load items on page load
  loadItems();
});

// Request Modal Functions
window.openRequestModal = function(itemId) {
  const items = window.browseItems ? window.browseItems() : [];
  const item = items.find(i => i.id == itemId);
  
  if (!item) {
    showNotification('Item not found');
    return;
  }

  // Create modal
  const modal = document.createElement('div');
  modal.id = 'requestModal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <button class="modal-close" onclick="closeRequestModal()">&times;</button>
      <h2><i class="fas fa-hand-paper" style="color:#7ef9ff"></i> Request Item</h2>
      <div class="modal-item-preview">
        <img src="${item.image_urls?.[0] || 'https://placehold.co/100x100'}" alt="${item.title}">
        <div>
          <h3>${item.title}</h3>
          <p>GHS ${parseFloat(item.price).toFixed(2)}/day • ${item.location}</p>
          <p style="color:#9aa5c3;font-size:0.9rem">Owner: ${item.owner_name}</p>
        </div>
      </div>
      <form id="requestForm" onsubmit="submitRequest(event, ${item.id}, ${item.owner_id})">
        <div class="form-group">
          <label for="pickupDate"><i class="fas fa-calendar"></i> Pickup Date & Time</label>
          <input type="datetime-local" id="pickupDate" name="pickup_datetime" required min="${new Date().toISOString().slice(0,16)}">
        </div>
        <div class="form-group">
          <label for="requestMessage"><i class="fas fa-comment"></i> Message to Owner (optional)</label>
          <textarea id="requestMessage" name="message" rows="3" placeholder="Hi! I'd like to borrow this item..."></textarea>
        </div>
        <button type="submit" class="btn btn--primary" style="width:100%">
          <i class="fas fa-paper-plane"></i> Send Request
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  
  // Add modal styles if not present
  if (!document.getElementById('modalStyles')) {
    const styles = document.createElement('style');
    styles.id = 'modalStyles';
    styles.textContent = `
      .modal-overlay { position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.8); display:flex; align-items:center; justify-content:center; z-index:10000; animation:fadeIn 0.3s; }
      .modal-content { background:linear-gradient(180deg,#151824,#0f1118); border:1px solid #1e2434; border-radius:20px; padding:2rem; max-width:500px; width:90%; max-height:90vh; overflow-y:auto; position:relative; animation:slideUp 0.3s; }
      .modal-close { position:absolute; top:1rem; right:1rem; background:none; border:none; color:#9aa5c3; font-size:1.5rem; cursor:pointer; }
      .modal-close:hover { color:#fff; }
      .modal-content h2 { margin-bottom:1.5rem; display:flex; align-items:center; gap:10px; }
      .modal-item-preview { display:flex; gap:1rem; padding:1rem; background:rgba(126,249,255,0.05); border-radius:12px; margin-bottom:1.5rem; }
      .modal-item-preview img { width:80px; height:80px; border-radius:10px; object-fit:cover; }
      .modal-item-preview h3 { margin:0 0 0.5rem; font-size:1.1rem; }
      .modal-item-preview p { margin:0; color:#9aa5c3; font-size:0.9rem; }
      .form-group { margin-bottom:1.25rem; }
      .form-group label { display:block; margin-bottom:0.5rem; font-weight:600; color:#cbd6ff; }
      .form-group input, .form-group textarea { width:100%; padding:0.875rem; background:#0a0b10; border:1px solid #1e2434; border-radius:10px; color:#fff; font-family:inherit; }
      .form-group input:focus, .form-group textarea:focus { outline:none; border-color:#7ef9ff; }
      @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
      @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
    `;
    document.head.appendChild(styles);
  }
};

window.closeRequestModal = function() {
  const modal = document.getElementById('requestModal');
  if (modal) modal.remove();
};

window.submitRequest = async function(event, itemId, ownerId) {
  event.preventDefault();
  
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  submitBtn.disabled = true;

  const formData = new FormData();
  formData.append('action', 'create');
  formData.append('item_id', itemId);
  formData.append('pickup_datetime', form.pickup_datetime.value);
  formData.append('message', form.message.value);

  try {
    const response = await fetch('/api/requests.php', {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });
    const data = await response.json();

    if (data.success) {
      closeRequestModal();
      showNotification('Request sent successfully! The owner will review it.');
    } else {
      showNotification(data.message || 'Failed to send request');
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('Error sending request');
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
};

// Add to wishlist
window.addToWishlist = function(itemId) {
  let wishlist = JSON.parse(localStorage.getItem('swapit_wishlist') || '[]');
  if (!wishlist.includes(itemId)) {
    wishlist.push(itemId);
    localStorage.setItem('swapit_wishlist', JSON.stringify(wishlist));
    showNotification('Added to wishlist!');
    if (window.updateWishlistCount) updateWishlistCount();
  } else {
    showNotification('Already in wishlist');
  }
};

// Add to cart
window.addToCart = function(itemId) {
  const items = window.browseItems ? window.browseItems() : [];
  const item = items.find(i => i.id == itemId);
  if (!item) return;

  let cart = JSON.parse(localStorage.getItem('swapit_cart') || '[]');
  if (!cart.find(c => c.id == itemId)) {
    cart.push({
      id: item.id,
      title: item.title,
      price: item.price,
      image: item.image_urls?.[0] || '',
      location: item.location,
      days: 1
    });
    localStorage.setItem('swapit_cart', JSON.stringify(cart));
    showNotification('Added to cart!');
    if (window.updateCartCount) {
      const cartCount = document.getElementById('cartCount');
      if (cartCount) {
        cartCount.textContent = cart.length;
        cartCount.style.display = 'flex';
      }
    }
  } else {
    showNotification('Already in cart');
  }
};
