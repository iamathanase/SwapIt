/**
 * Theme Toggle - Dark/Light Mode
 * Persists user preference in localStorage
 */

(function() {
  // Get saved theme or default to dark
  const savedTheme = localStorage.getItem('swapit_theme') || 'dark';
  
  // Apply theme immediately to prevent flash
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Initialize toggle button when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    initThemeToggle();
  });

  function initThemeToggle() {
    // Find or create theme toggle button
    let toggleBtn = document.getElementById('themeToggle');
    
    if (!toggleBtn) {
      // Create toggle button if it doesn't exist
      toggleBtn = document.createElement('button');
      toggleBtn.id = 'themeToggle';
      toggleBtn.className = 'theme-toggle';
      toggleBtn.setAttribute('aria-label', 'Toggle dark/light mode');
      toggleBtn.innerHTML = '<i class="fas fa-moon"></i><i class="fas fa-sun"></i>';
      
      // Insert into nav-user section if it exists
      const navUser = document.querySelector('.nav-user');
      if (navUser) {
        navUser.insertBefore(toggleBtn, navUser.firstChild);
      }
    }

    // Add click handler
    toggleBtn.addEventListener('click', toggleTheme);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('swapit_theme', newTheme);
    
    // Dispatch event for other components that might need to know
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: newTheme } }));
  }

  // Expose toggle function globally
  window.toggleTheme = toggleTheme;
  
  // Get current theme
  window.getCurrentTheme = function() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  };
})();
