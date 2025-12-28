// Waits until all the HTML is finished building.
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('createUserForm');
    if (form) {
        form.addEventListener('submit', async function(event) {
            // Stops the browser from reloading the page
            event.preventDefault();
            const usernameValue = document.getElementById('newUsername').value;
            try {
                const response = await fetch('/users', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username: usernameValue })
                });
                const data = await response.json();
                if (response.ok) {
                    // Overwrite the HTML
                    const block = document.getElementById('createUserBlock');
                    block.innerHTML = `
                        <div class="text-center animate-fade-in">
                            <h4 class="text-success fw-bold">User Created!</h4>
                            <p class="mb-2">Your token is:</p>
                            <div class="input-group mb-3">
                                <input type="text" class="form-control text-center fw-bold text-dark font-monospace" value="${data.token}" id="tokenInput" readonly>
                                <button class="btn btn-outline-secondary" type="button" id="btnCopy">Copy</button>
                            </div>
                            <button class="btn btn-outline-secondary btn-sm w-100 mt-2" onclick="location.reload()">Create Another User</button>
                        </div>
                    `;
                    // Copy text to clipboard
                    const copyBtn = document.getElementById('btnCopy');
                    const tokenInput = document.getElementById('tokenInput');
                    copyBtn.addEventListener('click', () => {
                        navigator.clipboard.writeText(tokenInput.value);
                        // Visual Feedback
                        copyBtn.innerText = "Copied!";
                        copyBtn.classList.remove('btn-outline-secondary');
                        copyBtn.classList.add('btn-success');
                        tokenInput.select();
                    });
                } else {
                    alert("Error: " + (data.error || "Could not create user"));
                }
            } catch (err) {
                console.error(err);
                alert("Network error. Please try again.");
            }
        });
    }
});