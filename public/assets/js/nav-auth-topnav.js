/**
 * Navigation Authentication State Manager for Topnav Pages
 * Only handles logout and auth check - navigation is static in HTML
 */

async function initNavAuth() {
  try {
    // Wait for auth client to be ready
    let retries = 0;
    while (!window.swapitAuth && retries < 20) {
      await new Promise(resolve => setTimeout(resolve, 100));
      retries++;
    }

    if (!window.swapitAuth) {
      console.log('Auth client not ready, redirecting to login');
      window.location.href = 'login.html';
      return;
    }

    const user = await window.swapitAuth.checkSession();
    
    if (!user) {
      // User not logged in - redirect to login
      window.location.href = 'login.html';
      return;
    }

    // Update user avatar if element exists
    const userAvatar = document.getElementById('userAvatar');
    if (userAvatar && user.avatar_url) {
      userAvatar.src = user.avatar_url;
    }

    // Setup logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          await window.swapitAuth.signOut();
          window.location.href = '../home.html';
        } catch (error) {
          console.error('Logout error:', error);
          alert('Failed to logout. Please try again.');
        }
      });
    }
  } catch (error) {
    console.error('Auth check failed:', error);
    window.location.href = 'login.html';
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavAuth);
} else {
  initNavAuth();
}
