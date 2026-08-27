# Araç Kiralama

Türkiye pazarına yönelik, çok dilli ve özelleştirilebilir Node.js araç kiralama yazılımı. Müşteri arayüzü [rentcar.ornektema.com](https://rentcar.ornektema.com/) temasının bilgi mimarisi ve görsel dilini temel alır; arka plan rezervasyon, filo, kampanya ve bildirim kuralları ile işletme operasyonuna göre tasarlanmıştır.

## Özellikler

- **Müşteri sitesi:** tarih/lokasyon arama, kategori filtre, araç detay, ek hizmetler, kampanya kodu, tek yön ücreti, kurumsal teklif, KVKK/sözleşme sayfaları
- **Çok dil:** Türkçe, İngilizce, Almanca (üst barda dil değiştirici)
- **Özelleştirme:** admin panelinden marka adı, renkler, hero metinleri, iletişim, tek yön ücreti, ana sayfa blokları
- **Rezervasyon motoru:** müsaitlik, dönemsel fiyat, indirim, depozito/kuruş bazlı TRY hesap
- **Admin:** filo, rezervasyon yaşam döngüsü, müşteriler, içerik, denetim kaydı
- **Bildirimler:** IN_APP, EMAIL, SMS ve WEBHOOK kanalları; olay bazlı kurallar; şablonlar; teslimat günlüğü; test tetikleyici

## Kurulum

```bash
npm install
npm run setup
npm run dev
```

Uygulama: [http://localhost:3000](http://localhost:3000) (`/tr` varsayılan).

### Demo hesaplar

| Rol | E-posta | Şifre |
| --- | --- | --- |
| Admin | `admin@rentcar.local` | `RentcarAdmin!23` |
| Personel | `staff@rentcar.local` | `RentcarStaff!23` |
| Müşteri | `musteri@rentcar.local` | `Musteri123!` |

Kampanya kodu örneği: `ERKEN20`

## Mimari

- Next.js (App Router) + TypeScript
- Prisma + SQLite (PostgreSQL’e `DATABASE_URL` değiştirilerek geçilebilir)
- Oturum çerezi + rol (`CUSTOMER`, `STAFF`, `ADMIN`)
- Fiyatlar kuruş cinsinden tutulur, arayüzde TRY olarak gösterilir

## Bildirim kurulumu

Admin → Bildirimler:

1. Kanal aç/kapa ve JSON yapılandır (`EMAIL` için `{"mode":"log"}`, `WEBHOOK` için `{"url":"https://..."}`)
2. Kural ekle: olay + alıcı (`CUSTOMER` / `ADMIN` / `BOTH` / `CUSTOM`) + kanallar
3. Test tetikleyici ile gelen kutusu ve teslimat kaydını doğrula

## API

- `GET /api/health`
- `GET /api/vehicles?locale=tr`
- `GET /api/settings/public`
- `POST /api/quote`
- `GET /api/admin/stats` (personel oturumu)

## Test

```bash
npm test
npm run lint
```
