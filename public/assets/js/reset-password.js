/**
 * Password Reset Page Script
 * Handles both requesting reset link and setting new password
 */
document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (token) {
        // Token in URL - show reset password form
        await validateToken(token);
    } else {
        // No token - show request form
        setupRequestForm();
    }
});

async function validateToken(token) {
    const requestStep = document.getElementById('requestStep');
    const resetStep = document.getElementById('resetStep');
    const invalidToken = document.getElementById('invalidToken');

    try {
        const response = await fetch(`/api/password-reset.php?action=validate&token=${token}`);
        const data = await response.json();

        if (data.success) {
            requestStep.classList.add('hidden');
            resetStep.classList.remove('hidden');
            document.getElementById('resetToken').value = token;
            document.getElementById('resetUserInfo').textContent = `Hi ${data.name}, enter your new password below.`;
            setupResetForm();
        } else {
            requestStep.classList.add('hidden');
            invalidToken.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error validating token:', error);
        requestStep.classList.add('hidden');
        invalidToken.classList.remove('hidden');
    }
}

function setupRequestForm() {
    const form = document.getElementById('requestForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Generating...';

        try {
            const email = document.getElementById('resetEmail').value.trim();
            
            const formData = new FormData();
            formData.append('action', 'request');
            formData.append('email', email);

            const response = await fetch('/api/password-reset.php', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            if (data.success && data.reset_link) {
                // Show the reset link
                const resultDiv = document.getElementById('resetLinkResult');
                const linkAnchor = document.getElementById('resetLinkAnchor');
                
                const fullLink = window.location.origin + data.reset_link;
                linkAnchor.href = fullLink;
                linkAnchor.textContent = fullLink;
                
                resultDiv.classList.remove('hidden');
                form.classList.add('hidden');
            } else {
                alert(data.message || 'If that email exists, a reset link was generated.');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error generating reset link. Please try again.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

function setupResetForm() {
    const form = document.getElementById('resetForm');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const token = document.getElementById('resetToken').value;
        const messageEl = document.getElementById('resetMessage');

        if (newPassword !== confirmPassword) {
            messageEl.textContent = 'Passwords do not match';
            messageEl.className = 'error-msg';
            messageEl.classList.remove('hidden');
            return;
        }

        if (newPassword.length < 6) {
            messageEl.textContent = 'Password must be at least 6 characters';
            messageEl.className = 'error-msg';
            messageEl.classList.remove('hidden');
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Resetting...';

        try {
            const formData = new FormData();
            formData.append('action', 'reset');
            formData.append('token', token);
            formData.append('new_password', newPassword);

            const response = await fetch('/api/password-reset.php', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            if (data.success) {
                messageEl.textContent = 'Password reset successfully! Redirecting to login...';
                messageEl.className = 'success-msg';
                messageEl.classList.remove('hidden');
                form.classList.add('hidden');
                
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                messageEl.textContent = data.message || 'Failed to reset password';
                messageEl.className = 'error-msg';
                messageEl.classList.remove('hidden');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        } catch (error) {
            console.error('Error:', error);
            messageEl.textContent = 'Error resetting password. Please try again.';
            messageEl.className = 'error-msg';
            messageEl.classList.remove('hidden');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

window.copyLink = function() {
    const link = document.getElementById('resetLinkAnchor').href;
    navigator.clipboard.writeText(link).then(() => {
        alert('Link copied to clipboard!');
    }).catch(() => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = link;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        alert('Link copied!');
    });
};
