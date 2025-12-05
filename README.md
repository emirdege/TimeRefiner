# TimeRefiner - Personal Time Management Assistant

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js"/>
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/TailwindCSS-4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="TailwindCSS"/>
  <img src="https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma" alt="Prisma"/>
</div>

<br/>

**TimeRefiner** is a personal time usage analysis and planning assistant that helps you understand how you spend your time and optimize your daily routine using AI-powered insights.

**TimeRefiner**, zamanınızı nasıl harcadığınızı anlamanıza ve AI destekli içgörülerle günlük rutininizi optimize etmenize yardımcı olan kişisel bir zaman kullanımı analizi ve planlama asistanıdır.

---

## Features / Özellikler

### English
- **Natural Language Activity Logging**: Log your activities using natural language (e.g., "Watched Netflix for 2 hours, studied for 30 minutes")
- **AI-Powered Categorization**: Automatically categorizes activities into Entertainment, Productive, Mandatory, Wasted, or Other
- **Visual Dashboard**: View your time usage with pie charts, line charts, and summary cards
- **AI Insights**: Get personalized recommendations and pattern analysis
- **Ideal Day Schedule**: Generate an optimized daily schedule based on your goals
- **Time Budget**: Set weekly time limits for each category and track your progress
- **Bilingual Support**: Full Turkish and English language support with a simple toggle

### Türkçe
- **Doğal Dil ile Aktivite Kaydı**: Aktivitelerinizi doğal dille kaydedin (örn: "2 saat Netflix izledim, 30 dakika ders çalıştım")
- **AI Destekli Kategorilendirme**: Aktiviteleri otomatik olarak Eğlence, Üretken, Zorunlu, Boşa Harcanan veya Diğer olarak kategorize eder
- **Görsel Dashboard**: Pasta grafikleri, çizgi grafikleri ve özet kartlarıyla zaman kullanımınızı görüntüleyin
- **AI İçgörüleri**: Kişiselleştirilmiş öneriler ve desen analizi alın
- **İdeal Gün Programı**: Hedeflerinize göre optimize edilmiş günlük program oluşturun
- **Zaman Bütçesi**: Her kategori için haftalık zaman limitleri belirleyin ve ilerlemenizi takip edin
- **Çift Dil Desteği**: Basit bir geçiş ile tam Türkçe ve İngilizce dil desteği

---

## Tech Stack / Teknoloji Yığını

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: SQLite with Prisma ORM
- **Charts**: Recharts
- **AI**: OpenRouter API (google/gemma-2-9b-it:free)

---

## Installation / Kurulum

### Prerequisites / Gereksinimler

- Node.js 18+
- npm or yarn
- OpenRouter API Key (free)

### Step 1: Clone the Repository / Adım 1: Repoyu Klonlayın

```bash
git clone https://github.com/emirdege/TimeRefiner.git
cd TimeRefiner
```

### Step 2: Install Dependencies / Adım 2: Bağımlılıkları Yükleyin

```bash
npm install
```

### Step 3: Get OpenRouter API Key / Adım 3: OpenRouter API Anahtarı Alın

