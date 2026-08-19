import {
    toDevanagariDigits,
    formatMarathiDate
} from "../utils/marathiFormat";



// --------------------------------------------------
// Amount formatting
// --------------------------------------------------

function formatAmount(amount) {

    if (
        amount === "" ||
        amount === null ||
        amount === undefined
    ) {
        return "0";
    }

    return Number(amount).toLocaleString("en-IN");
}



// --------------------------------------------------
// Payment deadline date
// --------------------------------------------------

function getDeadlineDate(receipt) {

    return receipt.BillDate || receipt.ReceiptDate;

}



// --------------------------------------------------
// Unpaid Receipt Report
// --------------------------------------------------

function UnpaidReceiptReport({
    receipt,
    customerDues
}) {


    // --------------------------------------------------
    // Customer name
    // --------------------------------------------------

    const customerName =
        receipt.CustomerName?.trim() ||
        "Customer name not entered";



    // --------------------------------------------------
    // All unpaid dues for this customer
    //
    // Falls back to the selected receipt if customerDues
    // is not provided.
    // --------------------------------------------------

    const duesList =
        customerDues &&
        customerDues.length > 0
            ? customerDues
            : [receipt];



    // --------------------------------------------------
    // Prepare rows
    // --------------------------------------------------

    const duesRows =
        duesList.map((due) => ({

            key:
                due.ReceiptId,

            periodDisplay:
                due.Period?.trim()
                    ? toDevanagariDigits(
                        due.Period.trim()
                    )
                    : "—",

            amountDisplay:
                formatAmount(
                    due.Amount
                )

        }));



    // --------------------------------------------------
    // Calculate total
    // --------------------------------------------------

    const totalAmount =
        duesList.reduce(
            (sum, due) =>
                sum +
                (Number(due.Amount) || 0),
            0
        );



    const totalDisplay =
        formatAmount(
            totalAmount
        );



    // --------------------------------------------------
    // Latest pending period
    // --------------------------------------------------

    const latestPeriodDisplay =
        duesRows[
            duesRows.length - 1
        ]?.periodDisplay ||
        "—";



    // --------------------------------------------------
    // Deadline
    // --------------------------------------------------

    const deadlineDisplay =
        formatMarathiDate(
            getDeadlineDate(receipt)
        ) || "—";



    return (

        <div className="unpaid-letter">



            {/* =================================
                LETTERHEAD / LOGO
            ================================= */}

            <div className="unpaid-letter-logo-area">

                <img
                    src="/images/logo.jpeg"
                    alt="Arthadisha"
                    className="unpaid-letter-logo"
                />

            </div>



            {/* =================================
                RECIPIENT
            ================================= */}

            <div className="unpaid-letter-recipient">

                <div className="unpaid-letter-salutation">
                    मा. चेअरमन / मा. सचिव
                </div>


                <div className="unpaid-letter-customer">
                    {customerName}
                </div>

            </div>



            {/* =================================
                SUBJECT
            ================================= */}

            <div className="unpaid-letter-subject">

                विषय: संगणक प्रणालीची वार्षिक देखभाल रक्कम
                मिळणेबाबत.

            </div>



            {/* =================================
                BODY
            ================================= */}

            <div className="unpaid-letter-body">

                <p className="unpaid-letter-greeting">
                    महोदय,
                </p>


                <p>

                    आपल्या सहकार्याने आम्ही गेल्या २० वर्षे विविध
                    कार्यकारी सेवा सोसायटी संगणीकरण क्षेत्रात सेवा
                    देत आहोत. याच अंतर्गत, दिशा सिस्टिम्स ने आपली
                    सोसायटी यशस्वीरित्या संगणकीकृत केलेली आहे.
                    आमच्या सेवेने आपण संतुष्ट असालच ही आम्हास
                    खात्री आहे.

                </p>


                <p>

                    या संगणक प्रणालीसाठी दिशा सिस्टिम कडून मिळणारी
                    मागील वर्षाची सेवा दिनांक{" "}

                    <strong>
                        {deadlineDisplay}
                    </strong>{" "}

                    रोजी संपत आहे.

                </p>


                <p>

                    तरी सन{" "}

                    <strong>
                        {latestPeriodDisplay}
                    </strong>{" "}

                    व त्या आगोदरची बाकी असलेली सर्व वार्षिक
                    सेवेची देखभाल रक्कम रुपये{" "}

                    <strong>
                        {totalDisplay}/-
                    </strong>{" "}

                    <strong>
                        {deadlineDisplay}
                    </strong>{" "}

                    आगोदर मिळावी ही विनंती.

                </p>


                <p>

                    वार्षिक देखभाल करार (AMC) शुल्क रक्कमेबद्दल
                    काही माहिती अथवा विवरण हवे असल्यास आपण
                    आम्हाला खाली दिलेल्या दूरध्वनी क्रमांकावर
                    अथवा व्हॉट्सऍप द्वारे संपर्क करू शकता.
                    शुल्क भरले गेले असल्यास कृपया दिलेल्या
                    रकमेचा तपशील आम्हास पाठवावा ही विनंती.

                </p>


                <p className="unpaid-letter-emphasis">

                    आपल्या या शुल्क अदायगीतुनच आपणास उत्कृष्ट सेवा
                    देण्यासाठी आम्हास मदत होते.

                </p>


                <p>

                    हे शुल्क आपण आम्हास खालील बँक तपशिलानुसार
                    RTGS करावे ही नम्र विनंती.

                </p>

            </div>



            {/* =================================
                BANK DETAILS
            ================================= */}

            <div className="unpaid-letter-bank">

                <div className="unpaid-letter-bank-row">

                    <span>
                        खात्याचे नाव
                    </span>

                    <strong>
                        DISHA SYSTEMS
                    </strong>

                </div>


                <div className="unpaid-letter-bank-row">

                    <span>
                        खाते क्रमांक
                    </span>

                    <strong>
                        50200001208869
                    </strong>

                </div>


                <div className="unpaid-letter-bank-row">

                    <span>
                        IFSC क्रमांक
                    </span>

                    <strong>
                        HDFC0003003
                    </strong>

                </div>


                <div className="unpaid-letter-bank-row">

                    <span>
                        बँकेचे नाव
                    </span>

                    <strong>
                        HDFC Bank Limited
                    </strong>

                </div>

            </div>



            {/* =================================
                DUES TABLE
            ================================= */}

            <table className="unpaid-letter-table">

                <tbody>

                    {duesRows.map((due) => (

                        <tr
                            key={due.key}
                        >

                            <td>
                                {due.periodDisplay}
                            </td>

                            <td>
                                {due.amountDisplay}/-
                            </td>

                        </tr>

                    ))}


                    <tr className="unpaid-letter-table-total">

                        <td>
                            एकुण
                        </td>

                        <td>
                            {totalDisplay}/-
                        </td>

                    </tr>

                </tbody>

            </table>



            {/* =================================
                SIGNATURE
            ================================= */}

            <div className="unpaid-letter-signature">

                <div className="unpaid-letter-service">
                    आपल्या सेवेत
                </div>


                <div className="unpaid-letter-signature-name">
                    दिशा सिस्टिम्स
                </div>

            </div>



            {/* =================================
                FOOTER
            ================================= */}

            <div className="unpaid-letter-footer">

                <span>
                    DISHA Systems
                </span>

            </div>



        </div>

    );

}



export default UnpaidReceiptReport;