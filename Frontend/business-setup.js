/* =========================
   BUSINESS SETUP
========================= */

const saveBusinessBtn = document.getElementById("save-business-btn");
const setupMessage = document.getElementById("setup-message");


/* =========================
   SAVE BUSINESS
========================= */

saveBusinessBtn.addEventListener("click", async function () {

    if (!localStorage.getItem("accessToken")) {
        window.location.href = "login.html";
        return;
    }

    const businessName =
        document.getElementById("business-name").value.trim();

    const businessType =
        document.getElementById("business-type").value;

    const ownerName =
        document.getElementById("owner-name").value.trim();

    const phone =
        document.getElementById("business-phone").value.trim();

    const email =
        document.getElementById("business-email").value.trim();

    const currency =
        document.getElementById("business-currency").value;

    const address =
        document.getElementById("business-address").value.trim();

    const city =
        document.getElementById("business-city").value.trim();

    const state =
        document.getElementById("business-state").value.trim();

    const pincode =
        document.getElementById("business-pincode").value.trim();

    const financialYear =
        document.getElementById("financial-year").value;


    /* =========================
       REQUIRED VALIDATION
    ========================= */

    if (!businessName) {

        showMessage(
            "Please enter your business name.",
            "error"
        );

        return;
    }


    if (!businessType) {

        showMessage(
            "Please select your business type.",
            "error"
        );

        return;
    }


    if (!ownerName) {

        showMessage(
            "Please enter the owner name.",
            "error"
        );

        return;
    }


    /* =========================
       BUSINESS OBJECT
    ========================= */

    const businessProfile = {

        businessName: businessName,

        businessType: businessType,

        ownerName: ownerName,

        phone: phone,

        email: email,

        currency: currency,

        address: address,

        city: city,

        state: state,

        pincode: pincode,

        financialYear: financialYear,

        createdAt: new Date().toISOString()

    };


    saveBusinessBtn.disabled = true;
    try {
        const result = await apiRequest("/business/", {
            method: "POST",
            body: JSON.stringify({
                business_name: businessName,
                owner_name: ownerName,
                email: email || null,
                phone: phone || null,
                business_type: businessType,
                address: address || null,
                city: city || null,
                state: state || null,
                pincode: pincode || null,
                currency,
                financial_year: financialYear,
            }),
        });
        const savedBusiness = result.business;
        businessProfile.id = savedBusiness.id;
        localStorage.setItem("businessId", String(savedBusiness.id));
        localStorage.setItem("businessProfile", JSON.stringify(businessProfile));
        localStorage.setItem("businessName", businessName);
        localStorage.setItem("businessCategory", businessType);
        localStorage.setItem("currency", currency);
        showMessage("Business profile saved successfully!", "success");
        window.location.href = "dashboard.html";
    } catch (error) {
        showMessage(error.message || "Could not save your business profile.", "error");
    } finally {
        saveBusinessBtn.disabled = false;
    }

});


/* =========================
   MESSAGE FUNCTION
========================= */

function showMessage(message, type) {

    setupMessage.textContent = message;

    if (type === "success") {

        setupMessage.style.color = "#22c55e";

    } else {

        setupMessage.style.color = "#ff6464";

    }
}


/* =========================
   BACK BUTTON
========================= */

function goBack() {

    window.location.href = "dashboard.html";

}