console.log("BizDashboard Upload Page Started!");

/* =========================
   GLOBAL DATA
========================= */

let currentFile = null;
let businessData = [];

window.addEventListener("load", function () {
    if (!localStorage.getItem("accessToken")) {
        window.location.href = "login.html";
    } else if (!localStorage.getItem("businessId")) {
        window.location.href = "business-setup.html";
    }
});

async function saveDatasetToBackend(rows, fileName) {
    const businessId = localStorage.getItem("businessId");
    if (!localStorage.getItem("accessToken") || !businessId) {
        throw new Error("Please sign in and complete business setup before uploading data.");
    }

    return apiRequest(`/uploads/${businessId}`, {
        method: "POST",
        body: JSON.stringify({ file_name: fileName, rows }),
    });
}


/* =========================
   THEME TOGGLE
========================= */

const themeToggle = document.getElementById("theme-toggle");
const settingsThemeBtn = document.getElementById("settings-theme-btn");

function toggleTheme() {

    document.body.classList.toggle("dark-mode");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark-mode")
    );

    updateThemeButtons();
}



function updateThemeButtons() {

    if (!themeToggle) return;

    if (document.body.classList.contains("dark-mode")) {

        themeToggle.innerHTML = "☀️";

        if (settingsThemeBtn) {
            settingsThemeBtn.innerHTML = "☀️ Light Mode";
        }

    } else {

        themeToggle.innerHTML = "🌙";

        if (settingsThemeBtn) {
            settingsThemeBtn.innerHTML = "🌙 Dark Mode";
        }
    }
}


if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
}


if (settingsThemeBtn) {
    settingsThemeBtn.addEventListener("click", toggleTheme);
}


/* =========================
   LOAD SAVED THEME
========================= */

window.addEventListener("load", function () {

    const savedTheme =
        localStorage.getItem("darkMode");

    if (savedTheme === "true") {
        document.body.classList.add("dark-mode");
    }

    updateThemeButtons();
});


/* =========================
   SETTINGS MODAL
========================= */

const settingsBtn =
    document.getElementById("settings-btn");

const settingsModal =
    document.getElementById("settings-modal");

const closeSettings =
    document.getElementById("close-settings");


if (settingsBtn && settingsModal) {

    settingsBtn.addEventListener(
        "click",
        function () {

            settingsModal.style.display = "flex";

        }
    );
}


if (closeSettings && settingsModal) {

    closeSettings.addEventListener(
        "click",
        function () {

            settingsModal.style.display = "none";

        }
    );
}


window.addEventListener(
    "click",
    function (event) {

        if (event.target === settingsModal) {

            settingsModal.style.display = "none";

        }

    }
);


/* =========================
   DASHBOARD COLOR
========================= */

const colorButtons =
    document.querySelectorAll(".color-btn");


colorButtons.forEach(
    function (button) {

        button.addEventListener(
            "click",
            function () {

                document.body.classList.remove(
                    "purple-theme",
                    "green-theme",
                    "orange-theme"
                );


                colorButtons.forEach(
                    function (btn) {

                        btn.classList.remove("active");

                    }
                );


                button.classList.add("active");


                const color =
                    button.dataset.color;


                localStorage.setItem(
                    "dashboardColor",
                    color
                );


                if (color === "purple") {

                    document.body.classList.add(
                        "purple-theme"
                    );

                }

                else if (color === "green") {

                    document.body.classList.add(
                        "green-theme"
                    );

                }

                else if (color === "orange") {

                    document.body.classList.add(
                        "orange-theme"
                    );
                }

            }
        );

    }
);


/* =========================
   LOAD SAVED COLOR
========================= */

