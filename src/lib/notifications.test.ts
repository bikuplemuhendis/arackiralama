import { describe, expect, it } from "vitest";
import { interpolate } from "@/lib/i18n";
import {
  parseIdList,
  resolveRecipients,
  splitEmails,
} from "@/lib/notification-helpers";

describe("notification helpers", () => {
  it("parses channel id lists from JSON or csv", () => {
    expect(parseIdList('["a","b"]')).toEqual(["a", "b"]);
    expect(parseIdList("a, b")).toEqual(["a", "b"]);
  });

  it("splits emails", () => {
    expect(splitEmails("Ops@x.com; desk@x.com")).toEqual([
      "ops@x.com",
      "desk@x.com",
    ]);
  });

  it("routes recipients by rule mode", () => {
    const both = resolveRecipients({
      recipient: "BOTH",
      customerEmail: "ali@example.com",
      customerUserId: "u1",
      adminEmails: ["admin@rentcar.local"],
    });
    expect(both.emails).toEqual(["ali@example.com", "admin@rentcar.local"]);
    expect(both.userIds).toEqual(["u1"]);

    const custom = resolveRecipients({
      recipient: "CUSTOM",
      customEmails: "desk@rentcar.local",
      customerEmail: "ali@example.com",
    });
    expect(custom.emails).toEqual(["desk@rentcar.local"]);
  });

  it("renders template variables", () => {
    expect(interpolate("Merhaba {{ name }}, kod {{ code }}", { name: "Ayşe", code: "RCP-1" })).toBe(
      "Merhaba Ayşe, kod RCP-1",
    );
  });
});
