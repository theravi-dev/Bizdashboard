console.log("BizDashboard Analytics started!");


/* =========================================================
   GLOBAL BUSINESS DATA
========================================================= */

let analyticsState = {
    data: [],
    headers: [],
    columns: {},
    rows: [],
    profile: {}
};


/* =========================================================
   DARK MODE
========================================================= */

const themeToggle = document.getElementById("theme-toggle");

if (themeToggle) {

    themeToggle.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        themeToggle.innerHTML =
            document.body.classList.contains("dark-mode")
                ? "☀️"
                : "🌙";

    });

}


/* =========================================================
   GET BUSINESS DATA
========================================================= */

function getAnalyticsData() {

    const savedData =
        localStorage.getItem("businessData");

    if (!savedData) {
        return [];
    }

    try {

        const parsed =
            JSON.parse(savedData);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        console.error(
            "Error reading businessData:",
            error
        );

        return [];
    }
}


/* =========================================================
   GET BUSINESS PROFILE
========================================================= */

function getBusinessProfile() {

    const savedProfile =
        localStorage.getItem("businessProfile");

    if (!savedProfile) {
        return {};
    }

    try {

        return JSON.parse(savedProfile);

    } catch (error) {

        return {};
    }
}


/* =========================================================
   FIND COLUMN
========================================================= */

function findAnalyticsColumn(headers, keywords) {

    if (!headers || !headers.length) {
        return -1;
    }


    const normalizedHeaders =
        headers.map(function (header) {

            return String(header || "")
                .toLowerCase()
                .replace(/[_-]/g, " ")
                .replace(/\s+/g, " ")
                .trim();

        });


    /* Exact / strong matches first */

    for (const keyword of keywords) {

        const index =
            normalizedHeaders.findIndex(
                header => header === keyword
            );

        if (index !== -1) {
            return index;
        }
    }


    /* Partial matches */

    for (const keyword of keywords) {

        const index =
            normalizedHeaders.findIndex(
                header =>
                    header.includes(keyword)
            );

        if (index !== -1) {
            return index;
        }
    }


    return -1;
}


/* =========================================================
   DETECT COLUMNS
========================================================= */

function detectAnalyticsColumns(headers) {

    return {

        revenue:
            findAnalyticsColumn(headers, [
                "sales",
                "sales amount",
                "revenue",
                "total sales",
                "sales revenue",
                "amount",
                "net sales"
            ]),

        profit:
            findAnalyticsColumn(headers, [
                "profit",
                "net profit",
                "gross profit"
            ]),

        order:
            findAnalyticsColumn(headers, [
                "order id",
                "orderid",
                "order number",
                "order"
            ]),

        customer:
            findAnalyticsColumn(headers, [
                "customer name",
                "customer id",
                "customer"
            ]),

        quantity:
            findAnalyticsColumn(headers, [
                "quantity",
                "qty",
                "units sold",
                "units"
            ]),

        category:
            findAnalyticsColumn(headers, [
                "product category",
                "category"
            ]),

        product:
            findAnalyticsColumn(headers, [
                "product name",
                "product"
            ]),

        payment:
            findAnalyticsColumn(headers, [
                "payment method",
                "payment type",
                "payment mode",
                "payment"
            ]),

        date:
            findAnalyticsColumn(headers, [
                "order date",
                "sales date",
                "transaction date",
                "date"
            ]),

        status:
            findAnalyticsColumn(headers, [
                "order status",
                "status"
            ])

    };
}


/* =========================================================
   NUMBER CONVERSION
========================================================= */

function analyticsNumber(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return 0;
    }


    if (typeof value === "number") {
        return Number.isFinite(value)
            ? value
            : 0;
    }


    let cleaned =
        String(value)
            .replace(/[₹$€£,\s%]/g, "")
            .trim();


    const number =
        parseFloat(cleaned);


    return Number.isFinite(number)
        ? number
        : 0;
}


/* =========================================================
   CURRENCY
========================================================= */

function getCurrencySymbol() {

    const currency =
        analyticsState.profile.currency ||
        "INR";


    const symbols = {

        INR: "₹",
        USD: "$",
        EUR: "€",
        GBP: "£"

    };


    return symbols[currency] || currency;
}


function formatAnalyticsCurrency(value) {

    return getCurrencySymbol() +
        Number(value || 0)
            .toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
}