window.addEventListener(
    "load",
    function () {

        const savedColor =
            localStorage.getItem(
                "dashboardColor"
            );


        if (savedColor) {

            document.body.classList.remove(
                "purple-theme",
                "green-theme",
                "orange-theme"
            );


            if (savedColor === "purple") {

                document.body.classList.add(
                    "purple-theme"
                );

            }

            else if (savedColor === "green") {

                document.body.classList.add(
                    "green-theme"
                );

            }

            else if (savedColor === "orange") {

                document.body.classList.add(
                    "orange-theme"
                );
            }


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
   FILE UPLOAD
========================= */

const fileInput =
    document.getElementById("file-input");

const selectedFile =
    document.getElementById("selected-file");

const fileName =
    document.getElementById("file-name");

const fileSize =
    document.getElementById("file-size");

const removeFile =
    document.getElementById("remove-file");


if (fileInput) {

    fileInput.addEventListener(
        "change",
        function () {

            const file =
                fileInput.files[0];

            handleFile(file);

        }
    );
}


/* =========================
   HANDLE FILE
========================= */

function handleFile(file) {

    if (!file) {
        return;
    }


    const fileExtension =
        file.name
            .split(".")
            .pop()
            .toLowerCase();


    /* Check supported file */

    if (
        fileExtension !== "csv" &&
        fileExtension !== "xlsx" &&
        fileExtension !== "xls"
    ) {

        alert(
            "Please upload a CSV or Excel file."
        );

        return;
    }


    currentFile = file;


    /* Display file information */

    if (fileName) {

        fileName.textContent =
            file.name;

    }


    if (fileSize) {

        fileSize.textContent =
            (
                file.size /
                1024 /
                1024
            ).toFixed(2) +
            " MB";

    }


    if (selectedFile) {

        selectedFile.style.display =
            "flex";

    }


    /* Read CSV */

    if (fileExtension === "csv") {

        readCSVFile(file);

    }

    else {

        readExcelFile(file);

    }

}


/* =========================
   READ CSV FILE
========================= */

function readCSVFile(file) {

    const reader =
        new FileReader();


    reader.onload =
        async function (event) {

            try {

                const csvData =
                    event.target.result;


                console.log(
                    "CSV file loaded successfully."
                );


                const rows =
                    parseCSV(csvData);


                console.log(
                    "Parsed rows:",
                    rows.length
                );


                if (
                    !rows ||
                    rows.length < 2
                ) {

                    alert(
                        "Preview unavailable.\n\n" +
                        "The CSV file does not contain enough valid data."
                    );

                    return;
                }


                /* Remove completely empty rows */

                const cleanedRows =
                    rows.filter(
                        function (row) {

                            return row.some(
                                function (cell) {

                                    return String(
                                        cell ?? ""
                                    ).trim() !== "";

                                }
                            );

                        }
                    );


                if (
                    cleanedRows.length < 2
                ) {

                    alert(
                        "Preview unavailable.\n\n" +
                        "No usable data rows were found."
                    );

                    return;
                }


                const savedDataset = await saveDatasetToBackend(cleanedRows, file.name);

                /* Cache the server-saved data for the existing preview and charts. */

                businessData =
                    cleanedRows;


                localStorage.setItem(
                    "businessData",
                    JSON.stringify(
                        cleanedRows
                    )
                );


                /* Save upload information */

                const uploadInfo = {

                    fileName:
                        file.name,

                    fileSize:
                        file.size,

                    uploadDate:
                        new Date()
                            .toLocaleString(),

                    totalRows:
                        cleanedRows.length - 1,

                    datasetId:
                        savedDataset.id

                };


                localStorage.setItem(
                    "lastUpload",
                    JSON.stringify(
                        uploadInfo
                    )
                );


                /* =========================
                   SHOW DATA PREVIEW
                ========================= */

                showDataPreview(
                    cleanedRows
                );


                /* =========================
                   AUTOMATIC COLUMN DETECTION
                ========================= */

                showDetectedColumns(
                    cleanedRows[0]
                );


                /* =========================
                   DATA VALIDATION
                ========================= */

                analyzeDataQuality(
                    cleanedRows
                );


                /* =========================
                   DUPLICATE DETECTION
                ========================= */

                analyzeDuplicates(
                    cleanedRows
                );


                console.log(
                    "CSV successfully processed!"
                );

            }

            catch (error) {

                console.error(
                    "CSV processing error:",
                    error
                );


                alert(
                    "Something went wrong while processing the CSV file.\n\n" +
                    error.message
                );

            }

        };


    reader.onerror =
        function () {

            alert(
                "Error reading the file."
            );

        };


    reader.readAsText(file);

}

/* =========================
   READ EXCEL FILE
   Supports XLSX and XLS
========================= */

function readExcelFile(file) {

    /* Check XLSX library */

    if (typeof XLSX === "undefined") {

        alert(
            "Excel library could not be loaded.\n\n" +
            "Please check your internet connection and refresh the page."
        );

        console.error(
            "SheetJS XLSX library is not available."
        );

        return;
    }


    const reader =
        new FileReader();


    reader.onload =
        async function (event) {

            try {

                console.log(
                    "Excel file loaded successfully."
                );


                /* Read Excel workbook */

                const workbook =
                    XLSX.read(
                        event.target.result,
                        {
                            type: "array"
                        }
                    );


                console.log(
                    "Excel sheets:",
                    workbook.SheetNames
                );


                /* Check sheets */

                if (
                    !workbook.SheetNames ||
                    workbook.SheetNames.length === 0
                ) {

                    alert(
                        "The Excel file does not contain any worksheet."
                    );

                    return;
                }


                /* Use first worksheet */

                const firstSheetName =
                    workbook.SheetNames[0];


                const worksheet =
                    workbook.Sheets[
                    firstSheetName
                    ];


                /* Convert worksheet to rows */

                const rows =
                    XLSX.utils.sheet_to_json(
                        worksheet,
                        {
                            header: 1,
                            defval: "",
                            raw: false
                        }
                    );


                console.log(
                    "Excel worksheet:",
                    firstSheetName
                );


                console.log(
                    "Parsed Excel rows:",
                    rows.length
                );


                /* Check data */

                if (
                    !rows ||
                    rows.length < 2
                ) {

                    alert(
                        "Preview unavailable.\n\n" +
                        "The Excel file does not contain enough valid data."
                    );

                    return;
                }


                /* Remove completely empty rows */

                const cleanedRows =
                    rows.filter(
                        function (row) {

                            return row.some(
                                function (cell) {

                                    return String(
                                        cell ?? ""
                                    ).trim() !== "";

                                }
                            );

                        }
                    );


                /* Check usable data */

                if (
                    cleanedRows.length < 2
                ) {

                    alert(
                        "Preview unavailable.\n\n" +
                        "No usable data rows were found."
                    );

                    return;
                }


                const savedDataset = await saveDatasetToBackend(cleanedRows, file.name);

                businessData =
                    cleanedRows;

                /* Cache the server-saved data for the existing preview and charts. */
                localStorage.setItem(
                    "businessData",
                    JSON.stringify(
                        cleanedRows
                    )
                );


                /* =========================
                   SAVE UPLOAD INFORMATION
                ========================= */

                const uploadInfo = {

                    fileName:
                        file.name,

                    fileSize:
                        file.size,

                    uploadDate:
                        new Date()
                            .toLocaleString(),

                    totalRows:
                        cleanedRows.length - 1,

                    fileType:
                        "Excel",

                    worksheet:
                        firstSheetName,

                    datasetId:
                        savedDataset.id

                };


                localStorage.setItem(
                    "lastUpload",
                    JSON.stringify(
                        uploadInfo
                    )
                );


                /* =========================
                   SHOW DATA PREVIEW
                ========================= */

                showDataPreview(
                    cleanedRows
                );


                /* =========================
                   AUTOMATIC COLUMN DETECTION
                ========================= */

                showDetectedColumns(
                    cleanedRows[0]
                );


                /* =========================
                   DATA VALIDATION
                ========================= */

                analyzeDataQuality(
                    cleanedRows
                );


                /* =========================
                   DUPLICATE DETECTION
                ========================= */

                analyzeDuplicates(
                    cleanedRows
                );


                console.log(
                    "Excel successfully processed!"
                );


                console.log(
                    "Worksheet used:",
                    firstSheetName
                );


            }

            catch (error) {

                console.error(
                    "Excel processing error:",
                    error
                );


                alert(
                    "Something went wrong while processing the Excel file.\n\n" +
                    error.message
                );

            }

        };


    reader.onerror =
        function () {

            alert(
                "Error reading the Excel file."
            );

        };


    /*
     * Read Excel as ArrayBuffer
     */

    reader.readAsArrayBuffer(
        file
    );

}

/* =========================
   CSV PARSER
   Handles commas inside quotes
========================= */

function parseCSV(csvText) {

    const rows = [];

    let row = [];

    let cell = "";

    let insideQuotes = false;


    for (
        let i = 0;
        i < csvText.length;
        i++
    ) {

        const character =
            csvText[i];

        const nextCharacter =
            csvText[i + 1];


        /* Handle quote */

        if (character === '"') {

            if (
                insideQuotes &&
                nextCharacter === '"'
            ) {

                cell += '"';

                i++;

            }

            else {

                insideQuotes =
                    !insideQuotes;

            }

        }


        /* Handle comma */

        else if (
            character === "," &&
            !insideQuotes
        ) {

            row.push(
                cell.trim()
            );

            cell = "";

        }


        /* Handle new line */

        else if (
            (
                character === "\n" ||
                character === "\r"
            ) &&
            !insideQuotes
        ) {

            if (
                character === "\r" &&
                nextCharacter === "\n"
            ) {

                i++;

            }


            row.push(
                cell.trim()
            );

            cell = "";


            if (
                row.some(
                    function (value) {

                        return value !== "";

                    }
                )
            ) {

                rows.push(row);

            }


            row = [];

        }


        else {

            cell += character;

        }

    }


    /* Add final cell */

    if (
        cell !== "" ||
        row.length > 0
    ) {

        row.push(
            cell.trim()
        );


        if (
            row.some(
                function (value) {

                    return value !== "";

                }
            )
        ) {

            rows.push(row);

        }

    }


    return rows;

}


/* =========================
   DATA PREVIEW
========================= */

function showDataPreview(rows) {

    const previewSection =
        document.getElementById(
            "preview-section"
        );

    const previewHead =
        document.getElementById(
            "preview-head"
        );

    const previewBody =
        document.getElementById(
            "preview-body"
        );

    const rowCount =
        document.getElementById(
            "row-count"
        );


    if (
        !previewSection ||
        !previewHead ||
        !previewBody
    ) {

        console.error(
            "Preview elements not found!"
        );

        return;
    }


    /* Clear old preview */

    previewHead.innerHTML = "";

    previewBody.innerHTML = "";


    /* Get headers */

    const headers =
        rows[0];


    /* Create header row */

    const headerRow =
        document.createElement("tr");


    headers.forEach(
        function (header) {

            const th =
                document.createElement("th");


            th.textContent =
                header ||
                "Unnamed Column";


            headerRow.appendChild(th);

        }
    );


    previewHead.appendChild(
        headerRow
    );


    /* Show first 5 rows */

    const previewRows =
        rows.slice(1, 6);


    previewRows.forEach(
        function (row) {

            const tableRow =
                document.createElement("tr");


            headers.forEach(
                function (_, index) {

                    const td =
                        document.createElement("td");


                    td.textContent =
                        row[index] ?? "";


                    tableRow.appendChild(td);

                }
            );


            previewBody.appendChild(
                tableRow
            );

        }
    );


    /* Update row count */

    if (rowCount) {

        rowCount.textContent =
            (rows.length - 1) +
            " Rows";

    }


    /* Show section */

    previewSection.style.display =
        "block";


    /* Smooth scroll */

    setTimeout(
        function () {

            previewSection.scrollIntoView({

                behavior: "smooth",

                block: "start"

            });

        },
        300
    );

}


/* =========================
   REMOVE FILE
========================= */

if (removeFile) {

    removeFile.addEventListener(
        "click",
        async function () {
            if (businessData.length > 1) {
                try {
                    await apiRequest(`/uploads/${localStorage.getItem("businessId")}`, {
                        method: "DELETE",
                    });
                } catch (error) {
                    if (error.status !== 404) {
                        alert(error.message || "Could not remove the saved upload.");
                        return;
                    }
                }
            }

            if (fileInput) {

                fileInput.value = "";

            }


            currentFile = null;

            businessData = [];


            if (selectedFile) {

                selectedFile.style.display =
                    "none";

            }


            const previewSection =
                document.getElementById(
                    "preview-section"
                );


            const detectionSection =
                document.getElementById(
                    "column-detection-section"
                );


            const validationSection =
                document.getElementById(
                    "validation-section"
                );


            const duplicateSection =
                document.getElementById(
                    "duplicate-section"
                );


            if (previewSection) {

                previewSection.style.display =
                    "none";

            }


            if (detectionSection) {

                detectionSection.style.display =
                    "none";

            }


            if (validationSection) {

                validationSection.style.display =
                    "none";

            }


            if (duplicateSection) {

                duplicateSection.style.display =
                    "none";

            }


            localStorage.removeItem(
                "businessData"
            );

        }
    );

}


/* =========================
   DRAG AND DROP
========================= */

const uploadBox =
    document.getElementById(
        "upload-box"
    );


if (uploadBox) {

    uploadBox.addEventListener(
        "dragover",
        function (event) {

            event.preventDefault();


            uploadBox.style.borderColor =
                "var(--primary-color)";

        }
    );


    uploadBox.addEventListener(
        "dragleave",
        function () {

            uploadBox.style.borderColor =
                "";

        }
    );


    uploadBox.addEventListener(
        "drop",
        function (event) {

            event.preventDefault();


            uploadBox.style.borderColor =
                "";


            const files =
                event.dataTransfer.files;


            if (files.length > 0) {

                handleFile(
                    files[0]
                );

            }

        }
    );

}


/* =========================
   AUTOMATIC COLUMN DETECTION
========================= */

function detectColumn(columnName) {

    const column =
        String(columnName)
            .toLowerCase()
            .trim();


    /* Order ID */

    if (
        column.includes("order id") ||
        column.includes("order_id") ||
        column === "order"
    ) {

        return {

            detectedAs:
                "Order ID",

            dataType:
                "Text"

        };

    }


    /* Customer */

    if (
        column.includes("customer") ||
        column.includes("client") ||
        column.includes("buyer")
    ) {

        return {

            detectedAs:
                "Customer",

            dataType:
                "Text"

        };

    }


    /* Revenue / Sales */

    if (
        column.includes("amount") ||
        column.includes("sales") ||
        column.includes("revenue") ||
        column.includes("price")
    ) {

        return {

            detectedAs:
                "Revenue",

            dataType:
                "Number"

        };

    }


    /* Profit */

    if (
        column.includes("profit") ||
        column.includes("income")
    ) {

        return {

            detectedAs:
                "Profit",

            dataType:
                "Number"

        };

    }


    /* Quantity */

    if (
        column.includes("quantity") ||
        column.includes("qty") ||
        column.includes("units")
    ) {

        return {

            detectedAs:
                "Quantity",

            dataType:
                "Number"

        };

    }


    /* Product */

    if (
        column.includes("product") ||
        column.includes("item")
    ) {

        return {

            detectedAs:
                "Product",

            dataType:
                "Text"

        };

    }


    /* Category */

    if (
        column.includes("category")
    ) {

        return {

            detectedAs:
                "Category",

            dataType:
                "Text"

        };

    }


    /* Date */

    if (
        column.includes("date") ||
        column.includes("month") ||
        column.includes("year")
    ) {

        return {

            detectedAs:
                "Transaction Date",

            dataType:
                "Date"

        };

    }


    /* Default */

    return {

        detectedAs:
            "Other Data",

        dataType:
            "Unknown"

    };

}


/* =========================
   SHOW DETECTED COLUMNS
========================= */

function showDetectedColumns(headers) {

    const detectionBody =
        document.getElementById(
            "column-detection-body"
        );


    const detectionSection =
        document.getElementById(
            "column-detection-section"
        );


    if (
        !detectionBody ||
        !detectionSection
    ) {

        console.warn(
            "Column detection section not found."
        );

        return;

    }


    detectionBody.innerHTML = "";


    detectionSection.style.display =
        "block";


    headers.forEach(
        function (header) {

            const detection =
                detectColumn(header);


            const row =
                document.createElement("tr");


            const originalCell =
                document.createElement("td");


            originalCell.textContent =
                header;


            const detectedCell =
                document.createElement("td");


            detectedCell.className =
                "detected-column";


            detectedCell.textContent =
                detection.detectedAs;


            const typeCell =
                document.createElement("td");


            const typeBadge =
                document.createElement("span");


            typeBadge.className =
                "data-type-badge";


            typeBadge.textContent =
                detection.dataType;


            typeCell.appendChild(
                typeBadge
            );


            const statusCell =
                document.createElement("td");


            const statusBadge =
                document.createElement("span");


            statusBadge.className =
                "status-success";


            statusBadge.textContent =
                "✓ Detected";


            statusCell.appendChild(
                statusBadge
            );


            row.appendChild(
                originalCell
            );


            row.appendChild(
                detectedCell
            );


            row.appendChild(
                typeCell
            );


            row.appendChild(
                statusCell
            );


            detectionBody.appendChild(
                row
            );

        }
    );

}


/* =========================
   DATA VALIDATION
========================= */

function validationCleanValue(value) {

    return String(
        value ?? ""
    ).trim();

}


function validationIsMissing(value) {

    const text =
        validationCleanValue(
            value
        ).toLowerCase();


    return (
        text === "" ||
        text === "null" ||
        text === "n/a" ||
        text === "na" ||
        text === "-"
    );

}


function validationIsNumber(value) {

    const cleaned =
        validationCleanValue(value)
            .replace(/₹/g, "")
            .replace(/,/g, "")
            .replace(/%/g, "");


    if (cleaned === "") {

        return false;

    }


    return Number.isFinite(
        Number(cleaned)
    );

}

function validationIsDate(value) {

    const cleaned =
        validationCleanValue(value);

    if (cleaned === "") {
        return false;
    }


    /* =========================
       COMMON DATE FORMATS
    ========================= */

    const datePatterns = [

        /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}$/,

        /^\d{1,2}[-\/]\d{1,2}[-\/]\d{4}$/,

        /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2}$/,

        /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}\s+.*$/,

        /^\d{1,2}[-\/]\w+[-\/]\d{4}$/,

        /^\w+\s+\d{1,2},\s+\d{4}$/

    ];


    /* =========================
       CHECK NORMAL JAVASCRIPT DATE
    ========================= */

    if (
        !Number.isNaN(
            Date.parse(cleaned)
        )
    ) {

        return true;

    }


    /* =========================
       CHECK DATE PATTERNS
    ========================= */

    for (
        let i = 0;
        i < datePatterns.length;
        i++
    ) {

        if (
            datePatterns[i].test(cleaned)
        ) {

            return true;

        }

    }


    return false;

}



