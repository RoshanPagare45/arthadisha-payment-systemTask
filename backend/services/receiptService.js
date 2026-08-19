const { sql, connectDatabase } = require("../config/database");

async function getAllReceipts() {
    const pool = await connectDatabase();

    const result = await pool.request().query(`
        SELECT
            ReceiptId,
            ReceiptNo,
            ReceiptDate,
            CustomerName,
            Amount,
            PaymentMode,
            ChequeNo,
            PaymentDate,
            Period,
            AMC,
            DrawnOn,
            ByHand,
            BillNo,
            BillDate,
            PaymentStatus,
            CreatedAt,
            UpdatedAt
        FROM Receipts
        ORDER BY ReceiptId DESC
    `);

    return result.recordset;
}


async function createReceipt(receiptData) {

    const pool = await connectDatabase();

    // --------------------------------------------------
    // Safe fallbacks so blank/manual receipts never
    // crash the SQL insert.
    // --------------------------------------------------

    const safeAmount =
        receiptData.amount === undefined ||
        receiptData.amount === null ||
        receiptData.amount === ""
            ? null
            : Number(receiptData.amount);

    const safeReceiptDate =
        receiptData.receiptDate ||
        new Date().toISOString().slice(0, 10);

    const safeCustomerName =
        receiptData.customerName?.trim() || "";

    const safePaymentMode =
        receiptData.paymentMode?.trim() || "";

    const safePaymentStatus =
        receiptData.paymentStatus === "Paid" ? "Paid" : "Unpaid";

    const safePeriod =
        receiptData.period?.trim() || "";


    // --------------------------------------------------
    // Duplicate-prevention: if this exact customer already
    // has an UNPAID receipt for the same period (e.g.
    // "2024-25"), update that existing record instead of
    // inserting a brand new row. Without this, generating
    // a receipt for the same customer + year twice created
    // two separate rows, which then both showed up as
    // separate entries in the Unpaid Receipt Report for
    // what should have been a single year's dues.
    //
    // Matching is scoped to PaymentStatus = 'Unpaid' only,
    // so an already-Paid receipt for that same customer +
    // period is left alone and a fresh Unpaid one can still
    // be created for a new billing cycle.
    // --------------------------------------------------

    if (safeCustomerName && safePeriod) {

        const existingMatch = await pool
            .request()
            .input("CustomerName", sql.NVarChar(200), safeCustomerName)
            .input("Period", sql.NVarChar(50), safePeriod)
            .query(`
                SELECT TOP 1 ReceiptId
                FROM Receipts
                WHERE PaymentStatus = 'Unpaid'
                  AND LTRIM(RTRIM(CustomerName)) = LTRIM(RTRIM(@CustomerName))
                  AND LTRIM(RTRIM(Period)) = LTRIM(RTRIM(@Period))
                ORDER BY ReceiptId DESC
            `);

        if (existingMatch.recordset.length > 0) {

            const existingReceiptId =
                existingMatch.recordset[0].ReceiptId;

            return await updateReceipt(existingReceiptId, receiptData);
        }
    }


    const result = await pool
        .request()

        .input(
            "ReceiptDate",
            sql.Date,
            safeReceiptDate
        )

        .input(
            "CustomerName",
            sql.NVarChar(200),
            safeCustomerName
        )

        .input(
            "Amount",
            sql.Decimal(12, 2),
            safeAmount
        )

        .input(
            "PaymentMode",
            sql.NVarChar(20),
            safePaymentMode
        )

        .input(
            "ChequeNo",
            sql.NVarChar(100),
            receiptData.chequeNo?.trim() || ""
        )

        .input(
            "PaymentDate",
            sql.Date,
            receiptData.paymentDate || null
        )

        .input(
            "Period",
            sql.NVarChar(50),
            receiptData.period?.trim() || ""
        )

        .input(
            "AMC",
            sql.NVarChar(200),
            receiptData.amc?.trim() || ""
        )

        .input(
            "DrawnOn",
            sql.NVarChar(200),
            receiptData.drawnOn?.trim() || ""
        )

        .input(
            "ByHand",
            sql.NVarChar(200),
            receiptData.byHand?.trim() || ""
        )

        .input(
            "BillNo",
            sql.NVarChar(100),
            receiptData.billNo?.trim() || ""
        )

        .input(
            "BillDate",
            sql.Date,
            receiptData.billDate || null
        )

        .input(
            "PaymentStatus",
            sql.NVarChar(10),
            safePaymentStatus
        )

        .query(`
            INSERT INTO Receipts
            (
                ReceiptNo,
                ReceiptDate,
                CustomerName,
                Amount,
                PaymentMode,
                ChequeNo,
                PaymentDate,
                Period,
                AMC,
                DrawnOn,
                ByHand,
                BillNo,
                BillDate,
                PaymentStatus
            )
            VALUES
            (
                NEXT VALUE FOR ReceiptNumberSequence,
                @ReceiptDate,
                @CustomerName,
                @Amount,
                @PaymentMode,
                @ChequeNo,
                @PaymentDate,
                @Period,
                @AMC,
                @DrawnOn,
                @ByHand,
                @BillNo,
                @BillDate,
                @PaymentStatus
            );

            SELECT TOP 1
                ReceiptId,
                ReceiptNo,
                ReceiptDate,
                CustomerName,
                Amount,
                PaymentMode,
                ChequeNo,
                PaymentDate,
                Period,
                AMC,
                DrawnOn,
                ByHand,
                BillNo,
                BillDate,
                PaymentStatus,
                CreatedAt
            FROM Receipts
            ORDER BY ReceiptId DESC;
        `);

    return result.recordset[0];
}