/* =========================================================
   DATE PARSER
========================================================= */

function parseAnalyticsDate(value) {

    if (!value) {
        return null;
    }


    if (value instanceof Date) {
        return isNaN(value.getTime())
            ? null
            : value;
    }


    const text =
        String(value).trim();


    if (!text) {
        return null;
    }


    /* YYYY-MM-DD */

    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {

        const date =
            new Date(text + "T00:00:00");

        return isNaN(date.getTime())
            ? null
            : date;
    }


    /* DD/MM/YYYY */

    const slashMatch =
        text.match(
            /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
        );


    if (slashMatch) {

        const day =
            parseInt(slashMatch[1]);

        const month =
            parseInt(slashMatch[2]) - 1;

        const year =
            parseInt(slashMatch[3]);


        const date =
            new Date(
                year,
                month,
                day
            );


        return isNaN(date.getTime())
            ? null
            : date;
    }


    const date =
        new Date(text);


    return isNaN(date.getTime())
        ? null
        : date;
}


/* =========================================================
   DATE FILTER
========================================================= */

function getSelectedMonths() {

    const filter =
        document.getElementById("date-filter");


    if (!filter) {
        return 6;
    }


    const value =
        filter.value;


    if (value === "12") {
        return 12;
    }


    if (value === "3") {
        return 3;
    }


    return 6;
}


/* =========================================================
   GET DATE RANGE
========================================================= */

function getAnalyticsDateRange(
    rows,
    dateIndex,
    months
) {

    if (dateIndex === -1) {

        return {
            currentStart: null,
            currentEnd: null,
            previousStart: null,
            previousEnd: null
        };
    }


    const dates = [];


    rows.forEach(function (row) {

        const date =
            parseAnalyticsDate(
                row[dateIndex]
            );


        if (date) {
            dates.push(date);
        }

    });


    if (!dates.length) {

        return {
            currentStart: null,
            currentEnd: null,
            previousStart: null,
            previousEnd: null
        };
    }


    dates.sort(
        (a, b) => a - b
    );


    const latestDate =
        dates[dates.length - 1];


    const currentEnd =
        new Date(latestDate);


    const currentStart =
        new Date(latestDate);


    currentStart.setMonth(
        currentStart.getMonth() - (months - 1)
    );


    const previousEnd =
        new Date(currentStart);


    previousEnd.setDate(
        previousEnd.getDate() - 1
    );


    const previousStart =
        new Date(previousEnd);


    previousStart.setMonth(
        previousStart.getMonth() - (months - 1)
    );


    return {

        currentStart,
        currentEnd,

        previousStart,
        previousEnd

    };
}


/* =========================================================
   DATE IN RANGE
========================================================= */

function isDateInRange(
    date,
    start,
    end
) {

    if (!date) {
        return false;
    }


    if (!start || !end) {
        return true;
    }


    return (
        date >= start &&
        date <= end
    );
}


/* =========================================================
   UPDATE SALES ANALYTICS
========================================================= */

