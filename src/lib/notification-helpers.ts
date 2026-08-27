export function parseIdList(raw: string): string[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
}

export function splitEmails(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;\s]+/)
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.includes("@"));
}

export function resolveRecipients(input: {
  recipient: string;
  customEmails?: string;
  customerEmail?: string | null;
  customerUserId?: string | null;
  adminEmails?: string[];
}): { emails: string[]; userIds: string[] } {
  const emails = new Set<string>();
  const userIds = new Set<string>();
  const mode = (input.recipient || "BOTH").toUpperCase();
  if (mode === "CUSTOMER" || mode === "BOTH") {
    if (input.customerEmail) emails.add(input.customerEmail.toLowerCase());
    if (input.customerUserId) userIds.add(input.customerUserId);
  }
  if (mode === "ADMIN" || mode === "BOTH") {
    for (const email of input.adminEmails ?? []) emails.add(email.toLowerCase());
  }
  if (mode === "CUSTOM") {
    for (const email of splitEmails(input.customEmails)) emails.add(email);
  }
  return { emails: [...emails], userIds: [...userIds] };
}
