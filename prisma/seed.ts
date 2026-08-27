import {
  ChannelType,
  FuelType,
  NotificationEvent,
  PrismaClient,
  Transmission,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.reservationExtra.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.notificationLog.deleteMany();
  await prisma.notificationRule.deleteMany();
  await prisma.notificationTemplate.deleteMany();
  await prisma.notificationChannel.deleteMany();
  await prisma.session.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.corporateLead.deleteMany();
  await prisma.seasonalPrice.deleteMany();
  await prisma.vehicleTranslation.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.categoryTranslation.deleteMany();
  await prisma.category.deleteMany();
  await prisma.locationTranslation.deleteMany();
  await prisma.location.deleteMany();
  await prisma.extraTranslation.deleteMany();
  await prisma.extra.deleteMany();
  await prisma.campaignTranslation.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.pageTranslation.deleteMany();
  await prisma.page.deleteMany();
  await prisma.faqTranslation.deleteMany();
  await prisma.faq.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();

  const passwordAdmin = await bcrypt.hash("RentcarAdmin!23", 10);
  const passwordStaff = await bcrypt.hash("RentcarStaff!23", 10);
  const passwordCustomer = await bcrypt.hash("Musteri123!", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@rentcar.local",
      passwordHash: passwordAdmin,
      name: "Admin Kullanıcı",
      phone: "0850 255 55 00",
      role: "ADMIN",
      locale: "tr",
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@rentcar.local",
      passwordHash: passwordStaff,
      name: "Şube Operasyon",
      phone: "0850 255 55 01",
      role: "STAFF",
      locale: "tr",
    },
  });
  const customer = await prisma.user.create({
    data: {
      email: "musteri@rentcar.local",
      passwordHash: passwordCustomer,
      name: "Ayşe Yılmaz",
      phone: "0532 000 00 00",
      nationalId: "10000000146",
      role: "CUSTOMER",
      locale: "tr",
    },
  });

  await prisma.setting.create({
    data: {
      key: "brand",
      value: JSON.stringify({
        name: "Rentcar",
        tagline: "Premium",
        phone: "0850 255 55 00",
        email: "info@rentcarpremium.com",
        address: "Merkez Mah. Farazi Cad. Esenyurt, İstanbul, Türkiye",
        primaryColor: "#1167ff",
        accentColor: "#1167ff",
        goldColor: "#edae22",
        navyColor: "#071c42",
        supportHours: "7/24",
        oneWayFeeKurus: 75000,
        taxRate: 0,
        homepageHeroTitleTr: "Yolculuğunuz Premium Başlasın",
        homepageHeroSubtitleTr:
          "Geniş araç filomuz, uygun fiyatlarımız ve üstün hizmet anlayışımızla konforlu bir kiralama deneyimi sizi bekliyor.",
        homepageHeroTitleEn: "Your Journey Starts Premium",
        homepageHeroSubtitleEn:
          "A comfortable rental experience awaits with our wide fleet, fair prices and dedicated service.",
        homepageHeroTitleDe: "Ihre Reise beginnt Premium",
        homepageHeroSubtitleDe:
          "Mit unserer Flotte, fairen Preisen und Service erleben Sie komfortables Mieten.",
        showCampaignBanner: true,
        showCorporateBanner: true,
        showFaq: true,
        showLocations: true,
      }),
    },
  });

  const categories = await Promise.all(
    [
      {
        slug: "ekonomik",
        sortOrder: 1,
        names: { tr: "Ekonomik", en: "Economy", de: "Economy" },
      },
      {
        slug: "orta-sinif",
        sortOrder: 2,
        names: { tr: "Orta Sınıf", en: "Mid-size", de: "Mittelklasse" },
      },
      {
        slug: "luks",
        sortOrder: 3,
        names: { tr: "Lüks", en: "Luxury", de: "Luxus" },
      },
      {
        slug: "premium",
        sortOrder: 4,
        names: { tr: "Premium", en: "Premium", de: "Premium" },
      },
      {
        slug: "suv",
        sortOrder: 5,
        names: { tr: "SUV & 4x4", en: "SUV & 4x4", de: "SUV & 4x4" },
      },
    ].map((cat) =>
      prisma.category.create({
        data: {
          slug: cat.slug,
          sortOrder: cat.sortOrder,
          translations: {
            create: [
              { locale: "tr", name: cat.names.tr },
              { locale: "en", name: cat.names.en },
              { locale: "de", name: cat.names.de },
            ],
          },
        },
      }),
    ),
  );
  const cat = Object.fromEntries(categories.map((item) => [item.slug, item]));

  const locationRows = [
    {
      code: "IST",
      city: "İstanbul",
      isAirport: true,
      fleetSizeHint: 350,
      sortOrder: 1,
      names: {
        tr: "İstanbul Havalimanı",
        en: "Istanbul Airport",
        de: "Flughafen Istanbul",
      },
    },
    {
      code: "SAW",
      city: "İstanbul",
      isAirport: true,
      fleetSizeHint: 250,
      sortOrder: 2,
      names: {
        tr: "Sabiha Gökçen Havalimanı",
        en: "Sabiha Gokcen Airport",
        de: "Flughafen Sabiha Gökçen",
      },
    },
    {
      code: "AYT",
      city: "Antalya",
      isAirport: true,
      fleetSizeHint: 200,
      sortOrder: 3,
      names: {
        tr: "Antalya Havalimanı",
        en: "Antalya Airport",
        de: "Flughafen Antalya",
      },
    },
    {
      code: "ADB",
      city: "İzmir",
      isAirport: true,
      fleetSizeHint: 150,
      sortOrder: 4,
      names: {
        tr: "İzmir Adnan Menderes",
        en: "Izmir Adnan Menderes",
        de: "Flughafen Izmir",
      },
    },
    {
      code: "ESB",
      city: "Ankara",
      isAirport: true,
      fleetSizeHint: 120,
      sortOrder: 5,
      names: {
        tr: "Ankara Esenboğa",
        en: "Ankara Esenboga Airport",
        de: "Flughafen Ankara",
      },
    },
  ];

  const locations = [];
  for (const loc of locationRows) {
    locations.push(
      await prisma.location.create({
        data: {
          code: loc.code,
          city: loc.city,
          isAirport: loc.isAirport,
          fleetSizeHint: loc.fleetSizeHint,
          sortOrder: loc.sortOrder,
          translations: {
            create: [
              { locale: "tr", name: loc.names.tr, address: `${loc.names.tr} Terminal` },
              { locale: "en", name: loc.names.en, address: `${loc.names.en} terminal` },
              { locale: "de", name: loc.names.de, address: `${loc.names.de} Terminal` },
            ],
          },
        },
      }),
    );
  }

  const vehicles = [
    {
      slug: "audi-a4",
      brand: "Audi",
      model: "A4",
      year: 2026,
      transmission: Transmission.AUTOMATIC,
      fuel: FuelType.DIESEL,
      seats: 5,
      bags: 2,
      minAge: 22,
      daily: 225000,
      category: "luks",
      features: ["Full LED farlar", "Geniş bagaj", "Kablosuz şarj", "Şerit takip"],
      tagline: {
        tr: "Konforlu, güvenli ve bakımlı premium kiralık araç.",
        en: "Comfortable, safe and well-maintained premium rental.",
        de: "Komfortables, sicheres Premium-Mietfahrzeug.",
      },
    },
    {
      slug: "renault-taliant",
      brand: "Renault",
      model: "Taliant",
      year: 2025,
      transmission: Transmission.MANUAL,
      fuel: FuelType.PETROL,
      seats: 5,
      bags: 2,
      minAge: 21,
      daily: 125000,
      category: "ekonomik",
      features: ["Yüksek yakıt verimi", "Geniş iç hacim", "Apple CarPlay"],
      tagline: {
        tr: "Şehir içi ve kısa tatiller için ekonomik seçenek.",
        en: "An economical choice for city and short trips.",
        de: "Wirtschaftliche Wahl für Stadt und Kurztrips.",
      },
    },
    {
      slug: "mercedes-e-220",
      brand: "Mercedes",
      model: "E 220",
      year: 2026,
      transmission: Transmission.AUTOMATIC,
      fuel: FuelType.DIESEL,
      seats: 5,
      bags: 2,
      minAge: 25,
      daily: 250000,
      category: "premium",
      features: ["Deri döşeme", "Panoramik tavan", "Burmester ses"],
      tagline: {
        tr: "İş ve özel günler için premium sedan.",
        en: "A premium sedan for business and special days.",
        de: "Premium-Limousine für Business und Anlässe.",
      },
    },
    {
      slug: "fiat-egea",
      brand: "Fiat",
      model: "Egea",
      year: 2026,
      transmission: Transmission.MANUAL,
      fuel: FuelType.DIESEL,
      seats: 5,
      bags: 2,
      minAge: 21,
      daily: 145000,
      category: "ekonomik",
      features: ["Klima", "Bluetooth", "Yüksek bagaj"],
      tagline: {
        tr: "Türkiye yollarına uygun, sade ve ekonomik.",
        en: "Simple, economical and built for Turkish roads.",
        de: "Schlicht, sparsam und alltagstauglich.",
      },
    },
    {
      slug: "volvo-xc90",
      brand: "Volvo",
      model: "XC90",
      year: 2025,
      transmission: Transmission.AUTOMATIC,
      fuel: FuelType.HYBRID,
      seats: 7,
      bags: 3,
      minAge: 25,
      daily: 625000,
      category: "premium",
      features: ["7 koltuk", "Pilot Assist", "Hibrit güç"],
      tagline: {
        tr: "Aile ve VIP transferler için güvenli SUV.",
        en: "A safe SUV for families and VIP transfers.",
        de: "Sicheres SUV für Familie und VIP-Transfer.",
      },
    },
    {
      slug: "audi-a6",
      brand: "Audi",
      model: "A6",
      year: 2026,
      transmission: Transmission.AUTOMATIC,
      fuel: FuelType.DIESEL,
      seats: 5,
      bags: 2,
      minAge: 25,
      daily: 575000,
      category: "luks",
      features: ["Matrix LED", "Adaptif süspansiyon", "Virtual cockpit"],
      tagline: {
        tr: "Uzun yol konforu sunan lüks sedan.",
        en: "A luxury sedan made for long journeys.",
        de: "Luxuslimousine für lange Strecken.",
      },
    },
    {
      slug: "mercedes-glc",
      brand: "Mercedes",
      model: "GLC",
      year: 2025,
      transmission: Transmission.AUTOMATIC,
      fuel: FuelType.DIESEL,
      seats: 5,
      bags: 3,
      minAge: 25,
      daily: 475000,
      category: "suv",
      features: ["4MATIC", "Offroad paketi", "Geniş bagaj"],
      tagline: {
        tr: "Şehir ve doğa için konforlu SUV.",
        en: "A comfortable SUV for city and countryside.",
        de: "Komfortables SUV für Stadt und Land.",
      },
    },
    {
      slug: "bmw-3-serisi",
      brand: "BMW",
      model: "3 Serisi",
      year: 2026,
      transmission: Transmission.AUTOMATIC,
      fuel: FuelType.DIESEL,
      seats: 5,
      bags: 2,
      minAge: 23,
      daily: 295000,
      category: "orta-sinif",
      features: ["Sport koltuk", "Canlı sürüş", "iDrive"],
      tagline: {
        tr: "Dinamik sürüş keyfi sunan orta sınıf sedan.",
        en: "A mid-size sedan with a dynamic drive.",
        de: "Dynamische Mittelklasse-Limousine.",
      },
    },
    {
      slug: "renault-clio",
      brand: "Renault",
      model: "Clio",
      year: 2023,
      transmission: Transmission.MANUAL,
      fuel: FuelType.PETROL,
      seats: 5,
      bags: 1,
      minAge: 21,
      daily: 125000,
      category: "ekonomik",
      features: ["Kompakt", "Kolay park", "Düşük tüketim"],
      tagline: {
        tr: "Şehir içi manevra kolaylığı.",
        en: "Easy parking and city driving.",
        de: "Wendig und einfach in der Stadt.",
      },
    },
  ];

  for (const vehicle of vehicles) {
    const created = await prisma.vehicle.create({
      data: {
        slug: vehicle.slug,
        brand: vehicle.brand,
        model: vehicle.model,
        year: vehicle.year,
        transmission: vehicle.transmission,
        fuel: vehicle.fuel,
        seats: vehicle.seats,
        bags: vehicle.bags,
        minAge: vehicle.minAge,
        dailyRateKurus: vehicle.daily,
        depositKurus: vehicle.daily * 3,
        categoryId: cat[vehicle.category].id,
        featuresJson: JSON.stringify(vehicle.features),
        translations: {
          create: [
            { locale: "tr", tagline: vehicle.tagline.tr, description: vehicle.tagline.tr },
            { locale: "en", tagline: vehicle.tagline.en, description: vehicle.tagline.en },
            { locale: "de", tagline: vehicle.tagline.de, description: vehicle.tagline.de },
          ],
        },
      },
    });
    await prisma.seasonalPrice.create({
      data: {
        vehicleId: created.id,
        startsOn: new Date("2026-06-01"),
        endsOn: new Date("2026-09-15"),
        dailyRateKurus: Math.round(vehicle.daily * 1.15),
      },
    });
  }

  const extras = [
    {
      slug: "full-kasko",
      daily: 25000,
      one: 0,
      names: {
        tr: ["Süper kasko", "Muafiyetsiz tam koruma"],
        en: ["Super cover", "Zero-excess full protection"],
        de: ["Vollkasko Plus", "Vollschutz ohne Selbstbeteiligung"],
      },
    },
    {
      slug: "ek-surucu",
      daily: 15000,
      one: 0,
      names: {
        tr: ["Ek sürücü", "İkinci sürücü kaydı"],
        en: ["Additional driver", "Register a second driver"],
        de: ["Zusatzfahrer", "Zweiten Fahrer eintragen"],
      },
    },
    {
      slug: "navigasyon",
      daily: 10000,
      one: 0,
      names: {
        tr: ["Navigasyon", "GPS cihazı"],
        en: ["Navigation", "GPS device"],
        de: ["Navigation", "GPS-Gerät"],
      },
    },
    {
      slug: "cocuk-koltugu",
      daily: 8000,
      one: 0,
      names: {
        tr: ["Çocuk koltuğu", "ECE standartlarında"],
        en: ["Child seat", "ECE-standard seat"],
        de: ["Kindersitz", "ECE-Norm"],
      },
    },
    {
      slug: "wifi",
      daily: 12000,
      one: 0,
      names: {
        tr: ["Araç Wi-Fi", "Sınırsız yurt içi internet"],
        en: ["Car Wi-Fi", "Unlimited domestic data"],
        de: ["WLAN im Auto", "Unbegrenzte Inlandsdaten"],
      },
    },
  ];
  for (const extra of extras) {
    await prisma.extra.create({
      data: {
        slug: extra.slug,
        dailyRateKurus: extra.daily,
        oneTimeKurus: extra.one,
        translations: {
          create: [
            { locale: "tr", name: extra.names.tr[0], description: extra.names.tr[1] },
            { locale: "en", name: extra.names.en[0], description: extra.names.en[1] },
            { locale: "de", name: extra.names.de[0], description: extra.names.de[1] },
          ],
        },
      },
    });
  }

  await prisma.campaign.create({
    data: {
      slug: "erken-rezervasyon",
      code: "ERKEN20",
      percentOff: 20,
      highlight: true,
      startsOn: new Date("2026-01-01"),
      endsOn: new Date("2026-12-31"),
      translations: {
        create: [
          {
            locale: "tr",
            title: "Erken Rezervasyonda %20’ye Varan İndirim",
            summary: "Seçili rezervasyonlarda geçerlidir.",
            body: "30 gün ve daha erken yapılan rezervasyonlarda filomuzun büyük bölümünde %20’ye varan indirim.",
          },
          {
            locale: "en",
            title: "Up to 20% off early booking",
            summary: "Valid on selected reservations.",
            body: "Book 30 days ahead and save up to 20% across most of the fleet.",
          },
          {
            locale: "de",
            title: "Bis zu 20% bei Frühbuchung",
            summary: "Gültig für ausgewählte Reservierungen.",
            body: "Bei Buchung 30 Tage im Voraus sparen Sie bis zu 20%.",
          },
        ],
      },
    },
  });
  await prisma.campaign.create({
    data: {
      slug: "ilk-kiralama",
      code: "HOSGELDIN",
      amountOffKurus: 200000,
      translations: {
        create: [
          {
            locale: "tr",
            title: "İlk Araç Kiralamaya Özel 2.000 TL’ye Varan İndirim",
            summary: "İlk kez araç kiralayanlara özel fırsat.",
            body: "Yeni üyelere tüm indirimlere ek 2.000 TL’ye varan avantaj.",
          },
          {
            locale: "en",
            title: "Up to 2,000 TL off your first rental",
            summary: "A welcome offer for first-time renters.",
            body: "New members can stack up to 2,000 TL extra savings.",
          },
          {
            locale: "de",
            title: "Bis zu 2.000 TL für die erste Miete",
            summary: "Willkommensangebot für Neukunden.",
            body: "Neukunden sparen zusätzlich bis zu 2.000 TL.",
          },
        ],
      },
    },
  });

  const pages = [
    {
      slug: "hakkimizda",
      tr: ["Hakkımızda", "Rentcar Premium, Türkiye’nin önde gelen havalimanı ve şehir ofislerinde bakımlı filo ile hizmet verir. Güvenli ödeme, şeffaf sözleşme ve 7/24 yol yardım standartlarımızdandır."],
      en: ["About us", "Rentcar Premium serves Turkey’s major airports and city offices with a maintained fleet, transparent contracts and 24/7 roadside assistance."],
      de: ["Über uns", "Rentcar Premium ist an den wichtigsten Flughäfen und Stadtbüros der Türkei mit gepflegter Flotte im Einsatz."],
    },
    {
      slug: "kiralama-kosullari",
      tr: ["Kiralama Koşulları", "Sürücü geçerli ehliyet, kimlik ve adına kayıtlı kredi kartı bulundurmalıdır. Minimum yaş araç grubuna göre 21–28’dir. Yakıt politikası: aldığınız seviye ile iade."],
      en: ["Rental terms", "A valid licence, ID and a credit card in the driver’s name are required. Minimum age is 21–28 depending on the group. Fuel policy is like-for-like."],
      de: ["Mietbedingungen", "Gültiger Führerschein, Ausweis und Kreditkarte auf den Fahrer sind erforderlich. Mindestalter 21–28 je nach Fahrzeuggruppe."],
    },
    {
      slug: "gizlilik-politikasi",
      tr: ["Gizlilik Politikası", "Kişisel verileriniz yalnızca rezervasyon, fatura ve yasal yükümlülükler için işlenir. Üçüncü kişilerle pazarlama amacıyla paylaşılmaz."],
      en: ["Privacy policy", "Personal data is processed only for booking, invoicing and legal duties."],
      de: ["Datenschutz", "Personenbezogene Daten werden nur für Buchung, Abrechnung und gesetzliche Pflichten verarbeitet."],
    },
    {
      slug: "kvkk",
      tr: ["KVKK Aydınlatma Metni", "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu Rentcar Premium’dur. Haklarınız için info@rentcarpremium.com adresine başvurabilirsiniz."],
      en: ["KVKK notice", "Under Turkey’s KVKK (Law 6698) Rentcar Premium is the data controller. Contact info@rentcarpremium.com to exercise your rights."],
      de: ["KVKK-Hinweis", "Gemäß KVKK (Gesetz 6698) ist Rentcar Premium Verantwortlicher. Rechte können per E-Mail geltend gemacht werden."],
    },
    {
      slug: "cerez-politikasi",
      tr: ["Çerez Politikası", "Oturum, dil tercihi ve güvenlik çerezleri zorunludur. Analitik çerezler onayınıza bağlıdır."],
      en: ["Cookie policy", "Session, locale and security cookies are required. Analytics cookies depend on your consent."],
      de: ["Cookie-Richtlinie", "Sitzungs-, Sprach- und Sicherheitscookies sind erforderlich."],
    },
  ];
  for (const page of pages) {
    await prisma.page.create({
      data: {
        slug: page.slug,
        translations: {
          create: [
            { locale: "tr", title: page.tr[0], body: page.tr[1] },
            { locale: "en", title: page.en[0], body: page.en[1] },
            { locale: "de", title: page.de[0], body: page.de[1] },
          ],
        },
      },
    });
  }

  const faqs = [
    {
      tr: ["Araç teslim alırken nelere dikkat etmeliyim?", "Tüm çizik, ezik ve lastik durumunu kontrol edin, fotoğraf çekin ve tutanağa işletin. Yakıt seviyesini not edin."],
      en: ["What should I check at pick-up?", "Inspect scratches, dents and tyres, take photos and record them on the handover form. Note the fuel level."],
      de: ["Worauf achte ich bei der Übergabe?", "Kratzer, Dellen und Reifen prüfen, fotografieren und im Protokoll vermerken. Kraftstoffstand notieren."],
    },
    {
      tr: ["Aracı nereden teslim alıp teslim edebilirim?", "Havalimanı, şehir içi ofisler ve anlaşmalı noktalardan teslim alabilir ve iade edebilirsiniz. Tek yön kiralama ek ücrete tabidir."],
      en: ["Where can I pick up and drop off?", "Airports, city offices and partner points. One-way rentals have an extra fee."],
      de: ["Wo kann ich abholen und zurückgeben?", "Flughäfen, Stadtbüros und Partnerstationen. One-Way ist aufpreispflichtig."],
    },
    {
      tr: ["Yurtdışına araç çıkışı yapabilir miyim?", "Önceden yazılı onay ve ek sigorta ile mümkündür."],
      en: ["Can I take the car abroad?", "Yes, with prior written approval and extra insurance."],
      de: ["Darf ich ins Ausland fahren?", "Ja, mit vorheriger schriftlicher Freigabe und Zusatzversicherung."],
    },
    {
      tr: ["Kiralama için gerekli belgeler nelerdir?", "Geçerli ehliyet, kimlik ve sürücü adına kredi kartı gerekir."],
      en: ["Which documents are required?", "A valid driving licence, ID and a credit card in the driver’s name."],
      de: ["Welche Dokumente brauche ich?", "Gültiger Führerschein, Ausweis und Kreditkarte auf den Fahrer."],
    },
    {
      tr: ["Yakıt politikamız nedir?", "Araç teslim aldığınız yakıt seviyesiyle iade edilir."],
      en: ["What is the fuel policy?", "Return the car with the same fuel level you received."],
      de: ["Wie ist die Kraftstoffregelung?", "Rückgabe mit demselben Kraftstoffstand."],
    },
    {
      tr: ["Ehliyet için minimum yaş sınırı nedir?", "Araç grubuna göre 21–28 yaş arasında değişir."],
      en: ["What is the minimum age?", "It ranges from 21 to 28 depending on the car group."],
      de: ["Wie hoch ist das Mindestalter?", "Je nach Fahrzeuggruppe 21–28 Jahre."],
    },
  ];
  for (const [index, faq] of faqs.entries()) {
    await prisma.faq.create({
      data: {
        sortOrder: index + 1,
        translations: {
          create: [
            { locale: "tr", question: faq.tr[0], answer: faq.tr[1] },
            { locale: "en", question: faq.en[0], answer: faq.en[1] },
            { locale: "de", question: faq.de[0], answer: faq.de[1] },
          ],
        },
      },
    });
  }

  const inApp = await prisma.notificationChannel.create({
    data: { type: ChannelType.IN_APP, name: "Yönetim paneli bildirimi", enabled: true, config: "{}" },
  });
  const email = await prisma.notificationChannel.create({
    data: {
      type: ChannelType.EMAIL,
      name: "E-posta (kayıt defteri)",
      enabled: true,
      config: JSON.stringify({ mode: "log", from: "Rentcar Premium <noreply@localhost>" }),
    },
  });
  const sms = await prisma.notificationChannel.create({
    data: {
      type: ChannelType.SMS,
      name: "SMS (kayıt defteri)",
      enabled: false,
      config: JSON.stringify({ provider: "netgsm", mode: "log" }),
    },
  });
  await prisma.notificationChannel.create({
    data: {
      type: ChannelType.WEBHOOK,
      name: "Slack / özel webhook",
      enabled: false,
      config: JSON.stringify({ url: "https://example.com/webhooks/rentcar", headers: { "x-rentcar": "demo" } }),
    },
  });

  const events: { event: NotificationEvent; tr: [string, string]; en: [string, string] }[] = [
    {
      event: "RESERVATION_CREATED",
      tr: ["Yeni rezervasyon {{ code }}", "Merhaba {{ name }}, {{ vehicle }} için rezervasyonunuz alındı. Kod: {{ code }}"],
      en: ["New reservation {{ code }}", "Hello {{ name }}, we received your booking for {{ vehicle }}. Code: {{ code }}"],
    },
    {
      event: "RESERVATION_CONFIRMED",
      tr: ["Rezervasyon onaylandı {{ code }}", "{{ code }} kodlu rezervasyonunuz onaylandı. İyi yolculuklar."],
      en: ["Reservation confirmed {{ code }}", "Reservation {{ code }} is confirmed. Have a great trip."],
    },
    {
      event: "RESERVATION_CANCELLED",
      tr: ["Rezervasyon iptal {{ code }}", "{{ code }} rezervasyonu iptal edildi."],
      en: ["Reservation cancelled {{ code }}", "Reservation {{ code }} was cancelled."],
    },
    {
      event: "RESERVATION_STATUS_CHANGED",
      tr: ["Rezervasyon durumu güncellendi", "{{ code }} yeni durum: {{ status }}"],
      en: ["Reservation status updated", "{{ code }} is now {{ status }}"],
    },
    {
      event: "CONTACT_SUBMITTED",
      tr: ["Yeni iletişim formu", "{{ name }} bir mesaj gönderdi."],
      en: ["New contact form", "{{ name }} sent a message."],
    },
    {
      event: "CAMPAIGN_PUBLISHED",
      tr: ["Yeni kampanya", "{{ title }}"],
      en: ["New campaign", "{{ title }}"],
    },
    {
      event: "RETURN_DUE",
      tr: ["İade yaklaşıyor {{ code }}", "{{ vehicle }} iade tarihi yaklaşıyor."],
      en: ["Return due {{ code }}", "{{ vehicle }} is due back soon."],
    },
    {
      event: "NEWSLETTER_SUBSCRIBED",
      tr: ["Yeni bülten kaydı", "{{ email }} bültene katıldı."],
      en: ["Newsletter signup", "{{ email }} joined the newsletter."],
    },
  ];

  for (const item of events) {
    for (const type of [ChannelType.IN_APP, ChannelType.EMAIL, ChannelType.SMS] as const) {
      await prisma.notificationTemplate.createMany({
        data: [
          { event: item.event, locale: "tr", channelType: type, subject: item.tr[0], body: item.tr[1] },
          { event: item.event, locale: "en", channelType: type, subject: item.en[0], body: item.en[1] },
          { event: item.event, locale: "de", channelType: type, subject: item.en[0], body: item.en[1] },
        ],
      });
    }
  }

  await prisma.notificationRule.create({
    data: {
      name: "Rezervasyon oluşunca müşteri + operasyon",
      event: "RESERVATION_CREATED",
      recipient: "BOTH",
      channelIds: JSON.stringify([inApp.id, email.id]),
    },
  });
  await prisma.notificationRule.create({
    data: {
      name: "Rezervasyon onayında müşteri e-posta",
      event: "RESERVATION_CONFIRMED",
      recipient: "CUSTOMER",
      channelIds: JSON.stringify([email.id, inApp.id]),
    },
  });
  await prisma.notificationRule.create({
    data: {
      name: "İletişim formu operasyona",
      event: "CONTACT_SUBMITTED",
      recipient: "ADMIN",
      channelIds: JSON.stringify([inApp.id, email.id]),
    },
  });
  await prisma.notificationRule.create({
    data: {
      name: "İptal bildirimi",
      event: "RESERVATION_CANCELLED",
      recipient: "BOTH",
      channelIds: JSON.stringify([inApp.id, email.id, sms.id]),
    },
  });

  const audi = await prisma.vehicle.findUniqueOrThrow({ where: { slug: "audi-a4" } });
  await prisma.reservation.create({
    data: {
      code: "RCP-DEMO01",
      userId: customer.id,
      guestName: customer.name,
      guestEmail: customer.email,
      guestPhone: customer.phone ?? "",
      vehicleId: audi.id,
      pickupLocationId: locations[0].id,
      dropoffLocationId: locations[0].id,
      pickupAt: new Date("2026-09-10T10:00:00Z"),
      dropoffAt: new Date("2026-09-14T10:00:00Z"),
      status: "CONFIRMED",
      dailyRateKurus: audi.dailyRateKurus,
      days: 4,
      totalKurus: audi.dailyRateKurus * 4,
    },
  });

  await prisma.notification.create({
    data: {
      userId: admin.id,
      event: "RESERVATION_CREATED",
      title: "Yeni rezervasyon RCP-DEMO01",
      body: "Ayşe Yılmaz · Audi A4",
      payload: JSON.stringify({ code: "RCP-DEMO01" }),
    },
  });

  console.log("Seed complete.");
  console.log("Admin: admin@rentcar.local / RentcarAdmin!23");
  console.log("Staff: staff@rentcar.local / RentcarStaff!23");
  console.log("Customer: musteri@rentcar.local / Musteri123!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
