import type { ChannelType, NotificationEvent } from "@prisma/client";
import { interpolate } from "@/lib/i18n";
import {
  parseIdList,
  resolveRecipients,
} from "@/lib/notification-helpers";
import { prisma } from "@/lib/prisma";

export { parseIdList, resolveRecipients, splitEmails } from "@/lib/notification-helpers";

export type NotificationPayload = Record<string, string | number | boolean | null>;

export type DispatchContext = {
  event: NotificationEvent;
  locale?: string;
  customerEmail?: string | null;
  customerUserId?: string | null;
  customerName?: string | null;
  adminEmails?: string[];
  payload: NotificationPayload;
  title?: string;
  body?: string;
};

type ChannelConfig = {
  url?: string;
  headers?: Record<string, string>;
  from?: string;
  provider?: string;
  mode?: string;
};

function parseConfig(raw: string): ChannelConfig {
  try {
    return JSON.parse(raw) as ChannelConfig;
  } catch {
    return {};
  }
}

async function deliverChannel(input: {
  type: ChannelType;
  config: ChannelConfig;
  to: string;
  subject: string;
  body: string;
  event: NotificationEvent;
  payload: NotificationPayload;
}): Promise<{ status: "SENT" | "FAILED" | "SKIPPED"; error?: string }> {
  if (input.type === "WEBHOOK") {
    if (!input.config.url) {
      return { status: "SKIPPED", error: "missing_webhook_url" };
    }
    try {
      const response = await fetch(input.config.url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(input.config.headers ?? {}),
        },
        body: JSON.stringify({
          event: input.event,
          to: input.to,
          subject: input.subject,
          body: input.body,
          payload: input.payload,
        }),
      });
      if (!response.ok) {
        return { status: "FAILED", error: `http_${response.status}` };
      }
      return { status: "SENT" };
    } catch (error) {
      return {
        status: "FAILED",
        error: error instanceof Error ? error.message : "webhook_error",
      };
    }
  }

  // EMAIL and SMS are adapter-ready: default is durable log delivery.
  if (input.config.mode === "disabled") {
    return { status: "SKIPPED", error: "channel_disabled_mode" };
  }
  return { status: "SENT" };
}

export async function dispatchNotification(
  context: DispatchContext,
): Promise<{ delivered: number; skipped: number; failed: number }> {
  const rules = await prisma.notificationRule.findMany({
    where: { event: context.event, enabled: true },
  });
  const channels = await prisma.notificationChannel.findMany();
  const channelMap = new Map(channels.map((channel) => [channel.id, channel]));
  const templates = await prisma.notificationTemplate.findMany({
    where: { event: context.event },
  });
  const locale = context.locale || "tr";
  const adminUsers = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "STAFF"] } },
    select: { id: true, email: true },
  });
  const adminEmails = context.adminEmails ?? adminUsers.map((user) => user.email);

  let delivered = 0;
  let skipped = 0;
  let failed = 0;

  for (const rule of rules) {
    const recipients = resolveRecipients({
      recipient: rule.recipient,
      customEmails: rule.customEmails,
      customerEmail: context.customerEmail,
      customerUserId: context.customerUserId,
      adminEmails,
    });
    const channelIds = parseIdList(rule.channelIds);

    for (const channelId of channelIds) {
      const channel = channelMap.get(channelId);
      if (!channel || !channel.enabled) {
        skipped += 1;
        continue;
      }
      const template =
        templates.find(
          (item) =>
            item.channelType === channel.type && item.locale === locale,
        ) ??
        templates.find(
          (item) => item.channelType === channel.type && item.locale === "tr",
        );

      const subject = interpolate(
        template?.subject || context.title || context.event,
        context.payload as Record<string, string | number>,
      );
      const body = interpolate(
        template?.body || context.body || "",
        context.payload as Record<string, string | number>,
      );
      const config = parseConfig(channel.config);

      if (channel.type === "IN_APP") {
        const userIds =
          recipients.userIds.length > 0
            ? recipients.userIds
            : adminUsers.map((user) => user.id);
        for (const userId of userIds) {
          await prisma.notification.create({
            data: {
              userId,
              event: context.event,
              title: subject,
              body,
              payload: JSON.stringify(context.payload),
            },
          });
          await prisma.notificationLog.create({
            data: {
              channelType: "IN_APP",
              event: context.event,
              to: userId,
              status: "SENT",
              payload: JSON.stringify({ subject, body }),
            },
          });
          delivered += 1;
        }
        continue;
      }

      const targets =
        channel.type === "EMAIL"
          ? recipients.emails
          : recipients.emails.length
            ? recipients.emails
            : ["system"];

      if (targets.length === 0) {
        skipped += 1;
        continue;
      }

      for (const to of targets) {
        const result = await deliverChannel({
          type: channel.type,
          config,
          to,
          subject,
          body,
          event: context.event,
          payload: context.payload,
        });
        await prisma.notificationLog.create({
          data: {
            channelType: channel.type,
            event: context.event,
            to,
            status: result.status,
            error: result.error,
            payload: JSON.stringify({ subject, body, configPreview: { url: config.url, provider: config.provider } }),
          },
        });
        if (result.status === "SENT") delivered += 1;
        else if (result.status === "FAILED") failed += 1;
        else skipped += 1;
      }
    }
  }

  if (rules.length === 0) {
    // Always keep an in-app breadcrumb for admins so the inbox is useful out of the box.
    for (const admin of adminUsers) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          event: context.event,
          title: context.title || context.event,
          body: context.body || "",
          payload: JSON.stringify(context.payload),
        },
      });
    }
  }

  return { delivered, skipped, failed };
}