// --------------------------------------------------
// Update an existing receipt.
//
// IMPORTANT: ReceiptNo and ReceiptId are intentionally
// NOT part of the SET clause. Editing an existing
// receipt must never touch ReceiptNo — that number is
// only ever assigned once, at creation time, via
// NEXT VALUE FOR ReceiptNumberSequence in createReceipt.
// This is what prevents "edit" actions from silently
// generating a new receipt number.
// --------------------------------------------------

async function updateReceipt(receiptId, receiptData) {

    const pool = await connectDatabase();

    // Same safe fallbacks as createReceipt, so editing a
    // receipt down to blank fields doesn't crash the
    // SQL update.

    const safeAmount =
        receiptData.amount === undefined ||
        receiptData.amount === null ||
        receiptData.amount === ""
            ? null
            : Number(receiptData.amount);

    const safeReceiptDate =
        receiptData.receiptDate ||
        new Date().toISOString().slice(0, 10);

    const safeCustomerName =
        receiptData.customerName?.trim() || "";

    const safePaymentMode =
        receiptData.paymentMode?.trim() || "";

    const safePaymentStatus =
        receiptData.paymentStatus === "Paid" ? "Paid" : "Unpaid";


    const result = await pool
        .request()

        .input("ReceiptId", sql.Int, receiptId)

        .input(
            "ReceiptDate",
            sql.Date,
            safeReceiptDate
        )

        .input(
            "CustomerName",
            sql.NVarChar(200),
            safeCustomerName
        )

        .input(
            "Amount",
            sql.Decimal(12, 2),
            safeAmount
        )

        .input(
            "PaymentMode",
            sql.NVarChar(20),
            safePaymentMode
        )

        .input(
            "ChequeNo",
            sql.NVarChar(100),
            receiptData.chequeNo?.trim() || ""
        )

        .input(
            "PaymentDate",
            sql.Date,
            receiptData.paymentDate || null
        )

        .input(
            "Period",
            sql.NVarChar(50),
            receiptData.period?.trim() || ""
        )

        .input(
            "AMC",
            sql.NVarChar(200),
            receiptData.amc?.trim() || ""
        )

        .input(
            "DrawnOn",
            sql.NVarChar(200),
            receiptData.drawnOn?.trim() || ""
        )

        .input(
            "ByHand",
            sql.NVarChar(200),
            receiptData.byHand?.trim() || ""
        )

        .input(
            "BillNo",
            sql.NVarChar(100),
            receiptData.billNo?.trim() || ""
        )

        .input(
            "BillDate",
            sql.Date,
            receiptData.billDate || null
        )

        .input(
            "PaymentStatus",
            sql.NVarChar(10),
            safePaymentStatus
        )

        .query(`
            UPDATE Receipts
            SET
                ReceiptDate = @ReceiptDate,
                CustomerName = @CustomerName,
                Amount = @Amount,
                PaymentMode = @PaymentMode,
                ChequeNo = @ChequeNo,
                PaymentDate = @PaymentDate,
                Period = @Period,
                AMC = @AMC,
                DrawnOn = @DrawnOn,
                ByHand = @ByHand,
                BillNo = @BillNo,
                BillDate = @BillDate,
                PaymentStatus = @PaymentStatus,
                UpdatedAt = GETDATE()
            WHERE ReceiptId = @ReceiptId;

            SELECT TOP 1
                ReceiptId,
                ReceiptNo,
                ReceiptDate,
                CustomerName,
                Amount,
                PaymentMode,
                ChequeNo,
                PaymentDate,
                Period,
                AMC,
                DrawnOn,
                ByHand,
                BillNo,
                BillDate,
                PaymentStatus,
                CreatedAt,
                UpdatedAt
            FROM Receipts
            WHERE ReceiptId = @ReceiptId;
        `);

    return result.recordset[0];
}


