const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const authMessage = document.getElementById("auth-message");

function showAuthError(error) {
    authMessage.textContent = error.message || "Unable to connect to the server.";
    authMessage.setAttribute("role", "alert");
}

function saveAuthSession(result) {
    localStorage.removeItem("businessId");
    localStorage.removeItem("businessProfile");
    localStorage.removeItem("businessData");
    localStorage.removeItem("lastUpload");
    localStorage.setItem("accessToken", result.access_token);
    localStorage.setItem("userId", String(result.user.id));
    localStorage.setItem("fullName", result.user.full_name);
    localStorage.setItem("email", result.user.email);
}

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        authMessage.textContent = "";
        const submitButton = loginForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;

        try {
            const result = await apiRequest("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: document.getElementById("login-email").value,
                    password: document.getElementById("login-password").value,
                }),
            });
            saveAuthSession(result);
            const businesses = await apiRequest("/business/");
            if (businesses.length) {
                const business = businesses[0];
                localStorage.setItem("businessId", String(business.id));
                localStorage.setItem("businessProfile", JSON.stringify({
                    id: business.id,
                    businessName: business.business_name,
                    ownerName: business.owner_name,
                    businessType: business.business_type,
                    email: business.email,
                    phone: business.phone,
                    address: business.address,
                    city: business.city,
                    state: business.state,
                    pincode: business.pincode,
                    currency: business.currency,
                    financialYear: business.financial_year,
                }));
                localStorage.setItem("businessName", business.business_name || "");
                localStorage.setItem("businessCategory", business.business_type || "");
                localStorage.setItem("currency", business.currency || "INR");
                localStorage.setItem("country", business.country || "");
                window.location.href = "dashboard.html";
            } else {
                window.location.href = "business-setup.html";
            }
        } catch (error) {
            showAuthError(error);
        } finally {
            submitButton.disabled = false;
        }
    });
}

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        authMessage.textContent = "";
        const password = document.getElementById("signup-password").value;
        if (password !== document.getElementById("confirm-password").value) {
            showAuthError(new Error("Passwords do not match."));
            return;
        }

        const submitButton = signupForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
            const result = await apiRequest("/auth/signup", {
                method: "POST",
                body: JSON.stringify({
                    full_name: document.getElementById("signup-name").value,
                    email: document.getElementById("signup-email").value,
                    password,
                }),
            });
            saveAuthSession(result);
            window.location.href = "business-setup.html";
        } catch (error) {
            showAuthError(error);
        } finally {
            submitButton.disabled = false;
        }
    });
}
