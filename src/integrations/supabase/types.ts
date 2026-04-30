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
      abandoned_carts: {
        Row: {
          cart_items: Json | null
          cart_total: number | null
          cep: string | null
          created_at: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          id: string
          last_step: string | null
          session_id: string
          updated_at: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          cart_items?: Json | null
          cart_total?: number | null
          cep?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          last_step?: string | null
          session_id: string
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          cart_items?: Json | null
          cart_total?: number | null
          cep?: string | null
          created_at?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          last_step?: string | null
          session_id?: string
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      active_payment_config: {
        Row: {
          gateway_id: string
          id: string
          is_enabled: boolean | null
          payment_method: string
          updated_at: string | null
        }
        Insert: {
          gateway_id: string
          id?: string
          is_enabled?: boolean | null
          payment_method: string
          updated_at?: string | null
        }
        Update: {
          gateway_id?: string
          id?: string
          is_enabled?: boolean | null
          payment_method?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      alert_settings: {
        Row: {
          created_at: string
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          setting_key: string
          setting_value?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string
        }
        Relationships: []
      }
      collection_products: {
        Row: {
          collection_id: string
          created_at: string | null
          id: string
          position: number | null
          product_id: string
        }
        Insert: {
          collection_id: string
          created_at?: string | null
          id?: string
          position?: number | null
          product_id: string
        }
        Update: {
          collection_id?: string
          created_at?: string | null
          id?: string
          position?: number | null
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_products_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          collection_type: string
          conditions: Json | null
          created_at: string | null
          description: string | null
          handle: string | null
          id: string
          image_url: string | null
          match_all_conditions: boolean | null
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          sort_order: string | null
          status: string
          title: string
          updated_at: string | null
        }
        Insert: {
          collection_type?: string
          conditions?: Json | null
          created_at?: string | null
          description?: string | null
          handle?: string | null
          id?: string
          image_url?: string | null
          match_all_conditions?: boolean | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          sort_order?: string | null
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          collection_type?: string
          conditions?: Json | null
          created_at?: string | null
          description?: string | null
          handle?: string | null
          id?: string
          image_url?: string | null
          match_all_conditions?: boolean | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          sort_order?: string | null
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      conversion_alerts: {
        Row: {
          alert_type: string
          comparison_period_end: string
          comparison_period_start: string
          created_at: string
          current_rate: number
          drop_percentage: number
          id: string
          is_read: boolean
          is_resolved: boolean
          period_end: string
          period_start: string
          previous_rate: number
          product_slug: string | null
          resolved_at: string | null
          severity: string
          threshold: number
          zone_id: string | null
        }
        Insert: {
          alert_type: string
          comparison_period_end: string
          comparison_period_start: string
          created_at?: string
          current_rate: number
          drop_percentage: number
          id?: string
          is_read?: boolean
          is_resolved?: boolean
          period_end: string
          period_start: string
          previous_rate: number
          product_slug?: string | null
          resolved_at?: string | null
          severity?: string
          threshold?: number
          zone_id?: string | null
        }
        Update: {
          alert_type?: string
          comparison_period_end?: string
          comparison_period_start?: string
          created_at?: string
          current_rate?: number
          drop_percentage?: number
          id?: string
          is_read?: boolean
          is_resolved?: boolean
          period_end?: string
          period_start?: string
          previous_rate?: number
          product_slug?: string | null
          resolved_at?: string | null
          severity?: string
          threshold?: number
          zone_id?: string | null
        }
        Relationships: []
      }
      daily_page_stats: {
        Row: {
          created_at: string
          date: string
          id: string
          page_type: string
          total_views: number
          unique_sessions: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          page_type: string
          total_views?: number
          unique_sessions?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          page_type?: string
          total_views?: number
          unique_sessions?: number
          updated_at?: string
        }
        Relationships: []
      }
      daily_product_stats: {
        Row: {
          add_to_cart_clicks: number
          add_to_cart_success: number
          avg_scroll_depth: number | null
          avg_time_on_page: number | null
          created_at: string
          date: string
          id: string
          product_name: string | null
          product_slug: string
          size_clicks: number
          total_views: number
          unique_sessions: number
          updated_at: string
        }
        Insert: {
          add_to_cart_clicks?: number
          add_to_cart_success?: number
          avg_scroll_depth?: number | null
          avg_time_on_page?: number | null
          created_at?: string
          date?: string
          id?: string
          product_name?: string | null
          product_slug: string
          size_clicks?: number
          total_views?: number
          unique_sessions?: number
          updated_at?: string
        }
        Update: {
          add_to_cart_clicks?: number
          add_to_cart_success?: number
          avg_scroll_depth?: number | null
          avg_time_on_page?: number | null
          created_at?: string
          date?: string
          id?: string
          product_name?: string | null
          product_slug?: string
          size_clicks?: number
          total_views?: number
          unique_sessions?: number
          updated_at?: string
        }
        Relationships: []
      }
      incoming_webhook_tokens: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          last_used_at: string | null
          name: string
          token: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          name: string
          token: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          last_used_at?: string | null
          name?: string
          token?: string
        }
        Relationships: []
      }
      meta_ad_accounts: {
        Row: {
          account_id: string
          account_name: string | null
          account_status: number | null
          business_id: string | null
          business_name: string | null
          created_at: string
          currency: string | null
          id: string
          is_selected: boolean | null
          token_id: string | null
          updated_at: string
        }
        Insert: {
          account_id: string
          account_name?: string | null
          account_status?: number | null
          business_id?: string | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          is_selected?: boolean | null
          token_id?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string
          account_name?: string | null
          account_status?: number | null
          business_id?: string | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          is_selected?: boolean | null
          token_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_ad_accounts_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "meta_oauth_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_oauth_state: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          redirect_url: string
          state: string
        }
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          redirect_url: string
          state: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          redirect_url?: string
          state?: string
        }
        Relationships: []
      }
      meta_oauth_tokens: {
        Row: {
          access_token: string
          ad_account_id: string | null
          ad_account_name: string | null
          created_at: string
          expires_at: string | null
          id: string
          scopes: string[] | null
          token_type: string | null
          updated_at: string
          user_id: string | null
          user_name: string | null
        }
        Insert: {
          access_token: string
          ad_account_id?: string | null
          ad_account_name?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          scopes?: string[] | null
          token_type?: string | null
          updated_at?: string
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          access_token?: string
          ad_account_id?: string | null
          ad_account_name?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          scopes?: string[] | null
          token_type?: string | null
          updated_at?: string
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      payment_gateway_settings: {
        Row: {
          api_url: string | null
          card_enabled: boolean | null
          created_at: string | null
          gateway_id: string
          gateway_name: string
          id: string
          is_active: boolean | null
          pix_enabled: boolean | null
          public_key: string | null
          secret_key: string | null
          updated_at: string | null
        }
        Insert: {
          api_url?: string | null
          card_enabled?: boolean | null
          created_at?: string | null
          gateway_id: string
          gateway_name: string
          id?: string
          is_active?: boolean | null
          pix_enabled?: boolean | null
          public_key?: string | null
          secret_key?: string | null
          updated_at?: string | null
        }
        Update: {
          api_url?: string | null
          card_enabled?: boolean | null
          created_at?: string | null
          gateway_id?: string
          gateway_name?: string
          id?: string
          is_active?: boolean | null
          pix_enabled?: boolean | null
          public_key?: string | null
          secret_key?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      presence_logs: {
        Row: {
          checkout_step: string | null
          country: string | null
          country_code: string | null
          created_at: string | null
          current_page: string
          first_seen_at: string | null
          id: string
          ip_address: string | null
          is_on_checkout: boolean | null
          last_seen_at: string | null
          session_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          checkout_step?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          current_page: string
          first_seen_at?: string | null
          id?: string
          ip_address?: string | null
          is_on_checkout?: boolean | null
          last_seen_at?: string | null
          session_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          checkout_step?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string | null
          current_page?: string
          first_seen_at?: string | null
          id?: string
          ip_address?: string | null
          is_on_checkout?: boolean | null
          last_seen_at?: string | null
          session_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      product_click_heatmap: {
        Row: {
          click_x: number
          click_y: number
          created_at: string
          element_class: string | null
          element_clicked: string | null
          element_id: string | null
          id: string
          product_name: string | null
          product_slug: string
          session_id: string
          viewport_height: number
          viewport_width: number
        }
        Insert: {
          click_x: number
          click_y: number
          created_at?: string
          element_class?: string | null
          element_clicked?: string | null
          element_id?: string | null
          id?: string
          product_name?: string | null
          product_slug: string
          session_id: string
          viewport_height: number
          viewport_width: number
        }
        Update: {
          click_x?: number
          click_y?: number
          created_at?: string
          element_class?: string | null
          element_clicked?: string | null
          element_id?: string | null
          id?: string
          product_name?: string | null
          product_slug?: string
          session_id?: string
          viewport_height?: number
          viewport_width?: number
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          position: number | null
          product_id: string
          url: string
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          position?: number | null
          product_id: string
          url: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          position?: number | null
          product_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_interactions: {
        Row: {
          created_at: string
          event_data: Json | null
          event_type: string
          id: string
          product_name: string | null
          product_slug: string
          scroll_depth: number | null
          session_id: string
          time_on_page: number | null
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_type: string
          id?: string
          product_name?: string | null
          product_slug: string
          scroll_depth?: number | null
          session_id: string
          time_on_page?: number | null
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_type?: string
          id?: string
          product_name?: string | null
          product_slug?: string
          scroll_depth?: number | null
          session_id?: string
          time_on_page?: number | null
        }
        Relationships: []
      }
      product_variants: {
        Row: {
          compare_at_price: number | null
          created_at: string
          id: string
          image_url: string | null
          option1: string | null
          option2: string | null
          option3: string | null
          price: number | null
          product_id: string
          quantity: number | null
          sku: string | null
          title: string
          updated_at: string
        }
        Insert: {
          compare_at_price?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          option1?: string | null
          option2?: string | null
          option3?: string | null
          price?: number | null
          product_id: string
          quantity?: number | null
          sku?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          compare_at_price?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          option1?: string | null
          option2?: string | null
          option3?: string | null
          price?: number | null
          product_id?: string
          quantity?: number | null
          sku?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          barcode: string | null
          compare_at_price: number | null
          cost_per_item: number | null
          created_at: string
          description: string | null
          handle: string | null
          id: string
          price: number
          product_type: string | null
          quantity: number | null
          requires_shipping: boolean | null
          seo_description: string | null
          seo_title: string | null
          sku: string | null
          status: string
          tags: string[] | null
          title: string
          track_quantity: boolean | null
          updated_at: string
          vendor: string | null
          weight: number | null
          weight_unit: string | null
        }
        Insert: {
          barcode?: string | null
          compare_at_price?: number | null
          cost_per_item?: number | null
          created_at?: string
          description?: string | null
          handle?: string | null
          id?: string
          price?: number
          product_type?: string | null
          quantity?: number | null
          requires_shipping?: boolean | null
          seo_description?: string | null
          seo_title?: string | null
          sku?: string | null
          status?: string
          tags?: string[] | null
          title: string
          track_quantity?: boolean | null
          updated_at?: string
          vendor?: string | null
          weight?: number | null
          weight_unit?: string | null
        }
        Update: {
          barcode?: string | null
          compare_at_price?: number | null
          cost_per_item?: number | null
          created_at?: string
          description?: string | null
          handle?: string | null
          id?: string
          price?: number
          product_type?: string | null
          quantity?: number | null
          requires_shipping?: boolean | null
          seo_description?: string | null
          seo_title?: string | null
          sku?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          track_quantity?: boolean | null
          updated_at?: string
          vendor?: string | null
          weight?: number | null
          weight_unit?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
        }
        Insert: {
          created_at?: string | null
          email?: string | null
          id: string
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
        }
        Relationships: []
      }
      session_page_tracking: {
        Row: {
          created_at: string
          date: string
          id: string
          page_type: string
          session_id: string
        }
        Insert: {
          created_at?: string
          date?: string
          id?: string
          page_type: string
          session_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          page_type?: string
          session_id?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          billing_address: Json | null
          card_brand: string | null
          card_last_digits: string | null
          confirmed_at: string | null
          created_at: string | null
          customer_document: string
          customer_email: string
          customer_name: string
          customer_phone: string | null
          error_message: string | null
          external_id: string | null
          id: string
          installments: number | null
          metadata: Json | null
          order_id: string
          paid_at: string | null
          payment_method: string
          pix_code: string | null
          pix_copied: boolean | null
          pix_qr_code: string | null
          receipt_url: string | null
          status: string | null
          updated_at: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          amount: number
          billing_address?: Json | null
          card_brand?: string | null
          card_last_digits?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          customer_document: string
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          error_message?: string | null
          external_id?: string | null
          id?: string
          installments?: number | null
          metadata?: Json | null
          order_id: string
          paid_at?: string | null
          payment_method: string
          pix_code?: string | null
          pix_copied?: boolean | null
          pix_qr_code?: string | null
          receipt_url?: string | null
          status?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          amount?: number
          billing_address?: Json | null
          card_brand?: string | null
          card_last_digits?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          customer_document?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          error_message?: string | null
          external_id?: string | null
          id?: string
          installments?: number | null
          metadata?: Json | null
          order_id?: string
          paid_at?: string | null
          payment_method?: string
          pix_code?: string | null
          pix_copied?: boolean | null
          pix_qr_code?: string | null
          receipt_url?: string | null
          status?: string | null
          updated_at?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      utmify_config: {
        Row: {
          api_token: string
          created_at: string
          gateway_fee_percentage: number
          id: string
          is_active: boolean
          platform_name: string
          updated_at: string
        }
        Insert: {
          api_token: string
          created_at?: string
          gateway_fee_percentage?: number
          id?: string
          is_active?: boolean
          platform_name?: string
          updated_at?: string
        }
        Update: {
          api_token?: string
          created_at?: string
          gateway_fee_percentage?: number
          id?: string
          is_active?: boolean
          platform_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      webhook_endpoints: {
        Row: {
          api_token: string | null
          created_at: string
          events: string[]
          headers: Json | null
          id: string
          is_active: boolean
          name: string
          secret: string | null
          updated_at: string
          url: string
        }
        Insert: {
          api_token?: string | null
          created_at?: string
          events?: string[]
          headers?: Json | null
          id?: string
          is_active?: boolean
          name: string
          secret?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          api_token?: string | null
          created_at?: string
          events?: string[]
          headers?: Json | null
          id?: string
          is_active?: boolean
          name?: string
          secret?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          attempts: number
          created_at: string
          direction: string
          endpoint_id: string | null
          error_message: string | null
          event_type: string
          headers: Json | null
          id: string
          payload: Json
          processed_at: string | null
          response_body: string | null
          response_status: number | null
          status: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          direction: string
          endpoint_id?: string | null
          error_message?: string | null
          event_type: string
          headers?: Json | null
          id?: string
          payload: Json
          processed_at?: string | null
          response_body?: string | null
          response_status?: number | null
          status?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          direction?: string
          endpoint_id?: string | null
          error_message?: string | null
          event_type?: string
          headers?: Json | null
          id?: string
          payload?: Json
          processed_at?: string | null
          response_body?: string | null
          response_status?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_logs_endpoint_id_fkey"
            columns: ["endpoint_id"]
            isOneToOne: false
            referencedRelation: "webhook_endpoints"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_queue: {
        Row: {
          created_at: string
          endpoint_id: string
          id: string
          log_id: string
          max_retries: number
          next_retry_at: string
          retry_count: number
        }
        Insert: {
          created_at?: string
          endpoint_id: string
          id?: string
          log_id: string
          max_retries?: number
          next_retry_at: string
          retry_count?: number
        }
        Update: {
          created_at?: string
          endpoint_id?: string
          id?: string
          log_id?: string
          max_retries?: number
          next_retry_at?: string
          retry_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "webhook_queue_endpoint_id_fkey"
            columns: ["endpoint_id"]
            isOneToOne: false
            referencedRelation: "webhook_endpoints"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "webhook_queue_log_id_fkey"
            columns: ["log_id"]
            isOneToOne: false
            referencedRelation: "webhook_logs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      sync_automated_collection_products: {
        Args: { p_collection_id: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
