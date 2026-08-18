import { useState } from "react";
import ReceiptPage from "./pages/ReceiptPage";
import UnpaidReportPage from "./pages/UnpaidReportPage";

function App() {

    const [view, setView] = useState("receipts");

    if (view === "unpaidReport") {
        return (
            <UnpaidReportPage
                onBackToReceipts={() => setView("receipts")}
            />
        );
    }

    return (
        <ReceiptPage
            onNavigateToUnpaidReport={() => setView("unpaidReport")}
        />
    );
}

export default App;