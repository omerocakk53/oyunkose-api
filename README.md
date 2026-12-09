# OyunKöşe API

<p align="center">
  <img src="docs/banner.svg" alt="OyunKöşe API — Fastify, Prisma, JWT" width="100%" />
</p>

<p align="center">
  <a href="https://fastify.dev/"><img alt="Fastify 5" src="https://img.shields.io/badge/Fastify-5-0f0d0b?style=for-the-badge&logo=fastify&logoColor=e8a33d" /></a>
  <a href="https://www.prisma.io/"><img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-0f0d0b?style=for-the-badge&logo=prisma&logoColor=e8a33d" /></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-0f0d0b?style=for-the-badge&logo=typescript&logoColor=e8a33d" /></a>
  <a href="https://www.sqlite.org/"><img alt="SQLite / PostgreSQL" src="https://img.shields.io/badge/SQLite-dev%20%7C%20PostgreSQL-prod-0f0d0b?style=for-the-badge&logo=postgresql&logoColor=e8a33d" /></a>
</p>

OyunKöşe API; oyun kataloğu, skorlar, liderlik tabloları, SEO kayıtları, reklam yerleşimleri, trafik istatistikleri ve yönetim paneli uçlarını tek bir REST servisinde toplar.

Web uygulaması ayrı depodadır: [`oyunkose-web`](https://github.com/omerocakk53/oyunkose-web). Web, katalog uçlarını 60 saniyelik revalidation ile tüketir; API kapalıysa yerel katalog verisine düşer.

## Swagger

<p align="center">
  <img src="docs/api.png" alt="Swagger UI — OyunKöşe API" width="100%" />
</p>

API çalışırken etkileşimli dokümantasyon:

```text
http://localhost:4000/docs
```

## Yetenekler

- Oyun kataloğu: yayın durumu, öne çıkarma, kategori, zorluk, yön ve gömme yolu.
- Skor gönderimi ve oyun bazlı liderlik tablosu.
- JWT erişim + yenileme belirteçleri, rol tabanlı yönetim (`OWNER`, `EDITOR`).
- Oyun ve kategori CRUD; SEO sayfaları ve 301/302 yönlendirmeler.
- Reklam yerleşimleri: AdSense, H5 ve ev içi.
- Trafik panosu: günlük görüntüleme, oturum, reklam gösterimi, tıklama, gelir ve oyun süresi.
- Denetim kaydı: yönetim işlemlerinin kim, ne zaman, hangi kayıt üzerinde yapıldığı.
- Swagger/OpenAPI, Zod doğrulama, rate limit, Helmet ve CORS.
- SQLite ile sıfır kurulumlu yerel geliştirme; PostgreSQL'e geçiş için hazır veri modeli.

## Teknoloji

| Katman | Seçim |
| --- | --- |
| Sunucu | Fastify 5 |
| Dil | TypeScript |
| ORM | Prisma 6 |
| Veritabanı | SQLite (dev) / PostgreSQL (prod) |
| Kimlik doğrulama | `@fastify/jwt`, bcryptjs |
| Doğrulama | Zod + `fastify-type-provider-zod` |
| Dokümantasyon | `@fastify/swagger`, `@fastify/swagger-ui` |
| Güvenlik | `@fastify/helmet`, `@fastify/rate-limit`, CORS allowlist |

## Mimari

```mermaid
flowchart LR
  W[oyunkose-web] -->|REST| API[Fastify API]
  A[Yönetim paneli] -->|JWT| API
  API --> R[Rotas]
  R --> S[Servis / Prisma]
  S --> DB[(SQLite dev<br/>PostgreSQL prod)]
  R --> L[Denetim kaydı]
  API --> D[Swagger /docs]
```

### İstek akışı

```mermaid
sequenceDiagram
  participant O as Oyuncu
  participant W as Web
  participant API as API
  participant DB as Veritabanı
  O->>W: Oyunu bitirir
  W->>API: POST /api/v1/scores
  API->>API: Zod doğrulama + rate limit
  API->>DB: Skoru kaydet
  DB-->>API: Kayıt
  API-->>W: 201 Created
  W-->>O: Liderlik tablosu güncellenir
```

## Hızlı başlangıç

### Gereksinimler

- Node.js 20+
- npm 10+

### Adımlar

```bash
git clone https://github.com/omerocakk53/oyunkose-api.git
cd oyunkose-api
npm install
cp .env.example .env
npm run prisma:generate
npm run db:push
npm run seed
npm run dev
```

API `http://localhost:4000`, Swagger `http://localhost:4000/docs` adresinde açılır.

### Geliştirme hesabı

Seed aşağıdaki yönetici hesabını oluşturur:

```text
E-posta: admin@oyunkose.local
Şifre:   oyunkose-dev
```

> Bu bilgiler yalnızca yerel geliştirme içindir. Üretimde `ADMIN_EMAIL`, `ADMIN_PASSWORD` ve `JWT_SECRET` değerlerini mutlaka değiştirin.

## Ortam değişkenleri

| Değişken | Varsayılan | Açıklama |
| --- | --- | --- |
| `NODE_ENV` | `development` | Çalışma ortamı |
| `HOST` | `0.0.0.0` | Dinlenecek adres |
| `PORT` | `4000` | API portu |
| `CORS_ORIGIN` | `http://localhost:3000` | İzin verilen web origin'i |
| `JWT_SECRET` | `change-me-in-production-please` | JWT imza anahtarı |
| `DATABASE_URL` | `file:./dev.db` | Prisma bağlantı adresi |
| `ADMIN_EMAIL` | `admin@oyunkose.local` | Seed yönetici e-postası |
| `ADMIN_PASSWORD` | `oyunkose-dev` | Seed yönetici şifresi |
| `ADMIN_NAME` | `OyunKöşe Admin` | Seed yönetici adı |

## API yüzeyi

Tüm uçlar `/api/v1` önekiyle çalışır.

### Herkese açık

| Yöntem | Yol | Açıklama |
| --- | --- | --- |
| `GET` | `/games` | Oyunları listele, ara ve filtrele |
| `GET` | `/games/:slug` | Oyun detayı |
| `POST` | `/games/:slug/play` | Oynanma sayacını artır |
| `GET` | `/categories` | Kategorileri listele |
| `GET` | `/ads` | Etkin reklam yerleşimlerini getir |
| `GET` | `/seo` | Sayfa meta kayıtları ve yönlendirmeler |
| `GET` | `/settings` | Herkese açık site ayarları |
| `POST` | `/scores` | Skor gönder |
| `GET` | `/leaderboard` | Liderlik tablosu |

### Kimlik doğrulama

| Yöntem | Yol | Açıklama |
| --- | --- | --- |
| `POST` | `/auth/login` | E-posta/şifre ile giriş |
| `POST` | `/auth/refresh` | Yenileme belirteciyle yeni erişim belirteci |
| `GET` | `/auth/me` | Oturum sahibini getir |

### Yönetim — Bearer token gerekir

| Yöntem | Yol | Açıklama |
| --- | --- | --- |
| `GET` | `/admin/overview` | Panel özeti |
| `GET` | `/admin/traffic` | Günlük trafik ve oyun performansı |
| `GET` | `/admin/audit` | Denetim kaydı |
| `GET` `POST` | `/admin/games` | Oyun listesi / oluştur |
| `GET` `PATCH` `DELETE` | `/admin/games/:id` | Oyun detayı / güncelle / sil |
| `GET` `POST` | `/admin/categories` | Kategori listesi / oluştur |
| `PATCH` `DELETE` | `/admin/categories/:id` | Kategori güncelle / sil |
| `GET` | `/admin/scores` | Skorları listele |
| `DELETE` | `/admin/scores/:id` | Skor sil |
| `GET` `PUT` | `/admin/seo` | SEO kayıtları / upsert |
| `DELETE` | `/admin/seo/:id` | SEO kaydı sil |
| `POST` | `/admin/redirects` | Yönlendirme oluştur |
| `DELETE` | `/admin/redirects/:id` | Yönlendirme sil |
| `GET` `POST` | `/admin/ads` | Reklam yerleşimleri / oluştur |
| `PUT` | `/admin/ads/:key` | Reklam yerleşimi güncelle |
| `GET` `PUT` | `/admin/settings` | Site ayarları / upsert |

> Silme uçlarının bir kısmı `OWNER` rolü ister. Diğer yönetim uçları `OWNER` veya `EDITOR` ile çalışır.

## Kimlik doğrulama örneği

```bash
TOKEN=$(curl -s -X POST http://localhost:4000/api/v1/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"admin@oyunkose.local","password":"oyunkose-dev"}' \
  | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).accessToken))")

curl -s http://localhost:4000/api/v1/admin/overview \
  -H "authorization: Bearer $TOKEN"
```

Yanıt:

```json
{
  "accessToken": "eyJ...",
  "refreshToken": "eyJ...",
  "user": {
    "id": "cm...",
    "email": "admin@oyunkose.local",
    "name": "OyunKöşe Admin",
    "role": "OWNER",
    "lastLoginAt": "2026-12-04T00:00:00.000Z"
  }
}
```

## Veri modeli

```mermaid
erDiagram
  Game ||--o{ GameCategory : "kategoriler"
  Category ||--o{ GameCategory : "oyunlar"
  Game ||--o{ Score : "skorlar"
  Game ||--o{ GameDailyStat : "günlük istatistik"
  AdminUser ||--o{ AuditLog : "işlemler"

  Game {
    string id
    string slug
    string title
    string embedPath
    boolean published
    boolean featured
    int plays
  }
  Category {
    string id
    string slug
    string name
    int order
  }
  Score {
    string id
    string gameId
    int value
    string playerName
    datetime createdAt
  }
  AdminUser {
    string id
    string email
    string role
  }
  PageSeo {
    string path
    string title
    boolean noindex
  }
  AdPlacement {
    string key
    string provider
    boolean enabled
  }
  DailyStat {
    string date
    int pageviews
    int sessions
    float revenue
  }
  AuditLog {
    string action
    string entity
    datetime createdAt
  }
```

### Prisma komutları

```bash
npm run prisma:generate   # istemciyi üret
npm run db:push           # şemayı veritabanına uygula (dev)
npm run seed              # katalog + ayarlar + demo trafik
npm run db:studio         # Prisma Studio
```

> `npm run seed` katalog ve ayar kayıtlarını upsert eder; mevcut skorları silmez. Demo trafik istatistikleri yalnızca geliştirme ortamında eklenir. Üretimde çalıştırmayın.

## PostgreSQL'e geçiş

1. `prisma/schema.prisma` içindeki `provider` değerini `postgresql` yapın.
2. `DATABASE_URL` değerini PostgreSQL bağlantı adresine çevirin.
3. Geliştirme için `npm run db:push`, üretim için migration üretin:

```bash
npx prisma migrate dev --name init
npx prisma migrate deploy
npm run seed
```

4. Bağlantı havuzu için üretimde PgBouncer veya yönetilen PostgreSQL kullanın.

## Üretim

```bash
npm run build
npm start
```

Yayın öncesi kontrol listesi:

1. `JWT_SECRET` en az 32 karakterlik rastgele bir değer olmalı.
2. `CORS_ORIGIN` yalnızca gerçek web alan adını içermeli.
3. Varsayılan yönetici şifresi değiştirilmeli veya seed hesabı kaldırılmalı.
4. `DATABASE_URL` üretim veritabanına işaret etmeli; yedekleme planı olmalı.
5. API bir reverse proxy arkasında HTTPS ile sunulmalı.
6. Rate limit ve log seviyesi trafik beklentisine göre ayarlanmalı.
7. `prisma/dev.db` ve `.env` dosyaları repoya eklenmemeli.

## Proje yapısı

```text
prisma/
  schema.prisma     → veri modeli
  seed.ts           → katalog, ayarlar, demo trafik (geliştirme)
src/
  app.ts            → Fastify kurulumu, CORS, JWT, Swagger
  server.ts         → giriş noktası
  config.ts         → ortam değişkenleri
  lib/              → Prisma, audit, serialize
  routes/
    games.ts        → katalog ve oynanma
    categories.ts   → kategoriler
    ads.ts          → herkese açık reklam yerleşimleri
    scores.ts       → skor ve liderlik
    auth.ts         → JWT oturumu
    admin.ts        → panel uçları
```

## Güvenlik notları

- Yönetim uçları JWT olmadan çalışmaz; silme işlemleri rol kontrolünden geçer.
- Skor gönderimi rate limit ile korunur; yine de üretimde oyun bazlı makul aralık doğrulaması eklenmelidir.
- Zod şemaları gövde ve sorgu parametrelerini doğrular.
- Helmet güvenlik başlıkları etkindir; Swagger arayüzü üretimde kapatılabilir.
- Reklam ve analitik kimlikleri panelde tutulur; hassas değerler için ortam değişkenleri tercih edilmelidir.

## Lisans ve sahiplik

OyunKöşe API, **eyecatchingprograming yazılım hizmetleri** tarafından geliştirilmiştir. Depo inceleme ve iş birliği amacıyla herkese açıktır; yeniden dağıtım veya ticari kullanım için yazılı izin gerekir.

---

<p align="center">
  Tasarım ve geliştirme: <strong>eyecatchingprograming yazılım hizmetleri</strong><br />
  <a href="https://www.instagram.com/eyecatching_programing/">Instagram</a> ·
  <a href="https://wa.me/905319915684">WhatsApp · +90 531 991 56 84</a>
</p>