function validationCheckValue(
    value,
    dataType
) {

    if (
        validationIsMissing(value)
    ) {

        return "missing";

    }


    if (
        dataType === "Number" &&
        !validationIsNumber(value)
    ) {

        return "invalid";

    }


    if (
        dataType === "Date" &&
        !validationIsDate(value)
    ) {

        return "invalid";

    }


    return "valid";

}


/* =========================
   ANALYZE DATA QUALITY
========================= */

function analyzeDataQuality(rows) {

    const validationSection =
        document.getElementById(
            "validation-section"
        );


    const validationBody =
        document.getElementById(
            "validation-body"
        );


    const totalElement =
        document.getElementById(
            "validation-total"
        );


    const missingElement =
        document.getElementById(
            "validation-missing"
        );


    const invalidElement =
        document.getElementById(
            "validation-invalid"
        );


    const validElement =
        document.getElementById(
            "validation-valid"
        );


    const qualityBadge =
        document.getElementById(
            "quality-badge"
        );


    const validationNote =
        document.getElementById(
            "validation-note"
        );


    if (
        !validationSection ||
        !validationBody
    ) {

        console.log(
            "Validation section is not present in current HTML."
        );

        return;

    }


    if (
        !rows ||
        rows.length < 2
    ) {

        return;

    }


    const headers =
        rows[0];


    const dataRows =
        rows.slice(1);


    validationBody.innerHTML = "";


    let totalCells = 0;

    let missingCells = 0;

    let invalidCells = 0;


    headers.forEach(
        function (
            header,
            columnIndex
        ) {

            const detection =
                detectColumn(
                    header
                );


            let columnMissing = 0;

            let columnInvalid = 0;


            dataRows.forEach(
                function (row) {

                    const value =
                        row[columnIndex] ??
                        "";


                    totalCells++;


                    const result =
                        validationCheckValue(
                            value,
                            detection.dataType
                        );


                    if (
                        result === "missing"
                    ) {

                        columnMissing++;

                        missingCells++;

                    }


                    if (
                        result === "invalid"
                    ) {

                        columnInvalid++;

                        invalidCells++;

                    }

                }
            );


            let statusClass =
                "good";


            let statusText =
                "✓ Good";


            if (
                columnInvalid > 0
            ) {

                statusClass =
                    "error";


                statusText =
                    "⚠ Invalid";

            }

            else if (
                columnMissing > 0
            ) {

                statusClass =
                    "warning";


                statusText =
                    "⚠ Missing";

            }


            const row =
                document.createElement(
                    "tr"
                );


            const columnCell =
                document.createElement(
                    "td"
                );


            const strong =
                document.createElement(
                    "strong"
                );


            strong.textContent =
                header;


            columnCell.appendChild(
                strong
            );


            const detectedCell =
                document.createElement(
                    "td"
                );


            detectedCell.className =
                "detected-column";


            detectedCell.textContent =
                detection.detectedAs;


            const missingCell =
                document.createElement(
                    "td"
                );


            missingCell.textContent =
                columnMissing;


            const invalidCell =
                document.createElement(
                    "td"
                );


            invalidCell.textContent =
                columnInvalid;


            const statusCell =
                document.createElement(
                    "td"
                );


            const statusSpan =
                document.createElement(
                    "span"
                );


            statusSpan.className =
                "validation-status " +
                statusClass;


            statusSpan.textContent =
                statusText;


            statusCell.appendChild(
                statusSpan
            );


            row.appendChild(
                columnCell
            );


            row.appendChild(
                detectedCell
            );


            row.appendChild(
                missingCell
            );


            row.appendChild(
                invalidCell
            );


            row.appendChild(
                statusCell
            );


            validationBody.appendChild(
                row
            );

        }
    );


    const validCells =
        Math.max(
            totalCells -
            missingCells -
            invalidCells,
            0
        );


    const qualityPercent =
        totalCells === 0
            ? 0
            : Math.round(
                (
                    validCells /
                    totalCells
                ) * 100
            );


    if (totalElement) {

        totalElement.textContent =
            dataRows.length;

    }


    if (missingElement) {

        missingElement.textContent =
            missingCells;

    }


    if (invalidElement) {

        invalidElement.textContent =
            invalidCells;

    }


    if (validElement) {

        validElement.textContent =
            qualityPercent +
            "%";

    }


    if (qualityBadge) {

        qualityBadge.className =
            "quality-badge";


        if (
            invalidCells > 0
        ) {

            qualityBadge.classList.add(
                "quality-error"
            );


            qualityBadge.textContent =
                "Needs Cleaning";

        }

        else if (
            missingCells > 0
        ) {

            qualityBadge.classList.add(
                "quality-warning"
            );


            qualityBadge.textContent =
                "Missing Data Found";

        }

        else {

            qualityBadge.classList.add(
                "quality-ready"
            );


            qualityBadge.textContent =
                "Ready for Analysis";

        }

    }


    if (validationNote) {

        if (
            invalidCells > 0 ||
            missingCells > 0
        ) {

            validationNote.textContent =
                "Data quality check complete. Found " +
                missingCells +
                " missing cell(s) and " +
                invalidCells +
                " invalid value(s). Review these issues before analysis.";

        }

        else {

            validationNote.textContent =
                "Data quality check complete. No missing or invalid values were detected.";

        }

    }


    validationSection.style.display =
        "block";

}