function updateSalesAnalytics() {

    const data =
        getAnalyticsData();


    analyticsState.profile =
        getBusinessProfile();


    if (!data || data.length < 2) {

        showAnalyticsEmptyState(
            "Upload business data to view Sales Analytics."
        );

        return;
    }


    analyticsState.data =
        data;


    analyticsState.headers =
        data[0];


    analyticsState.rows =
        data.slice(1);


    analyticsState.columns =
        detectAnalyticsColumns(
            analyticsState.headers
        );


    console.log(
        "Detected Analytics Columns:",
        analyticsState.columns
    );


    const months =
        getSelectedMonths();


    const dateIndex =
        analyticsState.columns.date;


    const range =
        getAnalyticsDateRange(
            analyticsState.rows,
            dateIndex,
            months
        );


    /* =====================================================
       METRIC OBJECTS
    ===================================================== */

    const current =
        createAnalyticsPeriod();


    const previous =
        createAnalyticsPeriod();


    const monthlySales = {};


    const categorySales = {};

    const productSales = {};

    const paymentSales = {};

    const customerOrders = {};

    const customerRevenue = {};

    const orderStatuses = {};


    /* =====================================================
       PROCESS DATA
    ===================================================== */

    analyticsState.rows.forEach(
        function (row) {

            if (!row || !row.length) {
                return;
            }


            const date =
                dateIndex !== -1
                    ? parseAnalyticsDate(
                        row[dateIndex]
                    )
                    : null;


            const revenue =
                analyticsState.columns.revenue !== -1
                    ? analyticsNumber(
                        row[
                        analyticsState.columns.revenue
                        ]
                    )
                    : 0;


            const profit =
                analyticsState.columns.profit !== -1
                    ? analyticsNumber(
                        row[
                        analyticsState.columns.profit
                        ]
                    )
                    : 0;


            const quantity =
                analyticsState.columns.quantity !== -1
                    ? analyticsNumber(
                        row[
                        analyticsState.columns.quantity
                        ]
                    )
                    : 0;


            const orderId =
                analyticsState.columns.order !== -1
                    ? String(
                        row[
                        analyticsState.columns.order
                        ] || ""
                    ).trim()
                    : "";


            const customer =
                analyticsState.columns.customer !== -1
                    ? String(
                        row[
                        analyticsState.columns.customer
                        ] || ""
                    ).trim()
                    : "";


            const category =
                analyticsState.columns.category !== -1
                    ? String(
                        row[
                        analyticsState.columns.category
                        ] || ""
                    ).trim()
                    : "";


            const product =
                analyticsState.columns.product !== -1
                    ? String(
                        row[
                        analyticsState.columns.product
                        ] || ""
                    ).trim()
                    : "";


            const payment =
                analyticsState.columns.payment !== -1
                    ? String(
                        row[
                        analyticsState.columns.payment
                        ] || ""
                    ).trim()
                    : "";


            const status =
                analyticsState.columns.status !== -1
                    ? String(
                        row[
                        analyticsState.columns.status
                        ] || ""
                    ).trim()
                        .toLowerCase()
                    : "";


            /* ---------------------------------------------
               CURRENT PERIOD
            --------------------------------------------- */

            const inCurrentPeriod =
                isDateInRange(
                    date,
                    range.currentStart,
                    range.currentEnd
                );


            const inPreviousPeriod =
                isDateInRange(
                    date,
                    range.previousStart,
                    range.previousEnd
                );


            if (
                dateIndex === -1 ||
                inCurrentPeriod
            ) {

                current.revenue += revenue;

                current.profit += profit;

                current.quantity += quantity;


                if (orderId) {
                    current.orders.add(orderId);
                }


                if (customer) {
                    current.customers.add(customer);
                }


                if (category) {

                    categorySales[category] =
                        (
                            categorySales[category] || 0
                        ) + revenue;

                }


                if (product) {

                    if (!productSales[product]) {

                        productSales[product] = {
                            revenue: 0,
                            quantity: 0
                        };

                    }


                    productSales[product].revenue +=
                        revenue;


                    productSales[product].quantity +=
                        quantity;

                }


                if (payment) {

                    paymentSales[payment] =
                        (
                            paymentSales[payment] || 0
                        ) + revenue;

                }


                if (customer) {

                    if (!customerOrders[customer]) {

                        customerOrders[customer] =
                            new Set();

                    }


                    customerOrders[customer].add(
                        orderId ||
                        "ROW_" + Math.random()
                    );


                    customerRevenue[customer] =
                        (
                            customerRevenue[customer] || 0
                        ) + revenue;

                }


                if (date) {

                    const monthKey =
                        date.toLocaleString(
                            "en-US",
                            {
                                month: "short",
                                year: "numeric"
                            }
                        );


                    monthlySales[monthKey] =
                        (
                            monthlySales[monthKey] || 0
                        ) + revenue;

                }


                if (status && orderId) {

                    if (!orderStatuses[orderId]) {

                        orderStatuses[orderId] =
                            new Set();

                    }


                    orderStatuses[orderId].add(
                        status
                    );

                }

            }


            /* ---------------------------------------------
               PREVIOUS PERIOD
            --------------------------------------------- */

            if (
                dateIndex !== -1 &&
                inPreviousPeriod
            ) {

                previous.revenue += revenue;

                previous.profit += profit;

                previous.quantity += quantity;


                if (orderId) {
                    previous.orders.add(orderId);
                }

                if (customer) {
                    previous.customers.add(customer);
                }

            }

        }
    );


    /* =====================================================
       FALLBACK ORDER COUNTS
    ===================================================== */

    if (
        current.orders.size === 0 &&
        current.revenue !== 0
    ) {

        current.orderFallback =
            analyticsState.rows.length;

    }


    if (
        previous.orders.size === 0 &&
        previous.revenue !== 0
    ) {

        previous.orderFallback =
            analyticsState.rows.length;

    }


    current.totalOrders =
        current.orders.size ||
        current.orderFallback;


    previous.totalOrders =
        previous.orders.size ||
        previous.orderFallback;


    /* =====================================================
       UPDATE KPI
    ===================================================== */

    updateKPI(
        current,
        previous
    );


    /* =====================================================
       UPDATE REVENUE CHART
    ===================================================== */

    updateRevenueChart(
        monthlySales
    );


    /* =====================================================
       UPDATE CATEGORY
    ===================================================== */

    updateCategoryAnalytics(
        categorySales,
        current.revenue
    );


    /* =====================================================
       UPDATE PRODUCTS
    ===================================================== */

    updateProductAnalytics(
        productSales
    );


    /* =====================================================
       UPDATE CUSTOMERS
    ===================================================== */

    updateCustomerAnalytics(
        customerOrders,
        customerRevenue,
        current
    );


    /* =====================================================
       UPDATE PAYMENT
    ===================================================== */

    updatePaymentAnalytics(
        paymentSales,
        current.revenue
    );


    /* =====================================================
       UPDATE ORDERS
    ===================================================== */

    updateOrderAnalytics(
        orderStatuses,
        current
    );


    /* =====================================================
       UPDATE AI INSIGHTS
    ===================================================== */

    updateAnalyticsInsights(
        current,
        previous,
        productSales,
        customerOrders,
        categorySales
    );


    /* =====================================================
       UPDATE FILTER TEXT
    ===================================================== */

    updateFilterLabels(
        current,
        previous
    );


    console.log(
        "Sales Analytics updated successfully."
    );

}


