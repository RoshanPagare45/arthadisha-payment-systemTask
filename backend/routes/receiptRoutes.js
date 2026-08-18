const express = require("express");
const router = express.Router();

const receiptController = require("../controllers/receiptController");

// --------------------------------------------------
// IMPORTANT: "/unpaid" must be registered before any
// "/:id" route. Express matches routes in the order
// they're defined, and "/:id" would otherwise swallow
// a request to "/unpaid" by treating "unpaid" as an id.
// --------------------------------------------------

router.get("/unpaid", receiptController.getUnpaidReceipts);

router.get("/", receiptController.getReceipts);

router.post("/", receiptController.createReceipt);

// Editing an existing receipt without generating a new
// ReceiptNo.
router.put("/:id", receiptController.updateReceipt);

// Mark a receipt Paid / Unpaid from the Unpaid Receipt
// Report screen, without touching its other fields.
router.patch("/:id/payment-status", receiptController.updatePaymentStatus);

module.exports = router;