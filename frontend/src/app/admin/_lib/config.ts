/**
 * Schema that drives the whole admin panel. Each content type is described once here; the list page, the
 * create/edit form and the save/delete server actions are all generic and read this config — so adding a field
 * (or a whole content type) is a config change, not new UI. Column names match the Supabase tables exactly.
 */

export type FieldType =
  | "text"
  | "textarea"
  | "longtext"
  | "select"
  | "tags"
  | "image"
  | "gallery"
  | "number"
  | "checkbox"
  | "url"
  | "date";

export interface FieldConfig {
  /** Column name (for localized fields this is the base; the real columns are `${name}_az` / `${name}_en`). */
  name: string;
  label: string;
  type: FieldType;
  /** When true the field has `_az` and `_en` variants rendered side by side. */
  localized?: boolean;
  options?: { value: string; label: string }[];
  required?: boolean;
  help?: string;
}

export interface EntityConfig {
  /** URL key and identifier, e.g. "people". */
  key: string;
  /** Supabase table name. */
  table: string;
  /** Azerbaijani labels for the admin UI. */
  labelAz: string;
  labelSingularAz: string;
  /** Short description shown on the dashboard card. */
  descAz: string;
  /** Column used as the row's display title in lists (a localized base name; `${titleField}_az` is shown). */
  titleField: string;
  fields: FieldConfig[];
}

const PERSON_CATEGORIES = [
  { value: "TEAM", label: "Komanda" },
  { value: "MENTOR", label: "Mentor" },
  { value: "SPEAKER", label: "Spiker" },
];
const PROJECT_STATUSES = [
  { value: "IN_DEVELOPMENT", label: "Hazırlanır" },
  { value: "ACTIVE", label: "Aktiv" },
  { value: "COMPLETED", label: "Tamamlanıb" },
];
const STORY_CATEGORIES = [
  { value: "ACTIVITY", label: "Fəaliyyət / Tədbir" },
  { value: "MEMBER_STORY", label: "Üzv hekayəsi" },
];
const ACTIVITY_TYPES = [
  { value: "", label: "—" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "HACKATHON", label: "Hackathon" },
  { value: "IDEATHON", label: "Ideathon" },
  { value: "EVENT", label: "Tədbir" },
  { value: "COLLABORATION", label: "Əməkdaşlıq" },
];
const PARTNER_TIERS = [
  { value: "STRATEGIC", label: "Sponsor (Strateji)" },
  { value: "PARTNER", label: "Əməkdaş" },
  { value: "SUPPORTER", label: "Dəstəkçi" },
];
const TRACK_LEVELS = [
  { value: "BEGINNER", label: "Başlanğıc" },
  { value: "INTERMEDIATE", label: "Orta" },
  { value: "ADVANCED", label: "İrəli" },
];

/** Fields shared by every entity (identity, ordering, visibility). */
const COMMON_HEAD: FieldConfig[] = [
  { name: "slug", label: "Slug (unikal identifikator)", type: "text", required: true, help: "Yalnız kiçik hərflər, rəqəmlər və tire, məs. 'khadija-ahmadova'." },
];
const COMMON_TAIL: FieldConfig[] = [
  { name: "sort_order", label: "Sıra nömrəsi", type: "number", help: "Kiçik rəqəm əvvəl göstərilir." },
  { name: "published", label: "Dərc edilsin (saytda görünsün)", type: "checkbox" },
];

