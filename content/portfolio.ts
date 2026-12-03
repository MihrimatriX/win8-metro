/**
 * Everything the Start screen and its apps show comes from this file.
 * Same shape as ps5-showcase/content/portfolio.ts, so the two can share one set of real data.
 * Entries marked `sample: true` are placeholders: replace them with your own and drop the flag.
 */
import type { Achievement, MediaItem, Profile, Project, Social } from "@/lib/types";

export const profile: Profile = {
  name: "AFU",
  fullName: "Ahmet Faruk Uzunkaya",
  onlineId: "MihrimatriX",
  title: { tr: "Bilgisayar Mühendisi / Yazılım Geliştirici", en: "Computer Engineer / Software Developer" },
  location: { tr: "İstanbul, Türkiye", en: "Istanbul, Türkiye" },
  about: {
    tr: "1997'de İstanbul'da doğdum, yazılım serüvenime Kocaeli Üniversitesi Bilgisayar Mühendisliği'nde başladım. Java, C++ ve JavaScript ile güçlü bir temel edindim; bilgisayar grafikleri her zaman özel ilgi alanım oldu. Profesyonel olarak React ve .NET ekosisteminde güçlüyüm; grafik tasarım, 3D modelleme ve oyun geliştirme gibi yaratıcı uğraşlarım da var. Bugün kendimi Full-Stack Developer olarak tanımlıyorum; odak noktam mikroservis mimarisi ve modern web teknolojileri.",
    en: "I was born in Istanbul in 1997 and started my software journey in Computer Engineering at Kocaeli University. I built a solid foundation in Java, C++ and JavaScript, and computer graphics has always been a special interest. Professionally I am strongest in the React and .NET ecosystems, and I also enjoy graphic design, 3D modelling and game development. Today I describe myself as a full-stack developer, focused on microservice architecture and modern web technologies.",
  },
  // Years since the first professional role (Fizy, 2020).
  level: 4,
  levelProgress: 60,
  experience: [
    {
      company: "INTERTECH",
      role: { tr: "Mikro Önyüz Mimari Altyapı", en: "Micro-Frontend Architecture & Infrastructure" },
      period: "2021 — 2024",
      summary: {
        tr: "Kurum içi dönüşümde mikro-önyüz mimarisini kuran ekipteydim. SingleSPA tabanlı eski React projelerini Next.js'e taşıdık; süreçleri hızlandıran özel npm paketleri geliştirdim; Surface-Plus'a geçen ekipler için go.dev'den esinlenen Tutorial-Plus projesini hayata geçirdik.",
        en: "Part of the team that built the micro-frontend architecture behind an internal transformation. We migrated legacy SingleSPA-based React projects to Next.js, I built custom npm packages to speed up common work, and we shipped Tutorial-Plus, a go.dev-inspired guide for teams moving to Surface-Plus.",
      },
    },
    {
      company: "Trendyol",
      role: { tr: "Frontend Bootcamp", en: "Frontend Bootcamp" },
      period: "2021",
      summary: {
        tr: "Yeterlilik sınavı ve mülakatlarla girilen üç aylık program. React ve React Native ile arayüzler geliştirdim; mikro-frontend mimarileri, CI/CD ve Cypress & Jest ile test otomasyonu üzerine çalıştım.",
        en: "A three-month programme entered through qualification exams and interviews. Built UIs with React and React Native, and worked on micro-frontend architectures, CI/CD and test automation with Cypress and Jest.",
      },
    },
    {
      company: "Fizy, LifeCell Dijital Servisler",
      role: { tr: "Yazılım Geliştirme (Stajyer)", en: "Software Development Intern" },
      period: "2020",
      summary: {
        tr: "Müzik öneri sistemleri için algoritma ve veritabanı yapıları üzerinde çalıştım, çok dinlenen şarkılar için cache mekanizmaları geliştirdim, monitoring ve load balancing süreçlerinde aktif rol aldım.",
        en: "Worked on algorithms and database structures for music recommendations, built caching for the most-played songs, and took an active part in monitoring and load balancing for high traffic.",
      },
    },
  ],
  skills: [
    { name: "C# / Java" },
    { name: ".NET Core / Web API" },
    { name: "JavaScript / TypeScript" },
    { name: "React / Next.js" },
    { name: "MsSQL / PostgreSQL" },
    { name: "Docker / Linux" },
    { name: "Firebase / MongoDB" },
  ],
  education: [
    {
      school: "Kocaeli Üniversitesi",
      degree: { tr: "Bilgisayar Mühendisliği", en: "Computer Engineering" },
      period: "2016 — 2022",
    },
    {
      school: "Elginkan Vakfı",
      degree: { tr: "Java, C# Eğitim Programı", en: "Java and C# Training Programme" },
      period: "2019",
    },
  ],
  languages: [{ name: { tr: "Türkçe", en: "Turkish" }, level: { tr: "Ana dil", en: "Native" } }],
};