/* =========================================================
   CREATE PERIOD
========================================================= */

function createAnalyticsPeriod() {

    return {

        revenue: 0,

        profit: 0,

        quantity: 0,

        orders: new Set(),

        customers: new Set(),

        totalOrders: 0,

        orderFallback: 0

    };
}


/* =========================================================
   UPDATE KPI CARDS
========================================================= */

function updateKPI(
    current,
    previous
) {

    const cards =
        document.querySelectorAll(
            ".analytics-kpi-grid .kpi-card"
        );


    const currentOrders =
        current.totalOrders;


    const aov =
        currentOrders > 0
            ? current.revenue / currentOrders
            : 0;


    const profitMargin =
        current.revenue > 0
            ? (
                current.profit /
                current.revenue
            ) * 100
            : 0;


    const growth =
        calculateGrowth(
            current.revenue,
            previous.revenue
        );


    /* Revenue */

    if (cards[0]) {

        cards[0].querySelector("h2")
            .textContent =
            formatAnalyticsCurrency(
                current.revenue
            );


        cards[0].querySelector("span")
            .textContent =
            growthText(
                growth,
                "vs previous period"
            );

    }


    /* Orders */

    if (cards[1]) {

        cards[1].querySelector("h2")
            .textContent =
            currentOrders.toLocaleString(
                "en-IN"
            );


        const orderGrowth =
            calculateGrowth(
                currentOrders,
                previous.totalOrders
            );


        cards[1].querySelector("span")
            .textContent =
            growthText(
                orderGrowth,
                "vs previous period"
            );

    }


    /* Customers */

    if (cards[2]) {

        cards[2].querySelector("h2")
            .textContent =
            current.customers.size
                .toLocaleString("en-IN");

    }


    /* AOV */

    if (cards[3]) {

        cards[3].querySelector("h2")
            .textContent =
            formatAnalyticsCurrency(
                aov
            );


        const previousAOV =
            previous.totalOrders > 0
                ? previous.revenue /
                previous.totalOrders
                : 0;


        const aovGrowth =
            calculateGrowth(
                aov,
                previousAOV
            );


        cards[3].querySelector("span")
            .textContent =
            growthText(
                aovGrowth,
                "vs previous period"
            );

    }


    /* Profit Margin */

    if (cards[4]) {

        cards[4].querySelector("h2")
            .textContent =
            profitMargin.toFixed(1) + "%";


        const previousMargin =
            previous.revenue > 0
                ? (
                    previous.profit /
                    previous.revenue
                ) * 100
                : 0;


        const marginChange =
            profitMargin -
            previousMargin;


        cards[4].querySelector("span")
            .textContent =
            (
                marginChange >= 0
                    ? "↑ "
                    : "↓ "
            ) +
            Math.abs(
                marginChange
            ).toFixed(1) +
            "% vs previous period";

    }

}


