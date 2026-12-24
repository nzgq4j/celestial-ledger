export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      atlas_push_announcements: {
        Row: {
          body: Json;
          created_at: string;
          failed_count: number;
          id: string;
          sent_count: number;
          title: Json;
          url: string;
        };
        Insert: {
          body: Json;
          created_at?: string;
          failed_count?: number;
          id?: string;
          sent_count?: number;
          title: Json;
          url?: string;
        };
        Update: {
          body?: Json;
          created_at?: string;
          failed_count?: number;
          id?: string;
          sent_count?: number;
          title?: Json;
          url?: string;
        };
        Relationships: [];
      };
      atlas_push_devices: {
        Row: {
          announcements: boolean;
          auth_secret: string | null;
          created_at: string;
          device_key_hash: string;
          endpoint: string | null;
          fcm_token: string | null;
          id: string;
          last_seen_at: string;
          locale: string;
          p256dh: string | null;
          platform: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          announcements?: boolean;
          auth_secret?: string | null;
          created_at?: string;
          device_key_hash: string;
          endpoint?: string | null;
          fcm_token?: string | null;
          id?: string;
          last_seen_at?: string;
          locale?: string;
          p256dh?: string | null;
          platform: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          announcements?: boolean;
          auth_secret?: string | null;
          created_at?: string;
          device_key_hash?: string;
          endpoint?: string | null;
          fcm_token?: string | null;
          id?: string;
          last_seen_at?: string;
          locale?: string;
          p256dh?: string | null;
          platform?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      atlas_push_messages: {
        Row: {
          body: string;
          created_at: string;
          device_id: string;
          id: string;
          send_at: string;
          sent_at: string | null;
          title: string;
          url: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          device_id: string;
          id?: string;
          send_at: string;
          sent_at?: string | null;
          title: string;
          url?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          device_id?: string;
          id?: string;
          send_at?: string;
          sent_at?: string | null;
          title?: string;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "atlas_push_messages_device_id_fkey";
            columns: ["device_id"];
            isOneToOne: false;
            referencedRelation: "atlas_push_devices";
            referencedColumns: ["id"];
          },
        ];
      };
      atlas_journal_entries: {
        Row: {
          body: string;
          created_at: string;
          entry_type: string;
          evidence: Json;
          expires_at: string;
          id: string;
          record_ids: string[];
          title: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          entry_type: string;
          evidence?: Json;
          expires_at?: string;
          id?: string;
          record_ids?: string[];
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          entry_type?: string;
          evidence?: Json;
          expires_at?: string;
          id?: string;
          record_ids?: string[];
          title?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      device_push_tokens: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          platform: "android";
          locale: "en-GB" | "es-ES" | "fr-FR" | "de-DE";
          timezone: string;
          morning_alert_enabled: boolean;
          morning_alert_local_time: string;
          last_notified_on: string | null;
          created_at: string;
          updated_at: string;
          last_seen_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          token: string;
          platform?: "android";
          locale?: "en-GB" | "es-ES" | "fr-FR" | "de-DE";
          timezone?: string;
          morning_alert_enabled?: boolean;
          morning_alert_local_time?: string;
          last_notified_on?: string | null;
          created_at?: string;
          updated_at?: string;
          last_seen_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          token?: string;
          platform?: "android";
          locale?: "en-GB" | "es-ES" | "fr-FR" | "de-DE";
          timezone?: string;
          morning_alert_enabled?: boolean;
          morning_alert_local_time?: string;
          last_notified_on?: string | null;
          created_at?: string;
          updated_at?: string;
          last_seen_at?: string;
        };
        Relationships: [];
      };
      capability_usage: {
        Row: {
          id: number;
          user_id: string;
          capability_key: string;
          quantity: number;
          period_start: string;
          period_end: string;
          idempotency_key: string;
          source_reference: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          capability_key: string;
          quantity: number;
          period_start: string;
          period_end: string;
          idempotency_key: string;
          source_reference?: string | null;
        };
        Update: { quantity?: number };
        Relationships: [];
      };
      tarot_readings: {
        Row: {
          id: string;
          user_id: string;
          deck_id: string;
          reading_id: string;
          title: string;
          locale: string;
          payload: Json;
          content_version: string;
          created_at: string;
          expires_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          deck_id: string;
          reading_id: string;
          title: string;
          locale: string;
          payload: Json;
          content_version?: string;
          created_at?: string;
          expires_at?: string;
        };
        Update: { title?: string };
        Relationships: [];
      };
      admin_audit_log: {
        Row: {
          id: number;
          actor_id: string;
          action: string;
          target_user_id: string | null;
          setting_key: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: never;
          actor_id: string;
          action: string;
          target_user_id?: string | null;
          setting_key?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: never;
          actor_id?: string;
          action?: string;
          target_user_id?: string | null;
          setting_key?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      admin_roles: {
        Row: {
          user_id: string;
          role: string;
          granted_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          role: string;
          granted_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          role?: string;
          granted_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      atlas_deck_settings: {
        Row: {
          id: number;
          writes_paused: boolean;
          dispatch_paused: boolean;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: number;
          writes_paused?: boolean;
          dispatch_paused?: boolean;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          id?: number;
          writes_paused?: boolean;
          dispatch_paused?: boolean;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      atlas_deck_accounts: {
        Row: {
          id: string;
          did: string;
          handle: string;
          display_name: string | null;
          avatar: string | null;
          service: string;
          status: string;
          last_error: string | null;
          added_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          did: string;
          handle: string;
          display_name?: string | null;
          avatar?: string | null;
          service: string;
          status?: string;
          last_error?: string | null;
          added_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          did?: string;
          handle?: string;
          display_name?: string | null;
          avatar?: string | null;
          service?: string;
          status?: string;
          last_error?: string | null;
          added_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      atlas_deck_decks: {
        Row: {
          id: string;
          owner: string;
          name: string;
          position: number;
          columns: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner: string;
          name: string;
          position?: number;
          columns?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner?: string;
          name?: string;
          position?: number;
          columns?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      atlas_deck_posts: {
        Row: {
          id: string;
          account_id: string;
          status: string;
          text: string;
          langs: string[];
          images: Json;
          reply: Json | null;
          quote: Json | null;
          link_card: Json | null;
          scheduled_at: string | null;
          time_zone: string | null;
          claimed_at: string | null;
          post_uri: string | null;
          post_url: string | null;
          published_at: string | null;
          error: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          account_id: string;
          status?: string;
          text?: string;
          langs?: string[];
          images?: Json;
          reply?: Json | null;
          quote?: Json | null;
          link_card?: Json | null;
          scheduled_at?: string | null;
          time_zone?: string | null;
          claimed_at?: string | null;
          post_uri?: string | null;
          post_url?: string | null;
          published_at?: string | null;
          error?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          account_id?: string;
          status?: string;
          text?: string;
          langs?: string[];
          images?: Json;
          reply?: Json | null;
          quote?: Json | null;
          link_card?: Json | null;
          scheduled_at?: string | null;
          time_zone?: string | null;
          claimed_at?: string | null;
          post_uri?: string | null;
          post_url?: string | null;
          published_at?: string | null;
          error?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      atlas_bluesky_settings: {
        Row: {
          id: number;
          enabled: boolean;
          per_day: number;
          horoscope_enabled: boolean;
          tarot_enabled: boolean;
          tarot_per_day: number;
          numerology_enabled: boolean;
          numerology_per_day: number;
          account_handle: string | null;
          account_did: string | null;
          connected_at: string | null;
          last_error: string | null;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          id?: number;
          enabled?: boolean;
          per_day?: number;
          horoscope_enabled?: boolean;
          tarot_enabled?: boolean;
          tarot_per_day?: number;
          numerology_enabled?: boolean;
          numerology_per_day?: number;
          account_handle?: string | null;
          account_did?: string | null;
          connected_at?: string | null;
          last_error?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          id?: number;
          enabled?: boolean;
          per_day?: number;
          horoscope_enabled?: boolean;
          tarot_enabled?: boolean;
          tarot_per_day?: number;
          numerology_enabled?: boolean;
          numerology_per_day?: number;
          account_handle?: string | null;
          account_did?: string | null;
          connected_at?: string | null;
          last_error?: string | null;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      atlas_bluesky_posts: {
        Row: {
          id: string;
          kind: string;
          sign: string | null;
          subject: string | null;
          claimed_at: string | null;
          period: string;
          day: string;
          slot_at: string;
          manual: boolean;
          status: string;
          text: string | null;
          alt: string | null;
          error: string | null;
          post_uri: string | null;
          post_url: string | null;
          posted_at: string | null;
          posted_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          kind?: string;
          sign?: string | null;
          subject?: string | null;
          claimed_at?: string | null;
          period?: string;
          day: string;
          slot_at: string;
          manual?: boolean;
          status?: string;
          text?: string | null;
          alt?: string | null;
          error?: string | null;
          post_uri?: string | null;
          post_url?: string | null;
          posted_at?: string | null;
          posted_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          kind?: string;
          sign?: string | null;
          subject?: string | null;
          claimed_at?: string | null;
          period?: string;
          day?: string;
          slot_at?: string;
          manual?: boolean;
          status?: string;
          text?: string | null;
          alt?: string | null;
          error?: string | null;
          post_uri?: string | null;
          post_url?: string | null;
          posted_at?: string | null;
          posted_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          value: Json;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value?: Json;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          updated_by?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      audit_events: {
        Row: {
          created_at: string;
          event_type: string;
          id: number;
          metadata: Json;
          resource_id: string | null;
          resource_type: string | null;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          event_type: string;
          id?: never;
          metadata?: Json;
          resource_id?: string | null;
          resource_type?: string | null;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          event_type?: string;
          id?: never;
          metadata?: Json;
          resource_id?: string | null;
          resource_type?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          reason: string;
          message: string;
          notification_status: string;
          notification_id: string | null;
          notification_attempted_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          reason: string;
          message: string;
          notification_status?: string;
          notification_id?: string | null;
          notification_attempted_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          reason?: string;
          message?: string;
          notification_status?: string;
          notification_id?: string | null;
          notification_attempted_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      blog_posts: {
        Row: {
          id: string;
          author_id: string;
          author_name: string;
          slug: string;
          title: string;
          excerpt: string;
          body: string;
          seo_title: string | null;
          seo_description: string | null;
          status: string;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          author_id: string;
          author_name: string;
          slug: string;
          title: string;
          excerpt: string;
          body: string;
          seo_title?: string | null;
          seo_description?: string | null;
          status?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          author_id?: string;
          author_name?: string;
          slug?: string;
          title?: string;
          excerpt?: string;
          body?: string;
          seo_title?: string | null;
          seo_description?: string | null;
          status?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      birth_profiles: {
        Row: {
          birth_date: string;
          birth_time: string | null;
          calculation_version: string | null;
          chart: Json | null;
          city: string;
          country: string;
          created_at: string;
          disambiguation: string | null;
          display_name: string;
          expires_at: string;
          full_name: string | null;
          geoname_id: number | null;
          id: string;
          label: string;
          latitude: number;
          longitude: number;
          natal_reading: string | null;
          natal_reading_generated_at: string | null;
          natal_reading_model_version: string | null;
          natal_reading_prompt_version: string | null;
          region: string | null;
          time_unknown: boolean;
          time_zone: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          birth_date: string;
          birth_time?: string | null;
          calculation_version?: string | null;
          chart?: Json | null;
          city: string;
          country: string;
          created_at?: string;
          disambiguation?: string | null;
          display_name: string;
          expires_at?: string;
          full_name?: string | null;
          geoname_id?: number | null;
          id?: string;
          label: string;
          latitude: number;
          longitude: number;
          natal_reading?: string | null;
          natal_reading_generated_at?: string | null;
          natal_reading_model_version?: string | null;
          natal_reading_prompt_version?: string | null;
          region?: string | null;
          time_unknown?: boolean;
          time_zone: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          birth_date?: string;
          birth_time?: string | null;
          calculation_version?: string | null;
          chart?: Json | null;
          city?: string;
          country?: string;
          created_at?: string;
          disambiguation?: string | null;
          display_name?: string;
          expires_at?: string;
          full_name?: string | null;
          geoname_id?: number | null;
          id?: string;
          label?: string;
          latitude?: number;
          longitude?: number;
          natal_reading?: string | null;
          natal_reading_generated_at?: string | null;
          natal_reading_model_version?: string | null;
          natal_reading_prompt_version?: string | null;
          region?: string | null;
          time_unknown?: boolean;
          time_zone?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      daily_readings: {
        Row: {
          analysis: Json;
          birth_profile_id: string;
          cache_key: string;
          calculation_version: string;
          capability: string;
          content: Json;
          created_at: string;
          ephemeris_version: string;
          evidence: Json;
          expires_at: string;
          failure_code: string | null;
          generated_at: string;
          id: string;
          locale: string;
          method_version: string;
          observation_time_zone: string;
          reading_date: string;
          rule_version: string;
          schema_version: string;
          status: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          analysis: Json;
          birth_profile_id: string;
          cache_key: string;
          calculation_version: string;
          capability?: string;
          content: Json;
          created_at?: string;
          ephemeris_version: string;
          evidence: Json;
          expires_at?: string;
          failure_code?: string | null;
          generated_at?: string;
          id?: string;
          locale: string;
          method_version: string;
          observation_time_zone: string;
          reading_date: string;
          rule_version: string;
          schema_version: string;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          analysis?: Json;
          birth_profile_id?: string;
          cache_key?: string;
          calculation_version?: string;
          capability?: string;
          content?: Json;
          created_at?: string;
          ephemeris_version?: string;
          evidence?: Json;
          expires_at?: string;
          failure_code?: string | null;
          generated_at?: string;
          id?: string;
          locale?: string;
          method_version?: string;
          observation_time_zone?: string;
          reading_date?: string;
          rule_version?: string;
          schema_version?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "daily_readings_birth_profile_id_fkey";
            columns: ["birth_profile_id"];
            isOneToOne: false;
            referencedRelation: "birth_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      weekly_readings: {
        Row: {
          analysis: Json;
          birth_profile_id: string;
          cache_key: string;
          calculation_version: string;
          capability: string;
          content: Json;
          content_schema_version: string;
          context_hash: string;
          created_at: string;
          ephemeris_version: string;
          evidence: Json;
          expires_at: string;
          failure_code: string | null;
          generated_at: string;
          id: string;
          locale: string;
          method_version: string;
          observation_time_zone: string;
          prompt_version: string;
          reading_end_date: string;
          reading_start_date: string;
          rule_version: string;
          schema_version: string;
          status: string;
          updated_at: string;
          user_id: string;
          week_end_date: string;
          week_start_date: string;
        };
        Insert: {
          analysis: Json;
          birth_profile_id: string;
          cache_key: string;
          calculation_version: string;
          capability?: string;
          content: Json;
          content_schema_version: string;
          context_hash?: string;
          created_at?: string;
          ephemeris_version: string;
          evidence: Json;
          expires_at?: string;
          failure_code?: string | null;
          generated_at?: string;
          id?: string;
          locale: string;
          method_version: string;
          observation_time_zone: string;
          prompt_version: string;
          reading_end_date?: string;
          reading_start_date?: string;
          rule_version: string;
          schema_version: string;
          status?: string;
          updated_at?: string;
          user_id: string;
          week_end_date?: string;
          week_start_date: string;
        };
        Update: {
          analysis?: Json;
          birth_profile_id?: string;
          cache_key?: string;
          calculation_version?: string;
          capability?: string;
          content?: Json;
          content_schema_version?: string;
          context_hash?: string;
          created_at?: string;
          ephemeris_version?: string;
          evidence?: Json;
          expires_at?: string;
          failure_code?: string | null;
          generated_at?: string;
          id?: string;
          locale?: string;
          method_version?: string;
          observation_time_zone?: string;
          prompt_version?: string;
          reading_end_date?: string;
          reading_start_date?: string;
          rule_version?: string;
          schema_version?: string;
          status?: string;
          updated_at?: string;
          user_id?: string;
          week_end_date?: string;
          week_start_date?: string;
        };
        Relationships: [
          {
            foreignKeyName: "weekly_readings_birth_profile_id_fkey";
            columns: ["birth_profile_id"];
            isOneToOne: false;
            referencedRelation: "birth_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      commerce_plan_prices: {
        Row: {
          active: boolean;
          billing_interval: string;
          catalog_version: number;
          created_at: string;
          currency: string;
          google_play_base_plan_id: string | null;
          google_play_product_id: string | null;
          id: string;
          plan_key: string;
          stripe_price_id: string | null;
          trial_days: number;
          unit_amount: number;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          billing_interval: string;
          catalog_version?: number;
          created_at?: string;
          currency: string;
          google_play_base_plan_id?: string | null;
          google_play_product_id?: string | null;
          id?: string;
          plan_key: string;
          stripe_price_id?: string | null;
          trial_days?: number;
          unit_amount: number;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          billing_interval?: string;
          catalog_version?: number;
          created_at?: string;
          currency?: string;
          google_play_base_plan_id?: string | null;
          google_play_product_id?: string | null;
          id?: string;
          plan_key?: string;
          stripe_price_id?: string | null;
          trial_days?: number;
          unit_amount?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      commerce_plans: {
        Row: {
          active: boolean;
          billing_interval: string | null;
          catalog_version: number;
          created_at: string;
          currency: string | null;
          name: string;
          plan_key: string;
          rank: number;
          stripe_price_id: string | null;
          stripe_product_id: string | null;
          unit_amount: number | null;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          billing_interval?: string | null;
          catalog_version?: number;
          created_at?: string;
          currency?: string | null;
          name: string;
          plan_key: string;
          rank: number;
          stripe_price_id?: string | null;
          stripe_product_id?: string | null;
          unit_amount?: number | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          billing_interval?: string | null;
          catalog_version?: number;
          created_at?: string;
          currency?: string | null;
          name?: string;
          plan_key?: string;
          rank?: number;
          stripe_price_id?: string | null;
          stripe_product_id?: string | null;
          unit_amount?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      plan_capabilities: {
        Row: {
          allowance: number | null;
          capability_key: string;
          configuration: Json;
          period: string;
          plan_key: string;
        };
        Insert: {
          allowance?: number | null;
          capability_key: string;
          configuration?: Json;
          period: string;
          plan_key: string;
        };
        Update: {
          allowance?: number | null;
          capability_key?: string;
          configuration?: Json;
          period?: string;
          plan_key?: string;
        };
        Relationships: [];
      };
      capability_grants: {
        Row: {
          allowance: number | null;
          capability_key: string;
          created_at: string;
          ends_at: string | null;
          id: string;
          period: string;
          priority: number;
          source_reference: string | null;
          source_type: string;
          starts_at: string;
          status: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          allowance?: number | null;
          capability_key: string;
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          period: string;
          priority?: number;
          source_reference?: string | null;
          source_type: string;
          starts_at?: string;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          allowance?: number | null;
          capability_key?: string;
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          period?: string;
          priority?: number;
          source_reference?: string | null;
          source_type?: string;
          starts_at?: string;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      billing_customers: {
        Row: {
          created_at: string;
          id: string;
          stripe_customer_id: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          stripe_customer_id: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          stripe_customer_id?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      account_subscriptions: {
        Row: {
          billing_customer_id: string | null;
          cancel_at_period_end: boolean;
          created_at: string;
          current_period_end: string | null;
          current_period_start: string | null;
          google_play_order_id: string | null;
          google_play_product_id: string | null;
          google_play_purchase_token: string | null;
          grace_ends_at: string | null;
          id: string;
          last_stripe_event_created: number;
          plan_key: string;
          provider: "stripe" | "google_play" | "complimentary";
          status: string;
          stripe_subscription_id: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          billing_customer_id?: string | null;
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          google_play_order_id?: string | null;
          google_play_product_id?: string | null;
          google_play_purchase_token?: string | null;
          grace_ends_at?: string | null;
          id?: string;
          last_stripe_event_created?: number;
          plan_key: string;
          provider?: "stripe" | "google_play" | "complimentary";
          status: string;
          stripe_subscription_id?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          billing_customer_id?: string | null;
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          current_period_start?: string | null;
          google_play_order_id?: string | null;
          google_play_product_id?: string | null;
          google_play_purchase_token?: string | null;
          grace_ends_at?: string | null;
          id?: string;
          last_stripe_event_created?: number;
          plan_key?: string;
          provider?: "stripe" | "google_play" | "complimentary";
          status?: string;
          stripe_subscription_id?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      report_prices: {
        Row: {
          active: boolean;
          catalog_version: number;
          created_at: string;
          currency: string;
          plan_key: string;
          report_type: string;
          stripe_price_id: string;
          unit_amount: number;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          catalog_version?: number;
          created_at?: string;
          currency: string;
          plan_key: string;
          report_type: string;
          stripe_price_id: string;
          unit_amount: number;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          catalog_version?: number;
          created_at?: string;
          currency?: string;
          plan_key?: string;
          report_type?: string;
          stripe_price_id?: string;
          unit_amount?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      account_credits: {
        Row: {
          created_at: string;
          credit_key: string;
          expires_at: string | null;
          granted_at: string;
          id: string;
          quantity_remaining: number;
          quantity_total: number;
          source_reference: string | null;
          source_type: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          created_at?: string;
          credit_key: string;
          expires_at?: string | null;
          granted_at?: string;
          id?: string;
          quantity_remaining: number;
          quantity_total: number;
          source_reference?: string | null;
          source_type: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          created_at?: string;
          credit_key?: string;
          expires_at?: string | null;
          granted_at?: string;
          id?: string;
          quantity_remaining?: number;
          quantity_total?: number;
          source_reference?: string | null;
          source_type?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      entitlements: {
        Row: {
          consumed_at: string | null;
          granted_at: string;
          id: string;
          order_id: string;
          report_type: string;
          status: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          consumed_at?: string | null;
          granted_at?: string;
          id?: string;
          order_id: string;
          report_type: string;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          consumed_at?: string | null;
          granted_at?: string;
          id?: string;
          order_id?: string;
          report_type?: string;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "entitlements_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: true;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "entitlements_report_type_fkey";
            columns: ["report_type"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["report_type"];
          },
        ];
      };
      daily_horoscope_editions: {
        Row: {
          calculation_version: string;
          created_at: string;
          daily_summary: string | null;
          editorial_plan: Json | null;
          edition_date: string;
          evidence: Json;
          failure_code: string | null;
          generated_at: string | null;
          id: string;
          locale: string;
          model_version: string | null;
          prompt_version: string;
          published_at: string | null;
          readings: Json | null;
          status: string;
          updated_at: string;
          validation: Json | null;
        };
        Insert: {
          calculation_version: string;
          created_at?: string;
          daily_summary?: string | null;
          editorial_plan?: Json | null;
          edition_date: string;
          evidence: Json;
          failure_code?: string | null;
          generated_at?: string | null;
          id?: string;
          locale: string;
          model_version?: string | null;
          prompt_version: string;
          published_at?: string | null;
          readings?: Json | null;
          status?: string;
          updated_at?: string;
          validation?: Json | null;
        };
        Update: {
          calculation_version?: string;
          created_at?: string;
          daily_summary?: string | null;
          editorial_plan?: Json | null;
          edition_date?: string;
          evidence?: Json;
          failure_code?: string | null;
          generated_at?: string | null;
          id?: string;
          locale?: string;
          model_version?: string | null;
          prompt_version?: string;
          published_at?: string | null;
          readings?: Json | null;
          status?: string;
          updated_at?: string;
          validation?: Json | null;
        };
        Relationships: [];
      };
      marketing_subscribers: {
        Row: {
          consent_source: string;
          consent_version: string;
          consented_at: string;
          created_at: string;
          email: string;
          first_name: string;
          id: string;
          locale: string;
          linked_user_id: string | null;
          status: string;
          unsubscribed_at: string | null;
          updated_at: string;
        };
        Insert: {
          consent_source: string;
          consent_version: string;
          consented_at?: string;
          created_at?: string;
          email: string;
          first_name: string;
          id?: string;
          locale?: string;
          linked_user_id?: string | null;
          status?: string;
          unsubscribed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          consent_source?: string;
          consent_version?: string;
          consented_at?: string;
          created_at?: string;
          email?: string;
          first_name?: string;
          id?: string;
          locale?: string;
          linked_user_id?: string | null;
          status?: string;
          unsubscribed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          amount_total: number | null;
          credit_id: string | null;
          created_at: string;
          currency: string | null;
          id: string;
          idempotency_key: string;
          pricing_plan_key: string | null;
          report_type: string;
          status: string;
          stripe_checkout_session_id: string | null;
          stripe_payment_intent_id: string | null;
          stripe_price_id: string | null;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          amount_total?: number | null;
          credit_id?: string | null;
          created_at?: string;
          currency?: string | null;
          id?: string;
          idempotency_key: string;
          pricing_plan_key?: string | null;
          report_type: string;
          status?: string;
          stripe_checkout_session_id?: string | null;
          stripe_payment_intent_id?: string | null;
          stripe_price_id?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          amount_total?: number | null;
          credit_id?: string | null;
          created_at?: string;
          currency?: string | null;
          id?: string;
          idempotency_key?: string;
          pricing_plan_key?: string | null;
          report_type?: string;
          status?: string;
          stripe_checkout_session_id?: string | null;
          stripe_payment_intent_id?: string | null;
          stripe_price_id?: string | null;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_report_type_fkey";
            columns: ["report_type"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["report_type"];
          },
        ];
      };
      pending_chart_claims: {
        Row: {
          birth_input: Json;
          birth_profile_id: string | null;
          chart: Json;
          claim_token_hash: string;
          claimed_at: string | null;
          created_at: string;
          display_name: string | null;
          expires_at: string;
          natal_reading: string;
          natal_reading_model_version: string;
          natal_reading_prompt_version: string;
          request_fingerprint_hash: string;
          requested_billing_interval: string | null;
          requested_plan_key: string;
          stripe_checkout_session_id: string | null;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          user_id: string | null;
        };
        Insert: {
          birth_input: Json;
          birth_profile_id?: string | null;
          chart: Json;
          claim_token_hash: string;
          claimed_at?: string | null;
          created_at?: string;
          display_name?: string | null;
          expires_at: string;
          natal_reading: string;
          natal_reading_model_version: string;
          natal_reading_prompt_version: string;
          request_fingerprint_hash: string;
          requested_billing_interval?: string | null;
          requested_plan_key: string;
          stripe_checkout_session_id?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          user_id?: string | null;
        };
        Update: {
          birth_input?: Json;
          birth_profile_id?: string | null;
          chart?: Json;
          claim_token_hash?: string;
          claimed_at?: string | null;
          created_at?: string;
          display_name?: string | null;
          expires_at?: string;
          natal_reading?: string;
          natal_reading_model_version?: string;
          natal_reading_prompt_version?: string;
          request_fingerprint_hash?: string;
          requested_billing_interval?: string | null;
          requested_plan_key?: string;
          stripe_checkout_session_id?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          user_id?: string | null;
        };
        Relationships: [];
      };
      products: {
        Row: {
          active: boolean;
          catalog_version: number;
          created_at: string;
          currency: string | null;
          description: string;
          name: string;
          report_type: string;
          stripe_price_id: string | null;
          stripe_product_id: string | null;
          synced_at: string | null;
          unit_amount: number | null;
          updated_at: string;
        };
        Insert: {
          active?: boolean;
          catalog_version?: number;
          created_at?: string;
          currency?: string | null;
          description: string;
          name: string;
          report_type: string;
          stripe_price_id?: string | null;
          stripe_product_id?: string | null;
          synced_at?: string | null;
          unit_amount?: number | null;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          catalog_version?: number;
          created_at?: string;
          currency?: string | null;
          description?: string;
          name?: string;
          report_type?: string;
          stripe_price_id?: string | null;
          stripe_product_id?: string | null;
          synced_at?: string | null;
          unit_amount?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscription_signin_claims: {
        Row: {
          checkout_session_hash: string;
          consumed_at: string | null;
          created_at: string;
          expires_at: string;
          locked_at: string | null;
          user_id: string;
        };
        Insert: {
          checkout_session_hash: string;
          consumed_at?: string | null;
          created_at?: string;
          expires_at: string;
          locked_at?: string | null;
          user_id: string;
        };
        Update: {
          checkout_session_hash?: string;
          consumed_at?: string | null;
          created_at?: string;
          expires_at?: string;
          locked_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          adult_confirmed_at: string | null;
          created_at: string;
          display_name: string | null;
          id: string;
          report_locale: string | null;
          updated_at: string;
        };
        Insert: {
          adult_confirmed_at?: string | null;
          created_at?: string;
          display_name?: string | null;
          id: string;
          report_locale?: string | null;
          updated_at?: string;
        };
        Update: {
          adult_confirmed_at?: string | null;
          created_at?: string;
          display_name?: string | null;
          id?: string;
          report_locale?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      report_evidence: {
        Row: {
          calculation_version: string;
          ephemeris_version: string;
          evidence: Json;
          generated_at: string;
          report_id: string;
          timezone_name: string;
          user_id: string;
        };
        Insert: {
          calculation_version: string;
          ephemeris_version: string;
          evidence: Json;
          generated_at?: string;
          report_id: string;
          timezone_name: string;
          user_id: string;
        };
        Update: {
          calculation_version?: string;
          ephemeris_version?: string;
          evidence?: Json;
          generated_at?: string;
          report_id?: string;
          timezone_name?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_evidence_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: true;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: {
          attempts: number;
          birth_profile_id: string;
          completed_at: string | null;
          created_at: string;
          entitlement_id: string;
          expires_at: string | null;
          failure_code: string | null;
          id: string;
          locale: string;
          model_version: string | null;
          next_attempt_at: string;
          output: Json | null;
          prompt_version: string;
          recovery_themes: Json | null;
          report_type: string;
          safety_version: string;
          schema_version: string;
          started_at: string | null;
          status: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          attempts?: number;
          birth_profile_id: string;
          completed_at?: string | null;
          created_at?: string;
          entitlement_id: string;
          expires_at?: string | null;
          failure_code?: string | null;
          id?: string;
          locale?: string;
          model_version?: string | null;
          next_attempt_at?: string;
          output?: Json | null;
          prompt_version: string;
          recovery_themes?: Json | null;
          report_type: string;
          safety_version: string;
          schema_version: string;
          started_at?: string | null;
          status?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          attempts?: number;
          birth_profile_id?: string;
          completed_at?: string | null;
          created_at?: string;
          entitlement_id?: string;
          expires_at?: string | null;
          failure_code?: string | null;
          id?: string;
          locale?: string;
          model_version?: string | null;
          next_attempt_at?: string;
          output?: Json | null;
          prompt_version?: string;
          recovery_themes?: Json | null;
          report_type?: string;
          safety_version?: string;
          schema_version?: string;
          started_at?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_birth_profile_id_fkey";
            columns: ["birth_profile_id"];
            isOneToOne: false;
            referencedRelation: "birth_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_entitlement_id_fkey";
            columns: ["entitlement_id"];
            isOneToOne: true;
            referencedRelation: "entitlements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_report_type_fkey";
            columns: ["report_type"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["report_type"];
          },
        ];
      };
      stripe_events: {
        Row: {
          event_id: string;
          event_type: string;
          failure_code: string | null;
          processed_at: string | null;
          received_at: string;
          status: string;
        };
        Insert: {
          event_id: string;
          event_type: string;
          failure_code?: string | null;
          processed_at?: string | null;
          received_at?: string;
          status?: string;
        };
        Update: {
          event_id?: string;
          event_type?: string;
          failure_code?: string | null;
          processed_at?: string | null;
          received_at?: string;
          status?: string;
        };
        Relationships: [];
      };
      tarot_deck_card_faces: {
        Row: {
          card_id: string;
          created_at: string;
          created_by: string | null;
          deck_id: string;
          image_path: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          card_id: string;
          created_at?: string;
          created_by?: string | null;
          deck_id: string;
          image_path: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          card_id?: string;
          created_at?: string;
          created_by?: string | null;
          deck_id?: string;
          image_path?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tarot_deck_card_faces_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarot_deck_card_faces_deck_id_fkey";
            columns: ["deck_id"];
            isOneToOne: false;
            referencedRelation: "tarot_decks";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tarot_deck_card_faces_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      tarot_decks: {
        Row: {
          accent_token: string;
          active: boolean;
          card_back_image_path: string | null;
          cover_image_path: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          minimum_plan: string;
          name: string;
          sort_order: number;
          tagline: string;
          translations: Json;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          accent_token: string;
          active?: boolean;
          card_back_image_path?: string | null;
          cover_image_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          id: string;
          minimum_plan: string;
          name: string;
          sort_order?: number;
          tagline: string;
          translations: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          accent_token?: string;
          active?: boolean;
          card_back_image_path?: string | null;
          cover_image_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          minimum_plan?: string;
          name?: string;
          sort_order?: number;
          tagline?: string;
          translations?: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tarot_decks_minimum_plan_fkey";
            columns: ["minimum_plan"];
            isOneToOne: false;
            referencedRelation: "commerce_plans";
            referencedColumns: ["plan_key"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      count_campaign_event: {
        Args: { p_campaign: string; p_event: string };
        Returns: undefined;
      };
      purge_atlas_push: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      atlas_bluesky_session_get: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      atlas_bluesky_session_set: {
        Args: { p_session: Json | null };
        Returns: undefined;
      };
      atlas_deck_session_get: {
        Args: { p_account: string };
        Returns: Json;
      };
      atlas_deck_session_set: {
        Args: { p_account: string; p_session: Json | null };
        Returns: undefined;
      };
      atlas_deck_claim: {
        Args: { p_id: string; p_from: string[]; p_gap_seconds: number };
        Returns: string;
      };
      atlas_bluesky_claim: {
        Args: { p_id: string; p_from: string[]; p_gap_seconds: number };
        Returns: string;
      };
      atlas_membership: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      purge_expired_atlas_journal_entries: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      daily_reading_allowance: {
        Args: { p_user_id: string; p_birth_profile_id: string };
        Returns: Json;
      };
      reserve_daily_reading: {
        Args: {
          p_user_id: string;
          p_birth_profile_id: string;
          p_cache_key: string;
          p_reading_id: string;
        };
        Returns: Json;
      };
      release_daily_reading: {
        Args: { p_user_id: string; p_reading_id: string };
        Returns: undefined;
      };
      attach_pending_chart_claim: {
        Args: {
          p_claim_token_hash: string;
          p_stripe_customer_id: string;
          p_stripe_subscription_id: string;
          p_user_id: string;
        };
        Returns: string;
      };
      consume_capability: {
        Args: {
          p_capability_key: string;
          p_idempotency_key: string;
          p_period_end: string;
          p_period_start: string;
          p_quantity: number;
          p_source_reference?: string | null;
          p_user_id: string;
        };
        Returns: string;
      };
      claim_report_job: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Tables"]["reports"]["Row"][];
      };
      complete_report_job: {
        Args: {
          p_calculation_version: string;
          p_ephemeris_version: string;
          p_evidence: Json;
          p_model_version: string;
          p_output: Json;
          p_report_id: string;
          p_timezone_name: string;
        };
        Returns: undefined;
      };
      fail_report_job: {
        Args: {
          p_failure_code: string;
          p_report_id: string;
          p_retryable: boolean;
        };
        Returns: undefined;
      };
      queue_paid_report: {
        Args: {
          p_birth_profile_id: string;
          p_entitlement_id: string;
          p_locale: string;
          p_prompt_version: string;
          p_recovery_themes?: Json | null;
          p_safety_version: string;
          p_schema_version: string;
          p_user_id: string;
        };
        Returns: string;
      };
      queue_complimentary_report: {
        Args: {
          p_birth_profile_id: string;
          p_locale: string;
          p_prompt_version: string;
          p_recovery_themes?: Json | null;
          p_report_type: string;
          p_safety_version: string;
          p_schema_version: string;
          p_user_id: string;
        };
        Returns: string;
      };
      process_stripe_event: {
        Args: {
          p_action: string;
          p_amount_total?: number | null;
          p_checkout_session_id?: string | null;
          p_currency?: string | null;
          p_event_id: string;
          p_event_type: string;
          p_order_id: string;
          p_payment_intent_id?: string | null;
          p_report_type?: string | null;
          p_user_id?: string | null;
        };
        Returns: string;
      };
      process_subscription_event: {
        Args: {
          p_cancel_at_period_end?: boolean;
          p_current_period_end?: string | null;
          p_current_period_start?: string | null;
          p_event_created: number;
          p_event_id: string;
          p_event_type: string;
          p_grace_ends_at?: string | null;
          p_plan_key: string;
          p_status: string;
          p_stripe_customer_id: string;
          p_stripe_subscription_id: string;
          p_user_id: string;
        };
        Returns: string;
      };
      grant_annual_report_credit: {
        Args: {
          p_granted_at: string;
          p_source_reference: string;
          p_user_id: string;
        };
        Returns: string;
      };
      record_paid_subscription_invoice: {
        Args: {
          p_paid_at: string;
          p_stripe_invoice_id: string;
          p_stripe_payment_intent_id: string;
          p_stripe_subscription_id: string;
          p_user_id: string;
        };
        Returns: string;
      };
      reverse_paid_subscription_invoice: {
        Args: {
          p_reversed_at: string;
          p_stripe_payment_intent_id: string;
        };
        Returns: string;
      };
      redeem_report_credit: {
        Args: {
          p_idempotency_key: string;
          p_report_type: string;
          p_user_id: string;
        };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
