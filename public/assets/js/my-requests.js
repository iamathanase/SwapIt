/**
 * My Requests Page - Handles Approve, Complete, and Review flow
 */
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('requestsContainer');
  const tabBtns = document.querySelectorAll('.tab-btn');
  let currentTab = 'incoming';

  // Add tab styles
  const style = document.createElement('style');
  style.textContent = `
    .tab-btn { padding: 0.75rem 1.5rem; background: transparent; border: 2px solid #1e2434; border-radius: 10px; color: #9aa5c3; font-weight: 600; cursor: pointer; transition: all 0.3s; }
    .tab-btn:hover { border-color: #7ef9ff; color: #7ef9ff; }
    .tab-btn.active { background: linear-gradient(135deg, #7ef9ff, #5b7cfe); color: #0a0b10; border-color: transparent; }
    .request-card { background: linear-gradient(180deg, #151824, #0f1118); border: 1px solid #1e2434; border-radius: 16px; padding: 1.5rem; margin-bottom: 1rem; display: flex; gap: 1.5rem; transition: all 0.3s; }
    .request-card:hover { border-color: rgba(126,249,255,0.3); }
    .request-card img { width: 120px; height: 120px; border-radius: 12px; object-fit: cover; }
    .request-info { flex: 1; }
    .request-info h3 { margin: 0 0 0.5rem; font-size: 1.2rem; }
    .request-meta { color: #9aa5c3; font-size: 0.9rem; margin-bottom: 0.75rem; }
    .request-message { background: rgba(126,249,255,0.05); padding: 0.75rem; border-radius: 8px; margin: 0.75rem 0; font-style: italic; color: #cbd6ff; }
    .request-status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; }
    .status-pending { background: rgba(255,215,0,0.1); color: #ffd700; }
    .status-accepted { background: rgba(126,249,255,0.1); color: #7ef9ff; }
    .status-completed { background: rgba(0,255,127,0.1); color: #00ff7f; }
    .status-rejected { background: rgba(255,107,107,0.1); color: #ff6b6b; }
    .status-cancelled { background: rgba(128,128,128,0.1); color: #808080; }
    .request-actions { display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
    .btn { padding: 0.625rem 1.25rem; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.3s; border: none; font-size: 0.9rem; display: inline-flex; align-items: center; gap: 6px; }
    .btn--primary { background: linear-gradient(135deg, #7ef9ff, #5b7cfe); color: #0a0b10; }
    .btn--success { background: rgba(0,255,127,0.2); color: #00ff7f; border: 1px solid rgba(0,255,127,0.3); }
    .btn--danger { background: rgba(255,107,107,0.2); color: #ff6b6b; border: 1px solid rgba(255,107,107,0.3); }
    .btn--secondary { background: transparent; border: 1px solid #2a2f45; color: #fff; }
    .empty-state { text-align: center; padding: 4rem 2rem; color: #9aa5c3; }
    .empty-state i { font-size: 4rem; opacity: 0.3; margin-bottom: 1rem; }
    .review-form { background: rgba(126,249,255,0.05); padding: 1.5rem; border-radius: 12px; margin-top: 1rem; }
    .star-rating { display: flex; gap: 8px; margin: 0.5rem 0; }
    .star-rating i { font-size: 1.5rem; color: #2a2f45; cursor: pointer; transition: color 0.2s; }
    .star-rating i.active, .star-rating i:hover { color: #ffd700; }
  `;
  document.head.appendChild(style);

  // Tab switching
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTab = btn.dataset.tab;
      loadRequests();
    });
  });

  async function loadRequests() {
    container.innerHTML = '<div style="text-align:center;padding:3rem"><i class="fas fa-spinner fa-spin" style="font-size:2rem;color:#7ef9ff"></i></div>';
    
    try {
      let endpoint = '';
      if (currentTab === 'incoming') endpoint = '/api/requests.php?action=incoming';
      else if (currentTab === 'outgoing') endpoint = '/api/requests.php?action=outgoing';
      else if (currentTab === 'reviews') endpoint = '/api/reviews.php?action=pending';

      const response = await fetch(endpoint, { credentials: 'include' });
      const data = await response.json();

      if (!data.success) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${data.message || 'Failed to load'}</p></div>`;
        return;
      }

      const items = currentTab === 'reviews' ? data.pending_reviews : data.requests;
      
      if (!items || items.length === 0) {
        const messages = {
          incoming: 'No incoming requests yet. When someone wants to borrow your items, they\'ll appear here.',
          outgoing: 'You haven\'t made any requests yet. Browse items and send a request!',
          reviews: 'No pending reviews. Complete a swap to leave a review!'
        };
        container.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>${messages[currentTab]}</p></div>`;
        return;
      }

      container.innerHTML = items.map(item => renderCard(item)).join('');
    } catch (error) {
      console.error('Error:', error);
      container.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Error loading requests</p></div>';
    }
  }


  function renderCard(item) {
    const imageUrl = item.image_urls?.[0] || 'https://placehold.co/120x120?text=Item';
    const statusClass = `status-${item.status}`;
    
    if (currentTab === 'reviews') {
      return `
        <div class="request-card">
          <img src="${imageUrl}" alt="${item.item_title}" onerror="this.src='https://placehold.co/120x120'">
          <div class="request-info">
            <h3>${escapeHtml(item.item_title)}</h3>
            <div class="request-meta">
              <i class="fas fa-user"></i> ${escapeHtml(item.other_user_name)} • Completed swap
            </div>
            <div class="review-form" id="reviewForm-${item.id}">
              <p style="margin-bottom:0.75rem;font-weight:600">Rate your experience:</p>
              <div class="star-rating" data-request="${item.id}">
                ${[1,2,3,4,5].map(n => `<i class="fas fa-star" data-rating="${n}" onclick="setRating(${item.id}, ${n})"></i>`).join('')}
              </div>
              <textarea id="comment-${item.id}" placeholder="Leave a comment (optional)" style="width:100%;padding:0.75rem;background:#0a0b10;border:1px solid #1e2434;border-radius:8px;color:#fff;margin:0.75rem 0;resize:none" rows="2"></textarea>
              <button class="btn btn--primary" onclick="submitReview(${item.id})"><i class="fas fa-paper-plane"></i> Submit Review</button>
            </div>
          </div>
        </div>
      `;
    }

    let actions = '';
    if (currentTab === 'incoming') {
      if (item.status === 'pending') {
        actions = `
          <button class="btn btn--success" onclick="respondRequest(${item.id}, 'accepted')"><i class="fas fa-check"></i> Approve</button>
          <button class="btn btn--danger" onclick="respondRequest(${item.id}, 'rejected')"><i class="fas fa-times"></i> Reject</button>
        `;
      } else if (item.status === 'accepted') {
        actions = `<button class="btn btn--primary" onclick="completeRequest(${item.id})"><i class="fas fa-flag-checkered"></i> Mark as Returned</button>`;
      }
    } else if (currentTab === 'outgoing') {
      if (item.status === 'pending') {
        actions = `<button class="btn btn--danger" onclick="cancelRequest(${item.id})"><i class="fas fa-times"></i> Cancel Request</button>`;
      } else if (item.status === 'accepted') {
        actions = `<button class="btn btn--primary" onclick="completeRequest(${item.id})"><i class="fas fa-flag-checkered"></i> Mark as Returned</button>`;
      }
    }

    const userInfo = currentTab === 'incoming' 
      ? `<i class="fas fa-user"></i> Requested by: ${escapeHtml(item.requester_name)}`
      : `<i class="fas fa-user"></i> Owner: ${escapeHtml(item.owner_name)}`;

    return `
      <div class="request-card">
        <img src="${imageUrl}" alt="${item.item_title}" onerror="this.src='https://placehold.co/120x120'">
        <div class="request-info">
          <h3>${escapeHtml(item.item_title)}</h3>
          <div class="request-meta">
            ${userInfo}<br>
            <i class="fas fa-calendar"></i> Pickup: ${formatDate(item.pickup_datetime)}<br>
            <i class="fas fa-tag"></i> GHS ${parseFloat(item.price).toFixed(2)}/day
          </div>
          ${item.message ? `<div class="request-message">"${escapeHtml(item.message)}"</div>` : ''}
          <span class="request-status ${statusClass}">${item.status.charAt(0).toUpperCase() + item.status.slice(1)}</span>
          <div class="request-actions">${actions}</div>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[s]);
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  // Global functions for button actions
  window.respondRequest = async function(requestId, response) {
    if (!confirm(`Are you sure you want to ${response === 'accepted' ? 'approve' : 'reject'} this request?`)) return;
    
    const formData = new FormData();
    formData.append('action', 'respond');
    formData.append('request_id', requestId);
    formData.append('response', response);

    try {
      const res = await fetch('/api/requests.php', { method: 'POST', body: formData, credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        showToast(response === 'accepted' ? 'Request approved!' : 'Request rejected', response === 'accepted' ? 'success' : 'info');
        loadRequests();
      } else {
        showToast(data.message || 'Failed', 'error');
      }
    } catch (e) {
      showToast('Error processing request', 'error');
    }
  };

  window.completeRequest = async function(requestId) {
    if (!confirm('Mark this swap as completed? This means the item has been returned.')) return;
    
    const formData = new FormData();
    formData.append('action', 'complete');
    formData.append('request_id', requestId);

    try {
      const res = await fetch('/api/requests.php', { method: 'POST', body: formData, credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        showToast('Swap completed! Don\'t forget to leave a review.', 'success');
        loadRequests();
      } else {
        showToast(data.message || 'Failed', 'error');
      }
    } catch (e) {
      showToast('Error completing swap', 'error');
    }
  };

  window.cancelRequest = async function(requestId) {
    if (!confirm('Cancel this request?')) return;
    
    const formData = new FormData();
    formData.append('action', 'cancel');
    formData.append('request_id', requestId);

    try {
      const res = await fetch('/api/requests.php', { method: 'POST', body: formData, credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        showToast('Request cancelled', 'info');
        loadRequests();
      } else {
        showToast(data.message || 'Failed', 'error');
      }
    } catch (e) {
      showToast('Error cancelling request', 'error');
    }
  };

  window.setRating = function(requestId, rating) {
    const stars = document.querySelectorAll(`.star-rating[data-request="${requestId}"] i`);
    stars.forEach((star, i) => {
      star.classList.toggle('active', i < rating);
    });
    document.querySelector(`.star-rating[data-request="${requestId}"]`).dataset.rating = rating;
  };

  window.submitReview = async function(requestId) {
    const ratingEl = document.querySelector(`.star-rating[data-request="${requestId}"]`);
    const rating = ratingEl.dataset.rating || 0;
    const comment = document.getElementById(`comment-${requestId}`).value;

    if (rating < 1) {
      showToast('Please select a rating', 'warning');
      return;
    }

    const formData = new FormData();
    formData.append('action', 'create');
    formData.append('request_id', requestId);
    formData.append('rating', rating);
    formData.append('comment', comment);

    try {
      const res = await fetch('/api/reviews.php', { method: 'POST', body: formData, credentials: 'include' });
      const data = await res.json();
      if (data.success) {
        showToast('Review submitted! Thanks for your feedback.', 'success');
        loadRequests();
      } else {
        showToast(data.message || 'Failed to submit review', 'error');
      }
    } catch (e) {
      showToast('Error submitting review', 'error');
    }
  };

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.style.cssText = `position:fixed;bottom:20px;right:20px;padding:1rem 1.5rem;background:${type==='success'?'#00ff7f':type==='error'?'#ff6b6b':'#7ef9ff'};color:#0a0b10;border-radius:10px;font-weight:600;z-index:10000;animation:slideUp 0.3s`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // Initial load
  loadRequests();
});