/* =========================================================
   GROWTH
========================================================= */

function calculateGrowth(
    current,
    previous
) {

    if (!previous) {

        return 0;
    }


    return (
        (
            current -
            previous
        ) /
        Math.abs(previous)
    ) * 100;
}


function growthText(
    growth,
    suffix
) {

    const arrow =
        growth >= 0
            ? "↑ "
            : "↓ ";


    return (
        arrow +
        Math.abs(growth).toFixed(1) +
        "% " +
        suffix
    );
}


/* =========================================================
   REVENUE CHART
========================================================= */

function updateRevenueChart(
    monthlySales
) {

    const chart =
        document.querySelector(
            ".chart-bars"
        );


    if (!chart) {
        return;
    }


    const months =
        Object.entries(
            monthlySales
        ).slice(-6);


    if (!months.length) {

        chart.innerHTML =
            "<p>No dated sales data available.</p>";

        return;
    }


    const maxRevenue =
        Math.max(
            ...months.map(
                item => item[1]
            )
        );


    chart.innerHTML = "";


    months.forEach(
        function (item) {

            const month =
                item[0];


            const revenue =
                item[1];


            const height =
                maxRevenue > 0
                    ? (
                        revenue /
                        maxRevenue
                    ) * 100
                    : 0;


            const column =
                document.createElement(
                    "div"
                );


            column.className =
                "chart-column";


            const shortMonth =
                month.split(" ")[0];


            column.innerHTML = `

                <div class="chart-value">
                    ${formatAnalyticsCurrency(revenue)}
                </div>

                <div
                    class="revenue-bar"
                    style="height:${height}%"
                ></div>

                <span>
                    ${shortMonth}
                </span>

            `;


            chart.appendChild(
                column
            );

        }
    );

}


/* =========================================================
   CATEGORY ANALYTICS
========================================================= */

function updateCategoryAnalytics(
    categorySales,
    totalRevenue
) {

    const container =
        document.querySelector(
            ".category-list"
        );


    if (!container) {
        return;
    }


    const categories =
        Object.entries(
            categorySales
        )
            .sort(
                (a, b) => b[1] - a[1]
            )
            .slice(0, 6);


    if (!categories.length) {

        container.innerHTML =
            "<p>No category data available.</p>";

        return;
    }


    container.innerHTML = "";


    categories.forEach(
        function (item) {

            const name =
                item[0];


            const revenue =
                item[1];


            const percentage =
                totalRevenue > 0
                    ? (
                        revenue /
                        totalRevenue
                    ) * 100
                    : 0;


            const categoryItem =
                document.createElement(
                    "div"
                );


            categoryItem.className =
                "category-item";


            categoryItem.innerHTML = `

                <div class="category-info">

                    <span>
                        ${escapeHTML(name)}
                    </span>

                    <strong>
                        ${percentage.toFixed(1)}%
                    </strong>

                </div>

                <div class="category-progress">

                    <div
                        class="category-fill"
                        style="width:${percentage}%"
                    ></div>

                </div>

            `;


            container.appendChild(
                categoryItem
            );

        }
    );

}


/* =========================================================
   PRODUCT ANALYTICS
========================================================= */

function updateProductAnalytics(
    productSales
) {

    const tbody =
        document.querySelector(
            ".products-table tbody"
        );


    if (!tbody) {
        return;
    }


    const products =
        Object.entries(
            productSales
        )
            .sort(
                (a, b) =>
                    b[1].revenue -
                    a[1].revenue
            )
            .slice(0, 10);


    if (!products.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    No product data available.
                </td>
            </tr>
        `;

        return;
    }


    tbody.innerHTML = "";


    products.forEach(
        function (item, index) {

            const productName =
                item[0];


            const productData =
                item[1];


            const rank =
                index + 1;


            let medal =
                String(rank);


            if (rank === 1) {
                medal = "🥇";
            }

            if (rank === 2) {
                medal = "🥈";
            }

            if (rank === 3) {
                medal = "🥉";
            }


            let performance =
                "Stable";


            let badgeClass =
                "stable";


            if (rank === 1) {

                performance =
                    "Best Seller";

                badgeClass =
                    "best";

            } else if (rank <= 3) {

                performance =
                    "High Demand";

                badgeClass =
                    "good";

            }


            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>${medal}</td>

                <td class="product-name">
                    ${escapeHTML(productName)}
                </td>

                <td>
                    ${productData.quantity
                    .toLocaleString("en-IN")}
                </td>

                <td>
                    ${formatAnalyticsCurrency(
                        productData.revenue
                    )}
                </td>

                <td>
                    —
                </td>

                <td>

                    <span
                        class="performance-badge ${badgeClass}"
                    >
                        ${performance}
                    </span>

                </td>

            `;


            tbody.appendChild(
                row
            );

        }
    );

}


