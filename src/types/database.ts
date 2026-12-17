// Rakstīts ar roku, lai atbilstu supabase/migrations/20260826000001_init.sql.
//
// Kad Supabase CLI būs pieslēgts, šo failu var pārģenerēt automātiski:
//   npx supabase login
//   npx supabase gen types typescript --project-id azqbrudrskcyhcbgxihx > src/types/database.ts
//
// Līdz tam: mainot SQL, jāmaina arī šis fails.

export type UserRole  = 'client' | 'coach'
export type PriceTier = 'free' | 'affordable' | 'mid' | 'premium'
export type CertLevel = 'none' | 'acc' | 'pcc' | 'mcc' | 'metacoach' | 'other'

/**
 * Kvalifikācijas statuss, kas der visām nozarēm. null — nav norādīts,
 * un tā ir atbilde, ne tukšums. Konkrēto sertifikātu glabā cert_note.
 */
export type QualificationLevel = 'certified' | 'none' | 'studying'
export type PostStatus = 'draft' | 'published'
export type TeachingFormat = 'remote' | 'in_person' | 'hybrid'

/**
 * Ko cilvēks rīko papildus privātstundām. Dalījums pēc tā, cik daudz
 * laika jāatvēl: pieredze — stundas, meistarklase — pusdiena,
 * kurss — nedēļas, retrīts — dienas ar nakšņošanu.
 */
export type ExperienceKind =
  | 'experience'
  | 'masterclass'
  | 'course'
  | 'retreat'

/** Klātienē (arī ārzemēs) vai tiešsaistē */
export type EventAttendance = 'in_person' | 'online'

