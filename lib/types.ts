export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

// ─── Story domain ────────────────────────────────────────────────────────────

export type StorySectionType = 'text' | 'quote' | 'image' | 'video' | 'before_after' | 'reflection';

export type RevealPreset = 'anonymous' | 'partial_reveal' | 'open_reveal' | 'full_reveal';

export type StoryCategory =
  | 'stress'
  | 'loneliness'
  | 'identity'
  | 'pressure'
  | 'discipline'
  | 'hope'
  | 'family'
  | 'social_media'
  | 'growth';

export interface StorySection {
  id: string;
  story_id: string;
  content: string;
  section_type: StorySectionType;
  order_index: number;
  metadata?: {
    image_url?: string;
    image_alt?: string;
    before_text?: string;
    after_text?: string;
    before_image?: string;
    after_image?: string;
    video_url?: string;
    attribution?: string;
  };
  created_at: string;
}

export type StoryFormat = 'written' | 'video';

export interface Story {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  cover_focal_desktop: string | null;
  cover_focal_mobile: string | null;
  category: StoryCategory | null;
  emotional_tag: string | null;
  published: boolean;
  read_time_minutes: number | null;
  reveal_preset: RevealPreset | null;
  // Video story fields
  format: StoryFormat;
  yolocast_id: string | null;
  video_url: string | null;
  video_duration_seconds: number | null;
  video_intro: string | null;
  video_reflection: string | null;
  created_at: string;
  updated_at: string;
  story_sections?: StorySection[];
}

// ─── Global OS domain ────────────────────────────────────────────────────────

export interface Country {
  code: string;
  name: string;
  native_name: string | null;
  default_language: string;
  region: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Organization {
  id: string;
  name: string;
  country: string | null;
  language: string | null;
  website_url: string | null;
  contact_email: string | null;
  is_active: boolean;
  created_at: string;
}

export type UserRole = 'super_admin' | 'country_director' | 'editor' | 'viewer';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: UserRole | string;
  country: string;
  organization_id: string;
  language: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  auth_role: string;
  permissions: Json;
  can_access_all_countries: boolean;
  first_login_at: string | null;
}

// ─── Database schema ─────────────────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      stories: {
        Row: Story;
        Insert: Omit<Story, 'id' | 'created_at' | 'updated_at' | 'story_sections'>;
        Update: Partial<Database['public']['Tables']['stories']['Insert']>;
      };
      story_sections: {
        Row: StorySection;
        Insert: Omit<StorySection, 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['story_sections']['Insert']>;
      };
      workshops: {
        Row: {
          id: string;
          title: string;
          slug: string;
          short_description: string | null;
          description: string | null;
          full_description: string | null;
          cover_image: string | null;
          gallery_images: string[];
          workshop_date: string | null;
          location: string | null;
          duration_minutes: number | null;
          target_audience: string | null;
          category: string | null;
          partner_name: string | null;
          video_url: string | null;
          cta_text: string | null;
          cta_link: string | null;
          featured: boolean;
          published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['workshops']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['workshops']['Insert']>;
      };
      daily_tips: {
        Row: {
          id: string;
          content: string;
          category: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['daily_tips']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['daily_tips']['Insert']>;
      };
      live_events: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          scheduled_at: string;
          stream_url: string | null;
          is_live: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['live_events']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['live_events']['Insert']>;
      };
      mood_check_results: {
        Row: {
          id: string;
          session_id: string;
          mood_score: number;
          mood_label: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['mood_check_results']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['mood_check_results']['Insert']>;
      };
      contact_requests: {
        Row: {
          id: string;
          name: string | null;
          message: string;
          contact_method: string | null;
          status: 'pending' | 'read' | 'responded';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['contact_requests']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['contact_requests']['Insert']>;
      };
      countries: {
        Row: Country;
        Insert: Omit<Country, 'created_at'>;
        Update: Partial<Database['public']['Tables']['countries']['Insert']>;
      };
      organizations: {
        Row: Organization;
        Insert: Omit<Organization, 'created_at'>;
        Update: Partial<Database['public']['Tables']['organizations']['Insert']>;
      };
      user_profiles: {
        Row: UserProfile;
        Insert: Omit<UserProfile, 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
