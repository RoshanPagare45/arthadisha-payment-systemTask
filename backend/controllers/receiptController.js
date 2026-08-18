const receiptService = require("../services/receiptService");


async function getReceipts(req, res) {

    try {

        const receipts = await receiptService.getAllReceipts();

        res.status(200).json({
            success: true,
            data: receipts
        });

    } catch (error) {

        console.error("Error fetching receipts:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch receipts."
        });
    }
}


async function createReceipt(req, res) {

    try {

        const receiptData = req.body;

        // --------------------------------------------------
        // Validation removed for customerName, amount,
        // receiptDate, paymentMode, and chequeNo/DD number.
        //
        // These fields can now be left blank so a blank
        // receipt can be created and printed, then filled
        // in later by hand with a pen (like a pre-printed
        // receipt book). Receipt No. is still generated
        // automatically by the database sequence, so no
        // manual validation is needed there.
        // --------------------------------------------------

        const receipt = await receiptService.createReceipt(receiptData);


        res.status(201).json({
            success: true,
            message: "Receipt created successfully.",
            data: receipt
        });

    } catch (error) {

        console.error("Error creating receipt:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create receipt."
        });
    }
}


// --------------------------------------------------
// Update an existing receipt (used when the user edits
// a receipt that was already generated/saved).
//
// This keeps the same ReceiptId/ReceiptNo — it never
// calls createReceipt or touches the database sequence,
// which is what previously caused edits to generate a
// brand new ReceiptNo instead of updating in place.
// --------------------------------------------------

async function updateReceipt(req, res) {

    try {

        const { id } = req.params;

        const receiptData = req.body;

        const receipt = await receiptService.updateReceipt(id, receiptData);

        if (!receipt) {

            return res.status(404).json({
                success: false,
                message: "Receipt not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Receipt updated successfully.",
            data: receipt
        });

    } catch (error) {

        console.error("Error updating receipt:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update receipt."
        });
    }
}


// --------------------------------------------------
// List receipts currently marked Unpaid — powers the
// Unpaid Receipt Report screen. Read-only: nothing here
// modifies or removes the underlying receipt records.
// --------------------------------------------------

async function getUnpaidReceipts(req, res) {

    try {

        const receipts = await receiptService.getUnpaidReceipts();

        res.status(200).json({
            success: true,
            data: receipts
        });

    } catch (error) {

        console.error("Error fetching unpaid receipts:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch unpaid receipts."
        });
    }
}


// --------------------------------------------------
// Update just the PaymentStatus (Paid / Unpaid) of a
// single receipt. Used by the "Mark as Paid" action on
// the Unpaid Receipt Report screen. The receipt record
// itself is preserved either way — only PaymentStatus
// and UpdatedAt change.
// --------------------------------------------------

async function updatePaymentStatus(req, res) {

    try {

        const { id } = req.params;

        const { paymentStatus } = req.body;

        if (paymentStatus !== "Paid" && paymentStatus !== "Unpaid") {

            return res.status(400).json({
                success: false,
                message: "paymentStatus must be either 'Paid' or 'Unpaid'."
            });
        }

        const receipt = await receiptService.updatePaymentStatus(id, paymentStatus);

        if (!receipt) {

            return res.status(404).json({
                success: false,
                message: "Receipt not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Payment status updated successfully.",
            data: receipt
        });

    } catch (error) {

        console.error("Error updating payment status:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update payment status."
        });
    }
}


module.exports = {
    getReceipts,
    createReceipt,
    updateReceipt,
    getUnpaidReceipts,
    updatePaymentStatus
};