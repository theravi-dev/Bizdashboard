console.log("BizDashboard Settings started!");


/* =========================
   DARK MODE BUTTON
========================= */

const themeToggle = document.getElementById("theme-toggle");

if (themeToggle) {

    themeToggle.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        if (document.body.classList.contains("dark-mode")) {

            themeToggle.innerHTML = "☀️";

            localStorage.setItem("theme", "dark");

        } else {

            themeToggle.innerHTML = "🌙";

            localStorage.setItem("theme", "light");

        }

        updateThemeCards();

    });

}


/* =========================
   LOAD SAVED THEME
========================= */

window.addEventListener("load", function () {

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

        if (themeToggle) {
            themeToggle.innerHTML = "☀️";
        }

    }

    updateThemeCards();

});


/* =========================
   THEME CARDS
========================= */

const themeCards = document.querySelectorAll(".theme-card");

themeCards.forEach(function (card) {

    card.addEventListener("click", function () {

        const selectedTheme = card.dataset.theme;

        if (selectedTheme === "dark") {

            document.body.classList.add("dark-mode");

            localStorage.setItem("theme", "dark");

            if (themeToggle) {
                themeToggle.innerHTML = "☀️";
            }

        }

        else {

            document.body.classList.remove("dark-mode");

            localStorage.setItem("theme", "light");

            if (themeToggle) {
                themeToggle.innerHTML = "🌙";
            }

        }

        updateThemeCards();

    });

});


/* =========================
   UPDATE ACTIVE THEME CARD
========================= */

function updateThemeCards() {

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    themeCards.forEach(function (card) {

        card.classList.remove("active-theme");

        if (
            isDarkMode &&
            card.dataset.theme === "dark"
        ) {

            card.classList.add("active-theme");

        }

        else if (
            !isDarkMode &&
            card.dataset.theme === "light"
        ) {

            card.classList.add("active-theme");

        }

    });

}


/* =========================
   SAVE SETTINGS
========================= */

const saveButton =
    document.getElementById("save-settings-btn");

if (saveButton) {

    saveButton.addEventListener("click", async function () {
        const message = document.getElementById("settings-message");
        if (!localStorage.getItem("accessToken")) {
            window.location.href = "login.html";
            return;
        }
        const businessId = localStorage.getItem("businessId");
        if (!businessId) {
            window.location.href = "business-setup.html";
            return;
        }

        const fullName =
            document.getElementById("full-name").value;

        const email =
            document.getElementById("email").value;

        const businessName =
            document.getElementById("business-name").value;

        const businessCategory =
            document.getElementById("business-category").value;

        const currency =
            document.getElementById("currency").value;

        const country =
            document.getElementById("country").value;

        saveButton.disabled = true;
        message.textContent = "";
        message.setAttribute("role", "status");
        try {
            await apiRequest("/auth/settings", {
                method: "PUT",
                body: JSON.stringify({
                    business_id: Number(businessId),
                    full_name: fullName,
                    email,
                    business_name: businessName,
                    business_type: businessCategory,
                    currency,
                    country,
                }),
            });
        } catch (error) {
            message.textContent = error.message || "Could not save your settings.";
            message.setAttribute("role", "alert");
            saveButton.disabled = false;
            return;
        }

        /* Save Data */

        localStorage.setItem("fullName", fullName);

        localStorage.setItem("email", email);

        localStorage.setItem(
            "businessName",
            businessName
        );

        localStorage.setItem(
            "businessCategory",
            businessCategory
        );

        localStorage.setItem(
            "currency",
            currency
        );

        localStorage.setItem(
            "country",
            country
        );
        localStorage.setItem("businessProfile", JSON.stringify({
            ...JSON.parse(localStorage.getItem("businessProfile") || "{}"),
            ownerName: fullName,
            email,
            businessName,
            businessType: businessCategory,
            currency,
            country,
        }));


        /* Save Notification Settings */

        localStorage.setItem(
            "emailNotification",
            document.getElementById(
                "email-notification"
            ).checked
        );

        localStorage.setItem(
            "salesAlert",
            document.getElementById(
                "sales-alert"
            ).checked
        );

        localStorage.setItem(
            "aiNotification",
            document.getElementById(
                "ai-notification"
            ).checked
        );


        /* Button Animation */

        const originalText =
            saveButton.innerHTML;

        saveButton.innerHTML =
            "✓ Settings Saved!";

        saveButton.style.backgroundColor =
            "#16a34a";


        setTimeout(function () {

            saveButton.innerHTML =
                originalText;

            saveButton.style.backgroundColor =
                "";

        }, 2500);
        message.textContent = "Settings saved.";
        saveButton.disabled = false;

    });

}