/* =====================================================
   DUPLICATE DETECTION
===================================================== */

function analyzeDuplicates(rows) {

    const section =
        document.getElementById(
            "duplicate-section"
        );


    if (!section) {

        console.log(
            "Duplicate Detection section not found."
        );

        return;

    }


    if (
        !rows ||
        rows.length < 2
    ) {

        return;

    }


    const headers =
        rows[0];


    const dataRows =
        rows.slice(1);


    /* =========================
       SUMMARY ELEMENTS
    ========================= */

    const totalRowsElement =
        document.getElementById(
            "duplicate-total-rows"
        );


    const exactRowsElement =
        document.getElementById(
            "duplicate-exact-rows"
        );


    const idCountElement =
        document.getElementById(
            "duplicate-id-count"
        );


    const orderCountElement =
        document.getElementById(
            "duplicate-order-count"
        );


    const body =
        document.getElementById(
            "duplicate-body"
        );


    const badge =
        document.getElementById(
            "duplicate-status-badge"
        );


    /* =========================
       TOTAL ROWS
    ========================= */

    if (totalRowsElement) {

        totalRowsElement.textContent =
            dataRows.length;

    }


    /* =================================================
       1. EXACT DUPLICATE ROWS
    ================================================= */

    const rowMap = {};

    let exactDuplicateRows = 0;


    dataRows.forEach(
        function (row) {

            const rowKey =
                row.join("|||");


            if (rowMap[rowKey]) {

                rowMap[rowKey]++;

            }

            else {

                rowMap[rowKey] = 1;

            }

        }
    );


    Object.keys(rowMap).forEach(
        function (key) {

            if (
                rowMap[key] > 1
            ) {

                exactDuplicateRows +=
                    rowMap[key] - 1;

            }

        }
    );


    if (exactRowsElement) {

        exactRowsElement.textContent =
            exactDuplicateRows;

    }


    /* =================================================
       FIND IMPORTANT COLUMNS
    ================================================= */

    let rowIdIndex = -1;

    let orderIdIndex = -1;


    headers.forEach(
        function (
            header,
            index
        ) {

            const column =
                String(header)
                    .toLowerCase()
                    .trim();


            if (
                column === "row id" ||
                column === "row_id" ||
                column === "id"
            ) {

                rowIdIndex =
                    index;

            }


            if (
                column === "order id" ||
                column === "order_id"
            ) {

                orderIdIndex =
                    index;

            }

        }
    );


    /* =================================================
       2. DUPLICATE ROW IDs
    ================================================= */

    let duplicateIdCount = 0;


    if (
        rowIdIndex !== -1
    ) {

        const idMap = {};


        dataRows.forEach(
            function (row) {

                let value =
                    row[rowIdIndex];


                if (
                    value !== undefined &&
                    String(value).trim() !== ""
                ) {

                    value =
                        String(value).trim();


                    if (idMap[value]) {

                        idMap[value]++;

                    }

                    else {

                        idMap[value] = 1;

                    }

                }

            }
        );


        Object.keys(idMap).forEach(
            function (id) {

                if (
                    idMap[id] > 1
                ) {

                    duplicateIdCount +=
                        idMap[id] - 1;

                }

            }
        );

    }


    if (idCountElement) {

        idCountElement.textContent =
            duplicateIdCount;

    }


    /* =================================================
       3. REPEATED ORDER IDs
    ================================================= */

    let repeatedOrderCount = 0;


    if (
        orderIdIndex !== -1
    ) {

        const orderMap = {};


        dataRows.forEach(
            function (row) {

                let value =
                    row[orderIdIndex];


                if (
                    value !== undefined &&
                    String(value).trim() !== ""
                ) {

                    value =
                        String(value).trim();


                    if (orderMap[value]) {

                        orderMap[value]++;

                    }

                    else {

                        orderMap[value] = 1;

                    }

                }

            }
        );


        Object.keys(orderMap).forEach(
            function (order) {

                if (
                    orderMap[order] > 1
                ) {

                    repeatedOrderCount++;

                }

            }
        );

    }


    if (orderCountElement) {

        orderCountElement.textContent =
            repeatedOrderCount;

    }


    /* =================================================
       BUILD TABLE
    ================================================= */

    if (!body) {

        return;

    }


    body.innerHTML = "";


    /* Exact duplicate rows */

    const exactRow =
        document.createElement("tr");


    exactRow.innerHTML =
        "<td>Exact Row Match</td>" +
        "<td>Complete Row</td>" +
        "<td>" +
        exactDuplicateRows +
        "</td>" +
        (
            exactDuplicateRows === 0
                ?
                "<td><span class='duplicate-status-good'>✓ Good</span></td>"
                :
                "<td><span class='duplicate-status-warning'>⚠ Review</span></td>"
        );


    body.appendChild(
        exactRow
    );


    /* Row ID */

    const idRow =
        document.createElement("tr");


    idRow.innerHTML =
        "<td>Unique Identifier</td>" +
        "<td>Row ID</td>" +
        "<td>" +
        duplicateIdCount +
        "</td>" +
        (
            rowIdIndex === -1
                ?
                "<td><span class='duplicate-status-info'>Not Available</span></td>"
                :
                duplicateIdCount === 0
                    ?
                    "<td><span class='duplicate-status-good'>✓ Good</span></td>"
                    :
                    "<td><span class='duplicate-status-warning'>⚠ Review</span></td>"
        );


    body.appendChild(
        idRow
    );


    /* Order ID */

    const orderRow =
        document.createElement("tr");


    orderRow.innerHTML =
        "<td>Repeated Identifier</td>" +
        "<td>Order ID</td>" +
        "<td>" +
        repeatedOrderCount +
        "</td>" +
        (
            orderIdIndex === -1
                ?
                "<td><span class='duplicate-status-info'>Not Available</span></td>"
                :
                "<td><span class='duplicate-status-info'>ℹ Informational</span></td>"
        );


    body.appendChild(
        orderRow
    );


    /* =================================================
       UPDATE MAIN STATUS
    ================================================= */

    if (badge) {

        if (
            exactDuplicateRows === 0 &&
            duplicateIdCount === 0
        ) {

            badge.textContent =
                "✓ No Critical Duplicates";


            badge.style.background =
                "#dcfce7";


            badge.style.color =
                "#15803d";

        }

        else {

            badge.textContent =
                "⚠ Review Duplicates";


            badge.style.background =
                "#fef3c7";


            badge.style.color =
                "#b45309";

        }

    }


    section.style.display =
        "block";


    console.log(
        "Duplicate analysis completed:",
        {
            totalRows:
                dataRows.length,

            exactDuplicates:
                exactDuplicateRows,

            duplicateRowIDs:
                duplicateIdCount,

            repeatedOrders:
                repeatedOrderCount
        }
    );

}