export const ENTITIES: EntityConfig[] = [
  {
    key: "people",
    table: "people",
    labelAz: "İnsanlar (komanda, mentorlar, spikerlər)",
    labelSingularAz: "İnsan",
    descAz: "Komanda üzvləri, mentorlar və spikerlər.",
    titleField: "full_name_plain",
    fields: [
      ...COMMON_HEAD,
      { name: "full_name", label: "Tam ad", type: "text", required: true },
      { name: "category", label: "Kateqoriya", type: "select", options: PERSON_CATEGORIES, required: true },
      { name: "featured", label: "Önə çıxarılsın (icma rəhbəri)", type: "checkbox" },
      { name: "photo_url", label: "Foto", type: "image" },
      { name: "role_title", label: "Vəzifə", type: "text", localized: true },
      { name: "organization", label: "Təşkilat", type: "text", localized: true },
      { name: "summary", label: "Qısa xülasə (kartda görünür)", type: "textarea", localized: true },
      { name: "bio", label: "Tam bioqrafiya (detallar pəncərəsində)", type: "longtext", localized: true },
      { name: "linkedin_url", label: "LinkedIn URL", type: "url" },
      { name: "github_url", label: "GitHub URL", type: "url" },
      { name: "instagram_url", label: "Instagram URL", type: "url" },
      { name: "website_url", label: "Veb sayt URL", type: "url" },
      ...COMMON_TAIL,
    ],
  },
  {
    key: "projects",
    table: "projects",
    labelAz: "Layihələr",
    labelSingularAz: "Layihə",
    descAz: "İcma layihələri.",
    titleField: "title",
    fields: [
      ...COMMON_HEAD,
      { name: "title", label: "Başlıq", type: "text", localized: true, required: true },
      { name: "status", label: "Status", type: "select", options: PROJECT_STATUSES, required: true },
      { name: "year", label: "İl", type: "number" },
      { name: "tech_stack", label: "Texnologiyalar", type: "tags", help: "Enter və ya vergül ilə əlavə et." },
      { name: "visual_key", label: "Vizual açar", type: "text", help: "Daxili illüstrasiya açarı (məs. 'bus', 'parking', 'route') — şəkil yoxdursa istifadə olunur." },
      { name: "cover_image_url", label: "Örtük şəkli", type: "image" },
      { name: "summary", label: "Qısa xülasə", type: "textarea", localized: true },
      { name: "problem", label: "Problem", type: "textarea", localized: true },
      { name: "solution", label: "Həll", type: "textarea", localized: true },
      { name: "description", label: "Ətraflı təsvir", type: "longtext", localized: true },
      { name: "repo_url", label: "Repozitoriya URL", type: "url" },
      { name: "live_url", label: "Canlı demo URL", type: "url" },
      ...COMMON_TAIL,
    ],
  },
  {
    key: "stories",
    table: "stories",
    labelAz: "Tədbirlər və hekayələr",
    labelSingularAz: "Tədbir / hekayə",
    descAz: "Fəaliyyətlər, tədbirlər və üzv hekayələri.",
    titleField: "title",
    fields: [
      ...COMMON_HEAD,
      { name: "title", label: "Başlıq", type: "text", localized: true, required: true },
      { name: "category", label: "Kateqoriya", type: "select", options: STORY_CATEGORIES, required: true },
      { name: "activity_type", label: "Fəaliyyət növü", type: "select", options: ACTIVITY_TYPES, help: "Yalnız fəaliyyət/tədbirlər üçün." },
      { name: "occurred_on", label: "Tarix", type: "date" },
      { name: "cover_image_url", label: "Örtük şəkli", type: "image" },
      { name: "gallery_image_urls", label: "Qalereya şəkilləri", type: "gallery" },
      { name: "summary", label: "Qısa xülasə", type: "textarea", localized: true },
      { name: "body", label: "Mətn", type: "longtext", localized: true, help: "Paraqrafları boş sətirlə ayır." },
      { name: "location", label: "Məkan", type: "text", localized: true },
      { name: "subject_name", label: "Üzvün adı (üzv hekayəsi üçün)", type: "text" },
      { name: "subject_role", label: "Üzvün rolu", type: "text", localized: true },
      { name: "subject_photo_url", label: "Üzvün fotosu", type: "image" },
      { name: "external_url", label: "Xarici keçid URL", type: "url" },
      ...COMMON_TAIL,
    ],
  },
  {
    key: "events",
    table: "events",
    labelAz: "Tədbirlər (sertifikat kodları)",
    labelSingularAz: "Tədbir",
    descAz: "Tədbirlər və tələbələrin sertifikat almaq üçün daxil etdiyi kodlar.",
    titleField: "title",
    fields: [
      ...COMMON_HEAD,
      { name: "title", label: "Başlıq", type: "text", localized: true, required: true },
      { name: "event_date", label: "Tarix", type: "date" },
      {
        name: "code",
        label: "Sertifikat kodu",
        type: "text",
        required: true,
        help: "Tələbələr bu kodu daxil edib sertifikat alır. Yadda qalan bir şey seç, məs. 'DEVTECH-AI-07'.",
      },
      ...COMMON_TAIL,
    ],
  },
  {
    key: "partners",
    table: "partners",
    labelAz: "Tərəfdaşlar",
    labelSingularAz: "Tərəfdaş",
    descAz: "Sponsorlar, əməkdaşlar və dəstəkçilər.",
    titleField: "name_plain",
    fields: [
      ...COMMON_HEAD,
      { name: "name", label: "Ad", type: "text", required: true },
      { name: "tier", label: "Səviyyə", type: "select", options: PARTNER_TIERS, required: true },
      { name: "logo_url", label: "Loqo", type: "image" },
      { name: "website_url", label: "Veb sayt URL", type: "url" },
      { name: "description", label: "Təsvir", type: "textarea", localized: true },
      ...COMMON_TAIL,
    ],
  },
  {
    key: "faqs",
    table: "faqs",
    labelAz: "Tez-tez verilən suallar (FAQ)",
    labelSingularAz: "Sual",
    descAz: "FAQ bölməsinin sual-cavabları.",
    titleField: "question",
    fields: [
      ...COMMON_HEAD,
      { name: "question", label: "Sual", type: "text", localized: true, required: true },
      { name: "answer", label: "Cavab", type: "textarea", localized: true, required: true },
      ...COMMON_TAIL,
    ],
  },
  {
    key: "tracks",
    table: "tracks",
    labelAz: "İstiqamətlər (Find your path)",
    labelSingularAz: "İstiqamət",
    descAz: "Öyrənmə istiqamətləri.",
    titleField: "title",
    fields: [
      ...COMMON_HEAD,
      { name: "title", label: "Başlıq", type: "text", localized: true, required: true },
      { name: "level", label: "Səviyyə", type: "select", options: TRACK_LEVELS, required: true },
      { name: "icon_key", label: "İkon açarı", type: "text", help: "məs. 'server', 'layout', 'smartphone', 'chart'." },
      { name: "technologies", label: "Texnologiyalar", type: "tags" },
      { name: "short_description", label: "Qısa təsvir", type: "textarea", localized: true },
      { name: "description", label: "Ətraflı təsvir", type: "longtext", localized: true },
      { name: "skills", label: "Bacarıqlar", type: "tags", localized: true },
      ...COMMON_TAIL,
    ],
  },
];

export function getEntity(key: string): EntityConfig | undefined {
  return ENTITIES.find((e) => e.key === key);
}

/** Columns to select for a list view (keep it light): identity + ordering + a display title. */
export function listColumns(entity: EntityConfig): string {
  const cols = new Set<string>(["id", "slug", "sort_order", "published"]);
  // display title
  if (entity.titleField === "full_name_plain") cols.add("full_name");
  else if (entity.titleField === "name_plain") cols.add("name");
  else {
    cols.add(`${entity.titleField}_az`);
    cols.add(`${entity.titleField}_en`);
  }
  return Array.from(cols).join(", ");
}

/** The human-readable title of a row for list display. */
export function rowTitle(entity: EntityConfig, row: Record<string, unknown>): string {
  if (entity.titleField === "full_name_plain") return String(row.full_name ?? row.slug ?? "");
  if (entity.titleField === "name_plain") return String(row.name ?? row.slug ?? "");
  return String(row[`${entity.titleField}_az`] ?? row[`${entity.titleField}_en`] ?? row.slug ?? "");
}
