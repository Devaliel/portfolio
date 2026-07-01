/* ============================================================
   COMP DUNGEON — content data (single source of truth)
   Attached to global: window.COMP.data
   ============================================================ */
(function () {
  const COMP = (window.COMP = window.COMP || {});

  COMP.data = {
    profile: {
      name: "Kennie Mandolang",
      suffix: "S.T",
      alias: "darkzill",
      race: "Fullstack Engineer",
      level: 27,
      alignment: "Neutral",
      origin: "Manado, Indonesia",
      title: "DEVIL SUMMONER // FULLSTACK ENGINEER",
      roles: [
        "Fullstack Developer",
        "Backend Engineer · Spring Boot",
        "Database Designer",
        "Network & Security Engineer",
      ],
      bio: [
        "A junior informatics engineer with hands-on experience across the full testing spectrum — performance, functional, integration, system, and user acceptance — plus a strong foundation in network infrastructure modeling and development.",
        "Currently an IT Specialist / DevOps / Programmer at RSUD Dr. Sam Ratulangi, designing and running health information systems, while taking on freelance software projects across mobile, desktop, and web.",
      ],
      dimensions: [
        { icon: "</>", title: "Fullstack & Backend", desc: "Spring Boot & Java backends, REST APIs, mobile & web apps." },
        { icon: "▣", title: "Database Design", desc: "Modeling, integration, and secure data management for real systems." },
        { icon: "✠", title: "Network & Security", desc: "LAN modeling, firewalls, network forensic & ethical hacking." },
      ],
    },

    // Skill groups shown as "affinities"
    skills: [
      { label: "Backend", kana: "バックエンド", items: ["Java", "Spring Boot", "Python", "REST API", "Data Structures & Algorithms"] },
      { label: "Frontend & Mobile", kana: "フロント", items: ["Vue.js", "JavaScript", "Dart", "Flutter", "Adobe XD"] },
      { label: "Database & Design", kana: "データベース", items: ["Database Modeling", "SIMRS Khanza", "RAD", "System Architecture"] },
      { label: "DevOps & Tools", kana: "デブオプス", items: ["Docker", "Jenkins", "Kubernetes", "Linux", "Git", "VS Code"] },
      { label: "Network & Security", kana: "セキュリティ", items: ["Cisco Packet Tracer", "MikroTik (MTCNA)", "Network Forensic", "Ethical Hacking", "Firewall", "Microcontroller"] },
    ],

    experience: [
      {
        date: "2022 — Present",
        role: "IT Specialist / DevOps / Programmer",
        org: "RSUD Dr. Sam Ratulangi",
        points: [
          "Designed & implemented a health information system to streamline patient data management.",
          "Built custom modules: patient records, lab results, medication & billing integration.",
          "Automated build, test & deploy with Jenkins, Docker, and Kubernetes.",
          "Configured servers, databases & networking; added monitoring and security controls.",
        ],
      },
      {
        date: "2015 — Present",
        role: "Software Engineer (Freelance)",
        org: "Independent",
        points: [
          "Software design & development across mobile, desktop, and web.",
          "Analyzed client software requirements and evaluated hardware/software interfaces.",
          "API budgeting and usage control.",
        ],
      },
      {
        date: "2017 — 2019",
        role: "Network Engineer",
        org: "PT Tri Sula Jaya Bersama",
        points: [
          "Software & hardware network integration; LAN & wireless modeling.",
          "Bandwidth control, firewall security, diagnosis & troubleshooting.",
          "Field coordinator / network model designer for IT infrastructure projects (schools, libraries, BKKBN).",
        ],
      },
      {
        date: "2013 — 2017",
        role: "Physics Laboratory Assistant",
        org: "De La Salle Manado",
        points: [
          "Lab inventory & usage management.",
          "Developed lab software for attendance control.",
        ],
      },
    ],

    // The flagship "boss" demon
    featured: {
      name: "TujuhBintang",
      subtitle: "POS & Workshop Management System",
      version: "v1.0.0",
      privateRepo: true,
      desc: "A complete point-of-sale and management system for an AC (air-conditioning) workshop — built end-to-end with role-based access control, multi-mechanic work orders, full inventory tracking, and analytics reporting.",
      features: [
        "Auth & RBAC — 3 roles: Owner, Kasir, Montir",
        "Work Order system — multi-mechanic, service catalog + free-form actions",
        "POS / Kasir — checkout & transaction flow",
        "Inventory — stock, freon tracking, purchase orders with partial receiving & returns, suppliers, stock condition",
        "Analytics dashboard + 5-tab reports (sales / inventory / freon / customers / mechanics)",
        "Unified customer & vehicle management",
      ],
      stack: ["Next.js 14", "TypeScript", "Prisma", "MySQL", "RBAC"],
      swatches: ["#0d9488", "#14b8a6", "#0f766e"],
    },

    // Regular projects grouped by year in the UI
    projects: [
      { name: "beckend-web-ygo-mdo", desc: "Backend for a Yu-Gi-Oh themed web app, built in Java.", tags: ["Java", "REST API"], repo: "https://github.com/Devaliel/beckend-web-ygo-mdo", year: 2025 },
      { name: "RSUD Attendance App", desc: "Staff attendance application for RSUD Sam Ratulangi.", tags: ["JavaScript", "Web App"], repo: "https://github.com/Devaliel/AplikasiAbsensiRSUDSAMRAT", year: 2024 },
      { name: "PoliSpringBeckend", desc: "Spring Boot backend service for a polyclinic/health module — REST API and data layer.", tags: ["Java", "Spring Boot"], repo: "https://github.com/Devaliel/PoliSpringBeckend", year: 2023 },
      { name: "RSUD Procurement System", desc: "Goods & services procurement information system for RSUD Dr. Sam Ratulangi.", tags: ["Java", "System Design"], repo: "https://github.com/Devaliel/SistemInformasiPengadaanRsudSamrat", year: 2023 },
      { name: "RSUD Procurement — Backend", desc: "Backend service powering the procurement application for RSUD Dr. Sam Ratulangi Tondano.", tags: ["Java", "Backend"], repo: "https://github.com/Devaliel/BeckEndPengadaanTesting", year: 2023 },
      { name: "RSUD Procurement — Frontend", desc: "Front-end client for the RSUD procurement application.", tags: ["JavaScript", "Frontend"], repo: "https://github.com/Devaliel/FrontEndPengadaanRS-testing", year: 2023 },
      { name: "RSUD Registration — Frontend", desc: "Front-end for the patient registration system at RSUD Dr. Sam Ratulangi.", tags: ["JavaScript", "Frontend"], repo: "https://github.com/Devaliel/FrontEndPendaftaranTesting", year: 2023 },
      { name: "RSU Kirana — Web Portal", desc: "Front-end web portal for RSU Kirana hospital.", tags: ["Vue.js", "Frontend"], repo: "https://github.com/Devaliel/FrontEndWeb-RSUKirana", year: 2023 },
      { name: "Gery Kios (Vue)", desc: "Point-of-sale / kiosk front-end built with Vue. Includes a live deployment.", tags: ["Vue.js", "Frontend"], repo: "https://github.com/Devaliel/vue_gery_kios", demo: "https://vue-gery-kios-4xcu.vercel.app", year: 2023 },
      { name: "simple_menu_vue", desc: "Lightweight menu component/app built with Vue.", tags: ["Vue.js"], repo: "https://github.com/Devaliel/simple_menu_vue", year: 2023 },
      { name: "bcp_generator", desc: "Java utility / generator tool.", tags: ["Java", "Tooling"], repo: "https://github.com/Devaliel/bcp_generator", year: 2023 },
    ],

    awards: {
      achievements: [
        "1st Place — LKS National Networking Competition, Tomohon region (2012)",
        "Top 10 — National CTF Ethical Hacking inter-university, Bali (2016)",
        "Top 10 — National English Debate, Kopertis XI, Makassar (2014–2015)",
      ],
      certifications: [
        "MikroTik MTCNA — Network Security (2015–2022)",
        "Network Forensic & Ethical Hacking — STIKOM Bali (2016)",
        "SIMRS Khanza — Database & Security Administrator (2021–2022)",
        "Fuzzy Logic Algorithm — De La Salle Manado (2016)",
      ],
      education: [
        "B.Eng. Informatics Engineering — De La Salle Catholic University of Manado (2013–2019)",
        "Vice President, Student Executive Board (BEM)",
        "SMK Kristen 1 Tomohon — Computer & Network Engineering (Honor Roll, 2013)",
      ],
    },

    contact: {
      intro: "Open to fullstack, backend, and network/security opportunities — full-time or freelance. Will you form a contract?",
      methods: [
        { key: "Email", value: "Mkennie.10@gmail.com", href: "mailto:Mkennie.10@gmail.com", glyph: "✉" },
        { key: "WhatsApp", value: "+62 813-5575-8016", href: "https://wa.me/6281355758016", glyph: "☎" },
        { key: "GitHub", value: "github.com/Devaliel", href: "https://github.com/Devaliel", glyph: "❖" },
        { key: "Location", value: "Manado, Indonesia", href: null, glyph: "✶" },
      ],
      cv: "assets/cv/Kennie-Mandolang-CV.pdf",
    },
  };

  // Demon encounter pool — each tied to a piece of real content.
  // talk = flavor reveal; section = which panel ANALYZE opens.
  // The summoner (player) — used by the battle system in encounter.js
  COMP.data.player = {
    name: "SUMMONER",
    hp: 44, maxHp: 44,
    mp: 14, maxMp: 14,
    atk: 9,
    skills: [
      { name: "EXPLOIT", cost: 6, kind: "attack", power: 16,
        line: "You breach the demon's defenses — critical payload delivered!" },
      { name: "FIREWALL", cost: 5, kind: "heal", power: 16,
        line: "You raise a firewall — integrity restored." },
    ],
  };

  // hp/atk drive the turn-based battle; TUJUHBINTANG (boss) is the tankiest.
  COMP.data.demons = [
    { name: "JAVA", epithet: "the Eternal Daemon", glyph: "☕", race: "Tyrant", hp: 26, atk: 6,
      talk: "“I have served this summoner since the beginning — Spring Boot rises at my command.”", section: "skills" },
    { name: "MIKROTIK", epithet: "the Gatekeeper", glyph: "✦", race: "Fallen", hp: 24, atk: 7,
      talk: "“No packet passes without my blessing. MTCNA-certified, firewall-forged.”", section: "skills" },
    { name: "PYTHON", epithet: "the Serpent of Scripts", glyph: "🐍", race: "Snake", hp: 22, atk: 6,
      talk: "“I coil through automation and data. Speak, and I shall parse.”", section: "skills" },
    { name: "DOCKER", epithet: "the Vessel Lord", glyph: "❖", race: "Machine", hp: 28, atk: 7,
      talk: "“Within me, every service is contained. Jenkins and Kubernetes are my heralds.”", section: "experience" },
    { name: "TUJUHBINTANG", epithet: "the Seven-Star Sovereign", glyph: "★", race: "Boss", hp: 48, atk: 9,
      talk: "“The strongest demon registered — a full POS & workshop realm. RBAC, work orders, inventory… all bow to me.”", section: "projects" },
    { name: "KHANZA", epithet: "the Keeper of Records", glyph: "▣", race: "Divine", hp: 26, atk: 6,
      talk: "“Patient records, billing, ledgers — the hospital's memory flows through my database.”", section: "experience" },
    { name: "CTF", epithet: "the Flag Hunter", glyph: "⚑", race: "Avenger", hp: 20, atk: 8,
      talk: "“Top 10 nationals in ethical hacking. I smell vulnerabilities in the dark.”", section: "awards" },
    { name: "VUE", epithet: "the Reactive Spirit", glyph: "◈", race: "Fairy", hp: 20, atk: 5,
      talk: "“Frontends bloom where I tread — kiosks, portals, menus, all alive.”", section: "projects" },
  ];

  // Room registry — order matters for menu. id maps to a UI renderer.
  COMP.rooms = [
    { id: "hub", code: "00", name: "Summoning Chamber", label: "ENTRANCE" },
    { id: "about", code: "01", name: "Analysis", label: "ANALYSIS" },
    { id: "skills", code: "02", name: "Affinities", label: "SKILLS" },
    { id: "experience", code: "03", name: "History", label: "HISTORY" },
    { id: "projects", code: "04", name: "Compendium", label: "COMPENDIUM" },
    { id: "awards", code: "05", name: "Trophies", label: "TROPHIES" },
    { id: "contact", code: "06", name: "Contract", label: "CONTRACT" },
  ];
})();
