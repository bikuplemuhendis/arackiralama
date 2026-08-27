import {
  createChannelAction,
  markNotificationRead,
  saveChannelAction,
  saveRuleAction,
  testNotificationAction,
} from "@/app/[locale]/admin/actions";
import { getCurrentUser } from "@/lib/auth";
import { createTranslator } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

const EVENTS = [
  "RESERVATION_CREATED",
  "RESERVATION_CONFIRMED",
  "RESERVATION_CANCELLED",
  "RESERVATION_STATUS_CHANGED",
  "CONTACT_SUBMITTED",
  "CAMPAIGN_PUBLISHED",
  "RETURN_DUE",
  "NEWSLETTER_SUBSCRIBED",
] as const;

export default async function AdminNotificationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const t = createTranslator(locale);
  const user = await getCurrentUser();
  const [inbox, channels, rules, logs] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user?.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.notificationChannel.findMany({ orderBy: { name: "asc" } }),
    prisma.notificationRule.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.notificationLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  return (
    <div>
      <h1>{t("admin.inbox")}</h1>
      {query.tested ? <div className="alert">Test bildirimi kuyruğa alındı.</div> : null}

      <div className="panel" style={{ marginBottom: 18 }}>
        <h3>Test tetikle</h3>
        <form action={testNotificationAction} style={{ display: "flex", gap: 8 }}>
          <input type="hidden" name="locale" value={locale} />
          <select name="event" defaultValue="RESERVATION_CREATED">
            {EVENTS.map((event) => (
              <option key={event} value={event}>
                {event}
              </option>
            ))}
          </select>
          <button className="btn btn-primary">Gönder</button>
        </form>
      </div>

      <h2>Gelen kutusu</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Başlık</th>
            <th>Olay</th>
            <th>Tarih</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {inbox.map((item) => (
            <tr key={item.id}>
              <td>
                <b>{item.title}</b>
                <br />
                <small>{item.body}</small>
              </td>
              <td>{item.event}</td>
              <td>{item.createdAt.toISOString().slice(0, 16)}</td>
              <td>
                {!item.readAt ? (
                  <form action={markNotificationRead}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="locale" value={locale} />
                    <button className="btn btn-outline">Okundu</button>
                  </form>
                ) : (
                  "okundu"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={{ marginTop: 28 }}>{t("admin.channels")}</h2>
      <p className="lede">
        IN_APP yönetim paneli, EMAIL/SMS kayıt defteri (sağlayıcı bağlanabilir), WEBHOOK harici sistemlere JSON basar.
      </p>
      {channels.map((channel) => (
        <form key={channel.id} action={saveChannelAction} className="panel" style={{ marginBottom: 12 }}>
          <input type="hidden" name="id" value={channel.id} />
          <input type="hidden" name="locale" value={locale} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 90px", gap: 8 }}>
            <div className="field">
              <label>Ad</label>
              <input name="name" defaultValue={channel.name} />
            </div>
            <div className="field">
              <label>Tür</label>
              <input defaultValue={channel.type} disabled />
            </div>
            <label style={{ alignSelf: "end" }}>
              <input type="checkbox" name="enabled" defaultChecked={channel.enabled} /> açık
            </label>
          </div>
          <div className="field" style={{ marginTop: 8 }}>
            <label>Yapılandırma (JSON)</label>
            <textarea name="config" defaultValue={channel.config} />
          </div>
          <button className="btn btn-primary" style={{ marginTop: 8 }}>
            {t("common.save")}
          </button>
        </form>
      ))}

      <form action={createChannelAction} className="panel">
        <h3>Yeni kanal</h3>
        <input type="hidden" name="locale" value={locale} />
        <div className="field">
          <label>Ad</label>
          <input name="name" defaultValue="Yeni webhook" />
        </div>
        <div className="field" style={{ marginTop: 8 }}>
          <label>Tür</label>
          <select name="type">
            <option>WEBHOOK</option>
            <option>EMAIL</option>
            <option>SMS</option>
            <option>IN_APP</option>
          </select>
        </div>
        <div className="field" style={{ marginTop: 8 }}>
          <label>JSON</label>
          <textarea name="config" defaultValue='{"url":"https://example.com/hooks/rentcar"}' />
        </div>
        <button className="btn btn-outline" style={{ marginTop: 8 }}>
          {t("common.create")}
        </button>
      </form>

      <h2 style={{ marginTop: 28 }}>{t("admin.rules")}</h2>
      {rules.map((rule) => {
        const selected = (() => {
          try {
            return JSON.parse(rule.channelIds) as string[];
          } catch {
            return [];
          }
        })();
        return (
          <form key={rule.id} action={saveRuleAction} className="panel" style={{ marginBottom: 12 }}>
            <input type="hidden" name="id" value={rule.id} />
            <input type="hidden" name="locale" value={locale} />
            <div className="field">
              <label>Ad</label>
              <input name="name" defaultValue={rule.name} />
            </div>
            <div className="field" style={{ marginTop: 8 }}>
              <label>Olay</label>
              <select name="event" defaultValue={rule.event}>
                {EVENTS.map((event) => (
                  <option key={event} value={event}>
                    {event}
                  </option>
                ))}
              </select>
            </div>
            <div className="field" style={{ marginTop: 8 }}>
              <label>Alıcı</label>
              <select name="recipient" defaultValue={rule.recipient}>
                <option value="CUSTOMER">Müşteri</option>
                <option value="ADMIN">Operasyon</option>
                <option value="BOTH">İkisi</option>
                <option value="CUSTOM">Özel e-postalar</option>
              </select>
            </div>
            <div className="field" style={{ marginTop: 8 }}>
              <label>Özel e-postalar</label>
              <input name="customEmails" defaultValue={rule.customEmails} />
            </div>
            <fieldset style={{ marginTop: 8 }}>
              <legend>Kanallar</legend>
              {channels.map((channel) => (
                <label key={channel.id} style={{ display: "block" }}>
                  <input
                    type="checkbox"
                    name="channelIds"
                    value={channel.id}
                    defaultChecked={selected.includes(channel.id)}
                  />{" "}
                  {channel.name} ({channel.type})
                </label>
              ))}
            </fieldset>
            <label style={{ display: "block", marginTop: 8 }}>
              <input type="checkbox" name="enabled" defaultChecked={rule.enabled} /> kural açık
            </label>
            <button className="btn btn-primary" style={{ marginTop: 8 }}>
              {t("common.save")}
            </button>
          </form>
        );
      })}

      <form action={saveRuleAction} className="panel">
        <h3>Yeni kural</h3>
        <input type="hidden" name="locale" value={locale} />
        <div className="field">
          <label>Ad</label>
          <input name="name" defaultValue="Yeni kural" />
        </div>
        <div className="field" style={{ marginTop: 8 }}>
          <label>Olay</label>
          <select name="event">
            {EVENTS.map((event) => (
              <option key={event} value={event}>
                {event}
              </option>
            ))}
          </select>
        </div>
        <div className="field" style={{ marginTop: 8 }}>
          <label>Alıcı</label>
          <select name="recipient" defaultValue="ADMIN">
            <option value="CUSTOMER">Müşteri</option>
            <option value="ADMIN">Operasyon</option>
            <option value="BOTH">İkisi</option>
            <option value="CUSTOM">Özel e-postalar</option>
          </select>
        </div>
        {channels.map((channel) => (
          <label key={channel.id} style={{ display: "block" }}>
            <input type="checkbox" name="channelIds" value={channel.id} /> {channel.name}
          </label>
        ))}
        <label>
          <input type="checkbox" name="enabled" defaultChecked /> açık
        </label>
        <button className="btn btn-outline" style={{ marginTop: 8 }}>
          {t("common.create")}
        </button>
      </form>

      <h2 style={{ marginTop: 28 }}>Teslimat kaydı</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Kanal</th>
            <th>Olay</th>
            <th>Kime</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.channelType}</td>
              <td>{log.event}</td>
              <td>{log.to}</td>
              <td>
                {log.status}
                {log.error ? ` · ${log.error}` : ""}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
