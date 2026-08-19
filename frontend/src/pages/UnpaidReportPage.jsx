import { useEffect, useMemo, useState } from "react";
import UnpaidReceiptReport from "../components/UnpaidReceiptReport";
import "../styles/receipt.css";



// --------------------------------------------------
// Format date
// --------------------------------------------------

function formatListDate(dateValue) {

    if (!dateValue) {
        return "—";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return dateValue;
    }

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
}



// --------------------------------------------------
// Format amount
// --------------------------------------------------

function formatListAmount(amount) {

    if (
        amount === "" ||
        amount === null ||
        amount === undefined
    ) {
        return "—";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
}



// --------------------------------------------------
// Normalize customer name
// --------------------------------------------------

function normalizeName(name) {

    return (name || "")
        .trim()
        .toLowerCase();

}



// --------------------------------------------------
// Unpaid Report Page
// --------------------------------------------------

function UnpaidReportPage({ onBackToReceipts }) {

    const [receipts, setReceipts] = useState([]);

    // Customer key currently selected in sidebar
    const [selectedCustomerKey, setSelectedCustomerKey] = useState(null);

    // Specific ReceiptId/year selected for payment
    const [selectedPaymentReceiptId, setSelectedPaymentReceiptId] =
        useState(null);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState("");

    const [isUpdating, setIsUpdating] = useState(false);



    // ==================================================
    // GROUP RECEIPTS BY CUSTOMER
    // ==================================================

    const customerGroups = useMemo(() => {

        const groups = new Map();

        receipts.forEach((receipt) => {

            const key =
                normalizeName(receipt.CustomerName) ||
                `customer-${receipt.ReceiptId}`;

            if (!groups.has(key)) {

                groups.set(key, {
                    key,
                    customerName:
                        receipt.CustomerName?.trim() ||
                        "Unnamed customer",
                    receipts: []
                });

            }

            groups
                .get(key)
                .receipts
                .push(receipt);

        });


        return Array.from(groups.values())
            .map((group) => {

                const sortedReceipts =
                    [...group.receipts].sort((a, b) => {

                        const dateA =
                            new Date(
                                a.ReceiptDate || 0
                            ).getTime();

                        const dateB =
                            new Date(
                                b.ReceiptDate || 0
                            ).getTime();

                        return dateA - dateB;

                    });


                const total =
                    sortedReceipts.reduce(
                        (sum, receipt) =>
                            sum +
                            (Number(receipt.Amount) || 0),
                        0
                    );


                return {
                    ...group,
                    receipts: sortedReceipts,
                    total
                };

            })
            .sort((a, b) =>
                a.customerName.localeCompare(
                    b.customerName
                )
            );

    }, [receipts]);



    // ==================================================
    // CURRENT CUSTOMER
    // ==================================================

    const selectedCustomer =
        customerGroups.find(
            (group) =>
                group.key === selectedCustomerKey
        ) || null;



    // ==================================================
    // CUSTOMER DUES
    // ==================================================

    const customerDues =
        selectedCustomer
            ? selectedCustomer.receipts
            : [];



    // ==================================================
    // RECEIPT SELECTED FOR PAYMENT
    // ==================================================

    const selectedPaymentReceipt =
        selectedCustomer?.receipts.find(
            (receipt) =>
                receipt.ReceiptId ===
                selectedPaymentReceiptId
        ) || null;



    // ==================================================
    // LOAD UNPAID RECEIPTS
    // ==================================================

    const loadUnpaidReceipts = async () => {

        setIsLoading(true);
        setErrorMessage("");

        try {

            const response = await fetch(
                "http://localhost:5000/api/receipts/unpaid"
            );

            const result =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    result.message ||
                    "Failed to load unpaid receipts."
                );

            }


            const unpaidReceipts =
                Array.isArray(result.data)
                    ? result.data
                    : [];


            setReceipts(unpaidReceipts);


            // --------------------------------------------------
            // Keep selected customer if still available
            // --------------------------------------------------

            setSelectedCustomerKey(
                (previousCustomerKey) => {

                    const exists =
                        unpaidReceipts.some(
                            (receipt) =>
                                normalizeName(
                                    receipt.CustomerName
                                ) ===
                                previousCustomerKey
                        );


                    if (exists) {
                        return previousCustomerKey;
                    }


                    if (
                        unpaidReceipts.length >
                        0
                    ) {

                        return normalizeName(
                            unpaidReceipts[0].CustomerName
                        ) ||
                            `customer-${unpaidReceipts[0].ReceiptId}`;

                    }


                    return null;

                }
            );

        } catch (error) {

            console.error(
                "Error loading unpaid receipts:",
                error
            );


            setErrorMessage(
                error.message ||
                "Unable to connect to the receipt server."
            );


            setReceipts([]);

            setSelectedCustomerKey(null);

            setSelectedPaymentReceiptId(null);

        } finally {

            setIsLoading(false);

        }

    };



    useEffect(() => {

        loadUnpaidReceipts();

    }, []);



    // ==================================================
    // WHEN CUSTOMER CHANGES
    //
    // Automatically select the latest year for
    // the payment-status dropdown.
    // ==================================================

    useEffect(() => {

        if (!selectedCustomer) {

            setSelectedPaymentReceiptId(null);

            return;

        }


        const latestReceipt =
            selectedCustomer.receipts[
                selectedCustomer.receipts.length - 1
            ];


        setSelectedPaymentReceiptId(
            latestReceipt?.ReceiptId || null
        );

    }, [selectedCustomerKey]);



    // ==================================================
    // MARK SELECTED YEAR AS PAID
    // ==================================================

    const handleMarkAsPaid = async () => {

        if (!selectedPaymentReceiptId) {
            return;
        }


        const receiptToMark =
            receipts.find(
                (receipt) =>
                    receipt.ReceiptId ===
                    selectedPaymentReceiptId
            );


        if (!receiptToMark) {
            return;
        }


        setIsUpdating(true);


        try {

            const response = await fetch(
                `http://localhost:5000/api/receipts/${selectedPaymentReceiptId}/payment-status`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        paymentStatus: "Paid"
                    })
                }
            );


            const result =
                await response.json();


            if (!response.ok) {

                alert(
                    result.message ||
                    "Failed to update payment status."
                );

                return;

            }


            // --------------------------------------------------
            // Remove ONLY the receipt/year that was marked Paid.
            //
            // Other years of the same customer remain untouched.
            // --------------------------------------------------

            setReceipts((previousReceipts) =>
                previousReceipts.filter(
                    (receipt) =>
                        receipt.ReceiptId !==
                        selectedPaymentReceiptId
                )
            );


            setSelectedPaymentReceiptId(null);

        } catch (error) {

            console.error(
                "Error updating payment status:",
                error
            );


            alert(
                "Unable to connect to the receipt server."
            );

        } finally {

            setIsUpdating(false);

        }

    };



    // ==================================================
    // PRINT REPORT
    // ==================================================

    const handlePrint = () => {

        window.print();

    };



    // ==================================================
    // PAGE
    // ==================================================

    return (

        <main className="unpaid-report-page">


            {/* ==========================================
                TOP BAR
            ========================================== */}

            <div className="app-topbar unpaid-report-topbar">

                <div className="app-breadcrumb">

                    <span>
                        Workspace
                    </span>

                    <span>
                        /
                    </span>

                    <strong>
                        Unpaid receipt report
                    </strong>

                </div>


                <button
                    type="button"
                    className="topbar-link-button"
                    onClick={onBackToReceipts}
                >
                    ← Back to receipts
                </button>

            </div>



            {/* ==========================================
                MAIN LAYOUT
            ========================================== */}

            <div className="unpaid-report-layout">


                {/* ======================================
                    LEFT — CUSTOMER LIST
                ====================================== */}

                <aside className="unpaid-report-list">


                    <div className="unpaid-report-list-header">

                        <div>

                            <h2>
                                Unpaid customers
                            </h2>

                            <p className="unpaid-report-list-subtitle">
                                Select a customer to view all dues
                            </p>

                        </div>


                        <span className="unpaid-report-count">
                            {customerGroups.length}
                        </span>

                    </div>



                    {/* Loading */}

                    {isLoading && (

                        <p className="unpaid-report-status-text">
                            Loading…
                        </p>

                    )}



                    {/* Error */}

                    {!isLoading &&
                        errorMessage && (

                            <p className="unpaid-report-status-text unpaid-report-status-text--error">
                                {errorMessage}
                            </p>

                        )}



                    {/* Empty */}

                    {!isLoading &&
                        !errorMessage &&
                        customerGroups.length === 0 && (

                            <p className="unpaid-report-status-text">

                                No unpaid receipts — everything is
                                settled.

                            </p>

                        )}



                    {/* ==================================
                        CUSTOMER LIST
                    ================================== */}

                    {!isLoading &&
                        !errorMessage &&
                        customerGroups.length > 0 && (

                            <ul className="unpaid-report-list-items">

                                {customerGroups.map(
                                    (customer) => {

                                        const isActive =
                                            customer.key ===
                                            selectedCustomerKey;


                                        return (

                                            <li
                                                key={
                                                    customer.key
                                                }
                                            >

                                                <button
                                                    type="button"
                                                    className={
                                                        `unpaid-report-list-item ${
                                                            isActive
                                                                ? "unpaid-report-list-item--active"
                                                                : ""
                                                        }`
                                                    }
                                                    onClick={() => {

                                                        setSelectedCustomerKey(
                                                            customer.key
                                                        );

                                                    }}
                                                >

                                                    <span className="unpaid-report-list-item-name">

                                                        {
                                                            customer.customerName
                                                        }

                                                    </span>


                                                    <span className="unpaid-report-list-item-meta">

                                                        {customer.receipts.length === 1
                                                            ? `${customer.receipts[0].Period || "—"} · ${formatListAmount(customer.total)}`
                                                            : `${customer.receipts.length} years · ${formatListAmount(customer.total)}`
                                                        }

                                                    </span>


                                                    {customer.receipts.length >
                                                        1 && (

                                                        <span className="unpaid-report-periods">

                                                            {customer.receipts.map(
                                                                (receipt) => (

                                                                    <span
                                                                        key={
                                                                            receipt.ReceiptId
                                                                        }
                                                                        className="unpaid-report-period-chip"
                                                                    >
                                                                        {receipt.Period ||
                                                                            "—"}
                                                                    </span>

                                                                )
                                                            )}

                                                        </span>

                                                    )}

                                                </button>

                                            </li>

                                        );

                                    }
                                )}

                            </ul>

                        )}

                </aside>



                {/* ======================================
                    RIGHT — REPORT
                ====================================== */}

                <div className="unpaid-report-preview-column">


                    {/* ==================================
                        ACTION BAR
                    ================================== */}

                    {selectedCustomer && (

                        <div className="unpaid-report-actions">


                            <div className="unpaid-report-year-selector">

                                <label
                                    htmlFor="payment-year"
                                >
                                    Select year to mark as paid
                                </label>


                                <select
                                    id="payment-year"
                                    value={
                                        selectedPaymentReceiptId ||
                                        ""
                                    }
                                    onChange={(event) =>
                                        setSelectedPaymentReceiptId(
                                            Number(
                                                event.target.value
                                            )
                                        )
                                    }
                                >

                                    {selectedCustomer.receipts.map(
                                        (receipt) => (

                                            <option
                                                key={
                                                    receipt.ReceiptId
                                                }
                                                value={
                                                    receipt.ReceiptId
                                                }
                                            >

                                                {receipt.Period ||
                                                    "Year not specified"}

                                                {" · "}

                                                {formatListAmount(
                                                    receipt.Amount
                                                )}

                                            </option>

                                        )
                                    )}

                                </select>

                            </div>



                            <button
                                type="button"
                                className="receipt-action-button print-button"
                                onClick={handlePrint}
                            >
                                🖨 Print report
                            </button>



                            <button
                                type="button"
                                className="receipt-action-button mark-paid-button"
                                onClick={
                                    handleMarkAsPaid
                                }
                                disabled={
                                    isUpdating ||
                                    !selectedPaymentReceiptId
                                }
                            >

                                {isUpdating
                                    ? "Updating…"
                                    : selectedPaymentReceipt
                                        ? `✓ Mark ${selectedPaymentReceipt.Period || "year"} as paid`
                                        : "✓ Mark as paid"
                                }

                            </button>

                        </div>

                    )}



                    {/* ==================================
                        REPORT CANVAS
                    ================================== */}

                    <div className="unpaid-report-canvas">

                        {selectedCustomer ? (

                            <UnpaidReceiptReport
                                receipt={
                                    selectedCustomer.receipts[
                                        selectedCustomer.receipts.length - 1
                                    ]
                                }
                                customerDues={
                                    customerDues
                                }
                            />

                        ) : (

                            <div className="unpaid-report-empty">

                                {isLoading
                                    ? "Loading unpaid report..."
                                    : errorMessage
                                        ? errorMessage
                                        : "No customer selected."
                                }

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </main>

    );

}


export default UnpaidReportPage;