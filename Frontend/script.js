console.log("BizDashboard started!");



/* =========================
   GET ELEMENTS
========================= */

const themeToggle =
    document.getElementById("theme-toggle");

const settingsThemeToggle =
    document.getElementById(
        "settings-theme-toggle"
    );

const settingsBtn =
    document.getElementById("settings-btn");

const settingsModal =
    document.getElementById("settings-modal");

const closeSettings =
    document.getElementById("close-settings");

const notificationBtn =
    document.querySelector(
        ".notification-btn"
    );

const notificationToggle =
    document.getElementById(
        "notification-toggle"
    );

const colorButtons =
    document.querySelectorAll(
        ".color-btn"
    );



/* =========================
   THEME FUNCTION
========================= */

function updateThemeButtons() {

    if (
        document.body.classList.contains(
            "dark-mode"
        )
    ) {

        if (themeToggle) {

            themeToggle.innerHTML = "☀️";

        }


        if (settingsThemeToggle) {

            settingsThemeToggle.innerHTML =
                "☀️ Light Mode";

        }

    }

    else {

        if (themeToggle) {

            themeToggle.innerHTML = "🌙";

        }


        if (settingsThemeToggle) {

            settingsThemeToggle.innerHTML =
                "🌙 Dark Mode";

        }

    }

}



/* =========================
   MAIN DARK MODE BUTTON
========================= */

if (themeToggle) {

    themeToggle.addEventListener(
        "click",
        function () {

            document.body.classList.toggle(
                "dark-mode"
            );


            updateThemeButtons();

        }
    );

}



/* =========================
   SETTINGS THEME BUTTON
========================= */

if (settingsThemeToggle) {

    settingsThemeToggle.addEventListener(
        "click",
        function () {

            document.body.classList.toggle(
                "dark-mode"
            );


            updateThemeButtons();

        }
    );

}



/* =========================
   OPEN SETTINGS
========================= */

if (
    settingsBtn &&
    settingsModal
) {

    settingsBtn.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            settingsModal.classList.add(
                "show"
            );

        }
    );

}



/* =========================
   CLOSE SETTINGS
========================= */

if (
    closeSettings &&
    settingsModal
) {

    closeSettings.addEventListener(
        "click",
        function () {

            settingsModal.classList.remove(
                "show"
            );

        }
    );

}



/* =========================
   CLOSE MODAL OUTSIDE
========================= */

window.addEventListener(
    "click",
    function (event) {

        if (
            settingsModal &&
            event.target === settingsModal
        ) {

            settingsModal.classList.remove(
                "show"
            );

        }

    }
);



/* =========================
   NOTIFICATION BUTTON
========================= */

if (notificationBtn) {

    notificationBtn.addEventListener(
        "click",
        function () {

            if (
                notificationToggle &&
                notificationToggle.checked
            ) {

                alert(
                    "🔔 No new notifications!"
                );

            }

            else {

                alert(
                    "Notifications are turned OFF."
                );

            }

        }
    );

}



/* =========================
   NOTIFICATION SETTINGS
========================= */

if (notificationToggle) {

    notificationToggle.addEventListener(
        "change",
        function () {

            if (
                notificationToggle.checked
            ) {

                console.log(
                    "Notifications enabled"
                );

            }

            else {

                console.log(
                    "Notifications disabled"
                );

            }

        }
    );

}



/* =========================
   DASHBOARD COLOR SYSTEM
========================= */

colorButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                const selectedColor =
                    this.dataset.color;


                /* Remove old themes */

                document.body.classList.remove(
                    "theme-blue",
                    "theme-purple",
                    "theme-green",
                    "theme-orange"
                );


                /* Add new theme */

                document.body.classList.add(
                    "theme-" +
                    selectedColor
                );


                /* Remove active button */

                colorButtons.forEach(
                    function (btn) {

                        btn.classList.remove(
                            "active"
                        );

                    }
                );


                /* Add active button */

                this.classList.add(
                    "active"
                );


                /* Save selected color */

                localStorage.setItem(
                    "dashboardColor",
                    selectedColor
                );


                console.log(
                    "Dashboard color changed to: " +
                    selectedColor
                );

            }
        );

    }
);



/* =========================
   LOAD SAVED SETTINGS
========================= */

window.addEventListener(
    "load",
    function () {


        /* Load dark mode */

        const savedDarkMode =
            localStorage.getItem(
                "darkMode"
            );


        if (
            savedDarkMode === "true"
        ) {

            document.body.classList.add(
                "dark-mode"
            );

        }


        updateThemeButtons();



        /* Load dashboard color */

        const savedColor =
            localStorage.getItem(
                "dashboardColor"
            );


        if (savedColor) {

            document.body.classList.remove(
                "theme-blue",
                "theme-purple",
                "theme-green",
                "theme-orange"
            );


            document.body.classList.add(
                "theme-" +
                savedColor
            );


            colorButtons.forEach(
                function (button) {

                    button.classList.remove(
                        "active"
                    );


                    if (
                        button.dataset.color ===
                        savedColor
                    ) {

                        button.classList.add(
                            "active"
                        );

                    }

                }
            );

        }

    }
);



/* =========================
   BUSINESS DATA
========================= */

/*
    Upload page saves the data here:

    localStorage
        ↓
    businessData

    The first row contains
    column names.
*/

