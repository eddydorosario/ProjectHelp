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
  content_en?: string | null;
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
  title_en?: string | null;
  slug: string;
  excerpt: string | null;
  excerpt_en?: string | null;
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
  video_intro_en?: string | null;
  video_reflection: string | null;
  video_reflection_en?: string | null;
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
  display_order: number;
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

// ─── HelpWall domain ──────────────────────────────────────────────────────────

export type HelpWallCategory = 'hoop' | 'motivatie' | 'rust' | 'doorzetten' | 'partners';

export type HelpWallTemplate = 'quote_only' | 'image_quote' | 'partner' | 'quote_of_week';

export type HelpWallBackgroundTheme = 'space' | 'city_lights' | 'mountains' | 'warm_glow' | 'calm_blue';

export type HelpWallStatus = 'pending' | 'approved' | 'rejected';

export type HelpWallSourceType = 'external' | 'internal';

export interface HelpWallPost {
  id: string;
  author_name: string;
  organization: string | null;
  message: string;
  image_url: string | null;
  status: HelpWallStatus;
  likes_count: number;
  source_type: HelpWallSourceType;
  is_featured: boolean;
  category: HelpWallCategory | string;
  template: HelpWallTemplate | string | null;
  highlight_word: string | null;
  background_theme: HelpWallBackgroundTheme | string | null;
  text_position: string | null;
  text_color: string | null;
  accent_color: string | null;
  original_language: string | null;
  country_code: string | null;
  city: string | null;
  created_at: string;
}

export interface HelpWallTranslation {
  id: string;
  post_id: string;
  language_code: string;
  translated_message: string;
  provider: string | null;
  created_at: string;
  updated_at: string;
}

export interface HelpWallReaction {
  id: string;
  post_id: string;
  visitor_id: string;
  created_at: string;
}

// ─── HELP Tips domain ────────────────────────────────────────────────────────

import type { TipContent, TipTopic } from './tips';
export type { TipContent, TipTopic };

// ─── Sociale Kaart domain ────────────────────────────────────────────────────

export type SocialContactCategory =
  | 'overig'
  | 'geld'
  | 'wonen'
  | 'zorg'
  | 'jongeren'
  | 'werk'
  | 'ontmoeten'
  | 'juridisch';

export interface SocialContact {
  id: string;
  owner_id: string;
  name: string;
  organization: string;
  category: SocialContactCategory | string;
  city: string;
  district: string;
  nationwide: boolean;
  phone: string;
  email: string;
  website: string;
  description: string;
}