/* =========================
   FINISHED
========================= */

console.log(
    "BizDashboard Upload System Ready!"
);

/* =====================================================
   DATA CLEANING
===================================================== */

function cleaningIsMissing(value) {

    const text = String(value ?? "").trim().toLowerCase();

    return (
        text === "" ||
        text === "null" ||
        text === "n/a" ||
        text === "na" ||
        text === "-"
    );
}


/* =========================
   CHECK NUMBER
========================= */

function cleaningIsNumber(value) {

    let text = String(value ?? "").trim();

    if (text === "") {
        return false;
    }

    /*
       Remove common currency symbols
       and number formatting.
    */

    text = text
        .replace(/₹/g, "")
        .replace(/\$/g, "")
        .replace(/€/g, "")
        .replace(/£/g, "")
        .replace(/,/g, "")
        .replace(/%/g, "")
        .trim();


    /*
       Support negative numbers
       written like (123.45)
    */

    if (
        text.startsWith("(") &&
        text.endsWith(")")
    ) {

        text =
            "-" +
            text.slice(1, -1);

    }


    return (
        text !== "" &&
        Number.isFinite(
            Number(text)
        )
    );
}


/* =========================
   CHECK DATE
========================= */

function cleaningIsDate(value) {

    const text =
        String(value ?? "").trim();

    if (text === "") {
        return false;
    }


    /* =========================
       COMMON DATE FORMATS
    ========================= */

    const datePatterns = [

        /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}$/,

        /^\d{1,2}[-\/]\d{1,2}[-\/]\d{4}$/,

        /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2}$/,

        /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}\s+.*$/,

        /^\d{1,2}[-\/]\w+[-\/]\d{4}$/,

        /^\w+\s+\d{1,2},\s+\d{4}$/

    ];


    /* =========================
       NORMAL DATE
    ========================= */

    if (
        !Number.isNaN(
            Date.parse(text)
        )
    ) {

        return true;

    }


    /* =========================
       DATE PATTERN CHECK
    ========================= */

    for (
        let i = 0;
        i < datePatterns.length;
        i++
    ) {

        if (
            datePatterns[i].test(text)
        ) {

            return true;

        }

    }


    return false;

}