function getBusinessData() {

    const savedData =
        localStorage.getItem(
            "businessData"
        );


    if (!savedData) {

        console.log(
            "No business data found."
        );

        return [];

    }


    try {

        return JSON.parse(
            savedData
        );

    }

    catch (error) {

        console.error(
            "Could not read business data:",
            error
        );

        return [];

    }

}



/* =========================
   FIND COLUMN
========================= */

function findColumnIndex(
    headers,
    possibleNames
) {

    if (!headers) {

        return -1;

    }


    for (
        let i = 0;
        i < headers.length;
        i++
    ) {

        const header =
            String(
                headers[i] ?? ""
            )
                .trim()
                .toLowerCase();


        for (
            let j = 0;
            j < possibleNames.length;
            j++
        ) {

            if (
                header ===
                possibleNames[j]
            ) {

                return i;

            }

        }

    }


    return -1;

}



/* =========================
   FIND COLUMN BY KEYWORD
========================= */

function findColumnByKeyword(
    headers,
    keywords
) {

    if (!headers) {

        return -1;

    }


    for (
        let i = 0;
        i < headers.length;
        i++
    ) {

        const header =
            String(
                headers[i] ?? ""
            )
                .trim()
                .toLowerCase();


        for (
            let j = 0;
            j < keywords.length;
            j++
        ) {

            if (
                header.includes(
                    keywords[j]
                )
            ) {

                return i;

            }

        }

    }


    return -1;

}



/* =========================
   CONVERT NUMBER
========================= */

function convertToNumber(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return 0;

    }


    let cleaned =
        String(value)
            .trim();


    if (cleaned === "") {

        return 0;

    }


    cleaned =
        cleaned
            .replace(/₹/g, "")
            .replace(/\$/g, "")
            .replace(/€/g, "")
            .replace(/£/g, "")
            .replace(/,/g, "")
            .replace(/%/g, "")
            .trim();


    const number =
        Number(cleaned);


    if (
        Number.isFinite(number)
    ) {

        return number;

    }


    return 0;

}



/* =========================
   FORMAT CURRENCY
========================= */

function formatCurrency(
    value
) {

    return "₹" +
        Number(value || 0)
            .toLocaleString(
                "en-IN",
                {
                    maximumFractionDigits: 2
                }
            );

}



/* =========================
   UPDATE DASHBOARD
========================= */

