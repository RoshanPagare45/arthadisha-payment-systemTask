const translations = {
    en: {
        original: "Original",
        receipt: "RECEIPT",
        no: "No.",
        date: "Date:",
        receivedWithThanksFrom: "Received with thanks from",
        sumOfRupees: "the sum of Rupees",
        paymentMode: "Payment Mode:",
        paymentDate: "Payment Date:",
        chequeNo: "Cheque No:",
        ddNo: "DD No:",
        drawnOn: "Drawn On:",
        period: "Period:",
        amc: "AMC:",
        billNo: "Bill No:",
        billDate: "Bill Date:",
        receivedWithThanks: "Received with thanks.",
        authorizedSignature: "Authorized Signature",
        cash: "Cash",
        cheque: "Cheque",
        dd: "DD",
        rupeesOnly: "RUPEES ONLY"
    },

    mr: {
        original: "मूळ प्रत",
        receipt: "पावती",
        no: "क्रमांक:",
        date: "दिनांक:",
        receivedWithThanksFrom: "यांच्याकडून रक्कम मिळाल्याबद्दल धन्यवाद",
        sumOfRupees: "रुपये रकमेची बेरीज",
        paymentMode: "पेमेंट पद्धत:",
        paymentDate: "पेमेंट दिनांक:",
        chequeNo: "धनादेश क्रमांक:",
        ddNo: "डीडी क्रमांक:",
        drawnOn: "बँकेचे नाव:",
        period: "कालावधी:",
        amc: "एएमसी:",
        billNo: "बिल क्रमांक:",
        billDate: "बिल दिनांक:",
        receivedWithThanks: "रक्कम मिळाल्याबद्दल धन्यवाद.",
        authorizedSignature: "अधिकृत स्वाक्षरी",
        cash: "रोख",
        cheque: "धनादेश",
        dd: "डीडी",
        rupeesOnly: "रुपये फक्त"
    },

    hi: {
        original: "मूल प्रति",
        receipt: "रसीद",
        no: "क्रमांक:",
        date: "दिनांक:",
        receivedWithThanksFrom: "से राशि प्राप्त होने के लिए धन्यवाद",
        sumOfRupees: "रुपये की राशि",
        paymentMode: "भुगतान का माध्यम:",
        paymentDate: "भुगतान दिनांक:",
        chequeNo: "चेक क्रमांक:",
        ddNo: "डीडी क्रमांक:",
        drawnOn: "बैंक का नाम:",
        period: "अवधि:",
        amc: "एएमसी:",
        billNo: "बिल क्रमांक:",
        billDate: "बिल दिनांक:",
        receivedWithThanks: "राशि प्राप्त हुई। धन्यवाद।",
        authorizedSignature: "अधिकृत हस्ताक्षर",
        cash: "नकद",
        cheque: "चेक",
        dd: "डीडी",
        rupeesOnly: "रुपये मात्र"
    }
};


const englishOnes = [
    "",
    "ONE",
    "TWO",
    "THREE",
    "FOUR",
    "FIVE",
    "SIX",
    "SEVEN",
    "EIGHT",
    "NINE",
    "TEN",
    "ELEVEN",
    "TWELVE",
    "THIRTEEN",
    "FOURTEEN",
    "FIFTEEN",
    "SIXTEEN",
    "SEVENTEEN",
    "EIGHTEEN",
    "NINETEEN"
];

const englishTens = [
    "",
    "",
    "TWENTY",
    "THIRTY",
    "FORTY",
    "FIFTY",
    "SIXTY",
    "SEVENTY",
    "EIGHTY",
    "NINETY"
];


const marathiOnes = [
    "",
    "एक",
    "दोन",
    "तीन",
    "चार",
    "पाच",
    "सहा",
    "सात",
    "आठ",
    "नऊ",
    "दहा",
    "अकरा",
    "बारा",
    "तेरा",
    "चौदा",
    "पंधरा",
    "सोळा",
    "सतरा",
    "अठरा",
    "एकोणीस"
];

const marathiTens = [
    "",
    "",
    "वीस",
    "तीस",
    "चाळीस",
    "पन्नास",
    "साठ",
    "सत्तर",
    "ऐंशी",
    "नव्वद"
];


const hindiOnes = [
    "",
    "एक",
    "दो",
    "तीन",
    "चार",
    "पाँच",
    "छह",
    "सात",
    "आठ",
    "नौ",
    "दस",
    "ग्यारह",
    "बारह",
    "तेरह",
    "चौदह",
    "पंद्रह",
    "सोलह",
    "सत्रह",
    "अठारह",
    "उन्नीस"
];

