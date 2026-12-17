console.log("BizDashboard AI Insights started!");


/* =========================
   DARK MODE
========================= */

const themeToggle = document.getElementById("theme-toggle");

if (themeToggle) {

    themeToggle.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        if (document.body.classList.contains("dark-mode")) {

            themeToggle.innerHTML = "☀️";

        } else {

            themeToggle.innerHTML = "🌙";

        }

    });

}


/* =========================
   NOTIFICATIONS
========================= */

const notificationButton =
    document.querySelector(".notification-btn");

if (notificationButton) {

    notificationButton.addEventListener("click", function () {

        alert(
            "You have 3 new business notifications!"
        );

    });

}


/* =========================
   REFRESH AI INSIGHTS
========================= */

const refreshButton =
    document.getElementById("refresh-insights");

if (refreshButton) {

    refreshButton.addEventListener("click", function () {

        refreshButton.innerHTML = "⏳ Analyzing...";

        refreshButton.disabled = true;


        setTimeout(function () {

            refreshButton.innerHTML = "✓ Insights Updated";

            setTimeout(function () {

                refreshButton.innerHTML =
                    "🔄 Refresh Insights";

                refreshButton.disabled = false;

            }, 2000);

        }, 1500);

    });

}


/* =========================
   ANIMATE PROGRESS BARS
========================= */

const progressBars =
    document.querySelectorAll(".progress-fill");


window.addEventListener("load", function () {

    progressBars.forEach(function (bar) {

        const originalWidth =
            getComputedStyle(bar).width;

        const parentWidth =
            bar.parentElement.offsetWidth;

        const percentage =
            (parseFloat(originalWidth) / parentWidth) * 100;


        bar.style.width = "0%";


        setTimeout(function () {

            bar.style.width =
                percentage + "%";

        }, 300);

    });

});


/* =========================
   INSIGHT ACTION BUTTONS
========================= */

const insightButtons =
    document.querySelectorAll(".insight-action");


insightButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const buttonText = button.innerText;

        alert(
            "Opening: " + buttonText
        );

    });

});