function updateDashboardData() {

    const data =
        getBusinessData();


    /*
        Need at least:

        Header row
        +
        One data row
    */

    if (
        !data ||
        data.length < 2
    ) {

        console.log(
            "No uploaded business data available for dashboard."
        );

        return;

    }


    const headers =
        data[0];


    const rows =
        data.slice(1);



    /* =========================
       FIND IMPORTANT COLUMNS
    ========================= */


    const revenueColumn =
        findColumnByKeyword(
            headers,
            [
                "sales",
                "revenue",
                "amount",
                "total sales",
                "net sales"
            ]
        );


    const profitColumn =
        findColumnByKeyword(
            headers,
            [
                "profit",
                "net profit",
                "gross profit"
            ]
        );


    const orderColumn =
        findColumnByKeyword(
            headers,
            [
                "order id",
                "order_id",
                "orderid",
                "order number",
                "invoice id"
            ]
        );


    const customerColumn =
        findColumnByKeyword(
            headers,
            [
                "customer",
                "customer name",
                "client",
                "buyer"
            ]
        );


    const quantityColumn =
        findColumnByKeyword(
            headers,
            [
                "quantity",
                "qty",
                "units",
                "product quantity"
            ]
        );



    console.log(
        "Detected Revenue Column:",
        revenueColumn >= 0
            ? headers[revenueColumn]
            : "Not found"
    );


    console.log(
        "Detected Profit Column:",
        profitColumn >= 0
            ? headers[profitColumn]
            : "Not found"
    );


    console.log(
        "Detected Order Column:",
        orderColumn >= 0
            ? headers[orderColumn]
            : "Not found"
    );


    console.log(
        "Detected Customer Column:",
        customerColumn >= 0
            ? headers[customerColumn]
            : "Not found"
    );



    /* =========================
       TOTAL REVENUE
    ========================= */

    let totalRevenue = 0;


    if (
        revenueColumn !== -1
    ) {

        rows.forEach(
            function (row) {

                totalRevenue +=
                    convertToNumber(
                        row[revenueColumn]
                    );

            }
        );

    }



    /* =========================
       TOTAL PROFIT
    ========================= */

    let totalProfit = 0;


    if (
        profitColumn !== -1
    ) {

        rows.forEach(
            function (row) {

                totalProfit +=
                    convertToNumber(
                        row[profitColumn]
                    );

            }
        );

    }



    /* =========================
       TOTAL ORDERS
    ========================= */

    let totalOrders = 0;


    if (
        orderColumn !== -1
    ) {

        const uniqueOrders =
            new Set();


        rows.forEach(
            function (row) {

                const order =
                    String(
                        row[orderColumn] ??
                        ""
                    )
                        .trim();


                if (order !== "") {

                    uniqueOrders.add(
                        order
                    );

                }

            }
        );


        totalOrders =
            uniqueOrders.size;

    }

    else {

        /*
            If Order ID doesn't exist,
            use number of data rows.
        */

        totalOrders =
            rows.length;

    }



    /* =========================
       TOTAL CUSTOMERS
    ========================= */

    let totalCustomers = 0;


    if (
        customerColumn !== -1
    ) {

        const uniqueCustomers =
            new Set();


        rows.forEach(
            function (row) {

                const customer =
                    String(
                        row[customerColumn] ??
                        ""
                    )
                        .trim()
                        .toLowerCase();


                if (
                    customer !== ""
                ) {

                    uniqueCustomers.add(
                        customer
                    );

                }

            }
        );


        totalCustomers =
            uniqueCustomers.size;

    }



    /* =========================
       TOTAL PRODUCTS SOLD
    ========================= */

    let totalQuantity = 0;


    if (
        quantityColumn !== -1
    ) {

        rows.forEach(
            function (row) {

                totalQuantity +=
                    convertToNumber(
                        row[quantityColumn]
                    );

            }
        );

    }



    /* =========================
       UPDATE HTML
    ========================= */

    const revenueElement =
        document.getElementById(
            "dashboard-revenue"
        );


    const ordersElement =
        document.getElementById(
            "dashboard-orders"
        );


    const customersElement =
        document.getElementById(
            "dashboard-customers"
        );


    const profitElement =
        document.getElementById(
            "dashboard-profit"
        );



    if (revenueElement) {

        revenueElement.textContent =
            formatCurrency(
                totalRevenue
            );

    }


    if (ordersElement) {

        ordersElement.textContent =
            totalOrders.toLocaleString(
                "en-IN"
            );

    }


    if (customersElement) {

        customersElement.textContent =
            totalCustomers.toLocaleString(
                "en-IN"
            );

    }


    if (profitElement) {

        profitElement.textContent =
            formatCurrency(
                totalProfit
            );

    }



    /* =========================
       CONSOLE INFORMATION
    ========================= */

    console.log(
        "=========================="
    );

    console.log(
        "BUSINESS DASHBOARD DATA"
    );

    console.log(
        "=========================="
    );

    console.log(
        "Total Revenue:",
        totalRevenue
    );

    console.log(
        "Total Orders:",
        totalOrders
    );

    console.log(
        "Total Customers:",
        totalCustomers
    );

    console.log(
        "Total Profit:",
        totalProfit
    );

    console.log(
        "Total Quantity:",
        totalQuantity
    );

    console.log(
        "Total Data Rows:",
        rows.length
    );

    /* =========================
   BUSINESS HEALTH
========================== */

    // Profit Margin
    let profitMargin = 0;

    if (totalRevenue > 0) {
        profitMargin =
            (totalProfit / totalRevenue) * 100;
    }

    profitMargin = Math.max(
        0,
        Math.min(100, profitMargin)
    );


    // Sales Performance
    let salesPerformance = 0;

    if (totalOrders > 0 && totalRevenue > 0) {

        const averageOrderValue =
            totalRevenue / totalOrders;

        salesPerformance =
            Math.min(
                100,
                (averageOrderValue / 5000) * 100
            );
    }


    // Customer Performance
    let customerPerformance = 0;

    if (totalCustomers > 0 && totalOrders > 0) {

        const ordersPerCustomer =
            totalOrders / totalCustomers;

        customerPerformance =
            Math.min(
                100,
                ordersPerCustomer * 50
            );
    }


    // Overall Business Health
    const healthScore = Math.round(
        (
            profitMargin +
            salesPerformance +
            customerPerformance
        ) / 3
    );


    // Update Business Health HTML

    const revenueHealth =
        document.getElementById(
            "health-revenue-value"
        );

    const customerHealth =
        document.getElementById(
            "health-customer-value"
        );

    const salesHealth =
        document.getElementById(
            "health-sales-value"
        );

    const healthScoreElement =
        document.getElementById(
            "health-score-value"
        );


    if (revenueHealth) {
        revenueHealth.textContent =
            Math.round(profitMargin) + "%";
    }

    if (customerHealth) {
        customerHealth.textContent =
            Math.round(customerPerformance) + "%";
    }

    if (salesHealth) {
        salesHealth.textContent =
            Math.round(salesPerformance) + "%";
    }
    /* =========================
   UPDATE HEALTH PROGRESS BARS
========================= */

    const revenueBar =
        document.querySelector(
            ".progress-fill.revenue"
        );

    const customerBar =
        document.querySelector(
            ".progress-fill.customer"
        );

    const salesBar =
        document.querySelector(
            ".progress-fill.sales"
        );


    if (revenueBar) {
        revenueBar.style.width =
            Math.round(profitMargin) + "%";
    }

    if (customerBar) {
        customerBar.style.width =
            Math.round(customerPerformance) + "%";
    }

    if (salesBar) {
        salesBar.style.width =
            Math.round(salesPerformance) + "%";
    }

    if (healthScoreElement) {
        healthScoreElement.textContent =
            healthScore;
    }

    const healthStatusTitle =
        document.getElementById(
            "health-status-title"
        );

    const healthStatusDescription =
        document.getElementById(
            "health-status-description"
        );


    if (
        healthStatusTitle &&
        healthStatusDescription
    ) {

        if (healthScore >= 80) {

            healthStatusTitle.textContent =
                "Strong";

            healthStatusDescription.textContent =
                "Your business is showing strong overall performance.";

        }

        else if (healthScore >= 60) {

            healthStatusTitle.textContent =
                "Good";

            healthStatusDescription.textContent =
                "Your business is performing at a reasonable level.";

        }

        else if (healthScore >= 40) {

            healthStatusTitle.textContent =
                "Needs Attention";

            healthStatusDescription.textContent =
                "Some business performance areas need attention.";

        }

        else {

            healthStatusTitle.textContent =
                "Needs Improvement";

            healthStatusDescription.textContent =
                "The uploaded data indicates areas that need improvement.";

        }
    }

    /* =========================
   AI BUSINESS INSIGHTS
========================= */

    const aiInsight1Title =
        document.getElementById(
            "ai-insight-1-title"
        );

    const aiInsight1Text =
        document.getElementById(
            "ai-insight-1-text"
        );

    const aiInsight2Title =
        document.getElementById(
            "ai-insight-2-title"
        );

    const aiInsight2Text =
        document.getElementById(
            "ai-insight-2-text"
        );

    const aiInsight3Title =
        document.getElementById(
            "ai-insight-3-title"
        );

    const aiInsight3Text =
        document.getElementById(
            "ai-insight-3-text"
        );


    /* =========================
       INSIGHT 1 — REVENUE
    ========================= */

    if (aiInsight1Title && aiInsight1Text) {

        if (totalRevenue > 0) {

            aiInsight1Title.textContent =
                "Revenue Performance";

            aiInsight1Text.textContent =
                "Your business has generated " +
                formatCurrency(totalRevenue) +
                " in total revenue from the uploaded data.";

        }

        else {

            aiInsight1Title.textContent =
                "Revenue Data";

            aiInsight1Text.textContent =
                "No revenue data was detected in the uploaded file.";

        }
    }


    /* =========================
       INSIGHT 2 — PROFIT
    ========================= */

    if (aiInsight2Title && aiInsight2Text) {

        if (totalRevenue > 0) {

            const margin =
                (totalProfit / totalRevenue) * 100;

            aiInsight2Title.textContent =
                "Profit Analysis";

            aiInsight2Text.textContent =
                "Your total profit is " +
                formatCurrency(totalProfit) +
                " with a profit margin of " +
                margin.toFixed(1) +
                "%.";

        }

        else {

            aiInsight2Title.textContent =
                "Profit Data";

            aiInsight2Text.textContent =
                "Profit analysis requires revenue data.";

        }
    }


    /* =========================
       INSIGHT 3 — ORDERS
    ========================= */

    if (aiInsight3Title && aiInsight3Text) {

        if (
            totalOrders > 0 &&
            totalRevenue > 0
        ) {

            const averageOrderValue =
                totalRevenue / totalOrders;

            aiInsight3Title.textContent =
                "Average Order Value";

            aiInsight3Text.textContent =
                "Your average order value is " +
                formatCurrency(averageOrderValue) +
                " across " +
                totalOrders.toLocaleString("en-IN") +
                " unique orders.";

        }

        else {

            aiInsight3Title.textContent =
                "Business Opportunity";

            aiInsight3Text.textContent =
                "Upload complete sales data to generate more insights.";

        }
    }

    console.log(
        "Business Health:",
        {
            profitMargin,
            customerPerformance,
            salesPerformance,
            healthScore
        }
    );
}








