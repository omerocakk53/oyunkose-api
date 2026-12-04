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

const games = [
  {
    slug: "xox",
    title: "XOX",
    tagline: "Klasik üç taş oyunu, sıra tabanlı",
    description:
      "Üç taş oyununun sade bir sürümü. Bilgisayara karşı oynuyorsun; üç kareyi aynı hizaya getiren turu kazanır.",
    howToPlay:
      "Boş bir kareye tıkla ve X koy. Bilgisayar O koyar. Yatay, dikey veya çapraz üç kareyi ilk tamamlayan turu alır.",
    tips:
      "Merkez karesi en güçlü hamledir. Rakibin iki kareyi tamamlamasına izin vermeden köşeleri kontrol et.",
    embedPath: "/games/xox/index.html",
    icon: "Grid3x3",
    difficulty: "kolay",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["klasik", "zeka"],
  },
  {
    slug: "hafiza",
    title: "Hafıza Kartları",
    tagline: "Eşleri bul, hamle sayısını düşür",
    description:
      "On altı karttan oluşan tahtada aynı simgeleri eşleştir. Amaç en az hamleyle tüm çiftleri açmak.",
    howToPlay:
      "Bir karta tıkla, ardından ikinci kartı aç. Aynı simge ise çift kapanır; farklıysa kartlar geri döner.",
    tips:
      "İlk turda açtığın kartların yerini not et. Köşeleri ve kenarları önce taramak ezberi kolaylaştırır.",
    embedPath: "/games/hafiza/index.html",
    icon: "Layers",
    difficulty: "kolay",
    orientation: "portrait",
    featured: true,
    published: true,
    categorySlugs: ["zeka", "bulmaca"],
  },
  {
    slug: "yilan",
    title: "Yılan",
    tagline: "Büyü, yem topla, kendine çarpma",
    description:
      "Yılanı yön tuşlarıyla hareket ettir, kırmızı yemi topla ve duvarlara ya da kendine çarpmadan büyü.",
    howToPlay:
      "Ok tuşlarını veya ekrandaki yön düğmelerini kullan. Her yem yılanı büyütür ve hızı artırır.",
    tips:
      "Yemi alırken dönüş yönünü önceden planla. Hız arttıkça kısa ve güvenli rotalar daha değerli olur.",
    embedPath: "/games/yilan/index.html",
    icon: "Route",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["arcade", "klasik"],
  },
  {
    slug: "2048-lite",
    title: "2048 Lite",
    tagline: "Birleştir, büyüt, 2048'e ulaş",
    description:
      "Dört çarpı dört tahtada aynı sayıları birleştirerek daha büyük sayılar üret. Hedef 2048 karesi.",
    howToPlay:
      "Ok tuşlarıyla veya kaydırarak tüm tahtayı hareket ettir. Aynı sayılar birleşir ve toplamları yazılır.",
    tips:
      "Büyük sayıyı bir köşede tut. Yeni kareler geldikçe tahtayı mümkün olduğunca sıralı bırak.",
    embedPath: "/games/2048-lite/index.html",
    icon: "Grid2x2",
    difficulty: "orta",
    orientation: "portrait",
    featured: true,
    published: true,
    categorySlugs: ["zeka", "bulmaca"],
  },
  {
    slug: "refleks",
    title: "Refleks Testi",
    tagline: "Yeşili yakala, süreyi düşür",
    description:
      "Beş turda ekranın yeşile dönmesini bekle ve olabildiğince hızlı tıkla. Sonuç milisaniye cinsinden ölçülür.",
    howToPlay:
      "Alana tıkla ve bekle. Ekran yeşile döndüğünde hemen tıkla. Erken tıklarsan tur sayılmaz.",
    tips:
      "Sabit bir noktaya odaklan ve tıklama parmağını hazır tut. İlk turdaki gecikme alışmayla azalır.",
    embedPath: "/games/refleks/index.html",
    icon: "Zap",
    difficulty: "kolay",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["hiz", "arcade"],
  },
  {
    slug: "tas-kagit-makas",
    title: "Taş Kağıt Makas",
    tagline: "İlk üç turu kazanan maçı alır",
    description:
      "Bilgisayara karşı klasik taş kağıt makas. Üç tur kazanan maçı alır; her turda seçimini yap.",
    howToPlay:
      "Taş, kağıt veya makas düğmelerinden birine tıkla. Taş makası, makas kağıdı, kağıt taşı yener.",
    tips:
      "Rakibin önceki seçimlerini izle. Çok tekrar eden bir seçime karşı onu yenen hamleyi dene.",
    embedPath: "/games/tas-kagit-makas/index.html",
    icon: "Hand",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["klasik", "strateji"],
  },
  {
    slug: "pong",
    title: "Pong",
    tagline: "Raketi kontrol et, topu kaçırma",
    description:
      "İki raket ve tek top. Bilgisayarın raketine karşı oynuyorsun; topu kaçıran puan kaybeder.",
    howToPlay:
      "Fareyi veya parmağını ekranda hareket ettir. Raket topu karşılamak için hizalanır.",
    tips:
      "Topun geldiği yönü değil, gideceği yönü takip et. Raketi merkeze yakın tutmak dönüşleri kolaylaştırır.",
    embedPath: "/games/pong/index.html",
    icon: "Circle",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "klasik"],
  },
  {
    slug: "breakout",
    title: "Breakout",
    tagline: "Tuğlaları kır, topu canlı tut",
    description:
      "Alt raketle topu sektir, üstteki tuğlaları temizle. Top düşerse can azalır.",
    howToPlay:
      "Fareyi veya parmağını hareket ettirerek raketi kontrol et. Top raketten seker ve tuğlaları kırar.",
    tips:
      "Topun açısını raketin kenarıyla değiştir. Son tuğlalar için dar açı yerine düz sektirmeyi dene.",
    embedPath: "/games/breakout/index.html",
    icon: "Blocks",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "simon",
    title: "Simon",
    tagline: "Renk dizisini hatırla ve tekrarla",
    description:
      "Dört renkli düğme sırayla yanar. Diziyi doğru sırayla tekrarla; her turda dizi bir adım uzar.",
    howToPlay:
      "Diziyi izle. Sıra bitince aynı renklere aynı sırayla tıkla. Hatalı tıklama oyunu bitirir.",
    tips:
      "Renkleri tek tek değil, küçük gruplar halinde ezberle. Ritmi takip etmek uzun dizilerde yardımcı olur.",
    embedPath: "/games/simon/index.html",
    icon: "Palette",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    categorySlugs: ["zeka", "hiz"],
  },
  {
    slug: "mayin",
    title: "Mayın Tarlası",
    tagline: "Mayınları işaretle, güvenli kareleri aç",
    description:
      "Dokuz çarpı dokuz tahtada mayınları bul. Açtığın karelerdeki sayılar komşu mayın sayısını gösterir.",
    howToPlay:
      "Bir kareye tıkla ve aç. Mayın olduğunu düşündüğün kareye sağ tıkla veya uzun bas ve işaretle.",
    tips:
      "İlk hamleyi kenardan yap. Bir sayı kadar komşu işaretlediysen kalan komşuları güvenle açabilirsin.",
    embedPath: "/games/mayin/index.html",
    icon: "Bomb",
    difficulty: "zor",
    orientation: "portrait",
    featured: true,
    published: true,
    categorySlugs: ["zeka", "bulmaca"],
  },
  {
    slug: "kaydirma",
    title: "Kaydırma Bulmacası",
    tagline: "Karışık kareleri sıraya diz",
    description:
      "Boş kareyi kullanarak numaralı kareleri kaydır ve tahtayı birden on beşe kadar sırala.",
    howToPlay:
      "Boş karenin yanındaki bir kareye tıkla veya ok tuşlarıyla kaydır. Tüm sayıları doğru sıraya getir.",
    tips:
      "Son satırı en son çöz. Üst iki satırı tamamladıktan sonra alt satırı birlikte hareket ettir.",
    embedPath: "/games/kaydirma/index.html",
    icon: "Move",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    categorySlugs: ["zeka", "bulmaca"],
  },
  {
    slug: "matematik",
    title: "Matematik Sprint",
    tagline: "60 saniyede en çok doğru cevabı ver",
    description:
      "Toplama, çıkarma ve çarpma sorularını hızlı yanıtla. Süre bitene kadar doğru sayını artır.",
    howToPlay:
      "Ekrandaki işlemin sonucunu dört seçenekten birine tıkla. Doğru cevap puan kazandırır, yanlış cevap süre kaybettirir.",
    tips:
      "Önce kolay işlemleri seç, zor olanları sona bırak. Yanlış cevap vermek yerine emin olduğun seçeneği işaretle.",
    embedPath: "/games/matematik/index.html",
    icon: "Sigma",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["zeka", "hiz"],
  },
  {
    slug: "blok-dusurme",
    title: "Blok Düşürme",
    tagline: "Blokları döndür, satırları tamamla",
    description:
      "Farklı şekillerdeki blokları düşürerek yatay satırları tamamla. Her temizlenen satır skoru artırır ve düşme hızı yükselir.",
    howToPlay:
      "Ok tuşlarıyla veya ekrandaki düğmelerle blokları sağa sola kaydır, yukarı tuşuyla döndür. Satırı tamamladığında satır temizlenir.",
    tips:
      "Tahta yükselmeden düz bir zemin bırak. Uzun parçayı dikey kullanmak için boşluk planla; tek karelik boşlukları erken kapat.",
    embedPath: "/games/blok-dusurme/index.html",
    icon: "Blocks",
    difficulty: "orta",
    orientation: "portrait",
    featured: true,
    published: true,
    categorySlugs: ["arcade", "klasik"],
  },
  {
    slug: "mini-platform",
    title: "Mini Platform",
    tagline: "Altınları topla, canavarları temizle",
    description:
      "Küçük bir platform bölümünde altınları topla ve canavarların üstüne atla. Üç canın var; tüm hedefleri temizlersen bölüm biter.",
    howToPlay:
      "Sol ve sağ tuşlarıyla hareket et, boşluk tuşuyla zıpla. Canavarların üstüne inerek onları etkisiz hale getir, altınları topla.",
    tips:
      "Zıplarken yönünü havada değiştirebilirsin. Canavara yandan değil, üstten inmeye dikkat et; zamanı verimli kullan.",
    embedPath: "/games/mini-platform/index.html",
    icon: "Footprints",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "klasik"],
  },
  {
    slug: "satranc",
    title: "Satranç",
    tagline: "Beyaz taşlarla bilgisayara karşı oyna",
    description:
      "Klasik satranç kurallarıyla bilgisayara karşı oyna. Taşları sürükle veya hamle listesini kullan; şah mat yaparsan 1000 puan kazanırsın.",
    howToPlay:
      "Beyaz taşlar sende. Bir taşı sürükleyip geçerli kareye bırak veya sağdaki hamle listesinden seç. Rakip bilgisayar siyah taşları oynar.",
    tips:
      "Merkezi kontrol et ve şahını erken koru. Taş değişimlerinde maddi dengeyi koru; mat arayışı için ağır taşları koordine et.",
    embedPath: "/games/satranc/index.html",
    icon: "Crown",
    difficulty: "zor",
    orientation: "portrait",
    featured: true,
    published: true,
    categorySlugs: ["strateji", "zeka"],
  },
  {
    slug: "dortlu",
    title: "Dörtlü",
    tagline: "Dört taşı yatay, dikey veya çapraz birleştir",
    description:
      "Yedi sütunlu tahtaya sırayla taş bırak. Yatay, dikey veya çapraz dört taşı ilk birleştiren oyunu kazanır.",
    howToPlay:
      "Bir sütuna tıkla veya 1-7 tuşlarıyla taş bırak. Bilgisayara karşı ya da aynı cihazda iki oyuncu olarak oynayabilirsin.",
    tips:
      "Rakibin üçlü kurmasını engelle. Alt sıraları kontrol etmek, çapraz tehditler için alan açar.",
    embedPath: "/games/dortlu/index.html",
    icon: "CircleDot",
    difficulty: "orta",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["klasik", "strateji"],
  },
  {
    slug: "gok-tasi",
    title: "Gök Taşı",
    tagline: "Gemini sürükle, gök taşlarını parçala",
    description:
      "Alt savunma hattını gök taşlarından koru. Gemini sağa sola sürükle; ateş otomatik, dalgalar hızlanarak gelir.",
    howToPlay:
      "Gemini fareyle, parmağınla veya ok tuşlarıyla hareket ettir. Ateş otomatik. Gök taşı alt hattı geçerse can kaybedersin.",
    tips:
      "Aynı hizadaki taşları vurmak için sabit kal. Can kaybetmemek için ekranın altında değil, biraz yukarıda konumlan.",
    embedPath: "/games/gok-tasi/index.html",
    icon: "Orbit",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "kule",
    title: "Kule",
    tagline: "Kayan bloğu tam üstüne bırak",
    description:
      "Kayan bloğu alttaki kulenin üstüne bırak. Taşan kısım kesilir; blok tam oturursa bonus kazanır, boşluğa düşerse oyun biter.",
    howToPlay:
      "Boşluk tuşuna bas, ekrana dokun veya tıkla. Blok kulenin üstüne denk geldiğinde bırakılır ve kule yükselir.",
    tips:
      "Blok hızlandıkça merkeze odaklan. Mükemmel oturma bonusu için kesilen kenarları değil, bloğun merkezini takip et.",
    embedPath: "/games/kule/index.html",
    icon: "TowerControl",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "zip",
    title: "Zıp",
    tagline: "Küpü zıplat, sütunların arasından geç",
    description:
      "Küpü zıplatarak sütunların arasından geçir. Boşluğa düşmeden ilerle; her geçişte tempo biraz daha artar.",
    howToPlay:
      "Boşluk tuşuna bas, ekrana dokun veya tıkla. Küp zıplar. Sütunlara çarpmadan boşluklardan geçmeye çalış.",
    tips:
      "Zıplama anını boşluğun ortasına denk getir. Kısa ve sabit ritim, panik zıplamalarından daha güvenlidir.",
    embedPath: "/games/zip/index.html",
    icon: "ArrowUpFromLine",
    difficulty: "orta",
    orientation: "portrait",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "meyve-sepeti",
    title: "Meyve Sepeti",
    tagline: "Meyveleri topla, bombalardan kaç",
    description:
      "Sepeti sağa sola sürükle, düşen meyveleri topla. Bombalar can götürür; üç canın var.",
    howToPlay:
      "Sepeti fareyle, parmağınla veya ok tuşlarıyla hareket ettir. Meyveler +10 puan, bombalar bir can götürür.",
    tips:
      "Sepeti ekranın altında tut ve geniş hareketlerden kaçın. Bombaların gölgesine bakarak yönünü erken belirle.",
    embedPath: "/games/meyve-sepeti/index.html",
    icon: "Apple",
    difficulty: "kolay",
    orientation: "landscape",
    featured: false,
    published: true,
    categorySlugs: ["arcade", "hiz"],
  },
  {
    slug: "zombi-surusu",
    title: "Zombi Sürüşü",
    tagline: "Aracını güçlendir, zombi sürüsünü ez, tahliyeye ulaş",
    description:
      "Yakıtın bitmeden zombi dolu yollardan geç. Kasada biriken parayla motoru, zırhı ve silahı yükselt; 8 bölümde tahliye noktasına ulaş. Fizik tabanlı araç kontrolü ve skor odaklı koşular.",
    howToPlay:
      "Gaz için sağ ok veya D, fren için sol ok veya A. Havadayken yön tuşlarıyla aracı dengede tut. Boşluk ile tavan silahını ateşle, Shift ile nitro kullan. Koşu sonunda mesafen skor olarak gönderilir.",
    tips:
      "Yakıtı yönet; gereksiz hızlanma tüketimi artırır. Zombi sürüsünü yüksek hızda ezmek daha fazla para getirir. Garajda önce motor ve yakıt deposunu yükseltmek ilk bölümlerde en hızlı ilerlemeyi sağlar.",
    embedPath: "/games/zombi-surusu/index.html",
    icon: "Truck",
    difficulty: "orta",
    orientation: "landscape",
    featured: true,
    published: true,
    categorySlugs: ["arcade", "hiz"],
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

  const playerNames = ["Deniz", "Ece", "Mert", "Ada", "Kaan", "Zeynep", "Ege", "Selin"];
  const seededGames = await prisma.game.findMany({ select: { id: true, slug: true } });

  await prisma.score.deleteMany({
    where: { sessionId: { startsWith: "seed-" } },
  });

  for (const game of seededGames) {
    const rows = playerNames.map((playerName, index) => ({
      gameId: game.id,
      value: 40 + ((index * 37 + game.slug.length * 13) % 460),
      playerName,
      sessionId: `seed-${game.slug}-${index}`,
      country: ["TR", "DE", "NL", "US"][index % 4],
      createdAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000),
    }));
    await prisma.score.createMany({ data: rows });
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