const hindiTens = [
    "",
    "",
    "बीस",
    "तीस",
    "चालीस",
    "पचास",
    "साठ",
    "सत्तर",
    "अस्सी",
    "नब्बे"
];


function convertLessThanThousand(number, ones, tens) {
    let words = "";

    if (number >= 100) {
        words += `${ones[Math.floor(number / 100)]} ${getHundredWord(ones)} `;
        number %= 100;
    }

    if (number >= 20) {
        words += `${tens[Math.floor(number / 10)]} `;
        number %= 10;
    }

    if (number > 0) {
        words += `${ones[number]} `;
    }

    return words.trim();
}


function getHundredWord(ones) {
    if (ones === englishOnes) return "HUNDRED";
    if (ones === marathiOnes) return "शे";
    return "सौ";
}


function amountToWordsEnglish(number) {
    if (number === 0) {
        return "ZERO RUPEES ONLY";
    }

    let words = "";

    const crore = Math.floor(number / 10000000);
    const lakh = Math.floor((number % 10000000) / 100000);
    const thousand = Math.floor((number % 100000) / 1000);
    const remainder = number % 1000;

    if (crore > 0) {
        words += `${convertLessThanThousand(crore, englishOnes, englishTens)} CRORE `;
    }

    if (lakh > 0) {
        words += `${convertLessThanThousand(lakh, englishOnes, englishTens)} LAKH `;
    }

    if (thousand > 0) {
        words += `${convertLessThanThousand(thousand, englishOnes, englishTens)} THOUSAND `;
    }

    if (remainder > 0) {
        words += convertLessThanThousand(
            remainder,
            englishOnes,
            englishTens
        );
    }

    return `${words.trim()} RUPEES ONLY`;
}


function amountToWordsMarathi(number) {
    if (number === 0) {
        return "शून्य रुपये फक्त";
    }

    let words = "";

    const crore = Math.floor(number / 10000000);
    const lakh = Math.floor((number % 10000000) / 100000);
    const thousand = Math.floor((number % 100000) / 1000);
    const remainder = number % 1000;

    if (crore > 0) {
        words += `${convertLessThanThousand(
            crore,
            marathiOnes,
            marathiTens
        )} कोटी `;
    }

    if (lakh > 0) {
        words += `${convertLessThanThousand(
            lakh,
            marathiOnes,
            marathiTens
        )} लाख `;
    }

    if (thousand > 0) {
        words += `${convertLessThanThousand(
            thousand,
            marathiOnes,
            marathiTens
        )} हजार `;
    }

    if (remainder > 0) {
        words += convertLessThanThousand(
            remainder,
            marathiOnes,
            marathiTens
        );
    }

    return `${words.trim()} रुपये फक्त`;
}


function amountToWordsHindi(number) {
    if (number === 0) {
        return "शून्य रुपये मात्र";
    }

    let words = "";

    const crore = Math.floor(number / 10000000);
    const lakh = Math.floor((number % 10000000) / 100000);
    const thousand = Math.floor((number % 100000) / 1000);
    const remainder = number % 1000;

    if (crore > 0) {
        words += `${convertLessThanThousand(
            crore,
            hindiOnes,
            hindiTens
        )} करोड़ `;
    }

    if (lakh > 0) {
        words += `${convertLessThanThousand(
            lakh,
            hindiOnes,
            hindiTens
        )} लाख `;
    }

    if (thousand > 0) {
        words += `${convertLessThanThousand(
            thousand,
            hindiOnes,
            hindiTens
        )} हजार `;
    }

    if (remainder > 0) {
        words += convertLessThanThousand(
            remainder,
            hindiOnes,
            hindiTens
        );
    }

    return `${words.trim()} रुपये मात्र`;
}


export function getReceiptTranslation(language) {
    return translations[language] || translations.en;
}


export function getPaymentModeTranslation(paymentMode, language) {
    const t = getReceiptTranslation(language);

    // Return empty string if paymentMode is empty
    if (!paymentMode || paymentMode.trim() === '') {
        return '';
    }

    if (paymentMode === "Cash") {
        return t.cash;
    }

    if (paymentMode === "Cheque") {
        return t.cheque;
    }

    if (paymentMode === "DD") {
        return t.dd;
    }

    return paymentMode;
}


export function amountToWordsByLanguage(amount, language) {
    const number = Number(amount);

    if (!Number.isInteger(number) || number < 0) {
        return "";
    }

    switch (language) {
        case "mr":
            return amountToWordsMarathi(number);

        case "hi":
            return amountToWordsHindi(number);

        case "en":
        default:
            return amountToWordsEnglish(number);
    }
}