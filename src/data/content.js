// Sitenin ve PDF CV'nin tek veri kaynağı.
// Yeni iş eklemek için `work` listesine bir kayıt yaz: ikisi de kendiliğinden güncellenir.
// İki dilli alanlar { tr, en } biçimindedir.

export const person = {
  name: 'Mustafa Ertargın',
  handle: 'voidGrey',
  email: 'rookiedev0@gmail.com',
  github: 'https://github.com/voidGrey',
  linkedin: 'https://www.linkedin.com/in/mustafaertargin/',
  site: 'https://voidgrey.netlify.app',
  city: { tr: 'İstanbul', en: 'Istanbul' },
  role: { tr: 'Yazılım geliştirici', en: 'Software developer' },
  tagline: {
    tr: '.NET, Flutter, Unity ve Godot ile yazılım geliştiriyorum.',
    en: 'I build software with .NET, Flutter, Unity and Godot.',
  },
  intro: {
    tr: '.NET ile backend, Flutter ile mobil uygulama, Unity ve Godot ile oyun geliştiriyorum.',
    en: 'I build backends with .NET, mobile apps with Flutter, and games with Unity and Godot.',
  },
  summary: {
    tr: '.NET ile backend, Flutter ile mobil uygulama, Unity ve Godot ile oyun geliştiriyorum. Gerçek zamanlı iletişim, sunucu otoriter mimari ve yeniden kullanılabilir modüller odak alanlarım.',
    en: 'I build backends with .NET, mobile apps with Flutter, and games with Unity and Godot. My focus is real-time communication, server-authoritative architecture and reusable modules.',
  },
};

export const skills = [
  { name: { tr: 'backend', en: 'backend' }, items: { tr: 'C#, .NET, ASP.NET MVC, REST API', en: 'C#, .NET, ASP.NET MVC, REST API' } },
  {
    name: { tr: 'canlı veri', en: 'real time' },
    items: { tr: 'Gerçek zamanlı iletişim kütüphaneleri, oyun ağları', en: 'Real-time communication libraries, game networking' },
    cv: { tr: 'Gerçek zamanlı iletişim kütüphaneleri (SignalR), oyun ağları', en: 'Real-time communication libraries (SignalR), game networking' },
  },
  { name: { tr: 'mobil', en: 'mobile' }, items: { tr: 'Flutter, Android', en: 'Flutter, Android' } },
  { name: { tr: 'oyun', en: 'games' }, items: { tr: 'Unity, Godot, FishNet, Mirror', en: 'Unity, Godot, FishNet, Mirror' } },
  { name: { tr: 'web', en: 'web' }, items: { tr: 'JavaScript, React, Next.js', en: 'JavaScript, React, Next.js' } },
  { name: { tr: 'veri', en: 'data' }, items: { tr: 'SQL Server, PostgreSQL, Firebase, Supabase', en: 'SQL Server, PostgreSQL, Firebase, Supabase' } },
];