/* =========================
   RUN DASHBOARD DATA
========================= */

window.addEventListener(
    "load",
    async function () {
        if (!document.querySelector(".dashboard")) {
            return;
        }
        if (!localStorage.getItem("accessToken")) {
            window.location.href = "login.html";
            return;
        }
        const businessId = localStorage.getItem("businessId");
        if (!businessId) {
            window.location.href = "business-setup.html";
            return;
        }
        try {
            const dataset = await apiRequest(`/uploads/${businessId}/latest`);
            localStorage.setItem("businessData", JSON.stringify(dataset.rows));
        } catch (error) {
            if (error.status === 401) {
                localStorage.removeItem("accessToken");
                window.location.href = "login.html";
                return;
            }
            if (error.status !== 404) {
                console.error("Could not load the saved business dataset:", error);
            } else {
                localStorage.removeItem("businessData");
                localStorage.removeItem("lastUpload");
            }
        }
        updateDashboardData();
    }
);



/* =========================
   VIEW ALL BUTTON
========================= */

const viewAllBtn =
    document.querySelector(
        ".view-all-btn"
    );


if (viewAllBtn) {

    viewAllBtn.addEventListener(
        "click",
        function () {

            alert(
                "More AI insights will be available soon!"
            );

        }
    );

}



/* =========================
   DASHBOARD PERFORMANCE
========================= */

function findDateColumn(headers) {

    const dateKeywords = [
        "date",
        "order date",
        "sales date",
        "invoice date",
        "transaction date",
        "purchase date"
    ];

    return findColumnByKeyword(
        headers,
        dateKeywords
    );
}


/* =========================
   PARSE DATE
========================= */

function parseBusinessDate(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    const text = String(value).trim();

    /* YYYY-MM-DD */
    let match =
        text.match(
            /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/
        );

    if (match) {

        const year =
            Number(match[1]);

        const month =
            Number(match[2]) - 1;

        const day =
            Number(match[3]);

        const date =
            new Date(
                year,
                month,
                day
            );

        if (!isNaN(date.getTime())) {
            return date;
        }
    }


    /* DD-MM-YYYY / DD/MM/YYYY */
    match =
        text.match(
            /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/
        );

    if (match) {

        const day =
            Number(match[1]);

        const month =
            Number(match[2]) - 1;

        const year =
            Number(match[3]);

        const date =
            new Date(
                year,
                month,
                day
            );

        if (!isNaN(date.getTime())) {
            return date;
        }
    }


    /* Browser date parser */
    const parsed =
        new Date(text);

    if (!isNaN(parsed.getTime())) {
        return parsed;
    }


    return null;
}