/* =========================
   ANALYZE DATA CLEANING
========================= */

function analyzeDataCleaning(rows) {

    const section =
        document.getElementById(
            "cleaning-section"
        );


    const totalRowsElement =
        document.getElementById(
            "cleaning-total-rows"
        );


    const missingElement =
        document.getElementById(
            "cleaning-missing"
        );


    const invalidElement =
        document.getElementById(
            "cleaning-invalid"
        );


    const spacesElement =
        document.getElementById(
            "cleaning-spaces"
        );


    const body =
        document.getElementById(
            "cleaning-body"
        );


    const badge =
        document.getElementById(
            "cleaning-status-badge"
        );


    const note =
        document.getElementById(
            "cleaning-note"
        );


    if (!section) {

        console.log(
            "Cleaning section not found."
        );

        return;
    }


    if (
        !rows ||
        rows.length < 2
    ) {

        return;
    }


    const headers =
        rows[0];


    const dataRows =
        rows.slice(1);


    /* =========================
       COUNTERS
    ========================= */

    let missingCount = 0;

    let invalidCount = 0;

    let extraSpacesCount = 0;


    /* =========================
       CHECK EACH COLUMN
    ========================= */

    headers.forEach(
        function (
            header,
            columnIndex
        ) {

            const detection =
                detectColumn(header);


            dataRows.forEach(
                function (row) {

                    const value =
                        row[columnIndex] ?? "";


                    const originalValue =
                        String(value);


                    const trimmedValue =
                        originalValue.trim();


                    /* =====================
                       MISSING VALUES
                    ===================== */

                    if (
                        cleaningIsMissing(
                            value
                        )
                    ) {

                        missingCount++;

                        return;
                    }


                    /* =====================
                       EXTRA SPACES
                    ===================== */

                    if (
                        originalValue !==
                        trimmedValue
                    ) {

                        extraSpacesCount++;

                    }


                    /* =====================
                       NUMBER VALIDATION
                    ===================== */

                    if (
                        detection.dataType ===
                        "Number"
                    ) {

                        if (
                            !cleaningIsNumber(
                                value
                            )
                        ) {

                            invalidCount++;

                        }

                    }


                    /* =====================
                       DATE VALIDATION
                    ===================== */

                    if (
                        detection.dataType ===
                        "Date"
                    ) {

                        if (
                            !cleaningIsDate(
                                value
                            )
                        ) {

                            invalidCount++;

                        }

                    }

                }
            );

        }
    );


    /* =========================
       UPDATE SUMMARY
    ========================= */

    if (totalRowsElement) {

        totalRowsElement.textContent =
            dataRows.length;

    }


    if (missingElement) {

        missingElement.textContent =
            missingCount;

    }


    if (invalidElement) {

        invalidElement.textContent =
            invalidCount;

    }


    if (spacesElement) {

        spacesElement.textContent =
            extraSpacesCount;

    }


    /* =========================
       BUILD CLEANING TABLE
    ========================= */

    if (body) {

        body.innerHTML = "";


        /* =====================
           MISSING VALUES
        ===================== */

        const missingRow =
            document.createElement("tr");


        missingRow.innerHTML =
            "<td>Missing Values</td>" +
            "<td>All Columns</td>" +
            "<td>" +
            missingCount +
            "</td>" +
            (
                missingCount === 0
                    ?
                    "<td><span class='cleaning-status-good'>✓ Good</span></td>"
                    :
                    "<td><span class='cleaning-status-warning'>⚠ Review</span></td>"
            );


        body.appendChild(
            missingRow
        );


        /* =====================
           INVALID VALUES
        ===================== */

        const invalidRow =
            document.createElement("tr");


        invalidRow.innerHTML =
            "<td>Invalid Values</td>" +
            "<td>Numbers / Dates</td>" +
            "<td>" +
            invalidCount +
            "</td>" +
            (
                invalidCount === 0
                    ?
                    "<td><span class='cleaning-status-good'>✓ Good</span></td>"
                    :
                    "<td><span class='cleaning-status-warning'>⚠ Review</span></td>"
            );


        body.appendChild(
            invalidRow
        );


        /* =====================
           EXTRA SPACES
        ===================== */

        const spacesRow =
            document.createElement("tr");


        spacesRow.innerHTML =
            "<td>Extra Spaces</td>" +
            "<td>Text Values</td>" +
            "<td>" +
            extraSpacesCount +
            "</td>" +
            (
                extraSpacesCount === 0
                    ?
                    "<td><span class='cleaning-status-good'>✓ Good</span></td>"
                    :
                    "<td><span class='cleaning-status-warning'>⚠ Review</span></td>"
            );


        body.appendChild(
            spacesRow
        );

    }


    /* =========================
       UPDATE STATUS
    ========================= */

    const totalIssues =
        missingCount +
        invalidCount +
        extraSpacesCount;


    if (badge) {

        if (
            totalIssues === 0
        ) {

            badge.textContent =
                "✓ Data is Clean";


            badge.style.background =
                "#dcfce7";


            badge.style.color =
                "#15803d";

        }

        else {

            badge.textContent =
                "⚠ Cleaning Required";


            badge.style.background =
                "#fef3c7";


            badge.style.color =
                "#b45309";

        }

    }


    /* =========================
       CLEANING NOTE
    ========================= */

    if (note) {

        if (
            totalIssues === 0
        ) {

            note.textContent =
                "No cleaning issues were detected. Your data is ready for analysis.";

        }

        else {

            note.textContent =
                totalIssues +
                " potential cleaning issue(s) were detected. Review them before cleaning your data.";

        }

    }


    section.style.display =
        "block";


    console.log(
        "Data cleaning analysis completed:",
        {
            totalRows:
                dataRows.length,

            missingValues:
                missingCount,

            invalidValues:
                invalidCount,

            extraSpaces:
                extraSpacesCount
        }
    );

}


