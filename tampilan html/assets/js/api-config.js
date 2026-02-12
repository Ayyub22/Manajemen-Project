// API Configuration
const API_CONFIG = {
    // Base URL untuk Laravel API
    baseURL: 'http://localhost:8000/api',

    // Timeout untuk request (dalam milliseconds)
    timeout: 10000,

    // Headers default
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
};

// Helper function untuk membuat request ke API
async function apiRequest(endpoint, options = {}) {
    const {
        method = 'GET',
        body = null,
        headers = {},
        requiresAuth = true
    } = options;

    // Prepare URL
    const url = `${API_CONFIG.baseURL}${endpoint}`;

    // Prepare headers
    const requestHeaders = {
        ...API_CONFIG.headers,
        ...headers
    };

    // Add authorization token if required
    if (requiresAuth) {
        const token = sessionStorage.getItem('authToken');
        if (token) {
            requestHeaders['Authorization'] = `Bearer ${token}`;
        }
    }

    // Prepare request options
    const requestOptions = {
        method,
        headers: requestHeaders
    };

    // Add body for POST, PUT, PATCH requests
    if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
        requestOptions.body = JSON.stringify(body);
    }

    try {
        // Log request details for debugging
        console.log('=== API REQUEST ===');
        console.log('Endpoint:', endpoint);
        console.log('Full URL:', url);
        console.log('Method:', method);
        console.log('Body:', body);
        console.log('Request Options:', requestOptions);

        // Make request
        const response = await fetch(url, requestOptions);

        console.log('Response status:', response.status);

        // Parse JSON response
        const data = await response.json();

        console.log('Response data:', data);

        // Check if request was successful
        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }

        return data;
    } catch (error) {
        console.error('=== API REQUEST ERROR ===');
        console.error('Error:', error);
        throw error;
    }
}

// Export untuk digunakan di file lain
window.API_CONFIG = API_CONFIG;
window.apiRequest = apiRequest;