/* =========================
   GET MONTH NAME
========================= */

function getMonthName(date) {

    return date.toLocaleString(
        "en-IN",
        {
            month: "short"
        }
    );

}


/* =========================
   PERFORMANCE DATA
========================= */

function updatePerformanceData(
    period = "Last 6 Months"
) {

    const data =
        getBusinessData();


    if (
        !data ||
        data.length < 2
    ) {

        console.log(
            "No business data available for performance."
        );

        return;
    }


    const headers =
        data[0];

    const rows =
        data.slice(1);


    /* =========================
       FIND COLUMNS
    ========================= */

    const dateColumn =
        findDateColumn(headers);

    const revenueColumn =
        findColumnByKeyword(
            headers,
            [
                "sales",
                "revenue",
                "amount",
                "total sales",
                "net sales"
            ]
        );


    console.log(
        "Performance Date Column:",
        dateColumn >= 0
            ? headers[dateColumn]
            : "Not found"
    );

    console.log(
        "Performance Revenue Column:",
        revenueColumn >= 0
            ? headers[revenueColumn]
            : "Not found"
    );


    /* =========================
       VALIDATE COLUMNS
    ========================= */

    if (
        dateColumn === -1 ||
        revenueColumn === -1
    ) {

        updatePerformanceEmptyState(
            "Date or revenue column was not detected."
        );

        return;
    }


    /* =========================
       CREATE MONTHLY DATA
    ========================= */

    const monthlyData = {};


    rows.forEach(
        function (row) {

            const date =
                parseBusinessDate(
                    row[dateColumn]
                );

            if (!date) {
                return;
            }


            const revenue =
                convertToNumber(
                    row[revenueColumn]
                );


            if (!Number.isFinite(revenue)) {
                return;
            }


            const year =
                date.getFullYear();

            const month =
                date.getMonth();


            const key =
                year + "-" +
                String(month + 1)
                    .padStart(2, "0");


            if (!monthlyData[key]) {

                monthlyData[key] = {
                    year: year,
                    month: month,
                    revenue: 0
                };

            }


            monthlyData[key].revenue +=
                revenue;

        }
    );


    /* =========================
       SORT MONTHS
    ========================= */

    let months =
        Object.values(
            monthlyData
        );


    months.sort(
        function (a, b) {

            if (a.year !== b.year) {

                return (
                    a.year -
                    b.year
                );

            }

            return (
                a.month -
                b.month
            );

        }
    );


    /* =========================
       SELECT PERIOD
    ========================= */

    const numberOfMonths =
        period === "Last Year"
            ? 12
            : 6;


    if (
        months.length >
        numberOfMonths
    ) {

        months =
            months.slice(
                -numberOfMonths
            );

    }


    if (months.length === 0) {

        updatePerformanceEmptyState(
            "No valid dated sales data was found."
        );

        return;
    }


    /* =========================
       TOTAL SALES
    ========================= */

    let totalSales = 0;


    months.forEach(
        function (item) {

            totalSales +=
                item.revenue;

        }
    );


    /* =========================
       BEST MONTH
    ========================= */

    let bestMonth =
        months[0];


    months.forEach(
        function (item) {

            if (
                item.revenue >
                bestMonth.revenue
            ) {

                bestMonth =
                    item;

            }

        }
    );


    /* =========================
       GROWTH
    ========================= */

    let growth = 0;


    if (months.length >= 2) {

        const previous =
            months[
                months.length - 2
            ].revenue;

        const current =
            months[
                months.length - 1
            ].revenue;


        if (previous !== 0) {

            growth =
                (
                    (
                        current -
                        previous
                    ) /
                    Math.abs(previous)
                ) *
                100;

        }

    }


    /* =========================
       UPDATE SUMMARY
    ========================= */

    const performanceValues =
        document.querySelectorAll(
            ".performance-summary h3"
        );


    if (
        performanceValues.length >= 3
    ) {

        performanceValues[0]
            .textContent =
            formatCurrency(
                totalSales
            );


        performanceValues[1]
            .textContent =
            (
                growth >= 0
                    ? "+"
                    : ""
            ) +
            growth.toFixed(1) +
            "%";


        performanceValues[1]
            .classList.remove(
                "positive",
                "negative"
            );


        if (growth >= 0) {

            performanceValues[1]
                .classList.add(
                    "positive"
                );

        }
        else {

            performanceValues[1]
                .classList.add(
                    "negative"
                );

        }


        performanceValues[2]
            .textContent =
            getMonthName(
                new Date(
                    bestMonth.year,
                    bestMonth.month,
                    1
                )
            );

    }


    /* =========================
       UPDATE CHART
    ========================= */

    updatePerformanceChart(
        months
    );


    /* =========================
       UPDATE LEGEND
    ========================= */

    const legendGrowth =
        document.querySelector(
            ".legend-growth"
        );


    if (legendGrowth) {

        legendGrowth.textContent =
            (
                growth >= 0
                    ? "↑ "
                    : "↓ "
            ) +
            Math.abs(
                growth
            ).toFixed(1) +
            "% compared to previous month";

    }


    console.log(
        "Performance data:",
        {
            period,
            totalSales,
            growth,
            bestMonth:
                getMonthName(
                    new Date(
                        bestMonth.year,
                        bestMonth.month,
                        1
                    )
                ),
            months
        }
    );

}