#### English
1. Go to [https://openrouter.ai](https://openrouter.ai)
2. Click "Sign In" and create an account (you can use Google, GitHub, etc.)
3. After signing in, go to [https://openrouter.ai/keys](https://openrouter.ai/keys)
4. Click "Create Key"
5. Give your key a name (e.g., "TimeRefiner")
6. Copy the generated API key (starts with `sk-or-...`)

#### Türkçe
1. [https://openrouter.ai](https://openrouter.ai) adresine gidin
2. "Sign In" butonuna tıklayın ve bir hesap oluşturun (Google, GitHub vb. kullanabilirsiniz)
3. Giriş yaptıktan sonra [https://openrouter.ai/keys](https://openrouter.ai/keys) adresine gidin
4. "Create Key" butonuna tıklayın
5. Anahtarınıza bir isim verin (örn: "TimeRefiner")
6. Oluşturulan API anahtarını kopyalayın (`sk-or-...` ile başlar)

### Step 4: Create Environment File / Adım 4: Ortam Dosyası Oluşturun

Create a `.env` file in the root directory of the project:

Proje ana dizininde bir `.env` dosyası oluşturun:

```bash
# For Windows / Windows için:
copy .env.local.example .env

# For Mac/Linux / Mac/Linux için:
cp .env.local.example .env
```

Or manually create the `.env` file with the following content:

Veya `.env` dosyasını aşağıdaki içerikle manuel olarak oluşturun:

```env
# Database
DATABASE_URL="file:./dev.db"

# OpenRouter API Key
OPENROUTER_API_KEY="sk-or-your-api-key-here"
```

**Important / Önemli**: Replace `sk-or-your-api-key-here` with your actual API key from OpenRouter.

**Önemli**: `sk-or-your-api-key-here` kısmını OpenRouter'dan aldığınız gerçek API anahtarınızla değiştirin.

### Step 5: Initialize Database / Adım 5: Veritabanını Başlatın

```bash
npx prisma db push
```

### Step 6: Run the Application / Adım 6: Uygulamayı Çalıştırın

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

---

## Project Structure / Proje Yapısı

```
TimeRefiner/
├── prisma/
│   └── schema.prisma      # Database schema / Veritabanı şeması
├── src/
│   ├── app/               # Next.js App Router pages / Sayfalar
│   │   ├── api/           # API routes / API rotaları
│   │   ├── activities/    # Activities page / Aktiviteler sayfası
│   │   ├── insights/      # AI Insights page / AI İçgörüleri sayfası
│   │   ├── schedule/      # Schedule page / Program sayfası
│   │   ├── budget/        # Budget page / Bütçe sayfası
│   │   ├── settings/      # Settings page / Ayarlar sayfası
│   │   └── page.tsx       # Dashboard / Ana sayfa
│   ├── components/        # React components / React bileşenleri
│   │   ├── ui/            # UI components / UI bileşenleri
│   │   ├── layout/        # Layout components / Düzen bileşenleri
│   │   ├── dashboard/     # Dashboard components / Dashboard bileşenleri
│   │   └── activities/    # Activity components / Aktivite bileşenleri
│   ├── context/           # React contexts / React context'leri
│   ├── i18n/              # Translations / Çeviriler
│   ├── lib/               # Utility functions / Yardımcı fonksiyonlar
│   └── types/             # TypeScript types / TypeScript tipleri
├── .env                   # Environment variables (create this!) / Ortam değişkenleri (bunu oluşturun!)
├── .env.local.example     # Example env file / Örnek env dosyası
└── package.json
```

---

## Usage / Kullanım

### Logging Activities / Aktivite Kaydetme

#### English
Navigate to the "Activities" page and type your activities in natural language:
- "Watched Netflix for 2 hours"
- "Studied math for 45 minutes, then took a 15 minute break"
- "Morning workout 1 hour, commute to work 30 minutes"

The AI will automatically parse your input and categorize each activity.

#### Türkçe
"Aktiviteler" sayfasına gidin ve aktivitelerinizi doğal dilde yazın:
- "2 saat Netflix izledim"
- "45 dakika matematik çalıştım, sonra 15 dakika mola verdim"
- "Sabah sporu 1 saat, işe gidiş 30 dakika"

AI girdinizi otomatik olarak ayrıştırır ve her aktiviteyi kategorize eder.

### Viewing Insights / İçgörüleri Görüntüleme

Go to the "Insights" page and click "Generate Insights" to get AI-powered analysis of your time usage patterns.

"İçgörüler" sayfasına gidin ve zaman kullanım desenlerinizin AI destekli analizini almak için "İçgörü Oluştur" butonuna tıklayın.

### Setting Time Budgets / Zaman Bütçesi Belirleme

On the "Budget" page, set weekly hour limits for each category. The app will track your progress and warn you when you're approaching or exceeding limits.

"Bütçe" sayfasında her kategori için haftalık saat limitleri belirleyin. Uygulama ilerlemenizi takip eder ve limitlere yaklaştığınızda veya aştığınızda sizi uyarır.

---

## API Endpoints / API Uç Noktaları

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/activities` | GET, POST | Get/Create activities |
| `/api/activities/[id]` | GET, PUT, DELETE | Get/Update/Delete activity |
| `/api/ai/parse` | POST | Parse natural language input |
| `/api/ai/insights` | GET, POST | Get/Generate AI insights |
| `/api/ai/schedule` | GET, POST | Get/Generate ideal schedule |
| `/api/budget` | GET, POST, PUT, DELETE | Manage time budgets |
| `/api/profile` | GET, POST, PUT | Manage user profile |

---

## Contributing / Katkıda Bulunma

Contributions are welcome! Please feel free to submit a Pull Request.

Katkılarınızı bekliyoruz! Lütfen Pull Request göndermekten çekinmeyin.

---

## License / Lisans

This project is licensed under the MIT License.

Bu proje MIT Lisansı altında lisanslanmıştır.

---

## Acknowledgments / Teşekkürler

- [OpenRouter](https://openrouter.ai) for providing free AI API access
- [Next.js](https://nextjs.org) for the amazing framework
- [Prisma](https://prisma.io) for the excellent ORM
- [Recharts](https://recharts.org) for beautiful charts

---

<div align="center">
  <p>Made with ❤️ by <a href="https://github.com/emirdege">emirdege</a></p>
</div>
