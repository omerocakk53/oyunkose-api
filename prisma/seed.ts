import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  {
    slug: "klasik",
    name: "Klasik",
    description: "Herkesin bildiği, sade ve hızlı başlayan oyunlar.",
    icon: "Gamepad2",
    order: 1,
  },
  {
    slug: "arcade",
    name: "Arcade",
    description: "Skor odaklı, kısa turlu, refleks isteyen oyunlar.",
    icon: "Gauge",
    order: 2,
  },
  {
    slug: "zeka",
    name: "Zeka",
    description: "Planlama, hafıza ve mantık gerektiren oyunlar.",
    icon: "Brain",
    order: 3,
  },
  {
    slug: "hiz",
    name: "Hız",
    description: "Zaman baskısı altında hızlı karar verme.",
    icon: "Zap",
    order: 4,
  },
  {
    slug: "bulmaca",
    name: "Bulmaca",
    description: "Eşleştirme, sıralama ve çözüm odaklı oyunlar.",
    icon: "Puzzle",
    order: 5,
  },
  {
    slug: "strateji",
    name: "Strateji",
    description: "Hamle seçimi ve rakibe göre karar verme.",
    icon: "Target",
    order: 6,
  },
];

const games: Array<Record<string, any>> = [
  {
    slug: "makasci",
    title: "Makasçı",
    tagline: "Ray makasını çevir, hızlanan treni kurtar",
    description:
      "Retro bir gece hattında hızlanan treni yönet. Önüne çıkan enkazdan kaçmak için makasları zamanında çevir, kömür ve altın topla, son saniye manevralarıyla kombo yap.",
    howToPlay:
      "Sol ve sağ ok tuşları veya A / D ile treni komşu raya geçir. Dokunmatikte ekranın soluna ya da sağına dokun. Engellere çarpmadan ilerle; kömür +10, altın +50 puan verir.",
    tips:
      "Altın ve kömür genelde güvenli raydadır; onları takip et. Engelin hemen önünde yaptığın manevra 'Makas' bonusu kazandırır. Kombo süresi dolmadan yeni bir toplama yap.",
    embedPath: "/games/makasci/index.html",
    icon: "Route",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "derin-maden",
    title: "Derin Maden",
    tagline: "Aşağı kaz, fenerini koru ve 144 metre derindeki ana damarı kır",
    description:
      "Fenerinin ışığında cevher damarlarını kaz, 144 metre derindeki ana damarı bul. Aynı madeni art arda topladığında damar zinciri büyür; yağ bidonları ve sandıklarla yükseltmeleri aç. Fener sönerse maden karanlığa gömülür.",
    howToPlay:
      "Ok tuşları veya W A S D ile madene doğru ilerle; dokunmatikte yön tuşlarını ya da ekranı kaydırmayı kullan. Taşa doğru basılı tutunca matkap açar. Cevherleri topla, altın ve elmaslar için derine in. Yağ bidonları feneri doldurur, sandıklar matkap ve damar bonusu verir.",
    tips:
      "Aynı cevheri art arda kazmak DAMAR zincirini ve puan çarpanını büyütür; farklı cevhere geçmeden önce çevreni tara. Fenerin azsa lav ve gaz ceplerinden uzak dur. Her 12 metrede derinlik çarpanı artar; cesur ama planlı in.",
    embedPath: "/games/derin-maden/index.html",
    icon: "Pickaxe",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["arcade", "zeka"],
  },
  {
    slug: "kup-birlestir",
    title: "Küp Birleştir",
    tagline: "Aynı sayılı küpleri buluştur, tahtayı büyüt",
    description:
      "4x4 tahtada 2'lik küplerle başla. Aynı sayıları birleştirerek 4, 8, 16… ve 2048'e ulaş. Her hamlede yeni küp gelir; tahta dolmadan en yüksek sayıyı kur.",
    howToPlay:
      "Ok tuşları veya W A S D ile tahtayı kaydır; dokunmatikte tahtayı parmağınla sürükle. Aynı sayılı iki küp birleşir ve puan kazandırır. Her hamleden sonra rastgele bir 2 veya 4 küpü belirir.",
    tips:
      "Köşeleri boş tut ve büyük küpü tek yönde biriktir. Hamle yapmadan önce kaydırmanın tüm satırı nasıl etkileyeceğini düşün. 2048'i kurmak ekstra puan getirir.",
    embedPath: "/games/kup-birlestir/index.html",
    icon: "Blocks",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["zeka", "bulmaca"],
  },
  {
    slug: "tugla-kir",
    title: "Tuğla Kır",
    tagline: "Raket sende, tuğlalar neon. Duvara çarptır, hattı temizle",
    description:
      "Neon bir duvara dizilmiş tuğlaları top ve raketle kır. Canlarını koru, güç kapsüllerini yakala, kombo yaparak yüksek skora ulaş. Her temizlenen bölüm hızı artırır.",
    howToPlay:
      "Fare veya parmakla raketi kaydır; ok tuşları ya da A / D de çalışır. Topa raketle vur, tuğlaları kır. Top düşerse bir can gider; 3 canın var. Bölümü temizleyince bir sonraki seviyeye geçersin.",
    tips:
      "Topu raketin kenarıyla değil ortasıyla karşıla; açıyı kontrol et. Güç kapsülleri geniş raket veya üç top verir. Tuğlaları seri kırınca kombo çarpanı artar.",
    embedPath: "/games/tugla-kir/index.html",
    icon: "Layers",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "devre-yilan",
    title: "Devre Yılanı",
    tagline: "Devre kartında çip topla; duvara ve kendine çarpma",
    description:
      "Devre kartındaki yılanı büyüt, çipleri topla ve kendi izinden uzak dur. Altın çipler daha çok puan verir; hızlı toplamalar kombo yapar. Her 5 çipte hız artar.",
    howToPlay:
      "Ok tuşları veya W A S D ile yılanın yönünü değiştir; dokunmatikte ekranı kaydır. Çipleri topla, duvarlara ve kendi gövdene çarpmadan ilerle. Altın çip +50, normal çip +10 puan verir.",
    tips:
      "Kuyruğunu takip ederek güvenli bir döngü kur. Kombo süresi dolmadan yeni çip topla. Hız her 5 çipte arttığı için erken oyunda alanı geniş kullan.",
    embedPath: "/games/devre-yilan/index.html",
    icon: "Orbit",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "kule-yig",
    title: "Kule Yığ",
    tagline: "Hareket eden blokları tam üst üste bırak, gökyüzüne yüksel",
    description:
      "Şehir siluetinin önünde hareket eden blokları tam üst üste bırakarak kuleyi büyüt. Her isabetli bırakış kat ekler; mükemmel hizalama kombo ve ekstra puan kazandırır. Kaçırırsan kule devrilir.",
    howToPlay:
      "Blok hareket ederken boşluk tuşuna, Enter'a veya ekrana dokunarak bırak. Blok alttaki katın üzerine ne kadar iyi oturursa o kadar yüksek puan alırsın. Tam hizalama kombo başlatır.",
    tips:
      "Bloğun hızını izle; merkeze yaklaşırken bırak. Mükemmel bırakışlar seri hâlinde kombo çarpanını büyütür. Kamera yükseldikçe ritmi korumak için erken bırakmayı dene.",
    embedPath: "/games/kule-yig/index.html",
    icon: "TowerControl",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "mayin-tarlasi",
    title: "Mayın Tarlası",
    tagline: "Tarlayı tara, mayınları işaretle, güvenli kareleri aç",
    description:
      "9x9 tarlada 10 mayın saklı. Sayıları okuyarak mayınlı kareleri işaretle, güvenli kareleri aç ve tarlayı temizle. İlk karen her zaman güvenli; hızlı bitir, yüksek puan al.",
    howToPlay:
      "Güvenli kareyi açmak için dokun veya tıkla. Mayın işaretlemek için bayrak düğmesini açıp karelere dokun; masaüstünde sağ tık da bayrak koyar. Sayılar komşu karelerdeki mayın sayısını gösterir.",
    tips:
      "Önce sıfır komşulu kareleri açarak geniş alanlar aç. Sayıları birleştirerek mayın konumlarını daralt. Bayrakları yanlış koyarsan tarla temizlenmez; emin olmadan işaretleme.",
    embedPath: "/games/mayin-tarlasi/index.html",
    icon: "Bomb",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["zeka", "klasik"],
  },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@oyunkose.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "oyunkose-dev";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { name: process.env.ADMIN_NAME ?? "OyunKöşe Admin", role: "OWNER" },
    create: {
      email: adminEmail,
      passwordHash,
      name: process.env.ADMIN_NAME ?? "OyunKöşe Admin",
      role: "OWNER",
    },
  });

  const categoryBySlug = new Map<string, string>();
  for (const category of categories) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
        icon: category.icon,
        order: category.order,
      },
      create: category,
    });
    categoryBySlug.set(row.slug, row.id);
  }

  for (const game of games) {
    const { categorySlugs, ...fields } = game;
    const categoryIds = categorySlugs
      .map((slug) => categoryBySlug.get(slug))
      .filter((id): id is string => Boolean(id));

    await prisma.game.upsert({
      where: { slug: game.slug },
      update: {
        ...fields,
        categories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({
            category: { connect: { id: categoryId } },
          })),
        },
      },
      create: {
        ...fields,
        categories: {
          create: categoryIds.map((categoryId) => ({
            category: { connect: { id: categoryId } },
          })),
        },
      },
    });
  }

  const seoPages = [
    {
      path: "/",
      title: "OyunKöşe — Tek tıkla oynanan ücretsiz oyunlar",
      description:
        "İndirme ve üyelik olmadan oynanan kısa tarayıcı oyunları. Klasik, arcade, zeka ve hız kategorilerinde ücretsiz oyunlar.",
    },
    {
      path: "/oyunlar",
      title: "Tüm oyunlar — OyunKöşe",
      description: "OyunKöşe kataloğundaki tüm ücretsiz tarayıcı oyunları.",
    },
    {
      path: "/liderlik",
      title: "Liderlik tablosu — OyunKöşe",
      description: "Oyun bazlı en yüksek skorlar ve sıralamalar.",
    },
    {
      path: "/hakkimizda",
      title: "Hakkımızda — OyunKöşe",
      description: "OyunKöşe'nin nasıl çalıştığı ve oyunların nasıl üretildiği.",
    },
    {
      path: "/gizlilik",
      title: "Gizlilik ve çerezler — OyunKöşe",
      description: "OyunKöşe gizlilik politikası, çerezler ve reklam ortakları.",
    },
    {
      path: "/iletisim",
      title: "İletişim — OyunKöşe",
      description: "OyunKöşe ile iletişim ve geri bildirim.",
    },
  ];

  for (const page of seoPages) {
    await prisma.pageSeo.upsert({
      where: { path: page.path },
      update: page,
      create: page,
    });
  }

  const adPlacements = [
    {
      key: "home_top",
      label: "Ana sayfa üst",
      provider: "ADSENSE",
      format: "display",
      enabled: false,
      notes: "İlk ekranın hemen altında, tek slot.",
    },
    {
      key: "game_below",
      label: "Oyun altı",
      provider: "ADSENSE",
      format: "display",
      enabled: false,
      notes: "Oyun çerçevesinin altında, içerikten sonra.",
    },
    {
      key: "game_sidebar",
      label: "Oyun kenarı",
      provider: "ADSENSE",
      format: "display",
      enabled: false,
      notes: "Masaüstünde oyun bilgisi altında.",
    },
    {
      key: "site_footer",
      label: "Site alt",
      provider: "ADSENSE",
      format: "display",
      enabled: false,
      notes: "Footer üstü, tek slot.",
    },
    {
      key: "h5_interstitial",
      label: "H5 oyun sonu",
      provider: "H5",
      format: "interstitial",
      enabled: false,
      notes: "Oyun turu bittiğinde, sıklık sınırıyla.",
    },
  ];

  for (const ad of adPlacements) {
    await prisma.adPlacement.upsert({
      where: { key: ad.key },
      update: ad,
      create: ad,
    });
  }

  const settings = [
    { key: "site_name", value: "OyunKöşe" },
    { key: "site_url", value: "https://oyunkose.example" },
    { key: "contact_email", value: "iletisim@oyunkose.example" },
    { key: "analytics_ga4_id", value: "" },
    { key: "adsense_client_id", value: "" },
    { key: "h5_enabled", value: "false" },
    { key: "maintenance", value: "false" },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  // Demo trafik verisi yalnızca geliştirmede eklenir; üretimde gerçek veriler korunur.
  if (process.env.NODE_ENV !== "production") {
    const today = new Date();
    for (let i = 29; i >= 0; i -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      const base = 320 + (29 - i) * 18;
      const wave = Math.round(Math.sin((29 - i) / 3) * 90);
      const pageviews = base + wave + ((29 - i) * 7) % 60;
      const users = Math.round(pageviews * 0.62);
      const sessions = Math.round(pageviews * 0.74);
      await prisma.dailyStat.upsert({
        where: { date: key },
        update: {
          pageviews,
          users,
          sessions,
          adImpressions: Math.round(pageviews * 1.4),
          adClicks: Math.round(pageviews * 0.018),
          revenue: Number((pageviews * 0.0042).toFixed(2)),
        },
        create: {
          date: key,
          pageviews,
          users,
          sessions,
          adImpressions: Math.round(pageviews * 1.4),
          adClicks: Math.round(pageviews * 0.018),
          revenue: Number((pageviews * 0.0042).toFixed(2)),
        },
      });
    }
  }

  console.log(`Seed tamam: ${games.length} oyun, ${categories.length} kategori, ${seoPages.length} SEO sayfası.`);
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
