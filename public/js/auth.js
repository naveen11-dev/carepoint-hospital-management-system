
// Display success and error messages
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `form-message ${type}`;
}


// Handle patient registration
const registerForm = document.getElementById('registerForm');

if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const button = document.getElementById('registerButton');
        const message = document.getElementById('registerMessage');

        const formData = new FormData(registerForm);

        const patient = {
            name: formData.get('name').trim(),
            email: formData.get('email').trim().toLowerCase(),
            password: formData.get('password')
        };

        button.disabled = true;
        button.textContent = 'Registering...';
        showMessage(message, '', '');

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify(patient)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            showMessage(
                message,
                'Registration successful! You can now log in.',
                'success'
            );

            registerForm.reset();

        } catch (error) {
            showMessage(message, error.message, 'error');

        } finally {
            button.disabled = false;
            button.textContent = 'Create Account';
        }
    });
}


// Handle patient login
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const button = document.getElementById('loginButton');
        const message = document.getElementById('loginMessage');

        const formData = new FormData(loginForm);

        const credentials = {
            email: formData.get('email').trim().toLowerCase(),
            password: formData.get('password')
        };

        button.disabled = true;
        button.textContent = 'Logging in...';
        showMessage(message, '', '');

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify(credentials)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

           if (data.user.role === 'admin') {
    window.location.assign('/admin-dashboard.html');
} else if (data.user.role === 'doctor') {
    window.location.assign('/doctor-dashboard.html');
} else {
    window.location.assign('/dashboard.html');
}
        } catch (error) {
            showMessage(message, error.message, 'error');

        } finally {
            button.disabled = false;
            button.textContent = 'Login';
        }
    });
}


// Load logged-in patient information
const patientName = document.getElementById('patientName');

if (patientName) {
    async function loadPatientDashboard() {
        const message = document.getElementById('dashboardMessage');

        try {
            const response = await fetch('/api/auth/me', {
                method: 'GET',
                credentials: 'same-origin'
            });

            const data = await response.json();

            if (response.status === 401) {
                window.location.replace('/login.html');
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || 'Could not load profile');
            }

            if (data.user.role !== 'patient') {
                throw new Error('This dashboard is for patient accounts only.');
            }

            document.getElementById('patientName').textContent =
                data.user.name;

            document.getElementById('patientEmail').textContent =
                data.user.email;

            document.getElementById('patientRole').textContent =
                data.user.role;

            showMessage(message, 'Your profile loaded successfully.', 'success');

        } catch (error) {
            showMessage(message, error.message, 'error');
        }
    }

    loadPatientDashboard();
}


// Handle patient logout
const logoutButton = document.getElementById('logoutButton');

if (logoutButton) {
    logoutButton.addEventListener('click', async () => {
        logoutButton.disabled = true;
        logoutButton.textContent = 'Logging out...';

        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'same-origin'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Logout failed');
            }

            window.location.replace('/login.html');

        } catch (error) {
            alert(error.message);
            logoutButton.disabled = false;
            logoutButton.textContent = 'Logout';
        }
    });
}