// Kendi sahnesi olan projeler. `repo`, GitHub'dan son commit zamanını çekmek için kullanılır.
export const projects = {
  chess: {
    repo: 'chesscomplus',
    command: 'chesscomplus',
    title: 'Chess.com+',
    text: {
      tr: 'Tahtayı boyayan, yayında kimliğini gizleyen, altı dilde çalışan tarayıcı eklentisi.',
      en: 'A browser extension that recolours the board, hides your identity on stream and speaks six languages.',
    },
    short: { tr: 'Chess.com’u kişiselleştiren, altı dilde çalışan tarayıcı eklentisi.', en: 'A browser extension that personalises Chess.com, in six languages.' },
    meta: { tr: 'JavaScript, Manifest V3. Oyuncular örnek.', en: 'JavaScript, Manifest V3. Sample players.' },
  },
  sprite: {
    repo: 'CategorizedSpritePicker',
    command: 'sprite-picker',
    title: 'CategorizedSpritePicker',
    text: { tr: 'Unity’de klasörleri sekmeye çeviren sprite seçici.', en: 'A sprite picker for Unity that turns folders into tabs.' },
    short: { tr: 'Unity projelerinde doğru sprite’ı hızlıca bulduran editör aracı.', en: 'An editor tool that finds the right sprite in a Unity project, fast.' },
    meta: { tr: 'C#, UI Toolkit. Sprite’lar örnek.', en: 'C#, UI Toolkit. Sample sprites.' },
  },
  qr: {
    repo: 'RestorantProje',
    command: 'qrestoran',
    title: 'QRestoran',
    text: {
      tr: 'Masadan QR kodla verilen sipariş, sayfa yenilenmeden restoranın paneline düşer.',
      en: 'Guests order from a QR code at the table, and the order lands on the restaurant’s panel without a page refresh.',
    },
    short: { tr: 'QR kodla verilen siparişi restoran paneline anında düşüren web uygulaması.', en: 'A web app that sends QR code orders straight to the restaurant’s panel.' },
    meta: { tr: 'ASP.NET MVC, gerçek zamanlı iletişim, SQL. Siparişler örnek.', en: 'ASP.NET MVC, real-time communication, SQL. Sample orders.' },
  },
  feed: {
    repo: 'FeedCuties',
    command: 'feedcuties',
    title: 'FeedCuties',
    text: { tr: 'Android için geliştirdiğim renk bulmacası.', en: 'A colour puzzle I am building for Android.' },
    short: { tr: 'Android için geliştirdiğim renk bulmacası.', en: 'A colour puzzle I am building for Android.' },
    meta: { tr: 'Godot, GDScript, Supabase.', en: 'Godot, GDScript, Supabase.' },
  },
};