/* =========================================================
   CUSTOMER ANALYTICS
========================================================= */

function updateCustomerAnalytics(
    customerOrders,
    customerRevenue,
    current
) {

    const customers =
        Object.keys(
            customerOrders
        );


    if (!customers.length) {
        return;
    }


    let repeatCustomers = 0;


    customers.forEach(
        function (customer) {

            const orderCount =
                customerOrders[
                    customer
                ].size;


            if (orderCount > 1) {
                repeatCustomers++;
            }

        }
    );


    const totalCustomers =
        customers.length;


    const newCustomers =
        Math.max(
            totalCustomers -
            repeatCustomers,
            0
        );


    const repeatRate =
        totalCustomers > 0
            ? (
                repeatCustomers /
                totalCustomers
            ) * 100
            : 0;


    const averageCustomerValue =
        totalCustomers > 0
            ? current.revenue /
            totalCustomers
            : 0;


    /* Customer cards */

    const customerStats =
        document.querySelectorAll(
            ".customer-stat"
        );


    if (customerStats[0]) {

        customerStats[0]
            .querySelector("h3")
            .textContent =
            newCustomers.toLocaleString(
                "en-IN"
            );


        customerStats[0]
            .querySelector("span")
            .textContent =
            "Based on uploaded data";

    }


    if (customerStats[1]) {

        customerStats[1]
            .querySelector("h3")
            .textContent =
            repeatCustomers.toLocaleString(
                "en-IN"
            );


        customerStats[1]
            .querySelector("span")
            .textContent =
            repeatRate.toFixed(1) +
            "% return rate";

    }


    if (customerStats[2]) {

        customerStats[2]
            .querySelector("h3")
            .textContent =
            repeatRate.toFixed(1) +
            "%";


        customerStats[2]
            .querySelector("span")
            .textContent =
            "Based on repeat customers";

    }


    if (customerStats[3]) {

        customerStats[3]
            .querySelector("h3")
            .textContent =
            formatAnalyticsCurrency(
                averageCustomerValue
            );


        customerStats[3]
            .querySelector("span")
            .textContent =
            "Average revenue per customer";

    }


    /* Loyalty progress */

    const progress =
        document.querySelectorAll(
            ".progress-item"
        );


    if (progress[0]) {

        const strong =
            progress[0]
                .querySelector("strong");


        const bar =
            progress[0]
                .querySelector(".progress");


        const firstTime =
            totalCustomers > 0
                ? (
                    newCustomers /
                    totalCustomers
                ) * 100
                : 0;


        if (strong) {
            strong.textContent =
                firstTime.toFixed(1) + "%";
        }


        if (bar) {
            bar.style.width =
                firstTime + "%";
        }

    }


    if (progress[1]) {

        const strong =
            progress[1]
                .querySelector("strong");


        const bar =
            progress[1]
                .querySelector(".progress");


        if (strong) {
            strong.textContent =
                repeatRate.toFixed(1) + "%";
        }


        if (bar) {
            bar.style.width =
                repeatRate + "%";
        }

    }

}


/* =========================================================
   PAYMENT ANALYTICS
========================================================= */

