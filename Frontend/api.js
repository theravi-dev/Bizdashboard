const API_BASE_URL = "https://bizdashboard.onrender.com/api";

async function apiRequest(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = localStorage.getItem("accessToken");

    if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers,
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "Cannot reach the BizDashboard API at " +
                "https://bizdashboard.onrender.com."
            );
        }
        throw error;
    }
    const responseText = await response.text();
    let result = {};
    if (responseText) {
        try {
            result = JSON.parse(responseText);
        } catch {
            result = { message: responseText };
        }
    }

    if (!response.ok) {
        const detail = result.detail || result.message || `Request failed (${response.status})`;
        const error = new Error(detail);
        error.status = response.status;
        throw error;
    }
    return result;
}
