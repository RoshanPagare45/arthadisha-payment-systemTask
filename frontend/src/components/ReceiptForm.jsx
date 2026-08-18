import { useState } from "react";

// --------------------------------------------------
// Small inline icons for the two action buttons.
// No section icons in this design — headings are kept
// to a plain small-caps label for a cleaner, quieter look.
// --------------------------------------------------

function IconArrowRight() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

function IconReset() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4v5h5" />
            <path d="M4.6 13.4a8 8 0 1 0 2-8.6L4 9" />
        </svg>
    );
}


function ReceiptForm({ receipt, setReceipt, onGenerate, onReset }) {

    const handleChange = (e) => {
        const { name, value } = e.target;

        setReceipt((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // --------------------------------------------------
    // Draft completeness — a lightweight signal of how
    // much of the receipt has been filled in, shown as a
    // progress meter in the form header.
    // --------------------------------------------------

    const trackedFields = [
        "receiptDate", "customerName", "amount", "paymentMode",
        "chequeNo", "paymentDate", "paymentStatus", "period", "amc",
        "drawnOn", "byHand", "billNo", "billDate"
    ];

    const filledCount = trackedFields.filter(
        (field) => receipt[field] && String(receipt[field]).trim() !== ""
    ).length;

    const progressPercent = Math.round(
        (filledCount / trackedFields.length) * 100
    );

    return (
        <section className="receipt-form-section">

            <div className="form-header">

                <div>
                    <h2>Receipt details</h2>
                    <p>Fields left blank can be filled in by hand after printing.</p>
                </div>

                <div className="form-progress">
                    <span className="form-progress-label">{filledCount}/{trackedFields.length} filled</span>
                    <div className="form-progress-track">
                        <div className="form-progress-fill" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                </div>

            </div>

            {/* Receipt Information */}
            <div className="form-group">

                <div className="form-group-heading">
                    <h3>Receipt information</h3>
                </div>

                <div className="form-grid">

                    <div className="form-field">
                        <label>Receipt no.</label>

                        <input
                            type="text"
                            name="receiptNo"
                            value={receipt.receiptNo}
                            onChange={handleChange}
                            placeholder="Assigned on save"
                            readOnly
                        />
                    </div>

                    <div className="form-field">
                        <label>Receipt date</label>

                        <input
                            type="date"
                            name="receiptDate"
                            value={receipt.receiptDate}
                            onChange={handleChange}
                        />
                    </div>

                </div>

            </div>


            {/* Customer Information */}
            <div className="form-group">

                <div className="form-group-heading">
                    <h3>Customer</h3>
                </div>

                <div className="form-field">

                    <label>Received from (M/s.)</label>

                    <input
                        type="text"
                        name="customerName"
                        value={receipt.customerName}
                        onChange={handleChange}
                        placeholder="Enter customer or company name"
                    />

                </div>

            </div>


            {/* Payment Information */}
            <div className="form-group">

                <div className="form-group-heading">
                    <h3>Payment</h3>
                </div>

                <div className="form-grid">

                    <div className="form-field form-field-currency">

                        <label>Amount (₹)</label>

                        <span className="form-field-currency-prefix">₹</span>

                        <input
                            type="number"
                            name="amount"
                            value={receipt.amount}
                            onChange={handleChange}
                            placeholder="Enter amount"
                            min="1"
                            step="1"
                        />

                    </div>


                    <div className="form-field">

                        <label>Payment mode</label>

                        <select
                            name="paymentMode"
                            value={receipt.paymentMode}
                            onChange={handleChange}
                        >
                            <option value="">-- Select payment mode --</option>

                            <option value="Cash">
                                Cash
                            </option>

                            <option value="Cheque">
                                Cheque
                            </option>

                            <option value="DD">
                                DD
                            </option>

                        </select>

                    </div>

                </div>


                <div className="form-grid">

                    <div className="form-field">

                        <label>
                            Cheque / DD no.
                            <span className="form-field-optional">optional</span>
                        </label>

                        <input
                            type="text"
                            name="chequeNo"
                            value={receipt.chequeNo}
                            onChange={handleChange}
                            placeholder="Enter cheque/DD number"
                        />

                    </div>


                    <div className="form-field">

                        <label>Payment date</label>

                        <input
                            type="date"
                            name="paymentDate"
                            value={receipt.paymentDate}
                            onChange={handleChange}
                        />

                    </div>

                </div>


                <div className="form-grid">

                    <div className="form-field">

                        <label>Payment status</label>

                        <select
                            name="paymentStatus"
                            value={receipt.paymentStatus}
                            onChange={handleChange}
                        >
                            <option value="Unpaid">
                                Unpaid
                            </option>

                            <option value="Paid">
                                Paid
                            </option>

                        </select>

                    </div>

                </div>

            </div>


            {/* Service Information */}
            <div className="form-group">

                <div className="form-group-heading">
                    <h3>Service / period</h3>
                </div>

                <div className="form-grid">

                    <div className="form-field">

                        <label>Period</label>

                        <input
                            type="text"
                            name="period"
                            value={receipt.period}
                            onChange={handleChange}
                            placeholder="Example: 2025-26"
                        />

                    </div>


                    <div className="form-field">

                        <label>
                            AMC
                            <span className="form-field-optional">optional</span>
                        </label>

                        <input
                            type="text"
                            name="amc"
                            value={receipt.amc}
                            onChange={handleChange}
                            placeholder="Enter AMC details"
                        />

                    </div>

                </div>

            </div>


            {/* Additional Information */}
            <div className="form-group">

                <div className="form-group-heading">
                    <h3>Additional</h3>
                </div>

                <div className="form-grid">

                    <div className="form-field">

                        <label>
                            Drawn on
                            <span className="form-field-optional">optional</span>
                        </label>

                        <input
                            type="text"
                            name="drawnOn"
                            value={receipt.drawnOn}
                            onChange={handleChange}
                            placeholder="Bank name"
                        />

                    </div>


                    <div className="form-field">

                        <label>
                            By hand
                            <span className="form-field-optional">optional</span>
                        </label>

                        <input
                            type="text"
                            name="byHand"
                            value={receipt.byHand}
                            onChange={handleChange}
                            placeholder="Enter details"
                        />

                    </div>

                </div>


                <div className="form-grid">

                    <div className="form-field">

                        <label>
                            Bill no.
                            <span className="form-field-optional">optional</span>
                        </label>

                        <input
                            type="text"
                            name="billNo"
                            value={receipt.billNo}
                            onChange={handleChange}
                            placeholder="Enter bill number"
                        />

                    </div>


                    <div className="form-field">

                        <label>Bill date</label>

                        <input
                            type="date"
                            name="billDate"
                            value={receipt.billDate}
                            onChange={handleChange}
                        />

                    </div>

                </div>

            </div>


            {/* Actions */}
            <div className="form-actions">

                <button
                    type="button"
                    className="reset-button"
                    onClick={onReset}
                    title="Clear form and start a new receipt"
                >
                    <IconReset />
                </button>

                <button
                    type="button"
                    className="generate-button"
                    onClick={onGenerate}
                >
                    Generate receipt
                    <IconArrowRight />
                </button>

            </div>

        </section>
    );
}

export default ReceiptForm;