// Zaman çizelgesi ve CV. `log: false` olanlar yalnızca CV'de görünür.
export const work = [
  {
    log: false,
    title: { tr: 'FeedCuties, Android renk bulmacası', en: 'FeedCuties, Android colour puzzle' },
    date: { tr: 'Ara 2026, sürüyor', en: 'Dec 2026, ongoing' },
    stack: 'Godot, GDScript, Supabase',
    url: 'https://github.com/voidGrey/FeedCuties',
    text: {
      tr: 'Oyun kurallarını sahnelerden bağımsız ve GUT ile test edilebilir kurdum. Bölümler internetten inip cihazda saklanıyor. Görselden bölüm üreten bir araç da yazdım.',
      en: 'Kept the game rules independent of scenes and testable with GUT. Levels download from the web and are stored on the device. I also wrote a tool that builds levels from images.',
    },
  },
  {
    title: { tr: 'Madencilik ve üretim otomasyonu', en: 'Mining and production automation' },
    date: { tr: 'Ara 2026', en: 'Dec 2026' },
    stack: 'Godot, GDScript',
    text: {
      tr: 'Yerleştirilen makinelerle cevher toplama ve satışı otomatikleştirdim. Satın alma, yerleştirme ve envantere geri almayı tek sisteme bağladım.',
      en: 'Automated ore collection and sales with placeable machines. Buying, placing and returning items to the inventory run through one system.',
    },
  },
  {
    title: { tr: 'Roguelike savaş sistemi', en: 'Roguelike combat system' },
    date: { tr: 'Tem 2026', en: 'Jul 2026' },
    stack: 'C#, Unity',
    text: {
      tr: 'Hasar türleri, karakter özellikleri ve silah etkilerini tek hesaplama modülünde birleştirdim. Mermileri nesne havuzlama ile yeniden kullandım.',
      en: 'Combined damage types, character stats and weapon effects in one calculation module. Projectiles are reused through object pooling.',
    },
  },
  {
    title: { tr: 'Çok oyunculu keşif oyunu', en: 'Multiplayer exploration game' },
    date: { tr: 'Ağu 2024', en: 'Aug 2024' },
    stack: 'Unity, FishNet',
    text: {
      tr: 'Oyun saatini ve gün uzunluğunu sunucudan yönetip tüm oyunculara eşitleyen gün döngüsünü geliştirdim.',
      en: 'Built a day cycle that the server controls and keeps in sync for every player.',
    },
  },
  {
    title: { tr: 'Project 34, MMORPG ağ altyapısı', en: 'Project 34, MMORPG networking' },
    date: { tr: 'Şub 2024', en: 'Feb 2024' },
    stack: 'Unity, Mirror, FishNet',
    text: {
      tr: 'Sunucu otoriter ağ altyapısını geliştirdim ve istemci tarafında tahmin (client-side prediction) üzerine çalıştım.',
      en: 'Built the server-authoritative network layer and worked on client-side prediction.',
    },
  },
  {
    title: { tr: 'Battle Pass, başarım ve ödül modülleri', en: 'Battle Pass, achievement and reward modules' },
    date: { tr: '2023 – 2024', en: '2023 – 2024' },
    stack: 'Unity, Firebase',
    text: {
      tr: 'Yeni sürüm yayımlamadan güncellenebilen Battle Pass tasarladım. Başarım ve ödül sandığı modüllerini C# generic tipleriyle bağladım.',
      en: 'Designed a Battle Pass that updates without a new release. Achievement and reward chest modules connect through C# generics.',
    },
  },
  {
    title: { tr: 'QRestoran, QR kodla sipariş', en: 'QRestoran, QR code ordering' },
    date: { tr: 'Eki 2023', en: 'Oct 2023' },
    stack: 'ASP.NET MVC, SQL',
    url: 'https://github.com/voidGrey/RestorantProje',
    text: {
      tr: 'Masadan QR kodla sipariş alan web uygulaması geliştirdim. Siparişleri gerçek zamanlı iletişimle (SignalR) restoran paneline aktardım.',
      en: 'Built a web app that takes orders from a QR code at the table and pushes them to the restaurant panel in real time (SignalR).',
    },
  },
  {
    title: { tr: 'Break Infinity Formatter', en: 'Break Infinity Formatter' },
    date: { tr: 'Tem 2023', en: 'Jul 2023' },
    stack: 'C#',
    url: 'https://github.com/voidGrey/Break-Infinity-Formatter',
    openSource: true,
    text: { tr: 'BigDouble değerlerini oyun arayüzleri için kısaltan C# aracı.', en: 'A C# tool that shortens BigDouble values for game interfaces.' },
  },
  {
    log: false,
    title: { tr: 'Chess.com+', en: 'Chess.com+' },
    stack: 'JavaScript, Manifest V3',
    url: 'https://github.com/voidGrey/chesscomplus',
    openSource: true,
    text: {
      tr: 'Altı dilli tarayıcı eklentisi: canlı tema önizlemesi, ayar eşitleme ve tek tıkla yayıncı modu.',
      en: 'Browser extension in six languages: live theme preview, settings sync and one-click streamer mode.',
    },
  },
  {
    log: false,
    title: { tr: 'CategorizedSpritePicker', en: 'CategorizedSpritePicker' },
    stack: 'C#, Unity UI Toolkit',
    url: 'https://github.com/voidGrey/CategorizedSpritePicker',
    openSource: true,
    text: {
      tr: 'Klasör yapısını sekmelere çeviren, alt klasörlerde arama yapan Unity editör aracı.',
      en: 'Unity editor tool that turns the folder structure into tabs and searches subfolders.',
    },
  },
];

export const education = {
  title: { tr: 'Yazılım Uzmanlığı, Backend', en: 'Software Specialisation, Backend' },
  school: { tr: 'Nişantaşı Üniversitesi SEM ve Acunmedya Akademi', en: 'Nişantaşı University SEM and Acunmedya Akademi' },
  detail: { tr: '260 saat, 2023', en: '260 hours, 2023' },
  certificate: 'https://drive.google.com/file/d/1td_jb7ZlUajJ83do53FF0P5L1p30Ewmi/view?usp=sharing',
  highSchool: { tr: 'Açık Öğretim Lisesi, 2020', en: 'Open Education High School, 2020' },
};