function updatePaymentAnalytics(
    paymentSales,
    totalRevenue
) {

    const container =
        document.getElementById(
            "payment-method-list"
        );


    if (!container) {
        return;
    }


    const payments =
        Object.entries(paymentSales)
            .sort(
                (a, b) => b[1] - a[1]
            );


    if (!payments.length) {

        container.innerHTML = `
            <p class="payment-empty">
                No payment method data found
                in your uploaded dataset.
            </p>
        `;

        return;
    }


    container.innerHTML = "";


    payments.forEach(function (item) {

        const method =
            item[0];

        const revenue =
            item[1];


        const percentage =
            totalRevenue > 0
                ? (revenue / totalRevenue) * 100
                : 0;


        const card =
            document.createElement("div");


        card.className =
            "payment-method-card";


        card.innerHTML = `

            <div class="payment-method-top">

                <span class="payment-method-name">
                    ${escapeHTML(method)}
                </span>

                <span class="payment-method-value">
                    ${formatAnalyticsCurrency(revenue)}
                </span>

            </div>


            <div class="payment-method-progress">

                <div
                    class="payment-method-fill"
                    style="width:${percentage}%"
                ></div>

            </div>


            <div class="payment-method-percent">

                ${percentage.toFixed(1)}%
                of total sales

            </div>

        `;


        container.appendChild(card);

    });

}


/* =========================================================
   ORDER ANALYTICS
========================================================= */

function updateOrderAnalytics(
    orderStatuses,
    current
) {

    const orderCards =
        document.querySelectorAll(
            ".order-card"
        );


    let completed = 0;

    let pending = 0;

    let cancelled = 0;


    const processedOrders =
        new Set();


    Object.entries(
        orderStatuses
    ).forEach(
        function (entry) {

            const orderId =
                entry[0];


            const statuses =
                entry[1];


            if (
                processedOrders.has(
                    orderId
                )
            ) {
                return;
            }


            processedOrders.add(
                orderId
            );


            let isCancelled =
                false;

            let isPending =
                false;


            statuses.forEach(
                function (status) {

                    if (
                        status.includes(
                            "cancel"
                        )
                    ) {
                        isCancelled = true;
                    }


                    if (
                        status.includes(
                            "pending"
                        )
                    ) {
                        isPending = true;
                    }

                }
            );


            if (isCancelled) {

                cancelled++;

            } else if (isPending) {

                pending++;

            } else {

                completed++;

            }

        }
    );


    /*
       If there is no status column,
       treat all orders as completed.
    */

    if (
        analyticsState.columns.status === -1
    ) {

        completed =
            current.totalOrders;

        pending = 0;

        cancelled = 0;

    }


    const aov =
        current.totalOrders > 0
            ? current.revenue /
            current.totalOrders
            : 0;


    if (orderCards[0]) {

        orderCards[0]
            .querySelector("h3")
            .textContent =
            completed.toLocaleString(
                "en-IN"
            );

    }


    if (orderCards[1]) {

        orderCards[1]
            .querySelector("h3")
            .textContent =
            pending.toLocaleString(
                "en-IN"
            );

    }


    if (orderCards[2]) {

        orderCards[2]
            .querySelector("h3")
            .textContent =
            cancelled.toLocaleString(
                "en-IN"
            );

    }


    if (orderCards[3]) {

        orderCards[3]
            .querySelector("h3")
            .textContent =
            formatAnalyticsCurrency(
                aov
            );

    }

}


/* =========================================================
   AI / BUSINESS INSIGHTS
========================================================= */