export const projects: Project[] = [
  {
    id: "afu-blog",
    title: "AFU Blog",
    tagline: { tr: "3D açılışlı kişisel blog", en: "A personal blog with a 3D intro" },
    genre: { tr: "Web · Blog", en: "Web · Blog" },
    year: 2026,
    status: "live",
    palette: ["#07060f", "#3b1d8f", "#a78bfa"],
    motif: "orbit",
    logo: { font: "space", caps: true, gradient: ["#ffffff", "#c4b5fd"] },
    description: {
      tr: "Yazılar, eğitim serileri, portfolyo ve CV'nin tek çatıda buluştuğu iki dilli blog. Açılışta 3D sahne, özel imleç, perde geçişleri ve pürüzsüz kaydırma var; zayıf cihazlarda kendini sadeleştiriyor.",
      en: "A bilingual blog that brings posts, tutorial series, portfolio and CV together. A 3D intro scene, custom cursor, curtain transitions and smooth scrolling that tone themselves down on weaker devices.",
    },
    features: [
      {
        title: { tr: "3D açılış sahnesi", en: "3D intro scene" },
        body: {
          tr: "React Three Fiber ile imlece tepki veren bir sahne.",
          en: "A React Three Fiber scene that reacts to the cursor.",
        },
      },
      {
        title: { tr: "İki dil", en: "Two languages" },
        body: {
          tr: "TR ve EN içerik, tarayıcı diline göre yönlendirme.",
          en: "TR and EN content, routed by browser language.",
        },
      },
      {
        title: { tr: "MDX eğitimleri", en: "MDX tutorials" },
        body: { tr: "Seri halinde dersler ve kod vurgulama.", en: "Lessons in series with code highlighting." },
      },
    ],
    tech: ["Next.js 16", "TypeScript", "Tailwind 4", "React Three Fiber", "MDX"],
    role: { tr: "Tasarım ve geliştirme", en: "Design and development" },
    hours: 60,
    trophies: [
      {
        name: { tr: "İlk ışık", en: "First light" },
        detail: { tr: "3D sahne ilk kez çalıştı", en: "The 3D scene rendered for the first time" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Çift dilli", en: "Bilingual" },
        detail: { tr: "Her sayfa iki dilde", en: "Every page in two languages" },
        tier: "silver",
        earned: true,
      },
      {
        name: { tr: "Hafif ayak", en: "Light feet" },
        detail: { tr: "Zayıf cihaz modu eklendi", en: "Low-power mode shipped" },
        tier: "silver",
        earned: true,
      },
      {
        name: { tr: "Yayında", en: "Shipped" },
        detail: { tr: "Canlıya çıktı", en: "Went live" },
        tier: "gold",
        earned: false,
      },
    ],
    links: { repo: "https://github.com/MihrimatriX/port-projects" },
  },
  {
    id: "console-showcase",
    title: "Console Showcase",
    tagline: { tr: "Konsol ana ekranı gibi bir portfolyo", en: "A portfolio that looks like a console home screen" },
    genre: { tr: "Web · Deneyim", en: "Web · Experience" },
    year: 2026,
    status: "dev",
    palette: ["#020617", "#0b3a8a", "#38bdf8"],
    motif: "rings",
    logo: { font: "orbitron", caps: true, gradient: ["#e0f2fe", "#38bdf8"] },
    description: {
      tr: "Projeleri bir oyun konsolunun ana ekranı gibi sergileyen portfolyo. Klavye, fare, dokunmatik ve oyun kumandasıyla gezilir; sesler tarayıcıda sentezleniyor.",
      en: "A portfolio that shows projects like a game console home screen. Works with keyboard, mouse, touch and a gamepad; every sound is synthesized in the browser.",
    },
    features: [
      {
        title: { tr: "Kumanda desteği", en: "Gamepad support" },
        body: { tr: "Gamepad API ile yön tuşları ve düğmeler.", en: "D-pad and buttons through the Gamepad API." },
      },
      {
        title: { tr: "Sentez sesler", en: "Synth sounds" },
        body: {
          tr: "Web Audio ile üretilen gezinme ve kupa sesleri.",
          en: "Navigation and trophy sounds made with Web Audio.",
        },
      },
      {
        title: { tr: "Kupa sistemi", en: "Trophy system" },
        body: { tr: "Gezdikçe kazanılan kupalar.", en: "Trophies you earn as you explore." },
      },
    ],
    tech: ["Next.js", "TypeScript", "Web Audio", "Gamepad API", "SVG"],
    role: { tr: "Tasarım ve geliştirme", en: "Design and development" },
    hours: 24,
    trophies: [
      {
        name: { tr: "Güç açık", en: "Power on" },
        detail: { tr: "Açılış ekranı hazır", en: "Boot screen done" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Kumandayı al", en: "Pick up the pad" },
        detail: { tr: "Kumanda desteği", en: "Gamepad support" },
        tier: "silver",
        earned: true,
      },
      {
        name: { tr: "Platin", en: "Platinum" },
        detail: { tr: "Tüm projeler eklendi", en: "All projects added" },
        tier: "platinum",
        earned: false,
      },
    ],
    links: { repo: "https://github.com/MihrimatriX/port-projects/tree/main/ps5-showcase" },
  },
  {
    id: "metro-showcase",
    title: "Metro Showcase",
    tagline: { tr: "Şu an içinde olduğun Başlangıç ekranı", en: "The Start screen you are in right now" },
    genre: { tr: "Web · Deneyim", en: "Web · Experience" },
    year: 2026,
    status: "dev",
    palette: ["#0b0a24", "#2a1a7a", "#22d3ee"],
    motif: "city",
    logo: { font: "sans" },
    description: {
      tr: "Projeleri canlı kutucuklarla dolu bir Metro Başlangıç ekranında sergileyen portfolyo. Kilit ekranı, oturum açma, charm çubuğu, masaüstü ve telefonda ayrı bir arayüz; hepsi tarayıcıda.",
      en: "A portfolio that shows projects on a Metro-style Start screen full of live tiles. Lock screen, sign-in, charms bar, a desktop and a separate phone interface, all in the browser.",
    },
    features: [
      {
        title: { tr: "Canlı kutucuklar", en: "Live tiles" },
        body: { tr: "Dönen, kayan ve yeniden boyutlanan kutucuklar.", en: "Tiles that flip, peek and resize." },
      },
      {
        title: { tr: "Charm çubuğu", en: "Charms bar" },
        body: {
          tr: "Ara, paylaş, cihazlar ve ayarlar köşede.",
          en: "Search, share, devices and settings in the corner.",
        },
      },
      {
        title: { tr: "Telefon arayüzü", en: "Phone interface" },
        body: { tr: "Mobilde dikey kutucuklar ve pivot uygulamalar.", en: "Vertical tiles and pivot apps on mobile." },
      },
    ],
    tech: ["Next.js", "TypeScript", "CSS 3D", "Web Audio", "SVG"],
    role: { tr: "Tasarım ve geliştirme", en: "Design and development" },
    hours: 30,
    trophies: [
      {
        name: { tr: "Kilidi aç", en: "Unlock" },
        detail: { tr: "Kilit ekranı perdesi", en: "Lock screen curtain" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Canlı", en: "Live" },
        detail: { tr: "Canlı kutucuklar dönüyor", en: "Live tiles are flipping" },
        tier: "silver",
        earned: true,
      },
      {
        name: { tr: "Cebe sığdı", en: "Pocket size" },
        detail: { tr: "Telefon arayüzü", en: "Phone interface" },
        tier: "gold",
        earned: true,
      },
    ],
    links: { repo: "https://github.com/MihrimatriX/port-projects/tree/main/win8-metro" },
  },
  {
    id: "neon-drift",
    title: "Neon Drift",
    tagline: { tr: "Tarayıcıda retro yarış", en: "Retro racing in the browser" },
    genre: { tr: "Oyun · WebGL", en: "Game · WebGL" },
    year: 2025,
    status: "live",
    palette: ["#12021f", "#7e1d74", "#fb7185"],
    motif: "grid",
    logo: { font: "righteous", caps: true, gradient: ["#fde68a", "#fb7185"] },
    description: {
      tr: "Sentwave estetiğinde, sonsuz bir yolda akan tek tuşlu yarış oyunu. Prosedürel yol, 60 FPS mobil hedefi ve çevrimiçi skor tablosu.",
      en: "A one-button racer on an endless synthwave road. Procedural track, a 60 FPS mobile target and an online leaderboard.",
    },
    features: [
      {
        title: { tr: "Prosedürel yol", en: "Procedural road" },
        body: { tr: "Her tur farklı bir parkur.", en: "A different track every run." },
      },
      {
        title: { tr: "Skor tablosu", en: "Leaderboard" },
        body: { tr: "Gerçek zamanlı sıralama.", en: "Real-time rankings." },
      },
      {
        title: { tr: "Mobilde 60 FPS", en: "60 FPS on mobile" },
        body: { tr: "Instancing ve düşük çizim çağrısı.", en: "Instancing and few draw calls." },
      },
    ],
    tech: ["Three.js", "TypeScript", "Vite", "Supabase"],
    role: { tr: "Oyun tasarımı ve kod", en: "Game design and code" },
    hours: 140,
    trophies: [
      {
        name: { tr: "İlk tur", en: "First lap" },
        detail: { tr: "Oynanabilir ilk sürüm", en: "First playable build" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Hız tutkunu", en: "Speed demon" },
        detail: { tr: "Mobilde 60 FPS", en: "60 FPS on mobile" },
        tier: "gold",
        earned: true,
      },
      {
        name: { tr: "Kalabalık", en: "Crowd" },
        detail: { tr: "10.000 oyuncu", en: "10,000 players" },
        tier: "gold",
        earned: false,
      },
    ],
    links: { demo: "#", repo: "#" },
    sample: true,
  },
  {
    id: "atlas",
    title: "Atlas",
    tagline: { tr: "Canlı veri haritası", en: "A live data map" },
    genre: { tr: "Web · Veri", en: "Web · Data" },
    year: 2025,
    status: "live",
    palette: ["#03140f", "#0f5132", "#34d399"],
    motif: "circuit",
    logo: { font: "bebas", caps: true },
    description: {
      tr: "Şehir verilerini canlı bir haritada birleştiren panel. Milyonlarca noktayı akıcı çizen WebGL katmanı ve zaman kaydırıcısı.",
      en: "A dashboard that brings city data together on a live map. A WebGL layer that draws millions of points smoothly, plus a time slider.",
    },
    features: [
      {
        title: { tr: "Milyon nokta", en: "A million points" },
        body: { tr: "GPU üzerinde kümeleme.", en: "Clustering on the GPU." },
      },
      {
        title: { tr: "Zaman makinesi", en: "Time machine" },
        body: { tr: "Veriyi saat saat oynat.", en: "Play the data hour by hour." },
      },
    ],
    tech: ["React", "deck.gl", "Node.js", "PostgreSQL", "PostGIS"],
    role: { tr: "Full-stack", en: "Full-stack" },
    hours: 210,
    trophies: [
      {
        name: { tr: "Harita çizildi", en: "Map drawn" },
        detail: { tr: "İlk katman", en: "First layer" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Büyük veri", en: "Big data" },
        detail: { tr: "1M nokta akıcı", en: "1M points, smooth" },
        tier: "gold",
        earned: true,
      },
    ],
    links: { demo: "#" },
    sample: true,
  },
  {
    id: "echo",
    title: "Echo",
    tagline: { tr: "Uçtan uca şifreli sohbet", en: "End-to-end encrypted chat" },
    genre: { tr: "Mobil · Gerçek zamanlı", en: "Mobile · Real-time" },
    year: 2024,
    status: "archived",
    palette: ["#0a0a14", "#1e3a8a", "#f472b6"],
    motif: "waves",
    logo: { font: "playfair", gradient: ["#fbcfe8", "#93c5fd"] },
    description: {
      tr: "Sesli mesaj ve dosya paylaşımı olan şifreli sohbet uygulaması. WebSocket altyapısı ve çevrimdışı kuyruk.",
      en: "An encrypted chat app with voice notes and file sharing. WebSocket backend and an offline queue.",
    },
    features: [
      {
        title: { tr: "Şifreleme", en: "Encryption" },
        body: { tr: "Cihazdan cihaza anahtarlar.", en: "Device-to-device keys." },
      },
      {
        title: { tr: "Çevrimdışı", en: "Offline" },
        body: { tr: "Bağlantı gelince gönderilir.", en: "Sends when you're back online." },
      },
    ],
    tech: ["React Native", "TypeScript", "WebSocket", "Redis"],
    role: { tr: "Mobil geliştirme", en: "Mobile development" },
    hours: 180,
    trophies: [
      {
        name: { tr: "Merhaba dünya", en: "Hello world" },
        detail: { tr: "İlk mesaj", en: "First message" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Kilitli", en: "Locked" },
        detail: { tr: "Uçtan uca şifreleme", en: "End-to-end encryption" },
        tier: "silver",
        earned: true,
      },
      {
        name: { tr: "Mağazada", en: "In store" },
        detail: { tr: "Uygulama mağazasında", en: "Published to app stores" },
        tier: "gold",
        earned: false,
      },
    ],
    links: { repo: "#" },
    sample: true,
  },
  {
    id: "dune-os",
    title: "Dune OS",
    tagline: { tr: "Tarayıcıda masaüstü", en: "A desktop in the browser" },
    genre: { tr: "Web · Deneysel", en: "Web · Experimental" },
    year: 2023,
    status: "live",
    palette: ["#1a0d05", "#9a3412", "#fdba74"],
    motif: "dunes",
    logo: { font: "orbitron", caps: true, gradient: ["#fff7ed", "#fdba74"] },
    description: {
      tr: "Pencereleri, dosya sistemi ve terminaliyle tarayıcıda çalışan küçük bir işletim sistemi. Eski portfolyomun ana ekranıydı.",
      en: "A small operating system in the browser with windows, a file system and a terminal. It was the home screen of my old portfolio.",
    },
    features: [
      {
        title: { tr: "Pencere yöneticisi", en: "Window manager" },
        body: { tr: "Sürükle, büyüt, küçült.", en: "Drag, maximize, minimize." },
      },
      {
        title: { tr: "Terminal", en: "Terminal" },
        body: { tr: "Gerçek komutlar, sahte disk.", en: "Real commands, fake disk." },
      },
    ],
    tech: ["Svelte", "TypeScript", "IndexedDB"],
    role: { tr: "Tasarım ve geliştirme", en: "Design and development" },
    hours: 95,
    trophies: [
      {
        name: { tr: "Önyükleme", en: "Bootloader" },
        detail: { tr: "Masaüstü açıldı", en: "Desktop booted" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Kabuk", en: "Shell" },
        detail: { tr: "Terminal çalışıyor", en: "Terminal works" },
        tier: "silver",
        earned: true,
      },
    ],
    links: { demo: "#", repo: "#" },
    sample: true,
  },
  {
    id: "shardlight",
    title: "Shardlight",
    tagline: { tr: "Yapay zekâ ile görsel üretici", en: "An AI image studio" },
    genre: { tr: "Web · Yapay zekâ", en: "Web · AI" },
    year: 2026,
    status: "dev",
    palette: ["#050816", "#4c1d95", "#22d3ee"],
    motif: "shards",
    logo: { font: "space", caps: true, gradient: ["#a5f3fc", "#c084fc"] },
    description: {
      tr: "Metinden görsel üreten ve sonuçları katman katman düzenlemeye izin veren stüdyo. Akış halinde önizleme ve paylaşılabilir galeri.",
      en: "A studio that turns text into images and lets you edit the results layer by layer. Streaming previews and a shareable gallery.",
    },
    features: [
      {
        title: { tr: "Akan önizleme", en: "Streaming preview" },
        body: { tr: "Görsel oluşurken izle.", en: "Watch it form as it renders." },
      },
      {
        title: { tr: "Katmanlar", en: "Layers" },
        body: { tr: "Parça parça yeniden üret.", en: "Regenerate piece by piece." },
      },
    ],
    tech: ["Next.js", "Python", "FastAPI", "WebGPU"],
    role: { tr: "Full-stack", en: "Full-stack" },
    hours: 70,
    trophies: [
      {
        name: { tr: "İlk kıvılcım", en: "First spark" },
        detail: { tr: "İlk görsel üretildi", en: "First image generated" },
        tier: "bronze",
        earned: true,
      },
      {
        name: { tr: "Beta", en: "Beta" },
        detail: { tr: "Beta kullanıcıları", en: "Beta users" },
        tier: "silver",
        earned: false,
      },
    ],
    links: {},
    sample: true,
  },
];

export const media: MediaItem[] = [
  {
    id: "r3f-intro",
    kind: "tutorial",
    title: { tr: "React Three Fiber'a giriş", en: "Getting started with React Three Fiber" },
    summary: { tr: "İlk 3D sahneni 20 dakikada kur.", en: "Build your first 3D scene in 20 minutes." },
    date: "2026-09-12",
    minutes: 20,
    url: "#",
    palette: ["#0b1020", "#1d4ed8", "#60a5fa"],
    motif: "orbit",
    sample: true,
  },
  {
    id: "motion-ui",
    kind: "post",
    title: { tr: "Arayüzde hareketin dili", en: "The language of motion in UI" },
    summary: {
      tr: "Geçişler ne zaman yardım eder, ne zaman yorar?",
      en: "When do transitions help, and when do they tire?",
    },
    date: "2026-08-28",
    minutes: 8,
    url: "#",
    palette: ["#140a1f", "#6d28d9", "#f0abfc"],
    motif: "waves",
    sample: true,
  },
  {
    id: "next-i18n",
    kind: "tutorial",
    title: { tr: "Next.js ile iki dilli site", en: "A bilingual site with Next.js" },
    summary: { tr: "Yönlendirme, içerik ve SEO adım adım.", en: "Routing, content and SEO, step by step." },
    date: "2026-07-30",
    minutes: 15,
    url: "#",
    palette: ["#04120c", "#065f46", "#6ee7b7"],
    motif: "circuit",
    sample: true,
  },
  {
    id: "webaudio",
    kind: "post",
    title: { tr: "Web Audio ile arayüz sesleri", en: "UI sounds with Web Audio" },
    summary: { tr: "Dosya kullanmadan konsol sesleri üretmek.", en: "Making console sounds without audio files." },
    date: "2026-09-25",
    minutes: 6,
    url: "#",
    palette: ["#1a0b05", "#b45309", "#fcd34d"],
    motif: "rings",
    sample: true,
  },
  {
    id: "perf-talk",
    kind: "talk",
    title: { tr: "60 FPS'in bedeli", en: "The price of 60 FPS" },
    summary: { tr: "Mobilde WebGL performansı üzerine konuşma.", en: "A talk on WebGL performance on mobile." },
    date: "2026-05-18",
    minutes: 32,
    url: "#",
    palette: ["#12021f", "#9d174d", "#fb7185"],
    motif: "grid",
    sample: true,
  },
];

export const achievements: Achievement[] = [
  {
    id: "aws-dev",
    kind: "certificate",
    name: { tr: "AWS Certified Developer", en: "AWS Certified Developer" },
    issuer: "Amazon Web Services",
    date: "2025-11",
    tier: "gold",
    detail: { tr: "Bulut uygulama geliştirme sertifikası.", en: "Cloud application development certificate." },
    sample: true,
  },
  {
    id: "hackathon",
    kind: "award",
    name: { tr: "Hackathon birinciliği", en: "Hackathon winner" },
    issuer: "İstanbul Game Jam",
    date: "2024-03",
    tier: "platinum",
    detail: { tr: "48 saatte Neon Drift'in ilk sürümü.", en: "Neon Drift's first build in 48 hours." },
    sample: true,
  },
  {
    id: "meta-front",
    kind: "certificate",
    name: { tr: "Meta Front-End Developer", en: "Meta Front-End Developer" },
    issuer: "Coursera",
    date: "2023-06",
    tier: "silver",
    detail: { tr: "React ve erişilebilirlik odaklı program.", en: "A program focused on React and accessibility." },
    sample: true,
  },
  {
    id: "oss-100",
    kind: "milestone",
    name: { tr: "100 açık kaynak katkısı", en: "100 open-source contributions" },
    issuer: "GitHub",
    date: "2025-08",
    tier: "silver",
    detail: { tr: "Çeşitli kütüphanelere birleştirilmiş PR'lar.", en: "Merged pull requests across libraries." },
    sample: true,
  },
  {
    id: "talk",
    kind: "milestone",
    name: { tr: "İlk konferans konuşması", en: "First conference talk" },
    issuer: "DevFest",
    date: "2026-05",
    tier: "bronze",
    detail: { tr: "Mobilde WebGL performansı.", en: "WebGL performance on mobile." },
    sample: true,
  },
];

export const socials: Social[] = [
  { id: "github", label: "GitHub", handle: "MihrimatriX", url: "https://github.com/MihrimatriX" },
  {
    id: "mail",
    label: "E-posta",
    handle: "iletisim@ahmetfuzunkaya.com",
    url: "mailto:iletisim@ahmetfuzunkaya.com",
  },
  { id: "web", label: "Web", handle: "ahmetfuzunkaya.com", url: "https://ahmetfuzunkaya.com" },
];
