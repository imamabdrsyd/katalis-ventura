export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          account_code: string
          account_name: string
          account_type: string
          acquisition_date: string | null
          business_id: string
          contact_id: string | null
          created_at: string | null
          currency_code: string
          default_category: string | null
          depreciation_method: string | null
          description: string | null
          id: string
          income_statement_section: string | null
          is_active: boolean | null
          is_cash_equivalent: boolean
          is_dividend: boolean
          is_dividend_payable: boolean
          is_operating_payable: boolean
          is_retained_earnings: boolean
          is_stock: boolean
          is_system: boolean | null
          is_trade_receivable: boolean
          normal_balance: string
          owner_stock_account_id: string | null
          parent_account_id: string | null
          profit_share_pct: number | null
          residual_value: number | null
          sort_order: number | null
          updated_at: string | null
          updated_by: string | null
          useful_life_months: number | null
        }
        ComputedFields: never
        Insert: {
          account_code: string
          account_name: string
          account_type: string
          acquisition_date?: string | null
          business_id: string
          contact_id?: string | null
          created_at?: string | null
          currency_code?: string
          default_category?: string | null
          depreciation_method?: string | null
          description?: string | null
          id?: string
          income_statement_section?: string | null
          is_active?: boolean | null
          is_cash_equivalent?: boolean
          is_dividend?: boolean
          is_dividend_payable?: boolean
          is_operating_payable?: boolean
          is_retained_earnings?: boolean
          is_stock?: boolean
          is_system?: boolean | null
          is_trade_receivable?: boolean
          normal_balance: string
          owner_stock_account_id?: string | null
          parent_account_id?: string | null
          profit_share_pct?: number | null
          residual_value?: number | null
          sort_order?: number | null
          updated_at?: string | null
          updated_by?: string | null
          useful_life_months?: number | null
        }
        Update: {
          account_code?: string
          account_name?: string
          account_type?: string
          acquisition_date?: string | null
          business_id?: string
          contact_id?: string | null
          created_at?: string | null
          currency_code?: string
          default_category?: string | null
          depreciation_method?: string | null
          description?: string | null
          id?: string
          income_statement_section?: string | null
          is_active?: boolean | null
          is_cash_equivalent?: boolean
          is_dividend?: boolean
          is_dividend_payable?: boolean
          is_operating_payable?: boolean
          is_retained_earnings?: boolean
          is_stock?: boolean
          is_system?: boolean | null
          is_trade_receivable?: boolean
          normal_balance?: string
          owner_stock_account_id?: string | null
          parent_account_id?: string | null
          profit_share_pct?: number | null
          residual_value?: number | null
          sort_order?: number | null
          updated_at?: string | null
          updated_by?: string | null
          useful_life_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "business_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_owner_stock_account_id_fkey"
            columns: ["owner_stock_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_parent_account_id_fkey"
            columns: ["parent_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_memories: {
        Row: {
          business_id: string
          content: string
          created_at: string
          id: string
          metadata: Json | null
          role: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role: string
          session_id: string
          user_id: string
        }
        Update: {
          business_id?: string
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_memories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: string
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          operation: string
          record_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          operation: string
          record_id: string
          table_name: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: string
          metadata?: Json | null
          new_values?: Json | null
          old_values?: Json | null
          operation?: string
          record_id?: string
          table_name?: string
        }
        Relationships: []
      }
      bank_statement_imports: {
        Row: {
          account_id: string
          bank_code: string | null
          business_id: string
          closing_balance: number | null
          committed_at: string | null
          created_at: string | null
          created_by: string
          id: string
          matched_rows: number | null
          opening_balance: number | null
          parse_error: string | null
          period_end: string | null
          period_start: string | null
          raw_file_hash: string | null
          raw_file_name: string | null
          raw_text: string | null
          source: string
          status: string
          total_credit: number | null
          total_debit: number | null
          total_rows: number | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          bank_code?: string | null
          business_id: string
          closing_balance?: number | null
          committed_at?: string | null
          created_at?: string | null
          created_by: string
          id?: string
          matched_rows?: number | null
          opening_balance?: number | null
          parse_error?: string | null
          period_end?: string | null
          period_start?: string | null
          raw_file_hash?: string | null
          raw_file_name?: string | null
          raw_text?: string | null
          source: string
          status?: string
          total_credit?: number | null
          total_debit?: number | null
          total_rows?: number | null
        }
        Update: {
          account_id?: string
          bank_code?: string | null
          business_id?: string
          closing_balance?: number | null
          committed_at?: string | null
          created_at?: string | null
          created_by?: string
          id?: string
          matched_rows?: number | null
          opening_balance?: number | null
          parse_error?: string | null
          period_end?: string | null
          period_start?: string | null
          raw_file_hash?: string | null
          raw_file_name?: string | null
          raw_text?: string | null
          source?: string
          status?: string
          total_credit?: number | null
          total_debit?: number | null
          total_rows?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_statement_imports_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_statement_imports_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_transactions: {
        Row: {
          account_id: string
          amount: number
          business_id: string
          counterparty_name: string | null
          created_at: string | null
          dedup_hash: string
          description: string | null
          id: string
          import_id: string | null
          match_confidence: number | null
          match_status: string
          matched_at: string | null
          matched_by: string | null
          matched_transaction_id: string | null
          posted_at: string
          raw_row: Json | null
          reference_code: string | null
          running_balance: number | null
          value_date: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          business_id: string
          counterparty_name?: string | null
          created_at?: string | null
          dedup_hash: string
          description?: string | null
          id?: string
          import_id?: string | null
          match_confidence?: number | null
          match_status?: string
          matched_at?: string | null
          matched_by?: string | null
          matched_transaction_id?: string | null
          posted_at: string
          raw_row?: Json | null
          reference_code?: string | null
          running_balance?: number | null
          value_date?: string | null
        }
        Update: {
          account_id?: string
          amount?: number
          business_id?: string
          counterparty_name?: string | null
          created_at?: string | null
          dedup_hash?: string
          description?: string | null
          id?: string
          import_id?: string | null
          match_confidence?: number | null
          match_status?: string
          matched_at?: string | null
          matched_by?: string | null
          matched_transaction_id?: string | null
          posted_at?: string
          raw_row?: Json | null
          reference_code?: string | null
          running_balance?: number | null
          value_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bank_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "bank_statement_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_matched_transaction_id_fkey"
            columns: ["matched_transaction_id"]
            isOneToOne: false
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_matched_transaction_id_fkey"
            columns: ["matched_transaction_id"]
            isOneToOne: false
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_matched_transaction_id_fkey"
            columns: ["matched_transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          business_id: string
          channel: string
          check_in: string | null
          check_out: string | null
          contact_id: string | null
          created_at: string
          created_by: string | null
          date_estimated: boolean
          deleted_at: string | null
          guest_count: number | null
          guest_name: string | null
          ical_uid: string | null
          id: string
          is_external: boolean
          nights: number | null
          notes: string | null
          payment_status: string
          price_per_night: number
          status: string
          total_amount: number
          transaction_id: string | null
          unit_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          channel?: string
          check_in?: string | null
          check_out?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          date_estimated?: boolean
          deleted_at?: string | null
          guest_count?: number | null
          guest_name?: string | null
          ical_uid?: string | null
          id?: string
          is_external?: boolean
          nights?: never
          notes?: string | null
          payment_status?: string
          price_per_night?: number
          status?: string
          total_amount?: number
          transaction_id?: string | null
          unit_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          channel?: string
          check_in?: string | null
          check_out?: string | null
          contact_id?: string | null
          created_at?: string
          created_by?: string | null
          date_estimated?: boolean
          deleted_at?: string | null
          guest_count?: number | null
          guest_name?: string | null
          ical_uid?: string | null
          id?: string
          is_external?: boolean
          nights?: never
          notes?: string | null
          payment_status?: string
          price_per_night?: number
          status?: string
          total_amount?: number
          transaction_id?: string | null
          unit_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "business_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_lines: {
        Row: {
          account_id: string
          amount: number
          budget_id: string
          created_at: string | null
          id: string
          month: string
          notes: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount?: number
          budget_id: string
          created_at?: string | null
          id?: string
          month: string
          notes?: string | null
          updated_at?: string | null
        }
        Update: {
          account_id?: string
          amount?: number
          budget_id?: string
          created_at?: string | null
          id?: string
          month?: string
          notes?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_lines_budget_id_fkey"
            columns: ["budget_id"]
            isOneToOne: false
            referencedRelation: "budgets"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          business_id: string
          created_at: string | null
          created_by: string | null
          end_date: string
          id: string
          name: string
          notes: string | null
          start_date: string
          status: string
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string | null
          created_by?: string | null
          end_date: string
          id?: string
          name: string
          notes?: string | null
          start_date: string
          status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string | null
          created_by?: string | null
          end_date?: string
          id?: string
          name?: string
          notes?: string | null
          start_date?: string
          status?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budgets_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_ai_knowledge: {
        Row: {
          business_id: string
          content: string
          created_at: string
          created_by: string | null
          fields: NonNullable<Json>
          id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          content?: string
          created_at?: string
          created_by?: string | null
          fields?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          content?: string
          created_at?: string
          created_by?: string | null
          fields?: NonNullable<Json>
          id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_ai_knowledge_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_contacts: {
        Row: {
          address: string | null
          business_id: string
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          id_card_attachments: NonNullable<Json>
          name: string
          notes: string | null
          phone: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_id: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          id_card_attachments?: NonNullable<Json>
          name: string
          notes?: string | null
          phone?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          business_id?: string
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          id_card_attachments?: NonNullable<Json>
          name?: string
          notes?: string | null
          phone?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_contacts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_ecommerce_connections: {
        Row: {
          access_token: string | null
          business_id: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          last_synced_at: string | null
          meta: NonNullable<Json>
          platform: string
          refresh_token: string | null
          shop_id: number | null
          shop_logo: string | null
          shop_name: string | null
          sync_cursor: string | null
          token_expires_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          business_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          last_synced_at?: string | null
          meta?: NonNullable<Json>
          platform: string
          refresh_token?: string | null
          shop_id?: number | null
          shop_logo?: string | null
          shop_name?: string | null
          sync_cursor?: string | null
          token_expires_at?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string | null
          business_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          last_synced_at?: string | null
          meta?: NonNullable<Json>
          platform?: string
          refresh_token?: string | null
          shop_id?: number | null
          shop_logo?: string | null
          shop_name?: string | null
          sync_cursor?: string | null
          token_expires_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_ecommerce_connections_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_join_requests: {
        Row: {
          business_id: string
          created_at: string
          id: string
          message: string | null
          requested_role: string
          requester_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          message?: string | null
          requested_role?: string
          requester_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          message?: string | null
          requested_role?: string
          requester_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_join_requests_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_omni_channel_links: {
        Row: {
          channel_type: string
          created_at: string
          custom_icon_url: string | null
          display_mode: string
          id: string
          is_active: boolean
          is_primary: boolean
          label: string
          lucide_icon: string | null
          omni_channel_id: string
          sort_order: number
          subtitle: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          channel_type: string
          created_at?: string
          custom_icon_url?: string | null
          display_mode?: string
          id?: string
          is_active?: boolean
          is_primary?: boolean
          label: string
          lucide_icon?: string | null
          omni_channel_id: string
          sort_order?: number
          subtitle?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          channel_type?: string
          created_at?: string
          custom_icon_url?: string | null
          display_mode?: string
          id?: string
          is_active?: boolean
          is_primary?: boolean
          label?: string
          lucide_icon?: string | null
          omni_channel_id?: string
          sort_order?: number
          subtitle?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_omni_channel_links_omni_channel_id_fkey"
            columns: ["omni_channel_id"]
            isOneToOne: false
            referencedRelation: "business_omni_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      business_omni_channels: {
        Row: {
          banner_position: string
          banner_url: string | null
          bio: string | null
          business_id: string
          button_color: string | null
          created_at: string
          created_by: string
          default_price: number | null
          featured_item_ids: string[]
          featured_product: Json | null
          gallery_images: NonNullable<Json>
          id: string
          is_published: boolean
          layout_mode: string
          logo_url: string | null
          price_unit: string | null
          rate_card_item_ids: string[]
          rate_card_note: string | null
          rate_card_title: string | null
          show_gallery: boolean
          show_links: boolean
          show_pricing: boolean
          show_rate_card: boolean
          show_showcase: boolean
          show_widget: boolean
          showcase_images: NonNullable<Json>
          slug: string
          tagline: string | null
          title: string
          updated_at: string
          updated_by: string | null
          widget_date_mode: string
          widget_labels: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          banner_position?: string
          banner_url?: string | null
          bio?: string | null
          business_id: string
          button_color?: string | null
          created_at?: string
          created_by: string
          default_price?: number | null
          featured_item_ids?: string[]
          featured_product?: Json | null
          gallery_images?: NonNullable<Json>
          id?: string
          is_published?: boolean
          layout_mode?: string
          logo_url?: string | null
          price_unit?: string | null
          rate_card_item_ids?: string[]
          rate_card_note?: string | null
          rate_card_title?: string | null
          show_gallery?: boolean
          show_links?: boolean
          show_pricing?: boolean
          show_rate_card?: boolean
          show_showcase?: boolean
          show_widget?: boolean
          showcase_images?: NonNullable<Json>
          slug: string
          tagline?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
          widget_date_mode?: string
          widget_labels?: NonNullable<Json>
        }
        Update: {
          banner_position?: string
          banner_url?: string | null
          bio?: string | null
          business_id?: string
          button_color?: string | null
          created_at?: string
          created_by?: string
          default_price?: number | null
          featured_item_ids?: string[]
          featured_product?: Json | null
          gallery_images?: NonNullable<Json>
          id?: string
          is_published?: boolean
          layout_mode?: string
          logo_url?: string | null
          price_unit?: string | null
          rate_card_item_ids?: string[]
          rate_card_note?: string | null
          rate_card_title?: string | null
          show_gallery?: boolean
          show_links?: boolean
          show_pricing?: boolean
          show_rate_card?: boolean
          show_showcase?: boolean
          show_widget?: boolean
          showcase_images?: NonNullable<Json>
          slug?: string
          tagline?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
          widget_date_mode?: string
          widget_labels?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "business_omni_channels_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_pricing_rules: {
        Row: {
          created_at: string
          date_from: string
          date_to: string
          id: string
          label: string | null
          omni_channel_id: string
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_from: string
          date_to: string
          id?: string
          label?: string | null
          omni_channel_id: string
          price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          date_from?: string
          date_to?: string
          id?: string
          label?: string | null
          omni_channel_id?: string
          price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_pricing_rules_omni_channel_id_fkey"
            columns: ["omni_channel_id"]
            isOneToOne: false
            referencedRelation: "business_omni_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      business_transaction_versions: {
        Row: {
          business_id: string
          transaction_version: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          transaction_version?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          transaction_version?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_transaction_versions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_units: {
        Row: {
          business_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          ical_import_url: string | null
          id: string
          is_active: boolean
          name: string
          rate_item_id: string | null
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          ical_import_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          rate_item_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          ical_import_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          rate_item_id?: string | null
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_units_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_units_rate_item_id_fkey"
            columns: ["rate_item_id"]
            isOneToOne: false
            referencedRelation: "catalog_items"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          base_currency_code: string
          business_name: string
          business_sector: string | null
          business_type: string | null
          capital_investment: number | null
          city: string | null
          closed_until_date: string | null
          created_at: string | null
          created_by: string | null
          ical_feed_token: string
          id: string
          invoice_settings: Json | null
          is_archived: boolean | null
          is_public: boolean | null
          legal_entity_type: string | null
          legal_name: string | null
          logo_fit: string | null
          logo_url: string | null
          operations_start_date: string | null
          property_address: string | null
          property_details: Json | null
          qris_image_url: string | null
          registered_address: string | null
          show_in_logo_slide: boolean
          updated_at: string | null
          updated_by: string | null
          whatsapp_number: string | null
          widget_action_label: string | null
        }
        ComputedFields: never
        Insert: {
          base_currency_code?: string
          business_name: string
          business_sector?: string | null
          business_type?: string | null
          capital_investment?: number | null
          city?: string | null
          closed_until_date?: string | null
          created_at?: string | null
          created_by?: string | null
          ical_feed_token?: string
          id?: string
          invoice_settings?: Json | null
          is_archived?: boolean | null
          is_public?: boolean | null
          legal_entity_type?: string | null
          legal_name?: string | null
          logo_fit?: string | null
          logo_url?: string | null
          operations_start_date?: string | null
          property_address?: string | null
          property_details?: Json | null
          qris_image_url?: string | null
          registered_address?: string | null
          show_in_logo_slide?: boolean
          updated_at?: string | null
          updated_by?: string | null
          whatsapp_number?: string | null
          widget_action_label?: string | null
        }
        Update: {
          base_currency_code?: string
          business_name?: string
          business_sector?: string | null
          business_type?: string | null
          capital_investment?: number | null
          city?: string | null
          closed_until_date?: string | null
          created_at?: string | null
          created_by?: string | null
          ical_feed_token?: string
          id?: string
          invoice_settings?: Json | null
          is_archived?: boolean | null
          is_public?: boolean | null
          legal_entity_type?: string | null
          legal_name?: string | null
          logo_fit?: string | null
          logo_url?: string | null
          operations_start_date?: string | null
          property_address?: string | null
          property_details?: Json | null
          qris_image_url?: string | null
          registered_address?: string | null
          show_in_logo_slide?: boolean
          updated_at?: string | null
          updated_by?: string | null
          whatsapp_number?: string | null
          widget_action_label?: string | null
        }
        Relationships: []
      }
      catalog_items: {
        Row: {
          asset_class: string | null
          asset_lot_size: number
          asset_price_updated_at: string | null
          business_id: string
          cost_price: number
          created_at: string
          created_by: string | null
          default_price: number
          deleted_at: string | null
          description: string | null
          id: string
          image_fit: string | null
          image_position_x: number | null
          image_position_y: number | null
          image_url: string | null
          is_active: boolean
          item_type: string
          link_label: string | null
          link_url: string | null
          linked_business_id: string | null
          linked_stock_account_id: string | null
          name: string
          rate_kind: string | null
          revenue_account_id: string | null
          service_role: string | null
          sku: string | null
          sort_order: number
          stock_qty: number
          track_stock: boolean
          unit: string | null
          unit_id: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          asset_class?: string | null
          asset_lot_size?: number
          asset_price_updated_at?: string | null
          business_id: string
          cost_price?: number
          created_at?: string
          created_by?: string | null
          default_price?: number
          deleted_at?: string | null
          description?: string | null
          id?: string
          image_fit?: string | null
          image_position_x?: number | null
          image_position_y?: number | null
          image_url?: string | null
          is_active?: boolean
          item_type?: string
          link_label?: string | null
          link_url?: string | null
          linked_business_id?: string | null
          linked_stock_account_id?: string | null
          name: string
          rate_kind?: string | null
          revenue_account_id?: string | null
          service_role?: string | null
          sku?: string | null
          sort_order?: number
          stock_qty?: number
          track_stock?: boolean
          unit?: string | null
          unit_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          asset_class?: string | null
          asset_lot_size?: number
          asset_price_updated_at?: string | null
          business_id?: string
          cost_price?: number
          created_at?: string
          created_by?: string | null
          default_price?: number
          deleted_at?: string | null
          description?: string | null
          id?: string
          image_fit?: string | null
          image_position_x?: number | null
          image_position_y?: number | null
          image_url?: string | null
          is_active?: boolean
          item_type?: string
          link_label?: string | null
          link_url?: string | null
          linked_business_id?: string | null
          linked_stock_account_id?: string | null
          name?: string
          rate_kind?: string | null
          revenue_account_id?: string | null
          service_role?: string | null
          sku?: string | null
          sort_order?: number
          stock_qty?: number
          track_stock?: boolean
          unit?: string | null
          unit_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "catalog_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "catalog_items_linked_business_id_fkey"
            columns: ["linked_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "catalog_items_linked_stock_account_id_fkey"
            columns: ["linked_stock_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "catalog_items_revenue_account_id_fkey"
            columns: ["revenue_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "catalog_items_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_integrations: {
        Row: {
          ai_enabled: boolean
          ai_mode: string
          ai_persona: string | null
          business_id: string
          channel: string
          config: Json | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          external_account_id: string | null
          id: string
          is_active: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ai_enabled?: boolean
          ai_mode?: string
          ai_persona?: string | null
          business_id: string
          channel: string
          config?: Json | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          external_account_id?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ai_enabled?: boolean
          ai_mode?: string
          ai_persona?: string | null
          business_id?: string
          channel?: string
          config?: Json | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          external_account_id?: string | null
          id?: string
          is_active?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "channel_integrations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      ecommerce_sync_logs: {
        Row: {
          completed_at: string | null
          connection_id: string
          errors: NonNullable<Json>
          id: string
          orders_fetched: number
          started_at: string
          status: string
          sync_type: string
          transactions_created: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          connection_id: string
          errors?: NonNullable<Json>
          id?: string
          orders_fetched?: number
          started_at?: string
          status: string
          sync_type: string
          transactions_created?: number
        }
        Update: {
          completed_at?: string | null
          connection_id?: string
          errors?: NonNullable<Json>
          id?: string
          orders_fetched?: number
          started_at?: string
          status?: string
          sync_type?: string
          transactions_created?: number
        }
        Relationships: [
          {
            foreignKeyName: "ecommerce_sync_logs_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "business_ecommerce_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          avatar_key: string | null
          business_id: string
          contact_value: string
          created_at: string
          id: string
          lead_id: string | null
          name: string
          player_number: number
          session_date_id: string
          status: string
          team_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_key?: string | null
          business_id: string
          contact_value: string
          created_at?: string
          id?: string
          lead_id?: string | null
          name: string
          player_number: number
          session_date_id: string
          status?: string
          team_number: number
          updated_at?: string
        }
        Update: {
          avatar_key?: string | null
          business_id?: string
          contact_value?: string
          created_at?: string
          id?: string
          lead_id?: string | null
          name?: string
          player_number?: number
          session_date_id?: string
          status?: string
          team_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_registrations_session_date_id_fkey"
            columns: ["session_date_id"]
            isOneToOne: false
            referencedRelation: "event_session_dates"
            referencedColumns: ["id"]
          },
        ]
      }
      event_session_dates: {
        Row: {
          business_id: string
          created_at: string
          event_date: string
          id: string
          session_id: string
          sort_order: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          event_date: string
          id?: string
          session_id: string
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          event_date?: string
          id?: string
          session_id?: string
          sort_order?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_session_dates_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_session_dates_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "event_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      event_sessions: {
        Row: {
          business_id: string
          contact_method: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string | null
          end_time: string | null
          eyebrow_text: string | null
          id: string
          location: string | null
          players_per_team: number
          start_time: string | null
          status: string
          team_colors: NonNullable<Json>
          team_count: number
          team_labels: NonNullable<Json>
          team_text_colors: NonNullable<Json>
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          contact_method?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          end_time?: string | null
          eyebrow_text?: string | null
          id?: string
          location?: string | null
          players_per_team?: number
          start_time?: string | null
          status?: string
          team_colors?: NonNullable<Json>
          team_count?: number
          team_labels?: NonNullable<Json>
          team_text_colors?: NonNullable<Json>
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          contact_method?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string | null
          end_time?: string | null
          eyebrow_text?: string | null
          id?: string
          location?: string | null
          players_per_team?: number
          start_time?: string | null
          status?: string
          team_colors?: NonNullable<Json>
          team_count?: number
          team_labels?: NonNullable<Json>
          team_text_colors?: NonNullable<Json>
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_sessions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_summary_cache: {
        Row: {
          business_id: string
          cache_type: string
          cache_version: number
          computed_at: string
          computed_by: string | null
          id: string
          is_stale: boolean
          payload: NonNullable<Json>
          period_end: string | null
          period_start: string | null
          transaction_count: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cache_type: string
          cache_version?: number
          computed_at?: string
          computed_by?: string | null
          id?: string
          is_stale?: boolean
          payload: NonNullable<Json>
          period_end?: string | null
          period_start?: string | null
          transaction_count?: number
        }
        Update: {
          business_id?: string
          cache_type?: string
          cache_version?: number
          computed_at?: string
          computed_by?: string | null
          id?: string
          is_stale?: boolean
          payload?: NonNullable<Json>
          period_end?: string | null
          period_start?: string | null
          transaction_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "financial_summary_cache_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      google_sheets_connections: {
        Row: {
          access_token: string | null
          created_at: string
          google_account_email: string
          google_sub: string
          id: string
          is_active: boolean
          last_error: string | null
          refresh_token: string
          revoked_at: string | null
          scopes: string[]
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          created_at?: string
          google_account_email: string
          google_sub: string
          id?: string
          is_active?: boolean
          last_error?: string | null
          refresh_token: string
          revoked_at?: string | null
          scopes?: string[]
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          created_at?: string
          google_account_email?: string
          google_sub?: string
          id?: string
          is_active?: boolean
          last_error?: string | null
          refresh_token?: string
          revoked_at?: string | null
          scopes?: string[]
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      google_sheets_recent_files: {
        Row: {
          business_id: string | null
          created_at: string
          id: string
          last_opened_at: string
          last_sheet_name: string | null
          origin: string
          spreadsheet_id: string
          title: string
          updated_at: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string
          id?: string
          last_opened_at?: string
          last_sheet_name?: string | null
          origin?: string
          spreadsheet_id: string
          title: string
          updated_at?: string
          url?: string | null
          user_id: string
        }
        Update: {
          business_id?: string | null
          created_at?: string
          id?: string
          last_opened_at?: string
          last_sheet_name?: string | null
          origin?: string
          spreadsheet_id?: string
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "google_sheets_recent_files_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      import_batches: {
        Row: {
          business_id: string
          errors: Json | null
          failed_count: number
          file_name: string
          file_size: number | null
          id: string
          import_mode: string
          imported_at: string
          imported_by: string
          inserted_count: number
          mime_type: string | null
          notes: string | null
          rolled_back_at: string | null
          rolled_back_by: string | null
          source: string
          source_ref: string | null
          status: string
          total_rows: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          errors?: Json | null
          failed_count?: number
          file_name: string
          file_size?: number | null
          id?: string
          import_mode?: string
          imported_at?: string
          imported_by: string
          inserted_count?: number
          mime_type?: string | null
          notes?: string | null
          rolled_back_at?: string | null
          rolled_back_by?: string | null
          source?: string
          source_ref?: string | null
          status?: string
          total_rows?: number
        }
        Update: {
          business_id?: string
          errors?: Json | null
          failed_count?: number
          file_name?: string
          file_size?: number | null
          id?: string
          import_mode?: string
          imported_at?: string
          imported_by?: string
          inserted_count?: number
          mime_type?: string | null
          notes?: string | null
          rolled_back_at?: string | null
          rolled_back_by?: string | null
          source?: string
          source_ref?: string | null
          status?: string
          total_rows?: number
        }
        Relationships: [
          {
            foreignKeyName: "import_batches_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_metrics: {
        Row: {
          alert_threshold: number | null
          business_id: string | null
          created_at: string | null
          id: string
          investor_id: string | null
          is_active: boolean | null
          metric_formula: NonNullable<Json>
          metric_name: string
          target_value: number | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alert_threshold?: number | null
          business_id?: string | null
          created_at?: string | null
          id?: string
          investor_id?: string | null
          is_active?: boolean | null
          metric_formula: NonNullable<Json>
          metric_name: string
          target_value?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          alert_threshold?: number | null
          business_id?: string | null
          created_at?: string | null
          id?: string
          investor_id?: string | null
          is_active?: boolean | null
          metric_formula?: NonNullable<Json>
          metric_name?: string
          target_value?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investor_metrics_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      invite_codes: {
        Row: {
          business_id: string | null
          code: string
          created_at: string | null
          created_by: string | null
          current_uses: number | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          role: string
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          code: string
          created_at?: string | null
          created_by?: string | null
          current_uses?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          role: string
        }
        Update: {
          business_id?: string | null
          code?: string
          created_at?: string | null
          created_by?: string | null
          current_uses?: number | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "invite_codes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_line_items: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          invoice_id: string
          item_name: string
          quantity: number
          sort_order: number | null
          unit_price: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string | null
          id?: string
          invoice_id: string
          item_name: string
          quantity?: number
          sort_order?: number | null
          unit_price?: number
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          invoice_id?: string
          item_name?: string
          quantity?: number
          sort_order?: number | null
          unit_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_line_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "active_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_line_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_transactions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          invoice_id: string
          linked_amount: number
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id: string
          linked_amount?: number
          transaction_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id?: string
          linked_amount?: number
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_transactions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "active_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_transactions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_transactions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_transactions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_transactions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: true
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          business_id: string
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          customer_id_label: string | null
          customer_name: string
          customer_phone: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          item_label: string | null
          meta: Json | null
          notes: string | null
          payment_status: string
          subtotal: number
          tax_amount: number
          tax_rate: number
          tax_type: string
          total_amount: number
          transaction_id: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id_label?: string | null
          customer_name: string
          customer_phone?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_date: string
          invoice_number: string
          item_label?: string | null
          meta?: Json | null
          notes?: string | null
          payment_status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          tax_type?: string
          total_amount?: number
          transaction_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id_label?: string | null
          customer_name?: string
          customer_phone?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          item_label?: string | null
          meta?: Json | null
          notes?: string | null
          payment_status?: string
          subtotal?: number
          tax_amount?: number
          tax_rate?: number
          tax_type?: string
          total_amount?: number
          transaction_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "business_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_lines: {
        Row: {
          account_id: string
          created_at: string
          credit_amount: number
          currency_code: string
          debit_amount: number
          description: string | null
          fx_rate: number
          id: string
          original_credit_amount: number | null
          original_debit_amount: number | null
          sort_order: number
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          credit_amount?: number
          currency_code?: string
          debit_amount?: number
          description?: string | null
          fx_rate?: number
          id?: string
          original_credit_amount?: number | null
          original_debit_amount?: number | null
          sort_order?: number
          transaction_id: string
        }
        Update: {
          account_id?: string
          created_at?: string
          credit_amount?: number
          currency_code?: string
          debit_amount?: number
          description?: string | null
          fx_rate?: number
          id?: string
          original_credit_amount?: number | null
          original_debit_amount?: number | null
          sort_order?: number
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_lines_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_lines_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_lines_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_messages: {
        Row: {
          business_id: string
          content: string
          created_at: string
          created_by: string | null
          direction: string
          external_message_id: string | null
          id: string
          lead_id: string
          meta: Json | null
          sender: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          content: string
          created_at?: string
          created_by?: string | null
          direction: string
          external_message_id?: string | null
          id?: string
          lead_id: string
          meta?: Json | null
          sender: string
        }
        Update: {
          business_id?: string
          content?: string
          created_at?: string
          created_by?: string | null
          direction?: string
          external_message_id?: string | null
          id?: string
          lead_id?: string
          meta?: Json | null
          sender?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_messages_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_messages_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          assigned_to: string | null
          business_id: string
          channel: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          email: string | null
          external_id: string
          id: string
          last_inbound_at: string | null
          last_message_at: string | null
          last_read_at: string | null
          meta: Json | null
          name: string | null
          phone: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          business_id: string
          channel: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          external_id: string
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_read_at?: string | null
          meta?: Json | null
          name?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          assigned_to?: string | null
          business_id?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          email?: string | null
          external_id?: string
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_read_at?: string | null
          meta?: Json | null
          name?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      market_data_cache: {
        Row: {
          cache_key: string
          error_message: string | null
          expires_at: string
          fetch_status: string
          fetched_at: string
          hit_count: number
          payload: NonNullable<Json>
          source: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          error_message?: string | null
          expires_at: string
          fetch_status?: string
          fetched_at?: string
          hit_count?: number
          payload: NonNullable<Json>
          source: string
        }
        Update: {
          cache_key?: string
          error_message?: string | null
          expires_at?: string
          fetch_status?: string
          fetched_at?: string
          hit_count?: number
          payload?: NonNullable<Json>
          source?: string
        }
        Relationships: []
      }
      ocr_scan_cache: {
        Row: {
          created_at: string | null
          file_hash: string
          id: string
          parsed_data: Json | null
          provider: string
          raw_text: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          file_hash: string
          id?: string
          parsed_data?: Json | null
          provider: string
          raw_text?: string | null
        }
        Update: {
          created_at?: string | null
          file_hash?: string
          id?: string
          parsed_data?: Json | null
          provider?: string
          raw_text?: string | null
        }
        Relationships: []
      }
      ocr_usage: {
        Row: {
          created_at: string | null
          id: string
          month: string
          provider: string
          request_count: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          month: string
          provider: string
          request_count?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          month?: string
          provider?: string
          request_count?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          default_role: string | null
          full_name: string | null
          hidden_nav_items: NonNullable<Json>
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          default_role?: string | null
          full_name?: string | null
          hidden_nav_items?: NonNullable<Json>
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          default_role?: string | null
          full_name?: string | null
          hidden_nav_items?: NonNullable<Json>
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          hits: number
          key: string
          reset_at: string
        }
        ComputedFields: never
        Insert: {
          hits: number
          key: string
          reset_at: string
        }
        Update: {
          hits?: number
          key?: string
          reset_at?: string
        }
        Relationships: []
      }
      reconciliation_session_matches: {
        Row: {
          id: string
          matched_at: string
          matched_by: string
          session_id: string
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          matched_at?: string
          matched_by: string
          session_id: string
          transaction_id: string
        }
        Update: {
          id?: string
          matched_at?: string
          matched_by?: string
          session_id?: string
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reconciliation_session_matches_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "reconciliation_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliation_session_matches_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliation_session_matches_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliation_session_matches_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      reconciliation_sessions: {
        Row: {
          account_code: string | null
          account_id: string | null
          bank_statement_balance: number
          book_balance_snapshot: number | null
          business_id: string
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          difference: number | null
          id: string
          notes: string | null
          period_end: string
          period_start: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_code?: string | null
          account_id?: string | null
          bank_statement_balance?: number
          book_balance_snapshot?: number | null
          business_id: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by: string
          difference?: number | null
          id?: string
          notes?: string | null
          period_end: string
          period_start: string
          status?: string
          updated_at?: string
        }
        Update: {
          account_code?: string | null
          account_id?: string | null
          bank_statement_balance?: number
          book_balance_snapshot?: number | null
          business_id?: string
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          difference?: number | null
          id?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reconciliation_sessions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliation_sessions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      recurring_transactions: {
        Row: {
          account: string | null
          amount: number
          business_id: string
          category: string
          created_at: string
          created_by: string
          credit_account_id: string | null
          debit_account_id: string | null
          description: string | null
          end_date: string | null
          frequency: string
          id: string
          interval_value: number
          is_double_entry: boolean | null
          last_generated_date: string | null
          meta: Json | null
          name: string
          next_due_date: string
          notes: string | null
          status: string
          total_generated: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account?: string | null
          amount: number
          business_id: string
          category: string
          created_at?: string
          created_by: string
          credit_account_id?: string | null
          debit_account_id?: string | null
          description?: string | null
          end_date?: string | null
          frequency: string
          id?: string
          interval_value?: number
          is_double_entry?: boolean | null
          last_generated_date?: string | null
          meta?: Json | null
          name: string
          next_due_date: string
          notes?: string | null
          status?: string
          total_generated?: number | null
          updated_at?: string
        }
        Update: {
          account?: string | null
          amount?: number
          business_id?: string
          category?: string
          created_at?: string
          created_by?: string
          credit_account_id?: string | null
          debit_account_id?: string | null
          description?: string | null
          end_date?: string | null
          frequency?: string
          id?: string
          interval_value?: number
          is_double_entry?: boolean | null
          last_generated_date?: string | null
          meta?: Json | null
          name?: string
          next_due_date?: string
          notes?: string | null
          status?: string
          total_generated?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_transactions_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      site_page_versions: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          label: string | null
          page_key: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          page_key: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          page_key?: string
        }
        Relationships: []
      }
      site_pages: {
        Row: {
          created_at: string
          draft_content: NonNullable<Json>
          id: string
          page_key: string
          published_at: string | null
          published_by: string | null
          published_content: Json | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft_content?: NonNullable<Json>
          id?: string
          page_key: string
          published_at?: string | null
          published_by?: string | null
          published_content?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          draft_content?: NonNullable<Json>
          id?: string
          page_key?: string
          published_at?: string | null
          published_by?: string | null
          published_content?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      site_posts: {
        Row: {
          collection: string
          content: NonNullable<Json>
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          id: string
          published_at: string | null
          slug: string
          sort_order: number
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          collection: string
          content?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          published_at?: string | null
          slug: string
          sort_order?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          collection?: string
          content?: NonNullable<Json>
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          sort_order?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      telegram_connections: {
        Row: {
          created_at: string
          default_business_id: string | null
          default_transaction_status: string
          id: string
          is_active: boolean
          pending_expires_at: string | null
          pending_transaction: Json | null
          telegram_chat_id: number
          telegram_first_name: string | null
          telegram_username: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_business_id?: string | null
          default_transaction_status?: string
          id?: string
          is_active?: boolean
          pending_expires_at?: string | null
          pending_transaction?: Json | null
          telegram_chat_id: number
          telegram_first_name?: string | null
          telegram_username?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          default_business_id?: string | null
          default_transaction_status?: string
          id?: string
          is_active?: boolean
          pending_expires_at?: string | null
          pending_transaction?: Json | null
          telegram_chat_id?: number
          telegram_first_name?: string | null
          telegram_username?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_connections_default_business_id_fkey"
            columns: ["default_business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      telegram_link_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      transaction_templates: {
        Row: {
          business_id: string
          category: string
          created_at: string
          created_by: string | null
          credit_account_id: string | null
          debit_account_id: string | null
          default_amount: number | null
          description: string | null
          id: string
          is_double_entry: boolean
          journal_lines: Json | null
          name: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          category: string
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          default_amount?: number | null
          description?: string | null
          id?: string
          is_double_entry?: boolean
          journal_lines?: Json | null
          name: string
        }
        Update: {
          business_id?: string
          category?: string
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          default_amount?: number | null
          description?: string | null
          id?: string
          is_double_entry?: boolean
          journal_lines?: Json | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaction_templates_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_templates_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaction_templates_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          account: string
          amount: number
          business_id: string
          category: string
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          credit_account_id: string | null
          currency_code: string
          date: string
          debit_account_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string
          fx_gain_loss_amount: number
          fx_rate: number
          fx_rate_date: string | null
          id: string
          import_batch_id: string | null
          is_double_entry: boolean
          is_multi_line: boolean
          is_reconciled: boolean | null
          meta: Json | null
          name: string
          notes: string | null
          original_amount: number | null
          posted_at: string | null
          reconciled_at: string | null
          reconciled_by: string | null
          sales_channel: string | null
          status: string
          transaction_number: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account: string
          amount: number
          business_id: string
          category: string
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string | null
          currency_code?: string
          date: string
          debit_account_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description: string
          fx_gain_loss_amount?: number
          fx_rate?: number
          fx_rate_date?: string | null
          id?: string
          import_batch_id?: string | null
          is_double_entry?: boolean
          is_multi_line?: boolean
          is_reconciled?: boolean | null
          meta?: Json | null
          name?: string
          notes?: string | null
          original_amount?: number | null
          posted_at?: string | null
          reconciled_at?: string | null
          reconciled_by?: string | null
          sales_channel?: string | null
          status?: string
          transaction_number?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          account?: string
          amount?: number
          business_id?: string
          category?: string
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string | null
          currency_code?: string
          date?: string
          debit_account_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string
          fx_gain_loss_amount?: number
          fx_rate?: number
          fx_rate_date?: string | null
          id?: string
          import_batch_id?: string | null
          is_double_entry?: boolean
          is_multi_line?: boolean
          is_reconciled?: boolean | null
          meta?: Json | null
          name?: string
          notes?: string | null
          original_amount?: number | null
          posted_at?: string | null
          reconciled_at?: string | null
          reconciled_by?: string | null
          sales_channel?: string | null
          status?: string
          transaction_number?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "business_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "import_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_daily_rates: {
        Row: {
          business_id: string
          created_at: string
          created_by: string | null
          date: string
          id: string
          price: number
          unit_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          price: number
          unit_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          price?: number
          unit_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "unit_daily_rates_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_daily_rates_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "business_units"
            referencedColumns: ["id"]
          },
        ]
      }
      user_business_roles: {
        Row: {
          business_id: string | null
          id: string
          invited_by: string | null
          joined_at: string | null
          member_title: string | null
          role: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          id?: string
          invited_by?: string | null
          joined_at?: string | null
          member_title?: string | null
          role: string
          user_id?: string | null
        }
        Update: {
          business_id?: string | null
          id?: string
          invited_by?: string | null
          joined_at?: string | null
          member_title?: string | null
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_business_roles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      active_invoices: {
        Row: {
          business_id: string | null
          created_at: string | null
          created_by: string | null
          customer_id_label: string | null
          customer_name: string | null
          customer_phone: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          due_date: string | null
          id: string | null
          invoice_date: string | null
          invoice_number: string | null
          item_label: string | null
          meta: Json | null
          notes: string | null
          payment_status: string | null
          subtotal: number | null
          tax_amount: number | null
          tax_rate: number | null
          tax_type: string | null
          total_amount: number | null
          transaction_id: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id_label?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          item_label?: string | null
          meta?: Json | null
          notes?: string | null
          payment_status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          tax_rate?: number | null
          tax_type?: string | null
          total_amount?: number | null
          transaction_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          business_id?: string | null
          created_at?: string | null
          created_by?: string | null
          customer_id_label?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          item_label?: string | null
          meta?: Json | null
          notes?: string | null
          payment_status?: string | null
          subtotal?: number | null
          tax_amount?: number | null
          tax_rate?: number | null
          tax_type?: string | null
          total_amount?: number | null
          transaction_id?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "active_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "deleted_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      active_transactions: {
        Row: {
          account: string | null
          amount: number | null
          business_id: string | null
          category: string | null
          created_at: string | null
          created_by: string | null
          credit_account_id: string | null
          date: string | null
          debit_account_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          id: string | null
          is_double_entry: boolean | null
          meta: Json | null
          name: string | null
          notes: string | null
          posted_at: string | null
          status: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account?: string | null
          amount?: number | null
          business_id?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string | null
          date?: string | null
          debit_account_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string | null
          is_double_entry?: boolean | null
          meta?: Json | null
          name?: string | null
          notes?: string | null
          posted_at?: string | null
          status?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          account?: string | null
          amount?: number | null
          business_id?: string | null
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string | null
          date?: string | null
          debit_account_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string | null
          is_double_entry?: boolean | null
          meta?: Json | null
          name?: string | null
          notes?: string | null
          posted_at?: string | null
          status?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_trail_with_users: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          changed_by_avatar: string | null
          changed_by_name: string | null
          id: string | null
          metadata: Json | null
          new_values: Json | null
          old_values: Json | null
          operation: string | null
          record_id: string | null
          table_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      deleted_transactions: {
        Row: {
          account: string | null
          amount: number | null
          business_id: string | null
          category: string | null
          created_at: string | null
          created_by: string | null
          credit_account_id: string | null
          date: string | null
          debit_account_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          deleted_by_name: string | null
          description: string | null
          id: string | null
          is_double_entry: boolean | null
          meta: Json | null
          name: string | null
          notes: string | null
          posted_at: string | null
          status: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      calc_settlement_outstanding: {
        Args: { p_transaction_id: string }
        Returns: number
      }
      can_delete_business_transactions: {
        Args: { bid: string }
        Returns: boolean
      }
      cleanup_expired_telegram_tokens: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_default_accounts: {
        Args: { p_business_id: string }
        Returns: undefined
      }
      create_multi_line_transaction: {
        Args: { p_header: Json; p_lines: Json }
        Returns: {
          account: string
          amount: number
          business_id: string
          category: string
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          credit_account_id: string | null
          currency_code: string
          date: string
          debit_account_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string
          fx_gain_loss_amount: number
          fx_rate: number
          fx_rate_date: string | null
          id: string
          import_batch_id: string | null
          is_double_entry: boolean
          is_multi_line: boolean
          is_reconciled: boolean | null
          meta: Json | null
          name: string
          notes: string | null
          original_amount: number | null
          posted_at: string | null
          reconciled_at: string | null
          reconciled_by: string | null
          sales_channel: string | null
          status: string
          transaction_number: string | null
          updated_at: string | null
          updated_by: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "transactions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      decrement_catalog_stock: {
        Args: { p_item_id: string; p_qty: number }
        Returns: number
      }
      generate_transaction_number: {
        Args: { p_business_id: string; p_year: number }
        Returns: string
      }
      get_business_transaction_version: {
        Args: { p_business_id: string }
        Returns: number
      }
      get_capex_by_business: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_id: string
          total_capex: number
        }[]
      }
      get_my_business_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_total_assets_by_business: {
        Args: Record<PropertyKey, never>
        Returns: {
          business_id: string
          total_assets: number
        }[]
      }
      hit_rate_limit: {
        Args: { p_key: string; p_window_seconds: number }
        Returns: {
          hit_count: number
          retry_after: number
        }[]
      }
      increment_catalog_stock: {
        Args: { p_item_id: string; p_qty: number }
        Returns: number
      }
      is_business_creator: { Args: { bid: string }; Returns: boolean }
      is_business_manager: { Args: { bid: string }; Returns: boolean }
      is_business_owner: { Args: { bid: string }; Returns: boolean }
      is_platform_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_slug_available: {
        Args: { p_exclude_business_id?: string; p_slug: string }
        Returns: boolean
      }
      mark_event_date_winner: {
        Args: { p_session_date_id: string }
        Returns: undefined
      }
      register_event_slot: {
        Args: {
          p_avatar_key?: string
          p_contact_value: string
          p_name: string
          p_player_number: number
          p_session_date_id: string
          p_team_number: number
        }
        Returns: {
          avatar_key: string | null
          business_id: string
          contact_value: string
          created_at: string
          id: string
          lead_id: string | null
          name: string
          player_number: number
          session_date_id: string
          status: string
          team_number: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "event_registrations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      replace_journal_lines: {
        Args: { p_lines: Json; p_transaction_id: string }
        Returns: undefined
      }
      restore_transaction: {
        Args: { transaction_id: string }
        Returns: undefined
      }
      settle_transaction: {
        Args: {
          p_original_transaction_id: string
          p_outstanding_amount?: number
          p_partial_amount?: number
          p_settlement_data: Json
        }
        Returns: {
          settlement_id: string
          updated_meta: Json
        }[]
      }
      soft_delete_transaction: {
        Args: { transaction_id: string }
        Returns: undefined
      }
      update_multi_line_transaction: {
        Args: { p_header: Json; p_lines?: Json; p_transaction_id: string }
        Returns: {
          account: string
          amount: number
          business_id: string
          category: string
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          credit_account_id: string | null
          currency_code: string
          date: string
          debit_account_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string
          fx_gain_loss_amount: number
          fx_rate: number
          fx_rate_date: string | null
          id: string
          import_batch_id: string | null
          is_double_entry: boolean
          is_multi_line: boolean
          is_reconciled: boolean | null
          meta: Json | null
          name: string
          notes: string | null
          original_amount: number | null
          posted_at: string | null
          reconciled_at: string | null
          reconciled_by: string | null
          sales_channel: string | null
          status: string
          transaction_number: string | null
          updated_at: string | null
          updated_by: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "transactions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      use_invite_code: {
        Args: { p_code: string }
        Returns: {
          business_id: string
          message: string
          success: boolean
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
