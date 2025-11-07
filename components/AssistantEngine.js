export function extractName(text) {
  if (!text) return null;
  const nameRegexes = [
    /my name is\s+([A-Za-z]{2,}(?:\s+[A-Za-z]{2,})?)/i,
    /mera naam\s+([A-Za-z]{2,}(?:\s+[A-Za-z]{2,})?)/i,
    /i am\s+([A-Za-z]{2,}(?:\s+[A-Za-z]{2,})?)/i,
    /this is\s+([A-Za-z]{2,}(?:\s+[A-Za-z]{2,})?)/i,
    /naam\s*[:\-]\s*([A-Za-z]{2,}(?:\s+[A-Za-z]{2,})?)/i
  ];
  for (const re of nameRegexes) {
    const m = text.match(re);
    if (m && m[1]) return capitalizeWords(m[1].trim());
  }
  return null;
}

function capitalizeWords(s) {
  return s.split(/\s+/).map(w => w[0]?.toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

function detectAudience(text) {
  const t = (text || "").toLowerCase();
  return {
    senior: /senior|old|60\+|pensioner|varishth/.test(t),
    veteran: /veteran|ex\s*serviceman|army|navy|air\s*force/.test(t),
    patient: /patient|hospital|ill|bimaari|medical/.test(t)
  };
}

function serviceFromText(text) {
  const t = (text || "").toLowerCase();
  const map = [
    { key: "dlc", match: /dlc|life\s*certificate|jeevan\s*pramaan|sparsh/, label: "Pension / Life Certificate (DLC, SPARSH)" },
    { key: "pension", match: /pension|sparsh|life\s*certificate/, label: "Pension / SPARSH" },
    { key: "sambhal", match: /samman|sambhal/, label: "Samman / Sambhal Card" },
    { key: "aadhaar", match: /aadhaar|aadhar/, label: "Aadhaar Services" },
    { key: "pan", match: /pan\b|permanent account number/, label: "PAN Services" },
    { key: "passport", match: /passport/, label: "Passport Services" },
    { key: "banking", match: /bank|account|balance|cash|withdraw|deposit|upi|aeps|micro\s*atm/, label: "Banking & AEPS" },
    { key: "bills", match: /bill|electric|electricity|bijli|water|gas|recharge|dth|mobile/, label: "Bill Payment & Recharge" },
    { key: "pm", match: /pm\s*scheme|pm kisan|pmkisan|pm\s*svanidhi|mudra|jan dhan|ayushman/, label: "PM Schemes" }
  ];
  for (const item of map) if (item.match.test(t)) return item;
  return null;
}

function stepsForService(key) {
  const common = [
    "Aap apne valid ID proofs ready rakhein.",
    "Mobile number active ho, OTP ke liye.",
  ];
  switch (key) {
    case "dlc":
    case "pension":
      return [
        ...common,
        "Fingerprint/IRIS capture ke liye device available hona chahiye (yadi ghar par service chahiye to batayein).",
        "SPARSH ya Jeevan Pramaan portal par verification complete karte hain.",
        "Receipt aur acknowledgement aapko turant de diya jayega."
      ];
    case "sambhal":
      return [
        ...common,
        "Basic details aur documents collect karte hain.",
        "Online application submit karke reference number share karte hain.",
        "Card ready hone par aapko inform kar diya jayega."
      ];
    case "aadhaar":
      return [
        ...common,
        "Aadhaar update/new enrollment ke liye required documents verify karte hain.",
        "Biometric/Photo capture karke form submit karte hain.",
        "URC/acknowledgement aapko turant milta hai."
      ];
    case "pan":
      return [
        ...common,
        "PAN apply/update ke liye form fill karte hain.",
        "KYC documents upload/verify karte hain.",
        "Application submit hone ke baad tracking details share karte hain."
      ];
    case "passport":
      return [
        ...common,
        "Passport appointment booking mein madad karte hain.",
        "Form filling aur document checklist provide karte hain.",
        "Scheduling aur fee payment guide karte hain."
      ];
    case "banking":
      return [
        ...common,
        "AEPS/Micro ATM se cash withdrawal, balance inquiry, mini statement provide karte hain.",
        "Account related guidance aur UPI setup mein madad karte hain.",
        "Receipts aur confirmations turant milte hain."
      ];
    case "bills":
      return [
        ...common,
        "Electricity, water, gas, DTH, mobile recharge sab payment yahan hota hai.",
        "Bill details verify karke secure payment karte hain.",
        "Instant receipt aur SMS confirmation milta hai."
      ];
    case "pm":
      return [
        ...common,
        "Scheme eligibility check karte hain.",
        "Online application/registration complete karte hain.",
        "Status tracking aur document support provide karte hain."
      ];
    default:
      return common;
  }
}

export function generateAssistantReply({ history, latest, storedName }) {
  const userText = latest || "";
  const nameFromMsg = extractName(userText);
  const name = nameFromMsg || storedName || null;
  const audience = detectAudience(userText);
  const service = serviceFromText(userText);

  const greeting = name ? `Namaste ${name} ji! ??` : "Namaste ji! ??";
  const care = audience.senior || audience.veteran || audience.patient
    ? "Aapki suvidha aur rahat hamari priority hai. Hum dhyan se aur pyaar se madad karenge."
    : "Main aapki madad ke liye yahan hoon.";

  let body = "";
  let followUp = "";

  if (!service) {
    // Unclear ? ask one short follow-up
    followUp = "Kripya batayein, aap kis service ke baare me pooch rahe hain? (Pension/DLC-SPARSH, Samman/Sambhal, Banking/AEPS, Aadhaar, PAN, Passport, Bills/Recharge, PM Schemes)";
  } else {
    const steps = stepsForService(service.key);
    body = [
      `Aapne ${service.label} ke baare me poocha hai. Neeche simple steps hain:`,
      ...steps.map((s, i) => `${i + 1}. ${s}`),
      "Agar aap chahein to hum doorstep service bhi arrange kar sakte hain (availability par nirbhar)."
    ].join("\n");
  }

  const suggest = "VIKAS CSC par aapko Pension/DLC (SPARSH), Samman/Sambhal Card, Banking & AEPS, Aadhaar, PAN, Passport, PM Schemes, Bill Payment & Recharge jaise sab services ek hi jagah milte hain.";
  const closing = "???????! ?? Aapka apna VIKAS CSC ? Vikas ke sath aapke vikas ki baat.";

  const message = [greeting, care, body || followUp, suggest, closing]
    .filter(Boolean)
    .join("\n\n");

  return { message, name: name || null };
}