function updateAnalyticsInsights(
    current,
    previous,
    productSales,
    customerOrders,
    categorySales
) {

    const cards =
        document.querySelectorAll(
            ".ai-card"
        );


    if (!cards.length) {
        return;
    }


    const growth =
        calculateGrowth(
            current.revenue,
            previous.revenue
        );


    /* Best product */

    const products =
        Object.entries(
            productSales
        )
            .sort(
                (a, b) =>
                    b[1].revenue -
                    a[1].revenue
            );


    const bestProduct =
        products.length
            ? products[0]
            : null;


    /* Repeat customers */

    let repeatCustomers = 0;

    const customerList =
        Object.values(
            customerOrders
        );


    customerList.forEach(
        function (orders) {

            if (orders.size > 1) {
                repeatCustomers++;
            }

        }
    );


    const totalCustomers =
        customerList.length;


    const repeatRate =
        totalCustomers > 0
            ? (
                repeatCustomers /
                totalCustomers
            ) * 100
            : 0;


    /* Best category */

    const categories =
        Object.entries(
            categorySales
        )
            .sort(
                (a, b) => b[1] - a[1]
            );


    const bestCategory =
        categories.length
            ? categories[0]
            : null;


    /* Insight 1 */

    if (cards[0]) {

        const title =
            cards[0].querySelector("h3");


        const text =
            cards[0].querySelector("p");


        if (title) {

            title.textContent =
                growth >= 0
                    ? "Revenue is Growing"
                    : "Revenue Needs Attention";

        }


        if (text) {

            text.textContent =
                growth >= 0
                    ? `Revenue changed by ${Math.abs(growth).toFixed(1)}% compared with the previous period.`
                    : `Revenue decreased by ${Math.abs(growth).toFixed(1)}% compared with the previous period.`;

        }

    }


    /* Insight 2 */

    if (cards[1]) {

        const title =
            cards[1].querySelector("h3");


        const text =
            cards[1].querySelector("p");


        if (title) {
            title.textContent =
                "Customer Retention";
        }


        if (text) {

            text.textContent =
                `${repeatRate.toFixed(1)}% of identified customers are repeat customers based on their order history.`;

        }

    }


    /* Insight 3 */

    if (cards[2]) {

        const title =
            cards[2].querySelector("h3");


        const text =
            cards[2].querySelector("p");


        if (title) {

            title.textContent =
                bestProduct
                    ? `${bestProduct[0]} is the Top Product`
                    : "Product Performance";

        }


        if (text) {

            text.textContent =
                bestProduct
                    ? `${bestProduct[0]} generated ${formatAnalyticsCurrency(bestProduct[1].revenue)} in revenue.`
                    : "No product information was found in the uploaded data.";

        }

    }


    /* Insight 4 */

    if (cards[3]) {

        const title =
            cards[3].querySelector("h3");


        const text =
            cards[3].querySelector("p");


        if (title) {

            title.textContent =
                bestCategory
                    ? `${bestCategory[0]} Leads Sales`
                    : "Category Performance";

        }


        if (text) {

            text.textContent =
                bestCategory
                    ? `${bestCategory[0]} generated ${formatAnalyticsCurrency(bestCategory[1])} in revenue.`
                    : "No category information was found in the uploaded data.";

        }

    }

}


/* =========================================================
   FILTER LABELS
========================================================= */

function updateFilterLabels(
    current,
    previous
) {

    const filter =
        document.getElementById(
            "date-filter"
        );


    if (!filter) {
        return;
    }


    const selectedText =
        filter.options[
            filter.selectedIndex
        ].text;


    console.log(
        `Analytics period: ${selectedText}`
    );


    console.log(
        "Current revenue:",
        current.revenue
    );


    console.log(
        "Previous revenue:",
        previous.revenue
    );

}


/* =========================================================
   EMPTY STATE
========================================================= */

function showAnalyticsEmptyState(
    message
) {

    console.warn(
        message
    );


    const note =
        document.querySelector(
            ".analytics-main"
        );


    if (!note) {
        return;
    }


    let existing =
        document.getElementById(
            "analytics-empty-message"
        );


    if (!existing) {

        existing =
            document.createElement(
                "div"
            );


        existing.id =
            "analytics-empty-message";


        existing.style.padding =
            "20px";


        existing.style.margin =
            "20px 0";


        existing.style.borderRadius =
            "12px";


        existing.style.background =
            "rgba(59, 130, 246, 0.08)";


        existing.style.color =
            "inherit";


        note.prepend(
            existing
        );

    }


    existing.textContent =
        message;

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =========================================================
   PAGE BUTTON ELEMENTS
========================================================= */

const dateFilter =
    document.getElementById("date-filter");

const exportButton =
    document.getElementById("export-btn");

const notificationButton =
    document.querySelector(".notification-btn");


/* =========================================================
   DATE FILTER EVENT
========================================================= */

if (dateFilter) {

    dateFilter.addEventListener(
        "change",
        function () {

            updateSalesAnalytics();

        }
    );

}


/* =========================================================
   EXPORT REPORT
========================================================= */

if (exportButton) {

    exportButton.addEventListener(
        "click",
        function () {

            alert(
                "Your Business Analytics Report is being prepared!"
            );

        }
    );

}


/* =========================================================
   NOTIFICATION
========================================================= */

if (notificationButton) {

    notificationButton.addEventListener(
        "click",
        function () {

            alert(
                "You have 3 new business notifications!"
            );

        }
    );

}


/* =========================================================
   RUN ANALYTICS
========================================================= */

window.addEventListener(
    "load",
    async function () {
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
        updateSalesAnalytics();
    }
);