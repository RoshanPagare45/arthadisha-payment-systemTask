import { useEffect, useState } from "react";
import UnpaidReceiptReport from "../components/UnpaidReceiptReport";
import "../styles/receipt.css";


// --------------------------------------------------
// Format date for unpaid receipt list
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
// Format amount for unpaid receipt list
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
// Unpaid Report Page
// --------------------------------------------------

function UnpaidReportPage({ onBackToReceipts }) {

    const [receipts, setReceipts] = useState([]);

    const [selectedId, setSelectedId] = useState(null);

    const [isLoading, setIsLoading] = useState(true);

    const [errorMessage, setErrorMessage] = useState("");

    const [isUpdating, setIsUpdating] = useState(false);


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

            const result = await response.json();

            console.log(
                "Unpaid receipts response:",
                result
            );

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


            // Keep currently selected receipt if it
            // still exists. Otherwise select first.
            setSelectedId((previousId) => {

                const exists =
                    unpaidReceipts.some(
                        (receipt) =>
                            receipt.ReceiptId === previousId
                    );


                if (exists) {
                    return previousId;
                }


                return unpaidReceipts.length > 0
                    ? unpaidReceipts[0].ReceiptId
                    : null;

            });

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

            setSelectedId(null);

        } finally {

            setIsLoading(false);

        }

    };


    useEffect(() => {

        loadUnpaidReceipts();

    }, []);


    // ==================================================
    // MARK RECEIPT AS PAID
    // ==================================================

    const handleMarkAsPaid = async () => {

        if (!selectedId) {
            return;
        }


        setIsUpdating(true);


        try {

            const response = await fetch(
                `http://localhost:5000/api/receipts/${selectedId}/payment-status`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        paymentStatus: "Paid"
                    })
                }
            );


            const result = await response.json();


            if (!response.ok) {

                alert(
                    result.message ||
                    "Failed to update payment status."
                );

                return;

            }


            // Reload unpaid list.
            // The paid receipt will automatically
            // disappear because backend returns only
            // PaymentStatus = 'Unpaid'.
            await loadUnpaidReceipts();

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
    // CURRENT SELECTED RECEIPT
    // ==================================================

    const selectedReceipt =
        receipts.find(
            (receipt) =>
                receipt.ReceiptId === selectedId
        ) || null;


    // ==================================================
    // ALL UNPAID DUES FOR THE SAME CUSTOMER
    //
    // A customer can have more than one unpaid year
    // (e.g. 2023-24 AND 2024-25 both still pending). The
    // report needs every one of those rows, not just the
    // single receipt that happened to be clicked in the
    // list — so we match all unpaid receipts sharing the
    // same customer name and hand the whole group to the
    // report component. Sorted oldest → newest so the
    // table reads chronologically.
    // ==================================================

    const normalizeName = (name) =>
        (name || "").trim().toLowerCase();

    const customerDues =
        selectedReceipt
            ? receipts
                .filter(
                    (receipt) =>
                        normalizeName(receipt.CustomerName) ===
                        normalizeName(selectedReceipt.CustomerName)
                )
                .sort((a, b) => {

                    const dateA = new Date(a.ReceiptDate || 0).getTime();
                    const dateB = new Date(b.ReceiptDate || 0).getTime();

                    return dateA - dateB;

                })
            : [];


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
                MAIN REPORT AREA
            ========================================== */}

            <div className="unpaid-report-layout">


                {/* ======================================
                    LEFT — UNPAID RECEIPTS
                ====================================== */}

                <aside className="unpaid-report-list">


                    <div className="unpaid-report-list-header">

                        <h2>
                            Unpaid receipts
                        </h2>


                        <span className="unpaid-report-count">
                            {receipts.length}
                        </span>

                    </div>


                    {/* Loading */}

                    {isLoading && (

                        <p className="unpaid-report-status-text">
                            Loading…
                        </p>

                    )}


                    {/* Error */}

                    {!isLoading && errorMessage && (

                        <p className="unpaid-report-status-text unpaid-report-status-text--error">
                            {errorMessage}
                        </p>

                    )}


                    {/* No receipts */}

                    {!isLoading &&
                        !errorMessage &&
                        receipts.length === 0 && (

                            <p className="unpaid-report-status-text">

                                No unpaid receipts — everything is
                                settled.

                            </p>

                        )}


                    {/* Receipt list */}

                    {!isLoading &&
                        !errorMessage &&
                        receipts.length > 0 && (

                            <ul className="unpaid-report-list-items">

                                {receipts.map((receipt) => (

                                    <li
                                        key={receipt.ReceiptId}
                                    >

                                        <button
                                            type="button"
                                            className={
                                                `unpaid-report-list-item ${
                                                    receipt.ReceiptId === selectedId
                                                        ? "unpaid-report-list-item--active"
                                                        : ""
                                                }`
                                            }
                                            onClick={() =>
                                                setSelectedId(
                                                    receipt.ReceiptId
                                                )
                                            }
                                        >

                                            <span className="unpaid-report-list-item-name">

                                                {receipt.CustomerName?.trim() ||
                                                    "Unnamed customer"}

                                            </span>


                                            <span className="unpaid-report-list-item-meta">

                                                ND
                                                {receipt.ReceiptNo}

                                                {" · "}

                                                {formatListDate(
                                                    receipt.ReceiptDate
                                                )}

                                                {" · "}

                                                {formatListAmount(
                                                    receipt.Amount
                                                )}

                                            </span>

                                        </button>

                                    </li>

                                ))}

                            </ul>

                        )}

                </aside>


                {/* ======================================
                    RIGHT — REPORT PREVIEW
                ====================================== */}

                <div className="unpaid-report-preview-column">


                    {/* ==================================
                        ACTION BUTTONS
                    ================================== */}

                    {selectedReceipt && (

                        <div className="unpaid-report-actions">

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
                                onClick={handleMarkAsPaid}
                                disabled={isUpdating}
                            >

                                {isUpdating
                                    ? "Updating…"
                                    : "✓ Mark as paid"
                                }

                            </button>

                        </div>

                    )}


                    {/* ==================================
                        ACTUAL REPORT
                    ================================== */}

                    <div className="unpaid-report-canvas">

                        {selectedReceipt ? (

                            <UnpaidReceiptReport
                                receipt={selectedReceipt}
                                customerDues={customerDues}
                            />

                        ) : (

                            <div className="unpaid-report-empty">

                                {isLoading
                                    ? "Loading unpaid report..."
                                    : errorMessage
                                        ? errorMessage
                                        : "No receipt selected."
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