export type BookEntry  = { title: string; author: string; visible: boolean }
export type MovieEntry = { title: string; year: number | null; visible: boolean }
export type MusicEntry = { artist: string; genre: string | null; visible: boolean }

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          role: UserRole
          display_name: string | null
          avatar_url: string | null
          is_admin: boolean
          created_at: string
        }
        Insert: {
          id: string
          role?: UserRole
          display_name?: string | null
          avatar_url?: string | null
          is_admin?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          role?: UserRole
          display_name?: string | null
          avatar_url?: string | null
          is_admin?: boolean
          created_at?: string
        }
        Relationships: []
      }

      coach_profiles: {
        Row: {
          id: string
          user_id: string
          slug: string
          full_name: string
          tagline: string | null
          bio: string | null
          avatar_url: string | null
          certification: CertLevel | null
          cert_other_label: string | null
          cert_proof_url: string | null
          cert_note: string | null
          qualification: QualificationLevel | null
          is_verified: boolean
          years_experience: number | null
          session_languages: string[]
          price_tier: PriceTier
          price_from: number | null
          price_to: number | null
          niches: string[]
          teaching_format: TeachingFormat
          region_slug: string | null
          city: string | null
          experience_kinds: ExperienceKind[]
          is_background: boolean
          avg_rating: number | null
          review_count: number
          meta_title: string | null
          meta_description: string | null
          calendly_url: string | null
          instagram_url: string | null
          facebook_url: string | null
          linkedin_url: string | null
          website_url: string | null
          books_top: BookEntry[]
          movies_top: MovieEntry[]
          music_top: MusicEntry[]
          gallery_urls: string[]
          is_published: boolean
          profile_views: number
          created_at: string
          updated_at: string
        }
        // slug aizpilda datubāzes trigeris, tāpēc ievietojot to var izlaist.
        // is_verified ievietojot vienmēr tiek piespiests uz false.
        Insert: {
          id?: string
          user_id: string
          slug?: string
          full_name: string
          tagline?: string | null
          bio?: string | null
          avatar_url?: string | null
          certification?: CertLevel | null
          cert_other_label?: string | null
          cert_proof_url?: string | null
          cert_note?: string | null
          qualification?: QualificationLevel | null
          years_experience?: number | null
          session_languages?: string[]
          price_tier?: PriceTier
          price_from?: number | null
          price_to?: number | null
          niches?: string[]
          teaching_format?: TeachingFormat
          region_slug?: string | null
          city?: string | null
          experience_kinds?: ExperienceKind[]
          is_background?: boolean
          meta_title?: string | null
          meta_description?: string | null
          calendly_url?: string | null
          instagram_url?: string | null
          facebook_url?: string | null
          linkedin_url?: string | null
          website_url?: string | null
          books_top?: BookEntry[]
          movies_top?: MovieEntry[]
          music_top?: MusicEntry[]
          gallery_urls?: string[]
          is_published?: boolean
        }
        /*
         * is_verified nav Insert tipā, jo trigeris to ievietojot vienmēr
         * piespiež uz false. Bet mainīt to drīkst administrators, tāpēc
         * Update tipā tas ir. Parastam lietotājam trigeris klusi atgriež
         * veco vērtību.
         */
        Update: Partial<
          Omit<Database['public']['Tables']['coach_profiles']['Insert'], 'user_id'>
        > & { is_verified?: boolean }
        Relationships: [
          {
            foreignKeyName: "coach_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }

      reviews: {
        Row: {
          id: string
          coach_id: string
          client_id: string
          rating: number
          body: string | null
          is_anonymous: boolean
          is_visible: boolean
          created_at: string
        }
        Insert: {
          id?: string
          coach_id: string
          client_id: string
          rating: number
          body?: string | null
          is_anonymous?: boolean
          is_visible?: boolean
          created_at?: string
        }
        Update: {
          rating?: number
          body?: string | null
          is_anonymous?: boolean
          is_visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "reviews_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coach_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }

      review_reports: {
        Row: {
          id: string
          review_id: string
          reporter_id: string | null
          reason: string | null
          handled: boolean
          created_at: string
        }
        Insert: {
          id?: string
          review_id: string
          reporter_id?: string | null
          reason?: string | null
          handled?: boolean
          created_at?: string
        }
        Update: {
          handled?: boolean
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "review_reports_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }

      coach_contacts: {
        Row: {
          coach_id: string
          email: string | null
          whatsapp: string | null
          telegram: string | null
          messenger_url: string | null
          linkedin_url: string | null
          instagram: string | null
          other_label: string | null
          other_value: string | null
          consent_at: string | null
          updated_at: string
        }
        Insert: {
          coach_id: string
          email?: string | null
          whatsapp?: string | null
          telegram?: string | null
          messenger_url?: string | null
          linkedin_url?: string | null
          instagram?: string | null
          other_label?: string | null
          other_value?: string | null
          consent_at?: string | null
        }
        Update: Partial<Omit<Database['public']['Tables']['coach_contacts']['Insert'], 'coach_id'>>
        Relationships: [
          {
            foreignKeyName: "coach_contacts_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: true
            referencedRelation: "coach_profiles"
            referencedColumns: ["id"]
          },
        ]
      }

      posts: {
        Row: {
          id: string
          author_id: string
          title: string
          slug: string
          excerpt: string | null
          content: string
          status: PostStatus
          published_at: string | null
          view_count: number
          hidden_by_admin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          author_id: string
          title: string
          slug?: string
          excerpt?: string | null
          content: string
          status?: PostStatus
        }
        /*
         * hidden_by_admin nav Insert tipā — trigeris to ievietojot vienmēr
         * piespiež uz false. Mainīt to drīkst tikai administrators.
         */
        Update: Partial<
          Omit<Database['public']['Tables']['posts']['Insert'], 'author_id'>
        > & { hidden_by_admin?: boolean }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "coach_profiles"
            referencedColumns: ["id"]
          },
        ]
      }

      events: {
        Row: {
          id: string
          coach_id: string
          kind: ExperienceKind
          title: string
          slug: string
          summary: string
          description: string
          starts_on: string
          ends_on: string
          start_time: string | null
          register_by: string | null
          attendance: EventAttendance
          country: string
          city: string | null
          venue: string | null
          region_slug: string | null
          price_from: number | null
          price_to: number | null
          capacity: number | null
          languages: string[]
          niches: string[]
          image_url: string | null
          is_cancelled: boolean
          is_sold_out: boolean
          status: PostStatus
          is_approved: boolean
          hidden_by_admin: boolean
          published_at: string | null
          created_at: string
          updated_at: string
        }
        /*
         * slug aizpilda trigeris. is_approved un hidden_by_admin trigeris
         * organizatoram piespiež pats, tāpēc Insert tipā to nav.
         */
        Insert: {
          id?: string
          coach_id: string
          kind?: ExperienceKind
          title: string
          summary?: string
          description?: string
          starts_on: string
          ends_on: string
          start_time?: string | null
          register_by?: string | null
          attendance?: EventAttendance
          country?: string
          city?: string | null
          venue?: string | null
          region_slug?: string | null
          price_from?: number | null
          price_to?: number | null
          capacity?: number | null
          languages?: string[]
          niches?: string[]
          image_url?: string | null
          is_cancelled?: boolean
          is_sold_out?: boolean
          status?: PostStatus
        }
        Update: Partial<
          Omit<Database['public']['Tables']['events']['Insert'], 'coach_id'>
        > & { is_approved?: boolean; hidden_by_admin?: boolean }
        Relationships: [
          {
            foreignKeyName: "events_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coach_profiles"
            referencedColumns: ["id"]
          },
        ]
      }

      post_translations: {
        Row: {
          post_id: string
          locale: 'en' | 'ru'
          title: string
          excerpt: string
          content: string
          updated_at: string
        }
        Insert: {
          post_id: string
          locale: 'en' | 'ru'
          title: string
          excerpt?: string
          content: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['post_translations']['Insert']>
        Relationships: [
          {
            foreignKeyName: "post_translations_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }

      spheres: {
        Row: {
          slug: string
          name_lv: string
          name_en: string
          name_ru: string
          icon: string | null
          sort_order: number
        }
        Insert: {
          slug: string
          name_lv: string
          name_en: string
          name_ru: string
          icon?: string | null
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['spheres']['Insert']>
        Relationships: []
      }

      regions: {
        Row: {
          slug: string
          name_lv: string
          name_en: string
          name_ru: string
          sort_order: number
        }
        Insert: {
          slug: string
          name_lv: string
          name_en: string
          name_ru: string
          sort_order?: number
        }
        Update: Partial<Database['public']['Tables']['regions']['Insert']>
        Relationships: []
      }

      account_deletion_feedback: {
        Row: {
          id: number
          reasons: string[]
          comment: string | null
          had_public_profile: boolean
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }

      admin_actions: {
        Row: {
          id: string
          admin_id: string | null
          admin_name: string | null
          action: string
          target_table: string
          target_id: string | null
          target_label: string | null
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string | null
          admin_name?: string | null
          action: string
          target_table: string
          target_id?: string | null
          target_label?: string | null
          reason?: string | null
        }
        Update: never
        Relationships: []
      }

      site_code: {
        Row: {
          id: number
          head_html: string
          body_html: string
          needs_consent: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id?: number
        }
        Update: {
          head_html?: string
          body_html?: string
          needs_consent?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      topic_suggestions: {
        Row: {
          id: string
          user_id: string
          text: string
          status: 'pending' | 'approved' | 'rejected'
          category_slug: string | null
          created_at: string
          handled_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          text: string
        }
        Update: {
          status?: 'pending' | 'approved' | 'rejected'
          handled_at?: string | null
        }
        Relationships: []
      }

      daily_visitors: {
        Row: {
          viewed_on: string
          visitors: number
        }
        Insert: never
        Update: never
        Relationships: []
      }

      page_views: {
        Row: {
          path: string
          viewed_on: string
          source: string
          views: number
        }
        Insert: never
        Update: never
        Relationships: []
      }

      categories: {
        Row: {
          id: string
          slug: string
          name_lv: string
          name_en: string | null
          name_ru: string | null
          icon: string | null
          sort_order: number
          sphere_slug: string
        }
        Insert: {
          id?: string
          slug: string
          name_lv: string
          name_en?: string | null
          name_ru?: string | null
          icon?: string | null
          sort_order?: number
          sphere_slug: string
        }
        Update: Partial<Database['public']['Tables']['categories']['Insert']>
        Relationships: []
      }
    }

    Views: {
      /*
       * Publiskā atsauksmju puse. client_id te nav vispār, un anonīmajiem
       * autora vārds ir null jau pašā vaicājumā — anonimitāti tur datubāze,
       * nevis mūsu kods.
       */
      reviews_public: {
        Row: {
          id: string
          coach_id: string
          rating: number
          body: string | null
          created_at: string
          author_name: string | null
        }
        Relationships: []
      }

    }

    Functions: {
      increment_profile_views: {
        Args: { coach_slug: string }
        Returns: undefined
      }
      record_page_view: {
        Args: { page_path: string; referrer?: string | null }
        Returns: undefined
      }
      increment_post_views: {
        Args: { post_slug: string }
        Returns: undefined
      }
      delete_own_account: {
        Args: { p_reasons?: string[]; p_comment?: string }
        Returns: undefined
      }
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
      approve_topic_suggestion: {
        Args: {
          suggestion_id: string
          topic_slug: string
          topic_name: string
          sphere: string
        }
        Returns: string
      }
      admin_delete_user: {
        Args: {
          target_id: string
          target_label?: string | null
          reason?: string | null
        }
        Returns: undefined
      }
    }

    Enums: {
      user_role: UserRole
      price_tier: PriceTier
      cert_level: CertLevel
      post_status: PostStatus
      teaching_format: TeachingFormat
    }
  }
}

// Aliasi tām tabulām, kuras komponentes tiešām lieto. Pārējām tos
// neturam — neizmantots alias ir tikai vēl viens nosaukums, kas
// jāuztur sinhroni ar shēmu.
export type CoachProfile  = Database['public']['Tables']['coach_profiles']['Row']
export type CoachContacts = Database['public']['Tables']['coach_contacts']['Row']
export type Post          = Database['public']['Tables']['posts']['Row']
export type EventRow      = Database['public']['Tables']['events']['Row']
