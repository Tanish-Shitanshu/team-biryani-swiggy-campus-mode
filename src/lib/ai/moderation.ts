const BLOCKLIST = [
  "scam", "fraud", "abuse", "hate", "idiot", "stupid", "kill", "spam link",
  "whatsapp.com/invite", "telegram.me", "free money", "betting", "casino",
];

export function moderateText(text: string): { allowed: boolean; reason?: string } {
  const lower = text.toLowerCase();
  for (const term of BLOCKLIST) {
    if (lower.includes(term)) {
      return {
        allowed: false,
        reason: `Post held for review (contains restricted term "${term}").`,
      };
    }
  }
  if (/\b(?:\+91[\s-]?)?[6-9]\d{9}\b/.test(text) || /(?<!\d)[6-9]\d{9}(?!\d)/.test(text.replace(/[\s-]/g, ""))) {
    return {
      allowed: false,
      reason: "Phone numbers are blocked on the public Campus Wall for student safety.",
    };
  }
  return { allowed: true };
}