/* =========================
   LOAD SAVED SETTINGS
========================= */

window.addEventListener("load", function () {

    const savedFullName =
        localStorage.getItem("fullName");

    const savedEmail =
        localStorage.getItem("email");

    const savedBusinessName =
        localStorage.getItem("businessName");

    const savedBusinessCategory =
        localStorage.getItem("businessCategory");

    const savedCurrency =
        localStorage.getItem("currency");

    const savedCountry =
        localStorage.getItem("country");


    if (savedFullName) {

        document.getElementById("full-name").value =
            savedFullName;

    }


    if (savedEmail) {

        document.getElementById("email").value =
            savedEmail;

    }


    if (savedBusinessName) {

        document.getElementById("business-name").value =
            savedBusinessName;

    }


    if (savedBusinessCategory) {

        document.getElementById(
            "business-category"
        ).value = savedBusinessCategory;

    }


    if (savedCurrency) {

        document.getElementById(
            "currency"
        ).value = savedCurrency;

    }


    if (savedCountry) {

        document.getElementById(
            "country"
        ).value = savedCountry;

    }

});


/* =========================
   LOAD NOTIFICATION SETTINGS
========================= */

window.addEventListener("load", function () {

    const emailNotification =
        localStorage.getItem("emailNotification");

    const salesAlert =
        localStorage.getItem("salesAlert");

    const aiNotification =
        localStorage.getItem("aiNotification");


    if (emailNotification !== null) {

        document.getElementById(
            "email-notification"
        ).checked =
            emailNotification === "true";

    }


    if (salesAlert !== null) {

        document.getElementById(
            "sales-alert"
        ).checked =
            salesAlert === "true";

    }


    if (aiNotification !== null) {

        document.getElementById(
            "ai-notification"
        ).checked =
            aiNotification === "true";

    }

});


/* =========================
   NOTIFICATION BUTTON
========================= */

const notificationButton =
    document.querySelector(".notification-btn");

if (notificationButton) {

    notificationButton.addEventListener("click", function () {

        alert(
            "🔔 You have 3 new notifications!"
        );

    });

}

/* =========================
   COLOR THEME
========================= */

const colorCards =
    document.querySelectorAll(".color-card");


colorCards.forEach(function (card) {

    card.addEventListener("click", function () {

        const selectedColor =
            card.dataset.color;


        /* Remove old colors */

        document.body.classList.remove(
            "theme-blue",
            "theme-purple",
            "theme-green",
            "theme-red",
            "theme-orange"
        );


        /* Add selected color */

        document.body.classList.add(
            "theme-" + selectedColor
        );


        /* Save color */

        localStorage.setItem(
            "accentColor",
            selectedColor
        );


        /* Update active card */

        colorCards.forEach(function (item) {

            item.classList.remove("active-color");

        });


        card.classList.add("active-color");

    });

});


/* =========================
   LOAD SAVED COLOR
========================= */

window.addEventListener("load", function () {

    const savedColor =
        localStorage.getItem("accentColor");


    if (savedColor) {

        document.body.classList.add(
            "theme-" + savedColor
        );


        colorCards.forEach(function (card) {

            card.classList.remove("active-color");


            if (
                card.dataset.color === savedColor
            ) {

                card.classList.add("active-color");

            }

        });

    }

});