/* =========================
   UPDATE PERFORMANCE CHART
========================= */

function updatePerformanceChart(
    months
) {

    const chartBars =
        document.querySelector(
            ".chart-bars"
        );


    if (!chartBars) {
        return;
    }


    chartBars.innerHTML = "";


    let maximum =
        0;


    months.forEach(
        function (item) {

            if (
                item.revenue >
                maximum
            ) {

                maximum =
                    item.revenue;

            }

        }
    );


    if (maximum === 0) {
        maximum = 1;
    }


    months.forEach(
        function (item) {

            const column =
                document.createElement(
                    "div"
                );

            column.className =
                "chart-column";


            const value =
                document.createElement(
                    "div"
                );

            value.className =
                "bar-value";


            value.textContent =
                formatCurrency(
                    item.revenue
                );


            const bar =
                document.createElement(
                    "div"
                );

            bar.className =
                "bar";


            const percentage =
                (
                    item.revenue /
                    maximum
                ) *
                100;


            bar.style.height =
                Math.max(
                    5,
                    percentage
                ) +
                "%";


            const label =
                document.createElement(
                    "span"
                );


            label.textContent =
                getMonthName(
                    new Date(
                        item.year,
                        item.month,
                        1
                    )
                );


            column.appendChild(
                value
            );

            column.appendChild(
                bar
            );

            column.appendChild(
                label
            );


            chartBars.appendChild(
                column
            );

        }
    );

}


/* =========================
   EMPTY PERFORMANCE STATE
========================= */

function updatePerformanceEmptyState(
    message
) {

    const performanceValues =
        document.querySelectorAll(
            ".performance-summary h3"
        );


    if (
        performanceValues.length >= 3
    ) {

        performanceValues[0]
            .textContent =
            "₹0";

        performanceValues[1]
            .textContent =
            "0%";

        performanceValues[2]
            .textContent =
            "N/A";

    }


    const chartBars =
        document.querySelector(
            ".chart-bars"
        );


    if (chartBars) {

        chartBars.innerHTML =
            `
            <div style="
                width:100%;
                text-align:center;
                padding:40px 10px;
                opacity:0.7;
            ">
                ${message}
            </div>
            `;

    }


    const legendGrowth =
        document.querySelector(
            ".legend-growth"
        );


    if (legendGrowth) {

        legendGrowth.textContent =
            "No performance data available";

    }


    console.log(
        "Performance:",
        message
    );

}


/* =========================
   PERFORMANCE SELECT
========================= */

const performanceSelect =
    document.getElementById(
        "performance-select"
    );


if (performanceSelect) {

    performanceSelect.addEventListener(
        "change",
        function () {

            updatePerformanceData(
                this.value
            );

        }
    );

}


/* =========================
   LOAD PERFORMANCE
========================= */

window.addEventListener(
    "load",
    function () {

        updatePerformanceData(
            "Last 6 Months"
        );

    }
);


/* =========================
   DASHBOARD ANALYTICS
========================= */