// --------------------------------------------------
// Fetch all receipts currently marked Unpaid — used to
// build the Unpaid Receipt Report. The unpaid receipt
// itself is never modified or removed by this query; it
// stays fully intact in the Receipts table regardless of
// how many times a report is generated from it.
// --------------------------------------------------

async function getUnpaidReceipts() {

    const pool = await connectDatabase();

    const result = await pool
        .request()
        .query(`
            SELECT
                ReceiptId,
                ReceiptNo,
                ReceiptDate,
                CustomerName,
                Amount,
                PaymentMode,
                ChequeNo,
                PaymentDate,
                Period,
                AMC,
                DrawnOn,
                ByHand,
                BillNo,
                BillDate,
                PaymentStatus,
                CreatedAt,
                UpdatedAt
            FROM Receipts
            WHERE PaymentStatus = 'Unpaid'
            ORDER BY ReceiptDate ASC, ReceiptId ASC
        `);

    return result.recordset;
}


// --------------------------------------------------
// Update only the PaymentStatus of a receipt (Paid /
// Unpaid), from the Unpaid Receipt Report screen. This is
// intentionally separate from updateReceipt so marking a
// receipt Paid never touches its other fields, and the
// receipt record itself is always preserved either way.
// --------------------------------------------------

async function updatePaymentStatus(receiptId, paymentStatus) {

    const pool = await connectDatabase();

    const safeStatus =
        paymentStatus === "Paid" ? "Paid" : "Unpaid";

    const result = await pool
        .request()
        .input("ReceiptId", sql.Int, receiptId)
        .input("PaymentStatus", sql.NVarChar(10), safeStatus)
        .query(`
            UPDATE Receipts
            SET
                PaymentStatus = @PaymentStatus,
                UpdatedAt = GETDATE()
            WHERE ReceiptId = @ReceiptId;

            SELECT TOP 1
                ReceiptId,
                ReceiptNo,
                ReceiptDate,
                CustomerName,
                Amount,
                PaymentMode,
                ChequeNo,
                PaymentDate,
                Period,
                AMC,
                DrawnOn,
                ByHand,
                BillNo,
                BillDate,
                PaymentStatus,
                CreatedAt,
                UpdatedAt
            FROM Receipts
            WHERE ReceiptId = @ReceiptId;
        `);

    return result.recordset[0];
}


module.exports = {
    getAllReceipts,
    createReceipt,
    updateReceipt,
    getUnpaidReceipts,
    updatePaymentStatus
};