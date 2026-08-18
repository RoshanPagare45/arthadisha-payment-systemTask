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
    //
    // - Amount: empty string/undefined -> null
    //   (sql.Decimal cannot accept "")
    // - ReceiptDate: empty -> today's date
    //   (ReceiptDate is required by the table schema,
    //   but the frontend already defaults this to
    //   today, so this is just a safety net)
    // - CustomerName: empty -> "" (NVarChar accepts
    //   empty string fine)
    // - PaymentMode: empty -> "" (NVarChar accepts
    //   empty string fine)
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

        // Optional fields → Empty string instead of NULL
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

        // Date remains NULL when not provided
        .input(
            "BillDate",
            sql.Date,
            receiptData.billDate || null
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
                BillDate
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
                @BillDate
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
    updateReceipt
};