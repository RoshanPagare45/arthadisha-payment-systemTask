const ones = [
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

const tens = [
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

function convertLessThanThousand(number) {

    let words = "";

    if (number >= 100) {
        words += ones[Math.floor(number / 100)] + " HUNDRED ";
        number %= 100;
    }

    if (number >= 20) {
        words += tens[Math.floor(number / 10)] + " ";
        number %= 10;
    }

    if (number > 0) {
        words += ones[number] + " ";
    }

    return words.trim();
}

export function amountToWords(amount) {

    const number = Number(amount);

    if (!number || number < 0) {
        return "";
    }

    if (!Number.isInteger(number)) {
        return "PLEASE ENTER A VALID WHOLE AMOUNT";
    }

    if (number === 0) {
        return "ZERO RUPEES ONLY";
    }

    let words = "";

    let crore = Math.floor(number / 10000000);
    let lakh = Math.floor((number % 10000000) / 100000);
    let thousand = Math.floor((number % 100000) / 1000);
    let remainder = number % 1000;

    if (crore > 0) {
        words += convertLessThanThousand(crore) + " CRORE ";
    }

    if (lakh > 0) {
        words += convertLessThanThousand(lakh) + " LAKH ";
    }

    if (thousand > 0) {
        words += convertLessThanThousand(thousand) + " THOUSAND ";
    }

    if (remainder > 0) {
        words += convertLessThanThousand(remainder);
    }

    return words.trim() + " RUPEES ONLY";
}