/* =====================================================
   RUN DATA CLEANING AFTER DUPLICATE DETECTION
===================================================== */

const originalAnalyzeDuplicates =
    analyzeDuplicates;


analyzeDuplicates = function (rows) {

    originalAnalyzeDuplicates(rows);

    analyzeDataCleaning(rows);

};


/* =====================================================
   ACTUAL DATA CLEANING
===================================================== */

async function cleanUploadedData() {

    if (
        !businessData ||
        businessData.length < 2
    ) {

        alert(
            "Please upload a CSV file first."
        );

        return;
    }


    /* =========================
       KEEP ORIGINAL DATA
    ========================= */

    const originalData =
        JSON.parse(
            JSON.stringify(
                businessData
            )
        );


    localStorage.setItem(
        "originalBusinessData",
        JSON.stringify(
            originalData
        )
    );


    const headers =
        businessData[0];


    const dataRows =
        businessData.slice(1);


    /* =========================
       CLEAN ROWS
    ========================= */

    let cleanedDataRows =
        dataRows
            .filter(
                function (row) {

                    /* Remove completely empty rows */

                    return row.some(
                        function (cell) {

                            return String(
                                cell ?? ""
                            ).trim() !== "";

                        }
                    );

                }
            )
            .map(
                function (row) {

                    return headers.map(
                        function (_, index) {

                            let value =
                                String(
                                    row[index] ?? ""
                                ).trim();


                            /* Standardize missing values */

                            const lowerValue =
                                value.toLowerCase();


                            if (
                                lowerValue === "null" ||
                                lowerValue === "n/a" ||
                                lowerValue === "na" ||
                                value === "-"
                            ) {

                                value = "";

                            }


                            return value;

                        }
                    );

                }
            );


    /* =========================
       REMOVE EXACT DUPLICATES
    ========================= */

    const uniqueRows = [];

    const seenRows =
        new Set();


    cleanedDataRows.forEach(
        function (row) {

            const rowKey =
                JSON.stringify(row);


            if (
                !seenRows.has(rowKey)
            ) {

                seenRows.add(rowKey);

                uniqueRows.push(row);

            }

        }
    );


    /* =========================
       CREATE FINAL DATASET
    ========================= */

    const cleanedData = [
        headers,
        ...uniqueRows
    ];

    const savedUploadInfo = JSON.parse(
        localStorage.getItem("lastUpload") || "{}"
    );
    let savedDataset;
    try {
        savedDataset = await saveDatasetToBackend(
            cleanedData,
            savedUploadInfo.fileName || (currentFile && currentFile.name) || "cleaned-data.csv"
        );
    } catch (error) {
        alert(error.message || "Could not save the cleaned dataset.");
        return;
    }
    savedUploadInfo.datasetId = savedDataset.id;
    localStorage.setItem("lastUpload", JSON.stringify(savedUploadInfo));


    /* =========================
       UPDATE BUSINESS DATA
    ========================= */

    businessData =
        cleanedData;


    /* =========================
       SAVE CLEANED DATA
    ========================= */

    localStorage.setItem(
        "businessData",
        JSON.stringify(
            cleanedData
        )
    );


    /* =========================
       UPDATE UPLOAD INFO
    ========================= */

    const uploadInfo =
        JSON.parse(
            localStorage.getItem(
                "lastUpload"
            )
        );


    if (uploadInfo) {

        uploadInfo.totalRows =
            cleanedData.length - 1;

        uploadInfo.cleaned =
            true;

        uploadInfo.cleanedDate =
            new Date()
                .toLocaleString();


        localStorage.setItem(
            "lastUpload",
            JSON.stringify(
                uploadInfo
            )
        );

    }


    /* =========================
       REFRESH PREVIEW
    ========================= */

    showDataPreview(
        cleanedData
    );


    /* =========================
       REFRESH VALIDATION
    ========================= */

    analyzeDataQuality(
        cleanedData
    );


    /* =========================
       REFRESH DUPLICATES
    ========================= */

    analyzeDuplicates(
        cleanedData
    );


    /* =========================
       REFRESH CLEANING
    ========================= */

    analyzeDataCleaning(
        cleanedData
    );


    /* =========================
       SUCCESS MESSAGE
    ========================= */

    const removedRows =
        dataRows.length -
        uniqueRows.length;


    const cleaningNote =
        document.getElementById(
            "cleaning-note"
        );


    if (cleaningNote) {

        cleaningNote.textContent =
            "✓ Data cleaned successfully. " +
            removedRows +
            " duplicate/empty row(s) were removed. " +
            "Your cleaned dataset is ready for analysis.";

    }


    const cleaningBadge =
        document.getElementById(
            "cleaning-status-badge"
        );


    if (cleaningBadge) {

        cleaningBadge.textContent =
            "✓ Cleaned Successfully";

        cleaningBadge.style.background =
            "#dcfce7";

        cleaningBadge.style.color =
            "#15803d";

    }


    alert(
        "Data cleaned successfully!\n\n" +
        "Original rows: " +
        dataRows.length +
        "\nFinal rows: " +
        uniqueRows.length
    );


    console.log(
        "Data cleaning completed:",
        {
            originalRows:
                dataRows.length,

            finalRows:
                uniqueRows.length,

            removedRows:
                removedRows
        }
    );

}