function updateDashboardAnalytics(
    selectedMonths = 6
) {

    const data =
        getBusinessData();


    if (
        !data ||
        data.length < 2
    ) {

        updateAnalyticsEmptyState(
            "Upload business data to view analytics."
        );

        return;

    }


    const headers =
        data[0];

    const rows =
        data.slice(1);


    /* =========================
       FIND COLUMNS
    ========================= */

    const dateColumn =
        findColumnByKeyword(
            headers,
            [
                "date",
                "order date",
                "sales date",
                "invoice date",
                "transaction date",
                "purchase date"
            ]
        );


    const revenueColumn =
        findColumnByKeyword(
            headers,
            [
                "sales",
                "revenue",
                "amount",
                "total sales",
                "net sales"
            ]
        );


    const profitColumn =
        findColumnByKeyword(
            headers,
            [
                "profit",
                "net profit",
                "gross profit"
            ]
        );


    const orderColumn =
        findColumnByKeyword(
            headers,
            [
                "order id",
                "order_id",
                "orderid",
                "order number",
                "invoice id"
            ]
        );


    const quantityColumn =
        findColumnByKeyword(
            headers,
            [
                "quantity",
                "qty",
                "units",
                "product quantity"
            ]
        );


    if (
        dateColumn === -1 ||
        revenueColumn === -1
    ) {

        updateAnalyticsEmptyState(
            "Date or revenue column was not detected."
        );

        return;

    }


    /* =========================
       MONTHLY DATA
    ========================= */

    const monthlyData = {};


    let totalRevenue = 0;

    let totalProfit = 0;

    let totalQuantity = 0;


    const uniqueOrders =
        new Set();


    rows.forEach(
        function (row) {

            const rawDate =
                row[dateColumn];


            const date =
                parseBusinessDate(
                    rawDate
                );


            if (!date) {
                return;
            }


            const revenue =
                convertToNumber(
                    row[revenueColumn]
                );


            const profit =
                profitColumn !== -1
                    ? convertToNumber(
                        row[profitColumn]
                    )
                    : 0;


            const quantity =
                quantityColumn !== -1
                    ? convertToNumber(
                        row[quantityColumn]
                    )
                    : 0;


            totalRevenue +=
                revenue;


            totalProfit +=
                profit;


            totalQuantity +=
                quantity;


            if (
                orderColumn !== -1
            ) {

                const order =
                    String(
                        row[orderColumn] ??
                        ""
                    ).trim();


                if (order !== "") {

                    uniqueOrders.add(
                        order
                    );

                }

            }


            const year =
                date.getFullYear();


            const month =
                date.getMonth();


            const key =
                year +
                "-" +
                String(
                    month + 1
                ).padStart(
                    2,
                    "0"
                );


            if (
                !monthlyData[key]
            ) {

                monthlyData[key] = {

                    year: year,

                    month: month,

                    revenue: 0,

                    profit: 0

                };

            }


            monthlyData[key].revenue +=
                revenue;


            monthlyData[key].profit +=
                profit;

        }
    );


    /* =========================
       SORT MONTHS
    ========================= */

    let months =
        Object.values(
            monthlyData
        );


    months.sort(
        function (a, b) {

            if (
                a.year !==
                b.year
            ) {

                return (
                    a.year -
                    b.year
                );

            }


            return (
                a.month -
                b.month
            );

        }
    );


    if (
        months.length >
        selectedMonths
    ) {

        months =
            months.slice(
                -selectedMonths
            );

    }


    /* =========================
       ORDERS
    ========================= */

    let totalOrders = 0;


    if (
        orderColumn !== -1
    ) {

        totalOrders =
            uniqueOrders.size;

    }
    else {

        totalOrders =
            rows.length;

    }


    /* =========================
       AVERAGE ORDER VALUE
    ========================= */

    let averageOrderValue = 0;


    if (
        totalOrders > 0
    ) {

        averageOrderValue =
            totalRevenue /
            totalOrders;

    }


    /* =========================
       PROFIT MARGIN
    ========================= */

    let profitMargin = 0;


    if (
        totalRevenue > 0
    ) {

        profitMargin =
            (
                totalProfit /
                totalRevenue
            ) * 100;

    }


    /* =========================
       BEST MONTH
    ========================= */

    let bestMonth = null;


    months.forEach(
        function (item) {

            if (
                !bestMonth ||
                item.revenue >
                bestMonth.revenue
            ) {

                bestMonth =
                    item;

            }

        }
    );


    /* =========================
       UPDATE SUMMARY
    ========================= */

    const revenueElement =
        document.getElementById(
            "analytics-revenue"
        );


    const profitElement =
        document.getElementById(
            "analytics-profit"
        );


    const ordersElement =
        document.getElementById(
            "analytics-orders"
        );


    const aovElement =
        document.getElementById(
            "analytics-aov"
        );


    const quantityElement =
        document.getElementById(
            "analytics-quantity"
        );


    const marginElement =
        document.getElementById(
            "analytics-margin"
        );


    const bestMonthElement =
        document.getElementById(
            "analytics-best-month"
        );


    const activeMonthsElement =
        document.getElementById(
            "analytics-active-months"
        );


    if (revenueElement) {

        revenueElement.textContent =
            formatCurrency(
                totalRevenue
            );

    }


    if (profitElement) {

        profitElement.textContent =
            formatCurrency(
                totalProfit
            );

    }


    if (ordersElement) {

        ordersElement.textContent =
            totalOrders.toLocaleString(
                "en-IN"
            );

    }


    if (aovElement) {

        aovElement.textContent =
            formatCurrency(
                averageOrderValue
            );

    }


    if (quantityElement) {

        quantityElement.textContent =
            totalQuantity.toLocaleString(
                "en-IN"
            );

    }


    if (marginElement) {

        marginElement.textContent =
            profitMargin.toFixed(1) +
            "%";

    }


    if (
        bestMonthElement
    ) {

        if (bestMonth) {

            bestMonthElement.textContent =
                getMonthName(
                    new Date(
                        bestMonth.year,
                        bestMonth.month,
                        1
                    )
                );

        }
        else {

            bestMonthElement.textContent =
                "N/A";

        }

    }


    if (
        activeMonthsElement
    ) {

        activeMonthsElement.textContent =
            months.length;

    }


    /* =========================
       UPDATE CHARTS
    ========================= */

    updateAnalyticsChart(
        "revenue-trend-chart",
        months,
        "revenue"
    );


    updateAnalyticsChart(
        "profit-trend-chart",
        months,
        "profit"
    );


    console.log(
        "Dashboard Analytics:",
        {
            totalRevenue,
            totalProfit,
            totalOrders,
            averageOrderValue,
            totalQuantity,
            profitMargin,
            months
        }
    );

}


/* =========================
   ANALYTICS CHART
========================= */

