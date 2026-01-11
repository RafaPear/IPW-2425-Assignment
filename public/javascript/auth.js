// Waits until all the HTML is finished building.
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('createUserForm');
    if (form) {
        form.addEventListener('submit', async function(event) {
            // Stops the browser from reloading the page
            event.preventDefault();
            const usernameValue = document.getElementById('newUsername').value;
            const passwordValue = document.getElementById('newPassword').value;
            const confirmPasswordValue = document.getElementById('confirmPassword').value;
            
            // Clear any previous errors
            const errorDiv = document.getElementById('registrationError');
            if (errorDiv) errorDiv.remove();
            
            if (!usernameValue.trim()) {
                showError('Please enter a username');
                return;
            }
            if (!passwordValue) {
                showError('Please enter a password');
                return;
            }
            if (passwordValue !== confirmPasswordValue) {
                showError('Passwords do not match');
                return;
            }
            
            try {
                const response = await fetch('/users', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ 
                        username: usernameValue,
                        password: passwordValue,
                        confirmPassword: confirmPasswordValue
                    })
                });
                const data = await response.json();
                
                if (response.ok) {
                    // Overwrite the HTML
                    const block = document.getElementById('createUserBlock');
                    block.innerHTML = `
                        <div class="text-center animate-fade-in">
                            <div class="mb-3">
                                <span class="badge bg-success text-dark" style="font-size: 2rem; padding: 1rem;">SUCCESS</span>
                            </div>
                            <h4 class="text-success fw-bold mb-2">Account Created!</h4>
                            <p class="text-secondary mb-3">You can now sign in with your credentials.</p>
                            <button class="btn btn-outline-light w-100 mt-2" onclick="document.getElementById('logInUsername').value='${usernameValue}'; document.getElementById('logInUsername').focus(); document.getElementById('logInForm').scrollIntoView({behavior: 'smooth'});">Go to Sign In</button>
                        </div>
                    `;
                } else {
                    showError(data.error || 'Could not create account');
                }
            } catch (err) {
                console.error(err);
                showError('Network error. Please try again.');
            }

            function showError(msg) {
                const errorMsg = document.createElement('div');
                errorMsg.id = 'registrationError';
                errorMsg.className = 'alert alert-danger mb-3';
                errorMsg.innerHTML = `<strong>Error:</strong> ${msg}`;
                form.parentElement.insertBefore(errorMsg, form);
            }
        });
    }
});