export type SocialContactFields = Pick<SocialContact,
  'name' | 'organization' | 'category' | 'city' | 'district' | 'nationwide' | 'phone' | 'email' | 'website' | 'description'>;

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
      tip_topics: {
        Row: TipTopic;
        Insert: Omit<TipTopic, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['tip_topics']['Insert']>;
      };
      tip_content: {
        Row: TipContent;
        Insert: Omit<TipContent, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'topic'>;
        Update: Partial<Database['public']['Tables']['tip_content']['Insert']>;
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
      help_wall_posts: {
        Row: HelpWallPost;
        Insert: {
          author_name: string;
          organization: string | null;
          message: string;
          image_url: string | null;
          status: HelpWallStatus;
          likes_count?: number;
          source_type: HelpWallSourceType;
          is_featured?: boolean;
          category?: HelpWallCategory | string;
          template?: HelpWallTemplate | string | null;
          highlight_word?: string | null;
          background_theme?: HelpWallBackgroundTheme | string | null;
          text_position?: string | null;
          text_color?: string | null;
          accent_color?: string | null;
          original_language?: string | null;
          country_code?: string | null;
          city?: string | null;
        };
        Update: Partial<Database['public']['Tables']['help_wall_posts']['Insert']>;
      };
      help_wall_likes: {
        Row: HelpWallReaction;
        Insert: { post_id: string; visitor_id: string };
        Update: Partial<Database['public']['Tables']['help_wall_likes']['Insert']>;
      };
      help_wall_translations: {
        Row: HelpWallTranslation;
        Insert: { post_id: string; language_code: string; translated_message: string; provider?: string | null };
        Update: Partial<Database['public']['Tables']['help_wall_translations']['Insert']>;
      };
      leer_vandaag_materials: {
        Row: {
          id: string;
          name: string;
          category: string;
          description: string | null;
          quantity_needed: number;
          quantity_received: number;
          image_url: string | null;
          priority: number;
          sort_order: number;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['leer_vandaag_materials']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['leer_vandaag_materials']['Insert']>;
      };
      leer_vandaag_offers: {
        Row: {
          id: string;
          type: string;
          offer_type: string;
          name: string;
          organization: string | null;
          email: string;
          phone: string | null;
          material_id: string | null;
          quantity: number | null;
          description: string | null;
          city: string | null;
          delivery_possible: boolean;
          pickup_needed: boolean;
          image_url: string | null;
          message: string | null;
          status: string;
          internal_notes: string | null;
          created_at: string;
          updated_at: string;
          received_at: string | null;
        };
        Insert: Omit<Database['public']['Tables']['leer_vandaag_offers']['Row'], 'id' | 'created_at' | 'updated_at' | 'offer_type'>;
        Update: Partial<Database['public']['Tables']['leer_vandaag_offers']['Insert']>;
      };
      leer_vandaag_material_transactions: {
        Row: {
          id: string;
          material_id: string;
          transaction_type: string;
          quantity: number;
          offer_id: string | null;
          source_name: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['leer_vandaag_material_transactions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['leer_vandaag_material_transactions']['Insert']>;
      };
      workshop_forms: {
        Row: {
          id: string;
          title: string;
          description: string;
          slug: string;
          status: 'draft' | 'active' | 'closed';
          closing_date: string | null;
          thank_you_text: string;
          closed_text: string;
          allow_anonymous: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['workshop_forms']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['workshop_forms']['Insert']>;
      };
      workshop_form_questions: {
        Row: {
          id: string;
          form_id: string;
          question_text: string;
          help_text: string | null;
          question_type: string;
          required: boolean;
          sort_order: number;
          has_other: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['workshop_form_questions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['workshop_form_questions']['Insert']>;
      };
      workshop_form_options: {
        Row: {
          id: string;
          question_id: string;
          option_text: string;
          sort_order: number;
        };
        Insert: Omit<Database['public']['Tables']['workshop_form_options']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['workshop_form_options']['Insert']>;
      };
      workshop_form_submissions: {
        Row: {
          id: string;
          form_id: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['workshop_form_submissions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['workshop_form_submissions']['Insert']>;
      };
      workshop_form_answers: {
        Row: {
          id: string;
          submission_id: string;
          question_id: string;
          answer_text: string | null;
          selected_options: string[] | null;
          other_text: string | null;
        };
        Insert: Omit<Database['public']['Tables']['workshop_form_answers']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['workshop_form_answers']['Insert']>;
      };
      winter_coat_locations: {
        Row: {
          id: string;
          name: string;
          street: string;
          postal_code: string;
          city: string;
          is_active: boolean;
          internal_note: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['winter_coat_locations']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['winter_coat_locations']['Insert']>;
      };
      winter_coat_donations: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          quantity_pledged: number;
          sizes: string[];
          location_id: string;
          confirmed_condition: boolean;
          status: 'pledged' | 'received' | 'cancelled';
          quantity_received: number;
          received_at: string | null;
          internal_note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['winter_coat_donations']['Row'], 'id' | 'created_at' | 'updated_at' | 'quantity_received' | 'received_at'>;
        Update: Partial<Database['public']['Tables']['winter_coat_donations']['Insert']>;
      };
      winter_coat_settings: {
        Row: {
          id: number;
          goal: number;
          accept_new_pledges_after_goal: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['winter_coat_settings']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['winter_coat_settings']['Insert']>;
      };
      socialekaart_contacts: {
        Row: SocialContact;
        Insert: Omit<SocialContact, 'id'>;
        Update: Partial<SocialContactFields>;
        Relationships: [];
      };
    };
    Functions: {
      increment_help_wall_likes: {
        Args: { post_id: string };
        Returns: void;
      };
      decrement_help_wall_likes: {
        Args: { post_id: string };
        Returns: void;
      };
      like_help_wall_post: {
        Args: { p_post_id: string; p_visitor_id: string };
        Returns: number;
      };
      unlike_help_wall_post: {
        Args: { p_post_id: string; p_visitor_id: string };
        Returns: number;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
  };
}