function updateAnalyticsChart(
    elementId,
    months,
    valueType
) {

    const chart =
        document.getElementById(
            elementId
        );


    if (!chart) {
        return;
    }


    chart.innerHTML = "";


    if (
        !months ||
        months.length === 0
    ) {

        chart.innerHTML =
            `
            <div style="
                width:100%;
                text-align:center;
                padding:70px 10px;
                opacity:0.6;
            ">
                No data available
            </div>
            `;

        return;

    }


    let maximum = 0;


    months.forEach(
        function (item) {

            const value =
                Number(
                    item[valueType] ||
                    0
                );


            if (
                value >
                maximum
            ) {

                maximum =
                    value;

            }

        }
    );


    if (
        maximum === 0
    ) {

        maximum = 1;

    }


    months.forEach(
        function (item) {

            const value =
                Number(
                    item[valueType] ||
                    0
                );


            const column =
                document.createElement(
                    "div"
                );


            column.className =
                "analytics-chart-column";


            const valueText =
                document.createElement(
                    "span"
                );


            valueText.className =
                "analytics-chart-value";


            valueText.textContent =
                formatCurrency(
                    value
                );


            const bar =
                document.createElement(
                    "div"
                );


            bar.className =
                "analytics-chart-bar";


            const height =
                (
                    value /
                    maximum
                ) *
                100;


            bar.style.height =
                Math.max(
                    4,
                    height
                ) +
                "%";


            const label =
                document.createElement(
                    "span"
                );


            label.className =
                "analytics-chart-label";


            label.textContent =
                getMonthName(
                    new Date(
                        item.year,
                        item.month,
                        1
                    )
                );


            column.appendChild(
                valueText
            );


            column.appendChild(
                bar
            );


            column.appendChild(
                label
            );


            chart.appendChild(
                column
            );

        }
    );

}


/* =========================
   EMPTY ANALYTICS STATE
========================= */

function updateAnalyticsEmptyState(
    message
) {

    const ids = [

        "analytics-revenue",

        "analytics-profit",

        "analytics-orders",

        "analytics-aov",

        "analytics-quantity",

        "analytics-margin",

        "analytics-active-months"

    ];


    ids.forEach(
        function (id) {

            const element =
                document.getElementById(
                    id
                );


            if (element) {

                if (
                    id ===
                    "analytics-margin"
                ) {

                    element.textContent =
                        "0%";

                }
                else {

                    element.textContent =
                        "0";

                }

            }

        }
    );


    const bestMonth =
        document.getElementById(
            "analytics-best-month"
        );


    if (bestMonth) {

        bestMonth.textContent =
            "N/A";

    }


    const revenueChart =
        document.getElementById(
            "revenue-trend-chart"
        );


    const profitChart =
        document.getElementById(
            "profit-trend-chart"
        );


    const messageHTML =
        `
        <div style="
            width:100%;
            text-align:center;
            padding:70px 10px;
            opacity:0.6;
        ">
            ${message}
        </div>
        `;


    if (revenueChart) {

        revenueChart.innerHTML =
            messageHTML;

    }


    if (profitChart) {

        profitChart.innerHTML =
            messageHTML;

    }

}


/* =========================
   ANALYTICS SELECT
========================= */

const analyticsPeriodSelect =
    document.getElementById(
        "analytics-period-select"
    );


if (
    analyticsPeriodSelect
) {

    analyticsPeriodSelect
        .addEventListener(
            "change",
            function () {

                updateDashboardAnalytics(
                    Number(
                        this.value
                    )
                );

            }
        );

}


/* =========================
   LOAD ANALYTICS
========================= */

window.addEventListener(
    "load",
    function () {

        updateDashboardAnalytics(
            6
        );

    }
);

/* =========================
   BUSINESS PROFILE
========================= */

function loadBusinessProfile() {

    const savedProfile =
        localStorage.getItem("businessProfile");

    if (!savedProfile) {
        console.log("No business profile found.");
        return;
    }

    const businessProfile =
        JSON.parse(savedProfile);


    /* =========================
       HEADER OWNER NAME
    ========================= */

    const ownerNameElements =
        document.querySelectorAll(".business-owner-name");

    ownerNameElements.forEach(function (element) {

        element.textContent =
            businessProfile.ownerName || "Business Owner";

    });


    /* =========================
       BUSINESS NAME
    ========================= */

    const businessNameElements =
        document.querySelectorAll(".business-name");

    businessNameElements.forEach(function (element) {

        element.textContent =
            businessProfile.businessName || "My Business";

    });

    /* =========================
   BUSINESS TYPE
========================= */

    const businessTypeElements =
        document.querySelectorAll(".business-type");

    businessTypeElements.forEach(function (element) {

        element.textContent =
            businessProfile.businessType || "Business";

    });


    /* =========================
       CITY
    ========================= */

    const cityElements =
        document.querySelectorAll(".business-city");

    cityElements.forEach(function (element) {

        element.textContent =
            businessProfile.city || "";

    });


    /* =========================
       CURRENCY
    ========================= */

    const currencyElements =
        document.querySelectorAll(".business-currency");

    currencyElements.forEach(function (element) {

        const currencySymbols = {
            INR: "₹",
            USD: "$",
            EUR: "€",
            GBP: "£"
        };

        element.textContent =
            currencySymbols[businessProfile.currency] ||
            businessProfile.currency ||
            "₹";

    });


    /* =========================
       FINANCIAL YEAR
    ========================= */

    const financialYearElements =
        document.querySelectorAll(".financial-year");

    financialYearElements.forEach(function (element) {

        element.textContent =
            businessProfile.financialYear || "2026-27";

    });


    /* =========================
       CONSOLE
    ========================= */

    console.log(
        "Business profile loaded:",
        businessProfile
    );
}


/* =========================
   LOAD PROFILE
========================= */

loadBusinessProfile();

/* =========================
   FINAL MESSAGE
========================= */

console.log(
    "All BizDashboard features loaded successfully!"
);


