import type { ApiResult, Faq, Partner, Person, PersonCategory, Project, Story, Track } from "@/lib/api/types";

/**
 * Static site content (replaces the former Spring Boot content API). DevTech is an informational site with no CMS —
 * content changes with a developer + deploy (ARCHITECTURE §16) — so the content lives here as typed, bilingual data
 * instead of in a database.
 *
 * PLACEHOLDER CONTENT: ported verbatim from the previous `R__content_*.sql` seed files. Every visible string is marked
 * "Nümunə" / "Sample" / "[Placeholder]" on purpose; no real people, organizations, photos or links. Replace with
 * approved real content before launch (see docs/CONTENT-GUIDE.md).
 *
 * Each getter mirrors the old server client (`getTracks`, `getPeople`, …) and returns the same `ApiResult<T[]>` shape,
 * so the section components are unchanged. Items are listed in display order.
 */

type ContentLocale = "az" | "en";
const toLocale = (lang: string): ContentLocale => (lang === "en" ? "en" : "az");

// ---------------------------------------------------------------------------- Tracks (Find your path)

interface TrackText {
  title: string;
  shortDescription: string | null;
  description: string | null;
  skills: string[];
}

const PLACEHOLDER_TRACK_DESC_AZ = "Bu, nümunə mətnidir. Real istiqamət təsviri DevTech komandası tərəfindən əlavə olunacaq.";
const PLACEHOLDER_TRACK_DESC_EN = "This is placeholder text. The real track description will be added by the DevTech team.";

