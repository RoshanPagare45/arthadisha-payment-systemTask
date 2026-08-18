// --------------------------------------------------
// Devanagari digit + Marathi date formatting helpers,
// used specifically by the Unpaid Receipt Report to
// match the reference letter's numeral style (day and
// year in Devanagari digits, e.g. "३१ मार्च २०२६").
//
// Currency amounts are deliberately NOT converted here —
// they stay in standard Arabic numerals, consistent with
// how amounts are formatted everywhere else in this app.
// --------------------------------------------------

const devanagariDigitMap = {
    "0": "०", "1": "१", "2": "२", "3": "३", "4": "४",
    "5": "५", "6": "६", "7": "७", "8": "८", "9": "९"
};

export function toDevanagariDigits(value) {

    if (value === null || value === undefined) { 
        return "";
    }

    return String(value)
        .split("")
        .map((char) => devanagariDigitMap[char] ?? char)
        .join("");
}


const marathiMonths = [
    "जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल",
    "मे", "जून", "जुलै", "ऑगस्ट",
    "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"
];


export function formatMarathiDate(isoDateString) {

    if (!isoDateString) {
        return "";
    }

    const date = new Date(isoDateString);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const day = toDevanagariDigits(date.getDate());
    const month = marathiMonths[date.getMonth()];
    const year = toDevanagariDigits(date.getFullYear());

    return `${day} ${month} ${year}`;
}