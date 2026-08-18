import {
    amountToWordsByLanguage,
    getPaymentModeTranslation,
    getReceiptTranslation
} from "../utils/receiptTranslations";


function formatDate(dateValue) {

    if (!dateValue) {
        return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return dateValue;
    }

    const day =
        String(date.getDate()).padStart(2, "0");

    const month =
        String(date.getMonth() + 1).padStart(2, "0");

    const year =
        date.getFullYear();

    return `${day}/${month}/${year}`;
}


function formatAmount(amount) {

    if (
        amount === "" ||
        amount === null ||
        amount === undefined
    ) {
        return "0.00";
    }

    return Number(amount).toLocaleString(
        "en-IN",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );
}


function ReceiptPreview({
    receipt,
    receiptLanguage,
    setReceiptLanguage,
    onBackToEntry
}) {

    const t =
        getReceiptTranslation(
            receiptLanguage
        );


    const amountInWords =
        amountToWordsByLanguage(
            receipt.amount,
            receiptLanguage
        );


    const paymentMode =
        receipt.paymentMode && receipt.paymentMode.trim() !== '' 
            ? getPaymentModeTranslation(receipt.paymentMode, receiptLanguage)
            : '';


    // --------------------------------------------------
    // "By cash / Chaque / DD No." value — matches the
    // reference receipt's single combined field: shows
    // Cash when payment mode is Cash, otherwise shows
    // the Cheque/DD number.
    // --------------------------------------------------

    const byCashChequeDdValue =
        receipt.paymentMode === "Cash"
            ? paymentMode
            : (receipt.chequeNo || "");


    // --------------------------------------------------
    // Check if receipt is empty (for blank line display)
    // --------------------------------------------------
    
    const isEmptyReceipt = () => {
        const hasAmount = receipt.amount && parseFloat(receipt.amount) > 0;
        const hasPaymentMode = receipt.paymentMode && receipt.paymentMode.trim() !== '';
        
        return !hasAmount && !hasPaymentMode;
    };

    const isEmpty = isEmptyReceipt();


    // --------------------------------------------------
    // Print
    // --------------------------------------------------

    const handlePrint = () => {

        const previousTitle =
            document.title;

        document.title = "";

        window.print();

        setTimeout(() => {

            document.title =
                previousTitle;

        }, 1000);

    };


    return (

        <section className="receipt-page">


            {/* =========================================
                RECEIPT TOOLBAR
            ========================================= */}

            <div className="receipt-page-toolbar">

                <button
                    type="button"
                    className="back-entry-button"
                    onClick={onBackToEntry}
                >
                    ← Back to Receipt Entry
                </button>


                <div className="receipt-toolbar-actions">

                    <div className="receipt-language-selector">

                        <label htmlFor="receipt-language">
                            Receipt Language
                        </label>

                        <select
                            id="receipt-language"
                            value={receiptLanguage}
                            onChange={(event) =>
                                setReceiptLanguage(
                                    event.target.value
                                )
                            }
                        >

                            <option value="en">
                                English
                            </option>

                            <option value="mr">
                                मराठी
                            </option>

                            <option value="hi">
                                हिन्दी
                            </option>

                        </select>

                    </div>


                    <button
                        type="button"
                        className="receipt-action-button print-button"
                        onClick={handlePrint}
                    >
                        🖨 Print Receipt
                    </button>

                    {/* DOWNLOAD PDF BUTTON REMOVED */}

                </div>

            </div>


            {/* =========================================
                RECEIPT
            ========================================= */}

            <div
                id="printable-receipt"
                className={
                    `receipt-paper receipt-language-${receiptLanguage}`
                }
            >


                {/* =====================================
                    COMPANY HEADER - UPDATED with darker text
                ===================================== */}

                <header className="receipt-company-header">

                    <div className="company-name">
                        DISHA SYSTEMS
                    </div>


                    <div 
                        className="company-service"
                        style={{ 
                            color: '#1a1a1a', 
                            fontWeight: '500',
                            fontSize: '13px'
                        }}
                    >
                        <span>
                            Natraj Plaza, 7, College Rd, Opp. to Boys Town School, Anandwan Colony, Nashik 05
                        </span>

                        <span className="address-separator">
                            &nbsp; | &nbsp;
                        </span>

                        <span>
                            Mo.No. 7038384333, 8600636863
                        </span>

                    </div>

                </header>


                {/* =====================================
                    NO / RECEIPT / DATE
                    (matches reference: No. ND [number] /
                    RECEIPT / Date :)
                ===================================== */}

                <div className="receipt-info-row">

                    <div className="receipt-no">

                        No. ND{" "}

                        <span className="receipt-number">
                            {receipt.receiptNo || ""}
                        </span>

                    </div>


                    <div className="receipt-title">

                        {t.receipt}

                    </div>


                    <div className="receipt-date">

                        {t.date} :{" "}

                        <span>
                            {formatDate(
                                receipt.receiptDate
                            )}
                        </span>

                    </div>

                </div>


                {/* =====================================
                    RECEIVED WITH THANKS FROM M/s.
                ===================================== */}

                <div className="receipt-field-block">
                    <div className="receipt-field-label">
                        Received with thanks from M/s.
                    </div>

                    <div className={`receipt-field-value customer-name-value ${!receipt.customerName || receipt.customerName.trim() === '' ? 'empty-field' : ''}`}>
                        {receipt.customerName || (isEmpty ? "" : "")}
                    </div>
                </div>


                {/* =====================================
                    THE SUM OF RUPEES
                    (matches reference: plain blank line,
                    amount in words only — no numeric
                    value box)
                ===================================== */}

                <div className="receipt-field-block">
                    <div className="receipt-field-label">
                        The sum of Rupees
                    </div>

                    <div
                        className={
                            `receipt-field-value ${
                                receipt.amount && parseFloat(receipt.amount) > 0
                                    ? ""
                                    : "empty-field"
                            }`
                        }
                    >
                        {receipt.amount && parseFloat(receipt.amount) > 0
                            ? amountInWords
                            : ""}
                    </div>
                </div>

                {/* =====================================
                    BY CASH / CHAQUE / DD NO.  —  DATE
                    (matches reference: combines Payment
                    Mode + Cheque/DD No. into one field,
                    paired with the short Date blank)
                ===================================== */}

                <div className="receipt-details-grid">

                    <div className="receipt-detail">
                        <span>
                            By cash / Chaque / DD No.
                        </span>
                        <strong>
                            {byCashChequeDdValue}
                        </strong>
                    </div>

                    <div className="receipt-detail receipt-detail-short">
                        <span>
                            Date
                        </span>
                        <strong>
                            {formatDate(receipt.paymentDate)}
                        </strong>
                    </div>

                </div>


                {/* =====================================
                    PERIOD  —  AMC
                    (Amc is a short blank, matching the
                    reference)
                ===================================== */}

                <div className="receipt-details-grid">

                    <div className="receipt-detail">

                        <span>
                            Period
                        </span>

                        <strong>
                            {receipt.period || ""}
                        </strong>

                    </div>


                    <div className="receipt-detail receipt-detail-short">

                        <span>
                            Amc
                        </span>

                        <strong>
                            {receipt.amc || ""}
                        </strong>

                    </div>

                </div>


                {/* =====================================
                    DRAWN ON  —  BY HAND
                ===================================== */}

                <div className="receipt-details-grid">

                    <div className="receipt-detail">
                        <span>
                            Drawn on
                        </span>
                        <strong>
                            {receipt.drawnOn || ""}
                        </strong>
                    </div>

                    <div className="receipt-detail">
                        <span>
                            by hand
                        </span>
                        <strong>
                            {receipt.byHand || ""}
                        </strong>
                    </div>

                </div>


                {/* =====================================
                    AS PART / FULL / ADVANCE PAYMENT
                    AGAINST BILL NO.  —  DATE
                    (matches reference: Bill No. field
                    uses the reference's exact wording,
                    paired with the short Date blank for
                    Bill Date)
                ===================================== */}

                <div className="receipt-details-grid">

                    <div className="receipt-detail">

                        <span>
                            as Part / Full / Advance payment against Bill No.
                        </span>

                        <strong>
                            {receipt.billNo || ""}
                        </strong>

                    </div>


                    <div className="receipt-detail receipt-detail-short">

                        <span>
                            Date
                        </span>

                        <strong>
                            {formatDate(
                                receipt.billDate
                            )}
                        </strong>

                    </div>

                </div>


                {/* =====================================
                    FOOTER
                    (Cheque Subject to Realisation note
                    removed — footer now shows only the
                    amount box and signature, for both
                    empty and filled receipts, in normal
                    view and in print.

                    A small "DISHA SYSTEMS" stamp-style
                    wordmark is shown above the signature
                    line, matching the reference receipt.)
                ===================================== */}

                <footer className="professional-receipt-footer">


                    <div className="footer-amount-box">

                        <span className="footer-rupee">
                            ₹
                        </span>


                        <span className="footer-amount">
                            {receipt.amount && parseFloat(receipt.amount) > 0 
                                ? formatAmount(receipt.amount)
                                : ""}
                        </span>

                    </div>


                    <div className="signature-section">

                        <div className="signature-stamp">
                            DISHA SYSTEMS
                        </div>

                        <div className="signature-line"></div>

                        <span>
                            Authorised Signatory
                        </span>

                    </div>


                </footer>


            </div>

        </section>

    );

}


export default ReceiptPreview;