document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        const messageDiv = document.getElementById('message');
        
        if (data.success) {
            messageDiv.innerHTML = '<p style="color: green;">✓ Registration successful!</p>';
            document.getElementById('registerForm').reset();
        } else {
            messageDiv.innerHTML = '<p style="color: red;">✗ Registration failed!</p>';
        }
    } catch (error) {
        console.error('Error:', error);
    }
});