const TRACKS: { slug: string; level: Track["level"]; technologies: string[]; iconKey: string | null; az: TrackText; en: TrackText }[] = [
  {
    slug: "backend",
    level: "BEGINNER",
    technologies: ["Java", "Spring Boot", "PostgreSQL"],
    iconKey: "server",
    az: { title: "Nümunə: Backend inkişafı", shortDescription: "Server tərəfi tətbiqlərin necə qurulduğunu öyrən.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["API dizaynı", "Verilənlər bazası", "Testləşdirmə"] },
    en: { title: "Sample: Backend development", shortDescription: "Learn how server-side applications are built.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["API design", "Databases", "Testing"] },
  },
  {
    slug: "frontend",
    level: "BEGINNER",
    technologies: ["HTML", "CSS", "TypeScript", "React"],
    iconKey: "layout",
    az: { title: "Nümunə: Frontend inkişafı", shortDescription: "İstifadəçinin gördüyü interfeysləri qur.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["Responsiv dizayn", "Əlçatanlıq", "Komponentlər"] },
    en: { title: "Sample: Frontend development", shortDescription: "Build the interfaces people see and use.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["Responsive design", "Accessibility", "Components"] },
  },
  {
    slug: "mobile",
    level: "INTERMEDIATE",
    technologies: ["Kotlin", "Swift", "Flutter"],
    iconKey: "smartphone",
    az: { title: "Nümunə: Mobil inkişaf", shortDescription: "Telefonlar üçün tətbiqlər hazırla.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["Mobil UI", "Offline iş", "Tətbiq mağazaları"] },
    en: { title: "Sample: Mobile development", shortDescription: "Create apps for phones.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["Mobile UI", "Offline support", "App stores"] },
  },
  {
    slug: "data-ai",
    level: "INTERMEDIATE",
    technologies: ["Python", "SQL", "pandas"],
    iconKey: "chart",
    az: { title: "Nümunə: Data və süni intellekt", shortDescription: "Verilənlərdən nəticə çıxarmağı öyrən.", description: PLACEHOLDER_TRACK_DESC_AZ, skills: ["Data analizi", "Vizuallaşdırma", "Maşın öyrənməsi əsasları"] },
    en: { title: "Sample: Data and AI", shortDescription: "Learn to draw conclusions from data.", description: PLACEHOLDER_TRACK_DESC_EN, skills: ["Data analysis", "Visualization", "Machine learning basics"] },
  },
];

export function getTracks(lang: string): ApiResult<Track[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: TRACKS.map((t) => ({
      slug: t.slug,
      locale,
      title: t[locale].title,
      shortDescription: t[locale].shortDescription,
      description: t[locale].description,
      skills: t[locale].skills,
      level: t.level,
      technologies: t.technologies,
      iconKey: t.iconKey,
    })),
  };
}

// ---------------------------------------------------------------------------- People (team, mentors, speakers)

interface PersonText {
  roleTitle: string;
  organization: string | null;
  /** Short one-line summary shown on the card (falls back to bio when absent). */
  summary?: string | null;
  /** Full text shown in the details dialog. */
  bio: string | null;
}

const PLACEHOLDER_BIO_AZ = "Bu, nümunə mətnidir.";
const PLACEHOLDER_BIO_EN = "This is placeholder text.";

interface PersonEntry {
  slug: string;
  category: PersonCategory;
  fullName: string;
  /** Chair of the community — highlighted at the top of the team section. */
  featured?: boolean;
  /** Served from /public, e.g. "/images/people/khadija-ahmadova.jpg". null → initials. */
  photoUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  instagramUrl?: string | null;
  websiteUrl?: string | null;
  az: PersonText;
  en: PersonText;
}

// Founding team ("Təsisçi heyət"). The chair is listed first and featured. `bio` holds the detail-dialog text
// (currently the short role summary — to be replaced with the longer bios the team provides). Photos go in
// frontend/public/images/people/ and are wired via `photoUrl` once the image files are added.
const PEOPLE: PersonEntry[] = [
  {
    slug: "khadija-ahmadova",
    category: "TEAM",
    fullName: "Khadija Ahmadova",
    featured: true,
    photoUrl: "/images/people/khadija-ahmadova.jpg",
    linkedinUrl: "https://www.linkedin.com/in/khadija-ahmadova-505293399/",
    instagramUrl: "https://www.instagram.com/xadicadigital/",
    az: {
      roleTitle: "İcma rəhbəri",
      organization: null,
      summary: "Strateji istiqamət, universitetlə əlaqə və komandanın koordinasiyası.",
      bio: "Xədicə Əhmədova informasiya texnologiyaları sahəsində təhsil alan, proqram təminatının hazırlanması, texnoloji innovasiyalar və layihələrin idarə olunması istiqamətlərində inkişaf edən gənc IT mütəxəssisidir.\n\nOnun peşəkar maraqları əsasən Java Backend Development, proqram mühəndisliyi və texnologiya əsaslı həllərin yaradılması ətrafında formalaşır. Java, Spring Boot və PostgreSQL texnologiyaları üzrə praktiki biliklərini inkişaf etdirərək müxtəlif proqramlaşdırma layihələri və texniki təşəbbüslər üzərində çalışır.\n\nTexniki fəaliyyətləri ilə yanaşı, Xədicə liderlik, komanda idarəçiliyi və icma quruculuğu istiqamətlərində də aktivdir. DevTech-in təsisçisi və Community Lead-i olaraq tələbələrin texnologiya sahəsində inkişafını dəstəkləyən, praktiki təcrübə və əməkdaşlıq imkanları yaradan təşəbbüslərə rəhbərlik edir.\n\nSABAH.academy-nin Entrepreneurship proqramını tamamlaması onun maraq dairəsinin yalnız texnologiya ilə məhdudlaşmadığını, həmçinin sahibkarlıq, biznes düşüncəsi, innovasiya və layihələrin inkişafını da əhatə etdiyini göstərir.\n\nXədicə texniki bilikləri, təşəbbüskarlığı və liderlik bacarıqlarını birləşdirərək texnologiya ekosistemində dəyər yaradan layihələrin formalaşdırılmasına töhfə verməyi hədəfləyir.",
    },
    en: {
      roleTitle: "Community Lead",
      organization: null,
      summary: "Strategic direction, university relations and coordinating the team.",
      bio: "Khadija Ahmadova is a young IT professional studying information technology and growing in software development, technological innovation and project management.\n\nHer professional interests center mainly on Java backend development, software engineering and building technology-based solutions. She develops her hands-on knowledge of Java, Spring Boot and PostgreSQL while working on various programming projects and technical initiatives.\n\nAlongside her technical work, Khadija is also active in leadership, team management and community building. As the founder and Community Lead of DevTech, she leads initiatives that support students' growth in technology and create opportunities for hands-on experience and collaboration.\n\nCompleting SABAH.academy's Entrepreneurship programme shows that her interests reach beyond technology into entrepreneurship, business thinking, innovation and project development.\n\nBy combining technical knowledge, entrepreneurial drive and leadership skills, Khadija aims to contribute to building projects that create value in the technology ecosystem.",
    },
  },
  {
    slug: "adam-hasanov",
    category: "TEAM",
    fullName: "Adam Hasanov",
    photoUrl: "/images/people/adam-hasanov.jpg",
    linkedinUrl: "https://www.linkedin.com/in/adam-hasanov-425537391/",
    az: {
      roleTitle: "İcma rəhbərinin müavini",
      organization: null,
      summary: "İdarəetmə və fəaliyyət proseslərinin koordinasiyası.",
      bio: "Adəm Həsənov Data Analytics, süni intellekt və innovasiya sahələrinə maraq göstərən, texnologiyanın biznes və real həyat problemlərinin həllində tətbiqinə fokuslanan gənc mütəxəssisdir.\n\nBakı Mühəndislik Universitetində Data Analytics üzrə təhsil alan Adəm, analitik düşüncə, məlumatların təhlili və texnoloji həllərin hazırlanması istiqamətində biliklərini inkişaf etdirir. Akademik fəaliyyətini müxtəlif təlim proqramları, hackathonlar və innovasiya təşəbbüslərində iştirakı ilə tamamlayır.\n\nVISTAR Center of Excellence proqramında iştirakı zamanı innovasiya, sahibkarlıq, kosmik texnologiyalar və süni intellekt əsaslı tətbiqlər üzrə təcrübə qazanıb. Eyni zamanda startup ekosistemi, layihələrin inkişafı, ideyaların prototipləşdirilməsi və təqdimatı istiqamətlərində maraq və təcrübəsini genişləndirir.\n\nAdəm texnologiyanın yalnız texniki tərəfi ilə deyil, həm də onun yaratdığı biznes imkanları və innovativ perspektivlərlə maraqlanır. Davamlı öyrənmə, əməkdaşlıq və yeni ideyaların reallaşdırılması onun peşəkar inkişafının əsas istiqamətlərindəndir.",
    },
    en: {
      roleTitle: "Deputy Community Lead",
      organization: null,
      summary: "Coordinating management and operational processes.",
      bio: "Adam Hasanov is a young professional interested in data analytics, artificial intelligence and innovation, focused on applying technology to business and real-life problems.\n\nStudying data analytics at Baku Engineering University, Adam develops his skills in analytical thinking, data analysis and building technological solutions. He complements his academic work by taking part in various training programmes, hackathons and innovation initiatives.\n\nDuring the VISTAR Center of Excellence programme he gained experience in innovation, entrepreneurship, space technologies and AI-based applications. He is also expanding his interest and experience in the startup ecosystem, project development, and prototyping and presenting ideas.\n\nAdam is interested not only in the technical side of technology but also in the business opportunities and innovative perspectives it creates. Continuous learning, collaboration and bringing new ideas to life are central to his professional growth.",
    },
  },
  {
    slug: "turqan-ciragzade",
    category: "TEAM",
    fullName: "Turqan Çıraqzadə",
    photoUrl: "/images/people/turqan-ciragzade.jpg",
    linkedinUrl: "https://www.linkedin.com/in/turganchiragzade/",
    az: {
      roleTitle: "AI/ML Mentor",
      organization: null,
      summary: "Süni intellekt və Machine Learning üzrə mentorluq.",
      bio: "Turqan Çıraqzadə süni intellekt, Data Science və Machine Learning sahələrində ixtisaslaşmağa yönəlmiş, texnologiyanın real problemlərin həllində tətbiqinə xüsusi maraq göstərən gənc mütəxəssisdir.\n\nBakı Mühəndislik Universitetinin SABAH proqramında İnformasiya Texnologiyaları üzrə təhsil alır və Div Academy-də Data Science istiqamətində biliklərini dərinləşdirir. Peşəkar inkişafını praktiki layihələr, texnoloji yarışlar və innovasiya proqramlarında iştirakı ilə davam etdirir.\n\nHackathon və innovasiya layihələrində komanda rəhbəri kimi təcrübə qazanmış, süni intellekt əsaslı həllərin hazırlanması və layihələrin idarə olunması istiqamətində fəaliyyət göstərmişdir. Digital Challenge Azerbaijan 2026 müsabiqəsinin finalçısı, TechConnect AI Hackathon 2026-nın isə 4-cü yer mükafatçısıdır.\n\nTechBrains Baku 2026 tədbirində süni intellekt və maşın öyrənməsi mövzusunda spiker kimi çıxış edərək texniki biliklərini daha geniş auditoriya ilə bölüşmək imkanı əldə etmişdir.\n\nTurqanın əsas maraq dairəsinə süni intellekt, məlumat analitikası, innovasiya, texnoloji tədqiqatlar və bilik mübadiləsi daxildir. O, texnologiya sahəsində həm fərdi inkişafı, həm də komanda şəklində yeni ideyaların reallaşdırılmasını prioritet hesab edir.",
    },
    en: {
      roleTitle: "AI/ML Mentor",
      organization: null,
      summary: "Mentoring in artificial intelligence and machine learning.",
      bio: "Turqan Çıraqzadə is a young professional specialising in artificial intelligence, data science and machine learning, with a particular interest in applying technology to solve real-world problems.\n\nHe studies information technology in the SABAH programme at Baku Engineering University and deepens his knowledge in data science at Div Academy. He advances his career through hands-on projects, technology competitions and innovation programmes.\n\nHe has gained experience as a team lead in hackathons and innovation projects, working on AI-based solutions and project management. He is a finalist of Digital Challenge Azerbaijan 2026 and a 4th-place winner of TechConnect AI Hackathon 2026.\n\nAt TechBrains Baku 2026 he spoke on artificial intelligence and machine learning, sharing his technical knowledge with a wider audience.\n\nTurqan's main interests include artificial intelligence, data analytics, innovation, technology research and knowledge sharing. He values both personal growth and bringing new ideas to life as a team.",
    },
  },
  {
    slug: "mehin-mesediyeva",
    category: "TEAM",
    fullName: "Mehin Məşədiyeva",
    photoUrl: "/images/people/mehin-mesediyeva.jpg",
    linkedinUrl: "https://www.linkedin.com/in/mehin-məşədiyeva-b05a88400",
    az: {
      roleTitle: "Koordinator",
      organization: null,
      bio: "Mehin Məşədiyeva Elektrik və Elektronika Mühəndisliyi sahəsində təhsil alan, texnologiya, innovasiya və yeni həllərin yaradılmasına maraq göstərən gənc mütəxəssisdir.\n\nAkademik biliklərini praktiki layihələr və texnoloji təşəbbüslərlə inkişaf etdirməyə önəm verir. Müxtəlif hackathonlarda iştirakı ona komanda işi, ideyaların reallaşdırılması və texnologiyanın real problemlərin həllində tətbiqi istiqamətində təcrübə qazandırır.\n\nTechConnect Week 2026 çərçivəsində keçirilən Süni İntellekt Hakatonunda OfferGuard layihəsinin komanda üzvlərindən biri kimi III yerə layiq görülüb. Həmçinin Replit AI & Dev Hackathon Baku-da Cupid layihəsi üzərində çalışaraq proqram təminatının hazırlanması və innovativ ideyaların məhsula çevrilməsi prosesində iştirak edib.\n\nMehinin əsas maraq dairəsinə mühəndislik, texnoloji innovasiyalar, süni intellekt və layihə əsaslı komanda fəaliyyəti daxildir. O, davamlı öyrənməyi, yeni təcrübələr qazanmağı və texnologiya sahəsində yaradıcı həllərin hazırlanmasına töhfə verməyi hədəfləyir.",
    },
    en: {
      roleTitle: "Coordinator",
      organization: null,
      bio: "Mehin Məşədiyeva is a young professional studying electrical and electronics engineering, interested in technology, innovation and creating new solutions.\n\nShe values developing her academic knowledge through hands-on projects and technology initiatives. Taking part in various hackathons gives her experience in teamwork, turning ideas into reality and applying technology to solve real problems.\n\nAt the Artificial Intelligence Hackathon held during TechConnect Week 2026, she took third place as a team member of the OfferGuard project. She also worked on the Cupid project at Replit AI & Dev Hackathon Baku, taking part in software development and turning innovative ideas into a product.\n\nMehin's main interests include engineering, technological innovation, artificial intelligence and project-based teamwork. She aims to keep learning, gain new experience and contribute to building creative solutions in technology.",
    },
  },
  {
    slug: "emil-alishov",
    category: "TEAM",
    fullName: "Emil Alishov",
    photoUrl: "/images/people/emil-alishov.jpg",
    linkedinUrl: "https://www.linkedin.com/in/emil-alışov-32911931b",
    az: {
      roleTitle: "Backend Python Mentor",
      organization: null,
      bio: "Emil Alışov proqram təminatının hazırlanması və backend development sahəsinə maraq göstərən, texniki biliklərini praktiki layihələr və davamlı öyrənmə vasitəsilə inkişaf etdirən gənc mütəxəssisdir.\n\nBackend proqramlaşdırma istiqamətində ixtisaslaşaraq server tərəfli tətbiqlərin hazırlanması, verilənlər bazaları və proqram təminatının arxitekturası sahələrində biliklərini genişləndirir.\n\nTexniki biliklərini paylaşmağa və digər tələbələrin inkişafına dəstək olmağa xüsusi önəm verən Emil, DevTech-də Backend Python Mentor kimi fəaliyyət göstərir. Bu rol çərçivəsində proqramlaşdırma biliklərinin paylaşılması, praktiki öyrənmə mühitinin formalaşdırılması və tələbələrin texniki inkişafının dəstəklənməsinə töhfə verir.\n\nOnun əsas maraq dairəsinə backend engineering, proqram təminatının hazırlanması, verilənlər bazaları və texnoloji layihələrin inkişafı daxildir.",
    },
    en: {
      roleTitle: "Backend Python Mentor",
      organization: null,
      bio: "Emil Alışov is a young professional interested in software development and backend development, developing his technical knowledge through hands-on projects and continuous learning.\n\nSpecialising in backend programming, he expands his knowledge in building server-side applications, databases and software architecture.\n\nPlacing special value on sharing his technical knowledge and supporting other students' growth, Emil works as a Backend Python Mentor at DevTech. In this role he contributes to sharing programming knowledge, shaping a hands-on learning environment and supporting students' technical growth.\n\nHis main interests include backend engineering, software development, databases and the development of technology projects.",
    },
  },
  {
    slug: "mehemmed-rza-cahangirov",
    category: "TEAM",
    fullName: "Məhəmməd Rza Cahangirov",
    photoUrl: "/images/people/mehemmed-rza-cahangirov.jpg",
    linkedinUrl: "https://www.linkedin.com/in/mahammad-rza-jahangirov",
    az: {
      roleTitle: "Java Backend Mentor",
      organization: null,
      bio: "Məhəmməd Rza Cahangirov proqram təminatının hazırlanması və backend mühəndisliyi sahəsində ixtisaslaşan, Java ekosistemi və korporativ proqram həllərinin yaradılması istiqamətində praktiki təcrübə qazanan gənc proqram təminatı mühəndisidir.\n\nBakı Mühəndislik Universitetində Kompüter Elmləri üzrə təhsil alır. Peşəkar inkişafını əsasən Java, Spring Boot, PostgreSQL və müasir backend arxitekturaları üzərində qurur. Müxtəlif miqyaslı proqram layihələrinin hazırlanmasında iştirak edərək API dizaynı, verilənlər bazasının idarə olunması, sistem təhlükəsizliyi və proqram təminatının arxitekturası üzrə təcrübəsini genişləndirir.\n\nOnun diqqətçəkən layihələrindən biri çoxşirkətli idarəetmə sistemlərini əhatə edən SpecialService ERP/SaaS platformasıdır. Layihə çərçivəsində backend arxitekturası, çoxşirkətli məlumat izolyasiyası, autentifikasiya, rol əsaslı giriş idarəetməsi və müxtəlif biznes modullarının hazırlanması üzərində çalışıb.\n\nTexniki biliklərini paylaşmağa da xüsusi önəm verən Məhəmməd BoostCamp 9.0 proqramında Java Backend mentoru kimi fəaliyyət göstərib. Bu təcrübə ona həm tədris, həm də digər tələbələrin texniki inkişafına dəstək olmaq imkanı qazandırıb.\n\nMəhəmmədin əsas peşəkar maraqları backend engineering, sistem arxitekturası, enterprise software development və miqyaslana bilən proqram həllərinin hazırlanmasıdır.",
    },
    en: {
      roleTitle: "Java Backend Mentor",
      organization: null,
      bio: "Məhəmməd Rza Cahangirov is a young software engineer specialising in software development and backend engineering, gaining hands-on experience in the Java ecosystem and building enterprise software solutions.\n\nHe studies computer science at Baku Engineering University. He builds his career mainly on Java, Spring Boot, PostgreSQL and modern backend architectures. By taking part in software projects of various scales, he expands his experience in API design, database management, system security and software architecture.\n\nOne of his notable projects is SpecialService, an ERP/SaaS platform covering multi-company management systems. On this project he worked on the backend architecture, multi-tenant data isolation, authentication, role-based access control and building various business modules.\n\nPlacing special value on sharing his technical knowledge, he worked as a Java backend mentor in the BoostCamp 9.0 programme. This experience gave him the opportunity both to teach and to support other students' technical growth.\n\nMəhəmməd's main professional interests are backend engineering, system architecture, enterprise software development and building scalable software solutions.",
    },
  },
  {
    slug: "cahid-mahmudzade",
    category: "TEAM",
    fullName: "Cahid Mahmudzadə",
    photoUrl: "/images/people/cahid-mahmudzade.jpg",
    linkedinUrl: "https://www.linkedin.com/in/cahid-mahmudzadə-6bb55a3aa",
    az: {
      roleTitle: "Frontend Mentor",
      organization: null,
      bio: "Cahid Mahmudov frontend development, UI/UX dizayn və rəqəmsal məhsulların hazırlanması istiqamətlərinə maraq göstərən, texniki və yaradıcı yanaşmanı birləşdirməyə çalışan gənc mütəxəssisdir.\n\nBakı Mühəndislik Universitetində təhsil alan Cahid veb texnologiyaları, istifadəçi təcrübəsi və müasir interfeyslərin hazırlanması sahəsində biliklərini inkişaf etdirir. Onun əsas maraq dairəsinə istifadəçi ehtiyaclarına uyğun, funksional və estetik baxımdan düşünülmüş rəqəmsal məhsulların yaradılması daxildir.\n\nTechConnect Week 2026 çərçivəsində keçirilən AI Hackathon-da OfferGuard komandasının üzvü kimi iştirak edərək süni intellekt əsaslı HR həllinin hazırlanmasına töhfə verib. Bu təcrübə ona məhdud zaman çərçivəsində komanda ilə işləmək, ideyaları məhsula çevirmək və texniki problemlərə yaradıcı yanaşmaq imkanı qazandırıb.\n\nCahid həmçinin müxtəlif texnoloji tədbirlərdə və təlimlərdə iştirak edərək biliklərini genişləndirir. Onun peşəkar inkişafında frontend mühəndisliyi, UI/UX dizayn, məhsul düşüncəsi və texnologiya vasitəsilə istifadəçi problemlərinin həlli əsas yer tutur.",
    },
    en: {
      roleTitle: "Frontend Mentor",
      organization: null,
      bio: "Cahid Mahmudov is a young professional interested in frontend development, UI/UX design and building digital products, striving to combine technical and creative approaches.\n\nStudying at Baku Engineering University, Cahid develops his knowledge of web technologies, user experience and building modern interfaces. His main interests include creating digital products that meet user needs and are thoughtful both functionally and aesthetically.\n\nAt the AI Hackathon held during TechConnect Week 2026, he took part as a member of the OfferGuard team and contributed to building an AI-based HR solution. This experience gave him the opportunity to work with a team under tight time constraints, turn ideas into a product and approach technical problems creatively.\n\nCahid also expands his knowledge by taking part in various technology events and trainings. Frontend engineering, UI/UX design, product thinking and solving user problems through technology play a central role in his professional growth.",
    },
  },
  {
    slug: "elgun-zalzade",
    category: "TEAM",
    fullName: "Elgün Zalzadə",
    photoUrl: "/images/people/elgun-zalzade.jpg",
    linkedinUrl: "https://www.linkedin.com/in/elgunzalzade/",
    az: {
      roleTitle: "AI/ML Mentor",
      organization: null,
      bio: "Elgün Zalzadə informasiya texnologiyaları, kibertəhlükəsizlik və proqram təminatının hazırlanması sahələrinə maraq göstərən, texniki biliklərini müxtəlif təlim proqramları və praktiki fəaliyyətlər vasitəsilə inkişaf etdirən gənc IT mütəxəssisidir.\n\nBakı Mühəndislik Universitetində təhsil alan Elgün, informasiya təhlükəsizliyi və sistemlərin qorunması istiqamətində biliklərini genişləndirir. BoostCamp 9.0 proqramı çərçivəsində Cyber Security – Blue Team & Red Team istiqamətində intensiv təlim keçərək fərqlənmə sertifikatı əldə edib. Bu təcrübə ona informasiya təhlükəsizliyi, sistem zəifliklərinin təhlili və müdafiə mexanizmləri haqqında praktiki biliklər qazandırıb.\n\nBununla yanaşı, frontend development, proqramlaşdırma və şəbəkə texnologiyaları üzrə biliklərini də inkişaf etdirir. Müxtəlif texniki və ictimai təşəbbüslərdə iştirakı onun komanda işi, ünsiyyət və təşkilatçılıq bacarıqlarının formalaşmasına töhfə verir.\n\nElgünün əsas peşəkar maraqları kibertəhlükəsizlik, informasiya təhlükəsizliyi, proqramlaşdırma və müasir texnoloji sistemlərin öyrənilməsidir. O, davamlı öyrənmə və praktiki təcrübə vasitəsilə IT sahəsində peşəkar inkişafını davam etdirməyi hədəfləyir.",
    },
    en: {
      roleTitle: "AI/ML Mentor",
      organization: null,
      bio: "Elgün Zalzadə is a young IT professional interested in information technology, cybersecurity and software development, developing his technical knowledge through various training programmes and hands-on work.\n\nStudying at Baku Engineering University, Elgün expands his knowledge in information security and systems protection. In the BoostCamp 9.0 programme he completed intensive training in Cyber Security – Blue Team & Red Team and earned a certificate of distinction. This experience gave him practical knowledge of information security, analysing system vulnerabilities and defence mechanisms.\n\nAlongside this, he also develops his knowledge of frontend development, programming and network technologies. Taking part in various technical and community initiatives contributes to his teamwork, communication and organisational skills.\n\nElgün's main professional interests are cybersecurity, information security, programming and learning modern technology systems. He aims to continue his professional growth in IT through continuous learning and practical experience.",
    },
  },
  // Speakers who share their experience with the community. Roles/bios drafted from public information
  // (LinkedIn is not directly readable) and awaiting the team's confirmation — not fabricated beyond what was found.
  {
    slug: "elvin-abbasov",
    category: "SPEAKER",
    fullName: "Elvin Abbasov",
    photoUrl: "/images/people/elvin-abbasov-v2.png",
    linkedinUrl: "https://www.linkedin.com/in/elvin-abbasov/",
    az: { roleTitle: "Virtual Azerbaijan Group", organization: null, bio: null },
    en: { roleTitle: "Virtual Azerbaijan Group", organization: null, bio: null },
  },
  {
    slug: "malik-mammadli",
    category: "SPEAKER",
    fullName: "Malik Mammadli",
    photoUrl: "/images/people/malik-mammadli-v2.png",
    linkedinUrl: "https://www.linkedin.com/in/malikmammadli/",
    az: {
      roleTitle: "GDG Baku İcma Lideri",
      organization: "Google Developer Groups Baku",
      summary: "Google Developer Groups Baku icmasına rəhbərlik edir.",
      bio: "Malik Mammadli Google Developer Groups (GDG) Baku icmasının rəhbəridir və texnologiya həvəskarlarını bir araya gətirən tədbirlər, görüşlər və bilik paylaşımı təşəbbüsləri təşkil edir.",
    },
    en: {
      roleTitle: "GDG Baku Community Lead",
      organization: "Google Developer Groups Baku",
      summary: "Leads the Google Developer Groups Baku community.",
      bio: "Malik Mammadli is the lead of the Google Developer Groups (GDG) Baku community, organising events, meetups and knowledge-sharing initiatives that bring technology enthusiasts together.",
    },
  },
  {
    slug: "tural-asgarov",
    category: "SPEAKER",
    fullName: "Tural Asgarov",
    photoUrl: "/images/people/tural-asgarov.png",
    linkedinUrl: "https://www.linkedin.com/in/turalasgar/",
    az: {
      roleTitle: "Proqram Mühəndisi",
      organization: null,
      summary: "Go/Golang üzrə ixtisaslaşan, 10 ildən çox təcrübəli proqram mühəndisi.",
      bio: "Tural Asgarov 10 ildən çox proqram mühəndisliyi təcrübəsinə malik mütəxəssisdir və əsasən Go/Golang ilə backend proqram təminatının hazırlanması üzrə çalışır.",
    },
    en: {
      roleTitle: "Software Engineer",
      organization: null,
      summary: "Software engineer with 10+ years of experience, specialising in Go/Golang.",
      bio: "Tural Asgarov is a software engineer with more than 10 years of experience, working mainly on backend software development with Go/Golang.",
    },
  },
  {
    slug: "orkhan-shirinov",
    category: "SPEAKER",
    fullName: "Orkhan Shirinov",
    photoUrl: "/images/people/orkhan-shirinov.png",
    linkedinUrl: "https://www.linkedin.com/in/orkhanshirin/",
    az: {
      roleTitle: "Senior Proqram Mühəndisi",
      organization: null,
      summary: "AI-native backend və agentic workflow-lar üzrə Senior proqram mühəndisi.",
      bio: "Orkhan Shirinov AI-native backend sistemləri və agentic workflow-lar üzrə ixtisaslaşan Senior Proqram Mühəndisidir. Əsas texnologiyaları AWS, Python, Rust və TypeScript-dir.",
    },
    en: {
      roleTitle: "Senior Software Engineer",
      organization: null,
      summary: "Senior software engineer focused on AI-native backend and agentic workflows.",
      bio: "Orkhan Shirinov is a Senior Software Engineer specialising in AI-native backend systems and agentic workflows. His main technologies include AWS, Python, Rust and TypeScript.",
    },
  },
  {
    slug: "mahammad-hasanov",
    category: "SPEAKER",
    fullName: "Mahammad Hasanov",
    photoUrl: "/images/people/mahammad-hasanov.png",
    linkedinUrl: "https://www.linkedin.com/in/mhasanov1996/",
    az: {
      roleTitle: "Business Analyst Chapter Lead",
      organization: "ABB",
      summary: "ABB-də Business Analyst Chapter Lead.",
      bio: "Mahammad Hasanov ABB-də Business Analyst Chapter Lead vəzifəsində çalışır və 5 ildən çox bu sahədə təcrübəyə malikdir.",
    },
    en: {
      roleTitle: "Business Analyst Chapter Lead",
      organization: "ABB",
      summary: "Business Analyst Chapter Lead at ABB.",
      bio: "Mahammad Hasanov is a Business Analyst Chapter Lead at ABB, with more than 5 years of experience there.",
    },
  },
  {
    slug: "asim-azizov",
    category: "SPEAKER",
    fullName: "Asim Azizov",
    photoUrl: "/images/people/asim-azizov.png",
    linkedinUrl: "https://www.linkedin.com/in/asim-azizov/",
    az: {
      roleTitle: "Biznes Analitik",
      organization: "Kapital Bank",
      summary: "Kapital Bank-da Biznes Analitik.",
      bio: "Asim Azizov Kapital Bank-da Biznes Analitik kimi çalışır və Azərbaycan Dövlət Neft və Sənaye Universitetində magistr təhsili alır.",
    },
    en: {
      roleTitle: "Business Analyst",
      organization: "Kapital Bank",
      summary: "Business Analyst at Kapital Bank.",
      bio: "Asim Azizov works as a Business Analyst at Kapital Bank and is a master's student at Azerbaijan State Oil and Industry University.",
    },
  },
  {
    slug: "huseyn-mammadov",
    category: "SPEAKER",
    fullName: "Huseyn Mammadov",
    photoUrl: "/images/people/huseyn-mammadov.png",
    linkedinUrl: null,
    az: {
      roleTitle: "Computer Vision Mühəndisi",
      organization: "HAL-X",
      summary: "HAL-X-də kompüter görmə (computer vision) üzrə çalışır.",
      bio: "Huseyn Mammadov HAL-X-də kompüter görmə (computer vision) sahəsində çalışır — öz sözləri ilə, kompüterlərə görməyi öyrədir.",
    },
    en: {
      roleTitle: "Computer Vision Engineer",
      organization: "HAL-X",
      summary: "Working on computer vision at HAL-X.",
      bio: "Huseyn Mammadov works on computer vision at HAL-X — in his own words, he lets computers see.",
    },
  },
];

/** How many "coming soon" placeholder cards the team section shows after the real members. */
export const TEAM_RESERVED_SLOTS = 2;

export function getPeople(lang: string, categories: PersonCategory[]): ApiResult<Person[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: PEOPLE.filter((p) => categories.includes(p.category)).map((p) => ({
      slug: p.slug,
      locale,
      category: p.category,
      fullName: p.fullName,
      roleTitle: p[locale].roleTitle,
      organization: p[locale].organization,
      summary: p[locale].summary ?? null,
      bio: p[locale].bio,
      photoUrl: p.photoUrl ?? null,
      linkedinUrl: p.linkedinUrl ?? null,
      githubUrl: p.githubUrl ?? null,
      instagramUrl: p.instagramUrl ?? null,
      websiteUrl: p.websiteUrl ?? null,
      featured: p.featured ?? false,
    })),
  };
}

// ---------------------------------------------------------------------------- Projects

interface ProjectText {
  title: string;
  summary: string | null;
  problem: string | null;
  solution: string | null;
  description: string | null;
}

const PROJECTS: {
  slug: string;
  status: Project["status"];
  techStack: string[];
  year: number | null;
  visualKey: string;
  az: ProjectText;
  en: ProjectText;
}[] = [
  {
    slug: "smart-bus-tracking",
    status: "IN_DEVELOPMENT",
    techStack: ["GPS", "IoT", "Artificial Intelligence", "Real-time Data", "Mobile Application"],
    year: 2026,
    visualKey: "bus",
    az: {
      title: "Ağıllı Avtobus İzləmə Sistemi",
      summary: "Avtobusların doluluğunu və gəlmə vaxtını real vaxtda göstərən, sərnişinlərə alternativ marşrutlar təklif edən ağıllı izləmə sistemi.",
      problem:
        "İctimai nəqliyyatda avtobusların sıxlığı, uzun gözləmə müddəti və sərnişinlərin avtobusun doluluğu barədə əvvəlcədən məlumat ala bilməməsi.",
      solution:
        "GPS, IoT sensorları və süni intellekt vasitəsilə avtobusların doluluğunu və gəlmə vaxtını real vaxtda göstərən, sərnişinlərə alternativ marşrutlar təklif edən sistem.",
      description: null,
    },
    en: {
      title: "Smart Bus Tracking System",
      summary: "A smart tracking system that shows bus occupancy and arrival time in real time and suggests alternative routes to passengers.",
      problem:
        "Crowding on public transport, long waiting times, and passengers having no way to know in advance how full a bus is.",
      solution:
        "A system that uses GPS, IoT sensors and artificial intelligence to show bus occupancy and arrival time in real time and offers passengers alternative routes.",
      description: null,
    },
  },
  {
    slug: "smartpark-uni",
    status: "IN_DEVELOPMENT",
    techStack: ["Computer Vision", "Artificial Intelligence", "IoT", "Image Processing", "Mobile Application"],
    year: 2026,
    visualKey: "parking",
    az: {
      title: "SmartPark Uni",
      summary: "Computer Vision və IoT ilə boş park yerlərini real vaxtda müəyyənləşdirən ağıllı parklanma sistemi.",
      problem:
        "Universitet ətrafında boş park yeri tapmaq çətinliyi, vaxt itkisi və yaranan tıxaclar.",
      solution:
        "Computer Vision və IoT texnologiyaları ilə boş park yerlərini real vaxtda müəyyənləşdirən və istifadəçilərə göstərən ağıllı parklanma sistemi.",
      description: null,
    },
    en: {
      title: "SmartPark Uni",
      summary: "A smart parking system that uses computer vision and IoT to detect free parking spots in real time.",
      problem:
        "The difficulty of finding a free parking spot around the university, wasted time and the traffic it creates.",
      solution:
        "A smart parking system that uses computer vision and IoT to detect free parking spots in real time and show them to users.",
      description: null,
    },
  },
  {
    slug: "routecast",
    status: "IN_DEVELOPMENT",
    techStack: ["Artificial Intelligence", "NLP", "Text-to-Speech", "Offline Processing", "Mobile Application"],
    year: 2026,
    visualKey: "route",
    az: {
      title: "RouteCast",
      summary: "PDF və Word materiallarını AI ilə xülasələşdirən, yolun müddətinə uyğun audio dərslərə çevirən ağıllı öyrənmə tətbiqi.",
      problem:
        "Tələbələrin ictimai nəqliyyatda vaxt itirməsi və yolda dərs materiallarından səmərəli istifadə edə bilməməsi.",
      solution:
        "PDF və Word materiallarını AI vasitəsilə xülasələşdirən, yolun müddətinə uyğun audio dərslərə çevirən və offline rejimdə işləyən ağıllı öyrənmə tətbiqi.",
      description: null,
    },
    en: {
      title: "RouteCast",
      summary: "A smart learning app that summarizes PDF and Word materials with AI and turns them into audio lessons that fit the length of the trip.",
      problem:
        "Students losing time on public transport and being unable to make effective use of study materials while travelling.",
      solution:
        "A smart learning app that uses AI to summarize PDF and Word materials, turns them into audio lessons matched to the trip length, and works offline.",
      description: null,
    },
  },
];

export function getProjects(lang: string): ApiResult<Project[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: PROJECTS.map((p) => ({
      slug: p.slug,
      locale,
      title: p[locale].title,
      summary: p[locale].summary,
      problem: p[locale].problem,
      solution: p[locale].solution,
      description: p[locale].description,
      status: p.status,
      techStack: p.techStack,
      coverImageUrl: null,
      visualKey: p.visualKey,
      repoUrl: null,
      liveUrl: null,
      year: p.year,
    })),
  };
}

// ---------------------------------------------------------------------------- Stories (activities + member stories)

interface StoryText {
  title: string;
  summary: string | null;
  body: string | null;
  location: string | null;
  subjectRole: string | null;
}

const STORIES: {
  slug: string;
  category: Story["category"];
  occurredOn: string | null;
  activityType: Story["activityType"];
  subjectName: string | null;
  coverImageUrl?: string | null;
  galleryImageUrls?: string[];
  az: StoryText;
  en: StoryText;
}[] = [
  {
    slug: "tech-meetup-2026",
    category: "ACTIVITY",
    occurredOn: "2026-12-08",
    activityType: "EVENT",
    subjectName: null,
    coverImageUrl: "/images/stories/tech-meetup-2026.jpg",
    galleryImageUrls: [
      "/images/stories/tech-meetup-2026-g1.jpg",
      "/images/stories/tech-meetup-2026-g2.jpg",
      "/images/stories/tech-meetup-2026-g3.jpg",
    ],
    az: {
      title: "Tech MeetUp — Special Guest: Elvin Abbasov",
      summary:
        "DevTech, CyberTech və InnoTech icmalarının birgə təşkil etdiyi ilk böyük tədbir; xüsusi qonaq Elvin Abbasov.",
      body:
        "İcmalarımızın inkişaf yolunda növbəti mühüm addım DevTech, CyberTech və InnoTech icmalarının bir araya gələrək birgə tədbir təşkil etməsi oldu. Bu görüş fərqli texnologiya istiqamətlərini təmsil edən tələbələri, icma rəhbərlərini və sənaye nümayəndələrini vahid platformada birləşdirmək məqsədi daşıyırdı.\n\nTədbir çərçivəsində iştirakçılar texnologiya sahəsindəki təcrübələrini bölüşmək, yeni insanlarla tanış olmaq, ideyalar mübadiləsi aparmaq və gələcək əməkdaşlıqlar üçün əlaqələr qurmaq imkanı əldə etdilər. Proqramımız həm maarifləndirici çıxışları, həm interaktiv fəaliyyətləri, həm də tələbələrin fəal iştirakını təşviq edən hissələri əhatə edirdi.\n\nBu təşəbbüsün əsas dəyəri fərqli istiqamətlərdə fəaliyyət göstərən icmaların rəqabət əvəzinə əməkdaşlıq edərək daha böyük nəticələr əldə edə biləcəyini nümayiş etdirmək idi.\n\nBizim üçün bu tədbir sadəcə növbəti görüş deyil, TechTribe ruhunun — birlikdə öyrənmək, yaratmaq, paylaşmaq və inkişaf etmək prinsipinin real müstəvidə təzahürü oldu. Üç icmanın ortaq səyləri gələcək birgə layihələr və daha geniş texnoloji təşəbbüslər üçün yeni imkanlar yaratdı.",
      location: "Baku Engineering University",
      subjectRole: null,
    },
    en: {
      title: "Tech MeetUp — Special Guest: Elvin Abbasov",
      summary:
        "The first big joint event organised by the DevTech, CyberTech and InnoTech communities, with special guest Elvin Abbasov.",
      body:
        "The next important step in our communities' growth was DevTech, CyberTech and InnoTech coming together to organise a joint event. This gathering aimed to bring students representing different areas of technology, community leaders and industry representatives onto a single platform.\n\nDuring the event, participants had the chance to share their experience in technology, meet new people, exchange ideas and build connections for future collaborations. Our programme included educational talks, interactive activities and segments encouraging students' active participation.\n\nThe core value of this initiative was to show that communities working in different directions can achieve greater results by collaborating instead of competing.\n\nFor us, this event was not just another meeting, but a real-world expression of the TechTribe spirit — the principle of learning, creating, sharing and growing together. The joint efforts of the three communities created new opportunities for future joint projects and broader technology initiatives.",
      location: "Baku Engineering University",
      subjectRole: null,
    },
  },
  {
    slug: "techtribe-2026",
    category: "ACTIVITY",
    occurredOn: "2026-11-27",
    activityType: "EVENT",
    subjectName: null,
    coverImageUrl: "/images/stories/techtribe-2026.jpg",
    galleryImageUrls: [
      "/images/stories/techtribe-2026-g1.jpg",
      "/images/stories/techtribe-2026-g2.jpg",
      "/images/stories/techtribe-2026-g3.jpg",
      "/images/stories/techtribe-2026-g4.jpg",
      "/images/stories/techtribe-2026-g5.jpg",
      "/images/stories/techtribe-2026-g6.jpg",
      "/images/stories/techtribe-2026-g7.jpg",
      "/images/stories/techtribe-2026-g8.jpg",
      "/images/stories/techtribe-2026-g9.jpg",
    ],
    az: {
      title: "TechTribe — İcmaların Seçim Günü",
      summary:
        "InfoDay-dən sonra TechTribe çərçivəsində keçirilən icmaların seçim və təqdimat günü.",
      body:
        "İlk InfoDay tədbirimizdən sonra fəaliyyətimizin növbəti mühüm mərhələsi TechTribe çərçivəsində keçirilən icmaların seçim və təqdimat günü oldu. Bu mərhələdə DevTech və digər texnologiya icmalarının rəhbərləri olaraq fəaliyyət istiqamətlərimizi, gələcək hədəflərimizi, inkişaf strategiyamızı və universitetin texnoloji ekosisteminə verə biləcəyimiz töhfələri münsiflər heyətinin qarşısında təqdim etdik.\n\nTəqdimat zamanı icmamızın missiyasını, tələbələr üçün planlaşdırdığımız praktiki təlimləri, texniki görüşləri, proqramlaşdırma yarışlarını, hackathonları və layihəyönümlü fəaliyyətləri ətraflı şəkildə izah etdik. Eyni zamanda, davamlı və aktiv tələbə icması formalaşdırmaq üçün hazırladığımız fəaliyyət planını və uzunmüddətli inkişaf vizyonumuzu bölüşdük.\n\nBu görüş bizim üçün sadəcə təqdimat mərhələsi deyil, ideyalarımızı əsaslandırmaq, gördüyümüz işləri nümayiş etdirmək və daha böyük hədəflər uğrunda məsuliyyət götürmək imkanı idi.\n\nNəticədə, icmalarımızın birgə inkişaf istiqaməti TechTribe adı altında formalaşan daha geniş əməkdaşlıq mühitinin əsasını qoydu. Bu mərhələ ideyadan real fəaliyyətə, kiçik bir təşəbbüsdən daha böyük texnoloji topluluğa doğru atdığımız növbəti addım oldu.",
      location: "Baku Engineering University",
      subjectRole: null,
    },
    en: {
      title: "TechTribe — Communities' Selection Day",
      summary:
        "After InfoDay, the communities' selection and pitch day held as part of TechTribe.",
      body:
        "After our first InfoDay event, the next important stage of our work was the communities' selection and pitch day held as part of TechTribe. At this stage, as leaders of DevTech and other technology communities, we presented our areas of activity, future goals, development strategy and the contributions we can make to the university's technological ecosystem before a jury.\n\nDuring the presentation, we explained in detail our community's mission, the hands-on trainings, technical meetups, programming contests, hackathons and project-oriented activities we plan for students. We also shared the action plan and long-term development vision we prepared for building a sustainable and active student community.\n\nFor us, this meeting was not just a presentation stage, but an opportunity to justify our ideas, showcase the work we have done and take responsibility for bigger goals.\n\nAs a result, the joint development direction of our communities laid the foundation for a broader collaboration environment formed under the name TechTribe. This stage was our next step from idea to real action, from a small initiative toward a larger technology community.",
      location: "Baku Engineering University",
      subjectRole: null,
    },
  },
  {
    slug: "infoday-2026",
    category: "ACTIVITY",
    occurredOn: "2026-11-17",
    activityType: "EVENT",
    subjectName: null,
    coverImageUrl: "/images/stories/infoday-2026.jpg",
    galleryImageUrls: [
      "/images/stories/infoday-2026-g1.jpg",
      "/images/stories/infoday-2026-g2.jpg",
      "/images/stories/infoday-2026-g3.jpg",
      "/images/stories/infoday-2026-g4.jpg",
    ],
    az: {
      title: "İlk görüş sessiyası",
      summary:
        "DevTech və Cyber icmalarının birgə təşkilatçılığı ilə universitetdə keçirdiyimiz ilk tanıtım (InfoDay) tədbiri.",
      body:
        "DevTech və Cyber icmalarının birgə təşkilatçılığı ilə universitetdə ilk tanıtım InfoDay tədbirimizi keçirdik. Tədbirin əsas məqsədi tələbələri icmalarımızın fəaliyyəti, texnologiya sahəsindəki imkanlar və gələcək layihələrimizlə tanış etmək, eyni zamanda universitet daxilində daha güclü texnoloji əməkdaşlıq mühiti formalaşdırmaq idi.\n\nGörüş zamanı iştirakçılara icmalarımızın missiyası, fəaliyyət istiqamətləri, planlaşdırılan təlimlər, praktiki workshop-lar, hackathonlar və komanda əsaslı layihələr haqqında məlumat verildi. Tələbələr öz maraq dairələrini bölüşmək, suallar ünvanlamaq və gələcək fəaliyyətlərimizə qoşulmaq imkanı əldə etdilər.\n\nİlk tədbirimiz 130-dan çox iştirakçını bir araya gətirdi və icmalarımızın ümumi üzvlük sayı 200-ü keçdi. Bu nəticə universitet tələbələrinin texnologiyaya, innovasiyaya və birgə öyrənməyə olan marağının göstəricisi oldu.\n\nBizim üçün bu InfoDay sadəcə tanıtım tədbiri deyildi. Bu, tələbələrin ideyalarını reallaşdıra biləcəyi, biliklərini paylaşa biləcəyi və birlikdə inkişaf edə biləcəyi daha böyük bir ekosistemin ilk addımı idi.",
      location: "Baku Engineering University",
      subjectRole: null,
    },
    en: {
      title: "First meet-up — InfoDay",
      summary:
        "Our first InfoDay introduction event at the university, co-organised by the DevTech and Cyber communities.",
      body:
        "Together with the Cyber community, we held our first InfoDay introduction event at the university. The main goal was to introduce students to our communities' activities, the opportunities in technology and our upcoming projects, while also building a stronger environment for technological collaboration within the university.\n\nDuring the meeting, participants learned about our communities' mission, areas of activity, planned trainings, hands-on workshops, hackathons and team-based projects. Students had the chance to share their interests, ask questions and join our future activities.\n\nOur first event brought together more than 130 participants, and the total membership of our communities passed 200. This result reflected students' interest in technology, innovation and learning together.\n\nFor us, this InfoDay was not just an introduction event. It was the first step toward a larger ecosystem where students can realise their ideas, share their knowledge and grow together.",
      location: "Baku Engineering University",
      subjectRole: null,
    },
  },
  {
    slug: "sample-member-story",
    category: "MEMBER_STORY",
    occurredOn: null,
    activityType: null,
    subjectName: "[Placeholder] Member",
    az: { title: "Nümunə: Üzv hekayəsi", summary: "Qısa nümunə xülasə.", body: "Bu, nümunə mətnidir.", location: null, subjectRole: "Nümunə rol" },
    en: { title: "Sample: Member story", summary: "A short placeholder summary.", body: "This is placeholder text.", location: null, subjectRole: "Sample role" },
  },
];

export function getStories(lang: string): ApiResult<Story[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: STORIES.map((s) => ({
      slug: s.slug,
      locale,
      category: s.category,
      title: s[locale].title,
      summary: s[locale].summary,
      body: s[locale].body,
      occurredOn: s.occurredOn,
      coverImageUrl: s.coverImageUrl ?? null,
      galleryImageUrls: s.galleryImageUrls ?? [],
      externalUrl: null,
      activityType: s.activityType,
      location: s[locale].location,
      subjectName: s.subjectName,
      subjectRole: s[locale].subjectRole,
      subjectPhotoUrl: null,
    })),
  };
}

// ---------------------------------------------------------------------------- Partners

// STRATEGIC tier is shown as "Sponsorlar / Sponsors" on the larger tiles; PARTNER as "Əməkdaşlar / Collaborators".
// Descriptions are left null (no invented copy); the logo itself is the content. Add websiteUrl to make a logo link out.
const PARTNERS: { slug: string; name: string; tier: Partner["tier"]; logoUrl: string | null; websiteUrl: string | null; az: string | null; en: string | null }[] = [
  // Sponsors — institutional and financial support.
  { slug: "aictia", name: "AICTIA", tier: "STRATEGIC", logoUrl: "/images/partners/aictia.jpg", websiteUrl: null, az: null, en: null },
  { slug: "bmu", name: "Bakı Mühəndislik Universiteti", tier: "STRATEGIC", logoUrl: "/images/partners/bmu.png", websiteUrl: null, az: null, en: null },
  { slug: "idda", name: "İnnovasiya və Rəqəmsal İnkişaf Agentliyi", tier: "STRATEGIC", logoUrl: "/images/partners/idda.png", websiteUrl: null, az: null, en: null },
  // Collaborating communities.
  { slug: "luhive", name: "Luhive", tier: "PARTNER", logoUrl: "/images/partners/luhive.png", websiteUrl: null, az: null, en: null },
  { slug: "summeet", name: "SumMeet", tier: "PARTNER", logoUrl: "/images/partners/summeet.png", websiteUrl: null, az: null, en: null },
  { slug: "holberton", name: "Holberton Azerbaijan", tier: "PARTNER", logoUrl: "/images/partners/holberton.png", websiteUrl: null, az: null, en: null },
  { slug: "innotech", name: "InnoTech", tier: "PARTNER", logoUrl: "/images/partners/innotech.png", websiteUrl: null, az: null, en: null },
  { slug: "datatech", name: "Datatech", tier: "PARTNER", logoUrl: "/images/partners/datatech.png", websiteUrl: null, az: null, en: null },
  { slug: "cybertech", name: "CyberTech", tier: "PARTNER", logoUrl: "/images/partners/cybertech.jpg", websiteUrl: null, az: null, en: null },
];

export function getPartners(lang: string): ApiResult<Partner[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: PARTNERS.map((p) => ({
      slug: p.slug,
      locale,
      name: p.name,
      description: p[locale],
      logoUrl: p.logoUrl,
      websiteUrl: p.websiteUrl,
      tier: p.tier,
    })),
  };
}

// ---------------------------------------------------------------------------- FAQ

const FAQS: { slug: string; az: { question: string; answer: string }; en: { question: string; answer: string } }[] = [
  {
    slug: "what-is-devtech",
    az: {
      question: "DevTech nədir?",
      answer: "DevTech texnologiyaya, proqramlaşdırmaya və innovasiyaya maraq göstərən tələbələri bir araya gətirən tələbə icmasıdır. Məqsədimiz üzvlərin praktiki bilik qazanmasına, layihələr hazırlamasına, komanda şəklində işləməsinə və birlikdə inkişaf etməsinə şərait yaratmaqdır.",
    },
    en: {
      question: "What is DevTech?",
      answer: "DevTech is a student community that brings together students interested in technology, programming and innovation. Our goal is to help members gain practical knowledge, build projects, work as a team and grow together.",
    },
  },
  {
    slug: "who-can-join",
    az: {
      question: "DevTech-ə kimlər qoşula bilər?",
      answer: "Texnologiyaya marağı olan, öyrənməyə və özünü inkişaf etdirməyə həvəsli bütün tələbələr icmamıza qoşula bilər. Əvvəlcədən yüksək texniki biliklərə sahib olmaq vacib deyil. Əsas olan maraq, təşəbbüs və aktiv iştirak istəyidir.",
    },
    en: {
      question: "Who can join DevTech?",
      answer: "Any student who is curious about technology and eager to learn and grow can join. You don't need advanced technical skills beforehand — what matters is curiosity, initiative and a willingness to take part.",
    },
  },
  {
    slug: "coding-required",
    az: {
      question: "İcmaya qoşulmaq üçün proqramlaşdırma bilmək vacibdirmi?",
      answer: "Xeyr. DevTech yalnız təcrübəli proqramçılar üçün nəzərdə tutulmayıb. Yeni başlayanlar da müxtəlif fəaliyyətlərdə iştirak edə, digər üzvlərdən öyrənə və öz inkişaf yollarını müəyyən edə bilərlər.",
    },
    en: {
      question: "Do I need to know how to code to join?",
      answer: "No. DevTech isn't only for experienced programmers. Beginners can take part in different activities, learn from other members and find their own path to grow.",
    },
  },
  {
    slug: "events",
    az: {
      question: "DevTech çərçivəsində hansı tədbirlər keçirilir?",
      answer: "İcmada hackathonlar, ideathonlar, praktiki workshoplar, mentor görüşləri, spiker sessiyaları və komanda layihələri təşkil olunur. Bu fəaliyyətlər üzvlərin nəzəri biliklərini praktiki təcrübəyə çevirməsinə kömək edir.",
    },
    en: {
      question: "What events does DevTech run?",
      answer: "The community organizes hackathons, ideathons, hands-on workshops, mentor meetups, speaker sessions and team projects. These activities help members turn theory into practical experience.",
    },
  },
  {
    slug: "real-projects",
    az: {
      question: "DevTech üzvləri real layihələrdə iştirak edə bilirlərmi?",
      answer: "Bəli. Üzvlər müxtəlif ideyalar ətrafında komandalar formalaşdıraraq layihələr üzərində işləyə bilərlər. Bu prosesdə komanda işi, problem həlli, texniki bacarıqlar və layihə idarəetməsi kimi təcrübələr qazanılır.",
    },
    en: {
      question: "Can members take part in real projects?",
      answer: "Yes. Members can form teams around different ideas and work on projects together. Along the way they gain experience in teamwork, problem-solving, technical skills and project management.",
    },
  },
  {
    slug: "mentor-support",
    az: {
      question: "İcmada mentor dəstəyi mövcuddurmu?",
      answer: "Bəli. DevTech mentorlar və sahə mütəxəssisləri ilə görüşlər təşkil etməyi, təcrübə mübadiləsini və üzvlərin inkişafına dəstək göstərilməsini hədəfləyir. AICTSA tərəfindən də icmaya mentorluq dəstəyi nəzərdə tutulub.",
    },
    en: {
      question: "Is mentor support available?",
      answer: "Yes. DevTech aims to arrange meetings with mentors and industry professionals, exchange experience and support members' growth. AICTSA also provides mentorship support to the community.",
    },
  },
  {
    slug: "directions",
    az: {
      question: "DevTech-də hansı texnologiya istiqamətləri üzrə inkişaf etmək mümkündür?",
      answer: "İcma proqramlaşdırma, backend, frontend, mobil proqramlaşdırma, süni intellekt, data və digər texnologiya istiqamətlərinə maraq göstərən tələbələri birləşdirir. İstiqamətlər üzrə fəaliyyətlər üzvlərin maraq və təşəbbüsləri əsasında formalaşdırılır.",
    },
    en: {
      question: "Which technology directions can I grow in?",
      answer: "The community brings together students interested in programming, backend, frontend, mobile development, artificial intelligence, data and other technology directions. Activities in each direction are shaped around members' interests and initiative.",
    },
  },
  {
    slug: "pricing",
    az: {
      question: "DevTech-ə qoşulmaq ödənişlidirmi?",
      answer: "DevTech-in əsas məqsədi tələbələr üçün əlçatan inkişaf və əməkdaşlıq mühiti yaratmaqdır. İştirak şərtləri konkret tədbir və fəaliyyətin formatından asılı olaraq elan edilir.",
    },
    en: {
      question: "Is joining DevTech paid?",
      answer: "DevTech's main goal is to create an accessible environment for students to grow and collaborate. Participation terms are announced depending on the format of each specific event or activity.",
    },
  },
  {
    slug: "partners",
    az: {
      question: "DevTech hansı təşkilatlarla əməkdaşlıq edir?",
      answer: "DevTech universitet mühitində BEU-nun dəstəyi ilə fəaliyyət göstərir. Eyni zamanda icma Azərbaycan İnformasiya və Kommunikasiya Texnologiyaları Sənayesi Assosiasiyası (AICTSA) tərəfindən seçilib və maliyyə və mentorluq dəstəyi əldə edir.",
    },
    en: {
      question: "Which organizations does DevTech work with?",
      answer: "DevTech operates within the university with the support of BEU. The community has also been selected by the Azerbaijan Information and Communication Technologies Industry Association (AICTSA) and receives financial and mentorship support.",
    },
  },
  {
    slug: "how-to-join",
    az: {
      question: "DevTech-ə necə qoşula bilərəm?",
      answer: "Vebsaytımızdakı əlaqə və ya icmaya qoşulma bölməsindən müraciət edə, elanlarımızı və sosial media hesablarımızı izləyə bilərsən. Yeni üzvlər üçün qeydiyyat və iştirak imkanları müvafiq elanlar vasitəsilə paylaşılır.",
    },
    en: {
      question: "How can I join DevTech?",
      answer: "You can reach out through the contact or join section on our website and follow our announcements and social media accounts. Registration and participation opportunities for new members are shared through the relevant announcements.",
    },
  },
];

export function getFaqs(lang: string): ApiResult<Faq[]> {
  const locale = toLocale(lang);
  return {
    ok: true,
    data: FAQS.map((f) => ({ slug: f.slug, locale, question: f[locale].question, answer: f[locale].answer })),
  };
}