/* =====================================================
   DOWNLOAD CLEANED DATA AS CSV
===================================================== */
/* =====================================================
   DOWNLOAD CLEANED DATA AS CSV
===================================================== */

function downloadCleanedCSV() {

    if (
        !businessData ||
        businessData.length === 0
    ) {

        alert("No cleaned data available.");

        return;
    }

    const csvContent =
        businessData
            .map(function (row) {

                return row.map(function (cell) {

                    const value =
                        String(cell ?? "");

                    if (
                        value.includes('"') ||
                        value.includes(",") ||
                        value.includes("\n")
                    ) {

                        return '"' +
                            value.replace(
                                /"/g,
                                '""'
                            ) +
                            '"';
                    }

                    return value;

                }).join(",");

            })
            .join("\n");


    const blob =
        new Blob(
            [csvContent],
            {
                type: "text/csv;charset=utf-8;"
            }
        );


    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;


    let fileName =
        "cleaned_data.csv";


    if (currentFile) {

        const originalName =
            currentFile.name;

        const baseName =
            originalName.replace(
                /\.[^/.]+$/,
                ""
            );

        fileName =
            baseName + "_cleaned.csv";
    }


    link.download =
        fileName;


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}



/* =====================================================
   CLEAN DATA BUTTON
===================================================== */

const cleanDataButton =
    document.getElementById(
        "clean-data-btn"
    );

const downloadCleanedButton =
    document.getElementById(
        "download-cleaned-btn"
    );


if (cleanDataButton) {

    cleanDataButton.addEventListener(
        "click",
        function () {

            cleanUploadedData();

            if (downloadCleanedButton) {

                downloadCleanedButton.style.display =
                    "inline-flex";

            }

        }
    );

}


if (downloadCleanedButton) {

    downloadCleanedButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            downloadCleanedCSV();

        }
    );

}