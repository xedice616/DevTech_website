// Generated from the Supabase schema (supabase gen types). Regenerate after schema changes.
// Only the DevTech content tables are consumed by this app; other tables belong to a separate project
// sharing the same database and are intentionally left untyped-of-use here.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      faqs: {
        Row: {
          answer_az: string | null;
          answer_en: string | null;
          created_at: string;
          id: string;
          published: boolean;
          question_az: string | null;
          question_en: string | null;
          slug: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["faqs"]["Row"]> & { slug: string };
        Update: Partial<Database["public"]["Tables"]["faqs"]["Row"]>;
        Relationships: [];
      };
      partners: {
        Row: {
          created_at: string;
          description_az: string | null;
          description_en: string | null;
          id: string;
          logo_url: string | null;
          name: string;
          published: boolean;
          slug: string;
          sort_order: number;
          tier: string;
          updated_at: string;
          website_url: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["partners"]["Row"]> & { slug: string; name: string; tier: string };
        Update: Partial<Database["public"]["Tables"]["partners"]["Row"]>;
        Relationships: [];
      };
      people: {
        Row: {
          bio_az: string | null;
          bio_en: string | null;
          category: string;
          created_at: string;
          featured: boolean;
          full_name: string;
          full_name_az: string | null;
          full_name_en: string | null;
          github_url: string | null;
          id: string;
          instagram_url: string | null;
          linkedin_url: string | null;
          organization_az: string | null;
          organization_en: string | null;
          photo_url: string | null;
          published: boolean;
          role_title_az: string | null;
          role_title_en: string | null;
          slug: string;
          sort_order: number;
          summary_az: string | null;
          summary_en: string | null;
          updated_at: string;
          website_url: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["people"]["Row"]> & { slug: string; category: string; full_name: string };
        Update: Partial<Database["public"]["Tables"]["people"]["Row"]>;
        Relationships: [];
      };
      projects: {
        Row: {
          cover_image_url: string | null;
          created_at: string;
          description_az: string | null;
          description_en: string | null;
          id: string;
          live_url: string | null;
          problem_az: string | null;
          problem_en: string | null;
          published: boolean;
          repo_url: string | null;
          slug: string;
          solution_az: string | null;
          solution_en: string | null;
          sort_order: number;
          status: string;
          summary_az: string | null;
          summary_en: string | null;
          tech_stack: string[];
          title_az: string | null;
          title_en: string | null;
          updated_at: string;
          visual_key: string | null;
          year: number | null;
        };
        Insert: Partial<Database["public"]["Tables"]["projects"]["Row"]> & { slug: string; status: string };
        Update: Partial<Database["public"]["Tables"]["projects"]["Row"]>;
        Relationships: [];
      };
      stories: {
        Row: {
          activity_type: string | null;
          body_az: string | null;
          body_en: string | null;
          category: string;
          cover_image_url: string | null;
          created_at: string;
          external_url: string | null;
          gallery_image_urls: string[];
          id: string;
          location_az: string | null;
          location_en: string | null;
          occurred_on: string | null;
          published: boolean;
          slug: string;
          sort_order: number;
          subject_name: string | null;
          subject_photo_url: string | null;
          subject_role_az: string | null;
          subject_role_en: string | null;
          summary_az: string | null;
          summary_en: string | null;
          title_az: string | null;
          title_en: string | null;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["stories"]["Row"]> & { slug: string; category: string };
        Update: Partial<Database["public"]["Tables"]["stories"]["Row"]>;
        Relationships: [];
      };
      tracks: {
        Row: {
          created_at: string;
          description_az: string | null;
          description_en: string | null;
          icon_key: string | null;
          id: string;
          level: string;
          published: boolean;
          short_description_az: string | null;
          short_description_en: string | null;
          skills_az: string[];
          skills_en: string[];
          slug: string;
          sort_order: number;
          technologies: string[];
          title_az: string | null;
          title_en: string | null;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["tracks"]["Row"]> & { slug: string; level: string };
        Update: Partial<Database["public"]["Tables"]["tracks"]["Row"]>;
        Relationships: [];
      };
      members: {
        Row: {
          active: boolean;
          avatar_url: string | null;
          bio: string | null;
          created_at: string;
          email: string | null;
          experience: string | null;
          field: string;
          full_name: string;
          github_url: string | null;
          id: string;
          linkedin_url: string | null;
          major: string | null;
          member_no: number;
          updated_at: string;
          user_id: string | null;
          website_url: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["members"]["Row"]> & { full_name: string; field: string };
        Update: Partial<Database["public"]["Tables"]["members"]["Row"]>;
        Relationships: [];
      };
      admin_users: {
        Row: {
          created_at: string;
          user_id: string;
        };
        Insert: { user_id: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["admin_users"]["Row"]>;
        Relationships: [];
      };
      point_entries: {
        Row: {
          awarded_at: string;
          awarded_by: string | null;
          created_at: string;
          field: string | null;
          id: string;
          member_id: string;
          points: number;
          reason: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["point_entries"]["Row"]> & { member_id: string; points: number };
        Update: Partial<Database["public"]["Tables"]["point_entries"]["Row"]>;
        Relationships: [];
      };
      events: {
        Row: {
          code: string;
          created_at: string;
          event_date: string | null;
          id: string;
          published: boolean;
          slug: string;
          sort_order: number;
          title_az: string | null;
          title_en: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["events"]["Row"]> & { slug: string; code: string };
        Update: Partial<Database["public"]["Tables"]["events"]["Row"]>;
        Relationships: [];
      };
      certificates: {
        Row: {
          cert_no: number;
          event_id: string;
          id: string;
          issued_at: string;
          member_id: string;
        };
        Insert: Partial<Database["public"]["Tables"]["certificates"]["Row"]> & { member_id: string; event_id: string };
        Update: Partial<Database["public"]["Tables"]["certificates"]["Row"]>;
        Relationships: [];
      };
    };
    Views: {
      leaderboard: {
        Row: {
          awards: number;
          field: string;
          full_name: string;
          major: string | null;
          member_id: string;
          member_no: number;
          total_points: number;
        };
        Relationships: [];
      };
      point_log: {
        Row: {
          awarded_at: string;
          field: string | null;
          id: string;
          member_id: string;
          points: number;
          reason: string | null;
        };
        Relationships: [];
      };
      public_profiles: {
        Row: {
          avatar_url: string | null;
          bio: string | null;
          field: string;
          full_name: string;
          github_url: string | null;
          linkedin_url: string | null;
          major: string | null;
          member_no: number;
          total_points: number;
          website_url: string | null;
        };
        Relationships: [];
      };
      certificate_public: {
        Row: {
          cert_no: number;
          event_date: string | null;
          full_name: string;
          id: string;
          issued_at: string;
          member_no: number;
          title_az: string | null;
          title_en: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      claim_certificate: {
        Args: { p_code: string };
        Returns: string;
      };
      get_my_certificates: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          cert_no: number;
          title_az: string | null;
          title_en: string | null;
          event_date: string | null;
          issued_at: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

/** Convenience row aliases for the content tables. */
export type PersonRow = Database["public"]["Tables"]["people"]["Row"];
export type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
export type StoryRow = Database["public"]["Tables"]["stories"]["Row"];
export type PartnerRow = Database["public"]["Tables"]["partners"]["Row"];
export type FaqRow = Database["public"]["Tables"]["faqs"]["Row"];
export type TrackRow = Database["public"]["Tables"]["tracks"]["Row"];
export type MemberRow = Database["public"]["Tables"]["members"]["Row"];
export type PointEntryRow = Database["public"]["Tables"]["point_entries"]["Row"];
export type LeaderboardRow = Database["public"]["Views"]["leaderboard"]["Row"];
