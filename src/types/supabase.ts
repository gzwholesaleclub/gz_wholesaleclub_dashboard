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
      banner_products: {
        Row: {
          banner_id: string
          created_at: string | null
          id: string
          product_id: string
        }
        Insert: {
          banner_id: string
          created_at?: string | null
          id?: string
          product_id: string
        }
        Update: {
          banner_id?: string
          created_at?: string | null
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "banner_products_banner_id_fkey"
            columns: ["banner_id"]
            isOneToOne: false
            referencedRelation: "banners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "banner_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      banners: {
        Row: {
          created_at: string | null
          id: string
          image: string
          is_active: boolean
          is_deleted: boolean
          title: string
          title_fr: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          image: string
          is_active?: boolean
          is_deleted?: boolean
          title: string
          title_fr?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image?: string
          is_active?: boolean
          is_deleted?: boolean
          title?: string
          title_fr?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      brands: {
        Row: {
          created_at: string | null
          id: string
          image: string | null
          is_active: boolean
          is_deleted: boolean | null
          name_en: string
          name_fr: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          image?: string | null
          is_active?: boolean
          is_deleted?: boolean | null
          name_en: string
          name_fr: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          image?: string | null
          is_active?: boolean
          is_deleted?: boolean | null
          name_en?: string
          name_fr?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          created_at: string | null
          id: string
          product_id: string | null
          quantity: number
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          quantity: number
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string | null
          quantity?: number
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "cart_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean
          is_deleted: boolean | null
          name_en: string
          name_fr: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean
          is_deleted?: boolean | null
          name_en: string
          name_fr: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean
          is_deleted?: boolean | null
          name_en?: string
          name_fr?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string | null
          id: string
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_config: {
        Row: {
          id: number
          membership_fee: number | null
          updated_at: string | null
        }
        Insert: {
          id: number
          membership_fee?: number | null
          updated_at?: string | null
        }
        Update: {
          id?: number
          membership_fee?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      membership_coupon: {
        Row: {
          id: number
          promo_code: string | null
          promo_current_usage: number
          promo_is_active: boolean | null
          promo_max_usage: number | null
          updated_at: string | null
        }
        Insert: {
          id: number
          promo_code?: string | null
          promo_current_usage?: number
          promo_is_active?: boolean | null
          promo_max_usage?: number | null
          updated_at?: string | null
        }
        Update: {
          id?: number
          promo_code?: string | null
          promo_current_usage?: number
          promo_is_active?: boolean | null
          promo_max_usage?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      membership_payments: {
        Row: {
          amount: number
          auto_renew: boolean | null
          created_at: string | null
          id: string
          is_renewal: boolean | null
          membership_from: string | null
          membership_to: string | null
          payment_id: string | null
          payment_source: string | null
          status: Database["public"]["Enums"]["payment_status"] | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount?: number
          auto_renew?: boolean | null
          created_at?: string | null
          id?: string
          is_renewal?: boolean | null
          membership_from?: string | null
          membership_to?: string | null
          payment_id?: string | null
          payment_source?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          auto_renew?: boolean | null
          created_at?: string | null
          id?: string
          is_renewal?: boolean | null
          membership_from?: string | null
          membership_to?: string | null
          payment_id?: string | null
          payment_source?: string | null
          status?: Database["public"]["Enums"]["payment_status"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "membership_payments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "stripe_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "membership_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "membership_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string | null
          event: Database["public"]["Enums"]["notification_event"]
          id: string
          image: string | null
          is_deleted: boolean
          is_read: boolean | null
          message: string
          message_fr: string | null
          order_id: string | null
          prepay_plan_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          event: Database["public"]["Enums"]["notification_event"]
          id?: string
          image?: string | null
          is_deleted?: boolean
          is_read?: boolean | null
          message: string
          message_fr?: string | null
          order_id?: string | null
          prepay_plan_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          event?: Database["public"]["Enums"]["notification_event"]
          id?: string
          image?: string | null
          is_deleted?: boolean
          is_read?: boolean | null
          message?: string
          message_fr?: string | null
          order_id?: string | null
          prepay_plan_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_prepay_plan_id_fkey"
            columns: ["prepay_plan_id"]
            isOneToOne: false
            referencedRelation: "prepay_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_alternative_items: {
        Row: {
          alternative_request_id: string
          created_at: string | null
          id: string
          product_id: string
          suggested_quantity: number
        }
        Insert: {
          alternative_request_id: string
          created_at?: string | null
          id?: string
          product_id: string
          suggested_quantity?: number
        }
        Update: {
          alternative_request_id?: string
          created_at?: string | null
          id?: string
          product_id?: string
          suggested_quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_alternative_items_product_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_alternative_items_request_fkey"
            columns: ["alternative_request_id"]
            isOneToOne: false
            referencedRelation: "order_alternative_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      order_alternative_requests: {
        Row: {
          created_at: string | null
          id: string
          note: string | null
          order_id: string
          order_item_id: string
          requested_by: string
          status:
            | Database["public"]["Enums"]["alternative_request_status"]
            | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          note?: string | null
          order_id: string
          order_item_id: string
          requested_by: string
          status?:
            | Database["public"]["Enums"]["alternative_request_status"]
            | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          note?: string | null
          order_id?: string
          order_item_id?: string
          requested_by?: string
          status?:
            | Database["public"]["Enums"]["alternative_request_status"]
            | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_alternative_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "order_alternative_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "order_alternative_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_alternative_requests_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_alternative_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "order_alternative_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "order_alternative_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          order_id: string | null
          points_earned_at_purchase: number | null
          price_at_purchase: number | null
          product_id: string | null
          quantity: number
          removal_reason: string | null
          removed_by_agent: boolean | null
          tax_amount: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          order_id?: string | null
          points_earned_at_purchase?: number | null
          price_at_purchase?: number | null
          product_id?: string | null
          quantity: number
          removal_reason?: string | null
          removed_by_agent?: boolean | null
          tax_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          order_id?: string | null
          points_earned_at_purchase?: number | null
          price_at_purchase?: number | null
          product_id?: string | null
          quantity?: number
          removal_reason?: string | null
          removed_by_agent?: boolean | null
          tax_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_zones: {
        Row: {
          created_at: string | null
          delivery_fee: number
          est_minutes_max: number | null
          est_minutes_min: number | null
          free_delivery_above: number | null
          id: string
          is_active: boolean
          is_deleted: boolean
          min_order_amount: number
          name: string
          name_fr: string | null
          pickup_location_id: string
        }
        Insert: {
          created_at?: string | null
          delivery_fee?: number
          est_minutes_max?: number | null
          est_minutes_min?: number | null
          free_delivery_above?: number | null
          id?: string
          is_active?: boolean
          is_deleted?: boolean
          min_order_amount?: number
          name: string
          name_fr?: string | null
          pickup_location_id: string
        }
        Update: {
          created_at?: string | null
          delivery_fee?: number
          est_minutes_max?: number | null
          est_minutes_min?: number | null
          free_delivery_above?: number | null
          id?: string
          is_active?: boolean
          is_deleted?: boolean
          min_order_amount?: number
          name?: string
          name_fr?: string | null
          pickup_location_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          delivery_address: string | null
          delivery_fee: number
          delivery_lat: number | null
          delivery_lng: number | null
          delivery_notes: string | null
          delivery_zone_id: string | null
          fulfillment_type: Database["public"]["Enums"]["fulfillment_type"]
          cancelled_at: string | null
          cancelled_by: Database["public"]["Enums"]["user_role"] | null
          created_at: string | null
          id: string
          order_number: string
          payment_id: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          payment_status: Database["public"]["Enums"]["payment_status"] | null
          pickup_location_id: string | null
          processed_by_agent_id: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          subtotal_amount: number | null
          tax_amount: number | null
          total_amount: number | null
          total_points_redeemed: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          delivery_address?: string | null
          delivery_fee?: number
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_notes?: string | null
          delivery_zone_id?: string | null
          fulfillment_type?: Database["public"]["Enums"]["fulfillment_type"]
          cancelled_at?: string | null
          cancelled_by?: Database["public"]["Enums"]["user_role"] | null
          created_at?: string | null
          id?: string
          order_number: string
          payment_id?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_status?: Database["public"]["Enums"]["payment_status"] | null
          pickup_location_id?: string | null
          processed_by_agent_id?: string | null
          rejected_reason?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          subtotal_amount?: number | null
          tax_amount?: number | null
          total_amount?: number | null
          total_points_redeemed?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          delivery_address?: string | null
          delivery_fee?: number
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_notes?: string | null
          delivery_zone_id?: string | null
          fulfillment_type?: Database["public"]["Enums"]["fulfillment_type"]
          cancelled_at?: string | null
          cancelled_by?: Database["public"]["Enums"]["user_role"] | null
          created_at?: string | null
          id?: string
          order_number?: string
          payment_id?: string | null
          payment_method?: Database["public"]["Enums"]["payment_method"] | null
          payment_status?: Database["public"]["Enums"]["payment_status"] | null
          pickup_location_id?: string | null
          processed_by_agent_id?: string | null
          rejected_reason?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          subtotal_amount?: number | null
          tax_amount?: number | null
          total_amount?: number | null
          total_points_redeemed?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "stripe_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pickup_location_id_fkey"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "orders_pickup_location_id_fkey"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "orders_pickup_location_id_fkey"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "pickup_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pickup_location_id_fkey"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "points_by_pickup_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "orders_pickup_location_id_fkey"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "points_sold_by_brand_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "orders_processed_by_agent_id_fkey"
            columns: ["processed_by_agent_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "orders_processed_by_agent_id_fkey"
            columns: ["processed_by_agent_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "orders_processed_by_agent_id_fkey"
            columns: ["processed_by_agent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pickup_locations: {
        Row: {
          address: string
          address_fr: string | null
          allowed_payment_methods:
            | Database["public"]["Enums"]["payment_method"][]
            | null
          center_lat: number | null
          center_lng: number | null
          created_at: string | null
          delivery_enabled: boolean
          id: string
          is_active: boolean
          is_deleted: boolean | null
          name: string
          name_fr: string | null
          pickup_enabled: boolean
        }
        Insert: {
          address: string
          address_fr?: string | null
          allowed_payment_methods?:
            | Database["public"]["Enums"]["payment_method"][]
            | null
          center_lat?: number | null
          center_lng?: number | null
          created_at?: string | null
          delivery_enabled?: boolean
          id?: string
          is_active?: boolean
          is_deleted?: boolean | null
          name: string
          name_fr?: string | null
          pickup_enabled?: boolean
        }
        Update: {
          address?: string
          address_fr?: string | null
          allowed_payment_methods?:
            | Database["public"]["Enums"]["payment_method"][]
            | null
          center_lat?: number | null
          center_lng?: number | null
          created_at?: string | null
          delivery_enabled?: boolean
          id?: string
          is_active?: boolean
          is_deleted?: boolean | null
          name?: string
          name_fr?: string | null
          pickup_enabled?: boolean
        }
        Relationships: []
      }
      point_transactions: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          point: number
          related_order_id: string | null
          transaction_type:
            | Database["public"]["Enums"]["point_transaction_type"]
            | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          point: number
          related_order_id?: string | null
          transaction_type?:
            | Database["public"]["Enums"]["point_transaction_type"]
            | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          point?: number
          related_order_id?: string | null
          transaction_type?:
            | Database["public"]["Enums"]["point_transaction_type"]
            | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "point_transactions_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "point_transactions_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "point_transactions_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "point_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "point_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "point_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prepay_bonus_schedule: {
        Row: {
          created_at: string | null
          id: string
          plan_type: string
          remaining_bonus_value: number
          week_number: number
          weekly_amount: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          plan_type: string
          remaining_bonus_value: number
          week_number: number
          weekly_amount: number
        }
        Update: {
          created_at?: string | null
          id?: string
          plan_type?: string
          remaining_bonus_value?: number
          week_number?: number
          weekly_amount?: number
        }
        Relationships: []
      }
      prepay_payments: {
        Row: {
          amount: number
          created_at: string | null
          deposit_date: string
          id: string
          payment_provider: string | null
          points_credited: boolean
          points_credited_at: string | null
          prepay_plan_id: string
          provider_reference: string | null
          status: Database["public"]["Enums"]["payment_status"]
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          deposit_date: string
          id?: string
          payment_provider?: string | null
          points_credited?: boolean
          points_credited_at?: string | null
          prepay_plan_id: string
          provider_reference?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          deposit_date?: string
          id?: string
          payment_provider?: string | null
          points_credited?: boolean
          points_credited_at?: string | null
          prepay_plan_id?: string
          provider_reference?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "prepay_payments_prepay_plan_id_fkey"
            columns: ["prepay_plan_id"]
            isOneToOne: false
            referencedRelation: "prepay_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      prepay_plans: {
        Row: {
          created_at: string | null
          end_date: string | null
          id: string
          next_deposit_date: string
          plan_type: Database["public"]["Enums"]["prepay_plan_type"]
          start_date: string
          status: Database["public"]["Enums"]["prepay_status"]
          updated_at: string | null
          user_id: string
          weekly_deposit_amount: number
        }
        Insert: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          next_deposit_date: string
          plan_type: Database["public"]["Enums"]["prepay_plan_type"]
          start_date: string
          status?: Database["public"]["Enums"]["prepay_status"]
          updated_at?: string | null
          user_id: string
          weekly_deposit_amount: number
        }
        Update: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          next_deposit_date?: string
          plan_type?: Database["public"]["Enums"]["prepay_plan_type"]
          start_date?: string
          status?: Database["public"]["Enums"]["prepay_status"]
          updated_at?: string | null
          user_id?: string
          weekly_deposit_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "prepay_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "prepay_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "prepay_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_inventory: {
        Row: {
          created_at: string | null
          id: string
          pickup_location_id: string
          points_earned: number | null
          price: number | null
          product_id: string
          stock_mode: Database["public"]["Enums"]["inventory_mode"] | null
          stock_quantity: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          pickup_location_id: string
          points_earned?: number | null
          price?: number | null
          product_id: string
          stock_mode?: Database["public"]["Enums"]["inventory_mode"] | null
          stock_quantity?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          pickup_location_id?: string
          points_earned?: number | null
          price?: number | null
          product_id?: string
          stock_mode?: Database["public"]["Enums"]["inventory_mode"] | null
          stock_quantity?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_inventory_location_fk"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "product_inventory_location_fk"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "product_inventory_location_fk"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "pickup_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_inventory_location_fk"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "points_by_pickup_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "product_inventory_location_fk"
            columns: ["pickup_location_id"]
            isOneToOne: false
            referencedRelation: "points_sold_by_brand_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "product_inventory_product_fk"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          product_id: string
          sort_order: number
        }
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          product_id: string
          sort_order: number
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          product_id?: string
          sort_order?: number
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
      product_offers: {
        Row: {
          created_at: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          is_deleted: boolean | null
          offer_type: string
          offer_value: number
          product_id: string
          start_date: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          is_deleted?: boolean | null
          offer_type: string
          offer_value: number
          product_id: string
          start_date?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          is_deleted?: boolean | null
          offer_type?: string
          offer_value?: number
          product_id?: string
          start_date?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_offers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand_id: string | null
          category_id: string | null
          created_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          is_deleted: boolean | null
          name_en: string
          name_fr: string
          quantity_label: string | null
          tax_id: string | null
          updated_at: string | null
        }
        Insert: {
          brand_id?: string | null
          category_id?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_deleted?: boolean | null
          name_en: string
          name_fr: string
          quantity_label?: string | null
          tax_id?: string | null
          updated_at?: string | null
        }
        Update: {
          brand_id?: string | null
          category_id?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          is_deleted?: boolean | null
          name_en?: string
          name_fr?: string
          quantity_label?: string | null
          tax_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "points_sold_by_brand_location"
            referencedColumns: ["brand_id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_tax_fk"
            columns: ["tax_id"]
            isOneToOne: false
            referencedRelation: "taxes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          assigned_location_id: string | null
          blocked: boolean
          city: string | null
          created_at: string | null
          default_pickup_location_id: string | null
          email: string | null
          first_name: string | null
          full_name: string | null
          gender: Database["public"]["Enums"]["gender_type"] | null
          id: string
          is_deleted: boolean | null
          is_email_verified: boolean | null
          is_phone_verified: boolean
          is_registered: boolean
          last_name: string | null
          membership_end_date: string | null
          membership_id: string
          membership_start_date: string | null
          membership_status:
            | Database["public"]["Enums"]["membership_status"]
            | null
          membership_type: Database["public"]["Enums"]["membership_type"] | null
          nationality: string | null
          phone: string | null
          postal_code: string | null
          preferred_language:
            | Database["public"]["Enums"]["language_type"]
            | null
          referral_code: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          state: string | null
          stripe_customer_id: string | null
          total_points: number | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          assigned_location_id?: string | null
          blocked?: boolean
          city?: string | null
          created_at?: string | null
          default_pickup_location_id?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          id: string
          is_deleted?: boolean | null
          is_email_verified?: boolean | null
          is_phone_verified?: boolean
          is_registered?: boolean
          last_name?: string | null
          membership_end_date?: string | null
          membership_id?: string
          membership_start_date?: string | null
          membership_status?:
            | Database["public"]["Enums"]["membership_status"]
            | null
          membership_type?:
            | Database["public"]["Enums"]["membership_type"]
            | null
          nationality?: string | null
          phone?: string | null
          postal_code?: string | null
          preferred_language?:
            | Database["public"]["Enums"]["language_type"]
            | null
          referral_code?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          state?: string | null
          stripe_customer_id?: string | null
          total_points?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          assigned_location_id?: string | null
          blocked?: boolean
          city?: string | null
          created_at?: string | null
          default_pickup_location_id?: string | null
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          id?: string
          is_deleted?: boolean | null
          is_email_verified?: boolean | null
          is_phone_verified?: boolean
          is_registered?: boolean
          last_name?: string | null
          membership_end_date?: string | null
          membership_id?: string
          membership_start_date?: string | null
          membership_status?:
            | Database["public"]["Enums"]["membership_status"]
            | null
          membership_type?:
            | Database["public"]["Enums"]["membership_type"]
            | null
          nationality?: string | null
          phone?: string | null
          postal_code?: string | null
          preferred_language?:
            | Database["public"]["Enums"]["language_type"]
            | null
          referral_code?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          state?: string | null
          stripe_customer_id?: string | null
          total_points?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_assigned_location_id_fkey"
            columns: ["assigned_location_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_assigned_location_id_fkey"
            columns: ["assigned_location_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_assigned_location_id_fkey"
            columns: ["assigned_location_id"]
            isOneToOne: false
            referencedRelation: "pickup_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_assigned_location_id_fkey"
            columns: ["assigned_location_id"]
            isOneToOne: false
            referencedRelation: "points_by_pickup_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_assigned_location_id_fkey"
            columns: ["assigned_location_id"]
            isOneToOne: false
            referencedRelation: "points_sold_by_brand_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_default_pickup_location_id_fkey"
            columns: ["default_pickup_location_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_default_pickup_location_id_fkey"
            columns: ["default_pickup_location_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_default_pickup_location_id_fkey"
            columns: ["default_pickup_location_id"]
            isOneToOne: false
            referencedRelation: "pickup_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_default_pickup_location_id_fkey"
            columns: ["default_pickup_location_id"]
            isOneToOne: false
            referencedRelation: "points_by_pickup_location"
            referencedColumns: ["pickup_location_id"]
          },
          {
            foreignKeyName: "profiles_default_pickup_location_id_fkey"
            columns: ["default_pickup_location_id"]
            isOneToOne: false
            referencedRelation: "points_sold_by_brand_location"
            referencedColumns: ["pickup_location_id"]
          },
        ]
      }
      referral_config: {
        Row: {
          id: number
          referee_bonus_points: number | null
          referral_bonus_points: number | null
          updated_at: string | null
        }
        Insert: {
          id: number
          referee_bonus_points?: number | null
          referral_bonus_points?: number | null
          updated_at?: string | null
        }
        Update: {
          id?: number
          referee_bonus_points?: number | null
          referral_bonus_points?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          bonus_points_awarded: number | null
          created_at: string | null
          id: string
          referee_bonus_points_awarded: number | null
          referee_id: string | null
          referrer_id: string | null
          status: Database["public"]["Enums"]["referral_status"] | null
          updated_at: string | null
        }
        Insert: {
          bonus_points_awarded?: number | null
          created_at?: string | null
          id?: string
          referee_bonus_points_awarded?: number | null
          referee_id?: string | null
          referrer_id?: string | null
          status?: Database["public"]["Enums"]["referral_status"] | null
          updated_at?: string | null
        }
        Update: {
          bonus_points_awarded?: number | null
          created_at?: string | null
          id?: string
          referee_bonus_points_awarded?: number | null
          referee_id?: string | null
          referrer_id?: string | null
          status?: Database["public"]["Enums"]["referral_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referee_id_fkey"
            columns: ["referee_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "referrals_referee_id_fkey"
            columns: ["referee_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "referrals_referee_id_fkey"
            columns: ["referee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_payments: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          id: string
          membership_payments_id: string | null
          metadata: Json | null
          order_id: string | null
          payment_type: string
          status: Database["public"]["Enums"]["stripe_payment_status"]
          stripe_payment_intent_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          id?: string
          membership_payments_id?: string | null
          metadata?: Json | null
          order_id?: string | null
          payment_type: string
          status?: Database["public"]["Enums"]["stripe_payment_status"]
          stripe_payment_intent_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          membership_payments_id?: string | null
          metadata?: Json | null
          order_id?: string | null
          payment_type?: string
          status?: Database["public"]["Enums"]["stripe_payment_status"]
          stripe_payment_intent_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stripe_payments_membership_payments_id_fkey"
            columns: ["membership_payments_id"]
            isOneToOne: false
            referencedRelation: "membership_payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stripe_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "stripe_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["order_id"]
          },
          {
            foreignKeyName: "stripe_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stripe_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "stripe_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "stripe_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      taxes: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          is_deleted: boolean
          name: string
          percentage: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_deleted?: boolean
          name: string
          percentage: number
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_deleted?: boolean
          name?: string
          percentage?: number
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          event_type: string
          id: string
          payload: Json
          status: string | null
          stripe_event_id: string
          stripe_payment_intent_id: string | null
          stripe_request_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          payload: Json
          status?: string | null
          stripe_event_id: string
          stripe_payment_intent_id?: string | null
          stripe_request_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          status?: string | null
          stripe_event_id?: string
          stripe_payment_intent_id?: string | null
          stripe_request_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webhook_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "webhook_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "order_details_view"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "webhook_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      order_details: {
        Row: {
          created_at: string | null
          customer_email: string | null
          customer_id: string | null
          customer_name: string | null
          delivery_address: string | null
          delivery_fee: number | null
          delivery_lat: number | null
          delivery_lng: number | null
          delivery_notes: string | null
          delivery_zone_name: string | null
          fulfillment_type: Database["public"]["Enums"]["fulfillment_type"] | null
          items: Json | null
          order_id: string | null
          order_number: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          payment_status: Database["public"]["Enums"]["payment_status"] | null
          pickup_location_address: string | null
          pickup_location_id: string | null
          pickup_location_name: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          subtotal_amount: number | null
          tax_amount: number | null
          total_amount: number | null
          total_points_redeemed: number | null
        }
        Relationships: []
      }
      order_details_view: {
        Row: {
          created_at: string | null
          customer_email: string | null
          customer_id: string | null
          customer_name: string | null
          items: Json | null
          order_id: string | null
          order_number: string | null
          payment_method: Database["public"]["Enums"]["payment_method"] | null
          pickup_location_address: string | null
          pickup_location_id: string | null
          pickup_location_name: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          subtotal_amount: number | null
          tax_amount: number | null
          total_amount: number | null
          total_points_redeemed: number | null
        }
        Relationships: []
      }
      points_by_pickup_location: {
        Row: {
          pickup_location_id: string | null
          pickup_location_name: string | null
          total_points: number | null
        }
        Relationships: []
      }
      points_sold_by_brand_location: {
        Row: {
          brand_id: string | null
          brand_name: string | null
          pickup_location_id: string | null
          pickup_location_name: string | null
          total_points_sold: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      activate_regular_membership: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      add_points: {
        Args: {
          p_amount: number
          p_description: string
          p_order_id: string
          p_type: Database["public"]["Enums"]["point_transaction_type"]
          p_user_id: string
        }
        Returns: undefined
      }
      agent_trigger_pickup_notification: {
        Args: { p_order_id: string }
        Returns: Json
      }
      agent_update_order_status: {
        Args: {
          p_new_status: Database["public"]["Enums"]["order_status"]
          p_order_id: string
          p_reason?: string
        }
        Returns: Json
      }
      agent_update_order_status_old: {
        Args: {
          p_new_status: Database["public"]["Enums"]["order_status"]
          p_order_id: string
          p_reason?: string
        }
        Returns: undefined
      }
      admin_complete_registration: {
        Args: {
          p_address: string
          p_city: string
          p_email: string
          p_first_name?: string
          p_last_name?: string
          p_location_id: string
          p_nationality: string
          p_postal_code: string
          p_referral_code?: string
          p_state: string
          p_user_id: string
        }
        Returns: Json
      }
      apply_coupon: { Args: { p_coupon_code: string }; Returns: Json }
      assert_not_blocked: { Args: never; Returns: undefined }
      auto_expire_memberships: { Args: never; Returns: undefined }
      cancel_order: { Args: { p_order_id: string }; Returns: undefined }
      cancel_order_by_customer: { Args: { p_order_id: string }; Returns: Json }
      create_notification: {
        Args: {
          p_event: Database["public"]["Enums"]["notification_event"]
          p_message: string
          p_order_id?: string
          p_prepay_plan_id?: string
          p_user_id: string
        }
        Returns: undefined
      }
      generate_order_number: { Args: never; Returns: string }
      get_admin_dashboard_insights: { Args: never; Returns: Json }
      get_agent_available_products: {
        Args: { p_search?: string }
        Returns: Json
      }
      get_agent_order_detail: { Args: { p_order_id: string }; Returns: Json }
      get_agent_orders: {
        Args: { p_status?: Database["public"]["Enums"]["order_status"] }
        Returns: Json
      }
      get_agent_report: {
        Args: {
          p_agent_id?: string
          p_date_from?: string
          p_date_to?: string
          p_location_id?: string
          p_page?: number
          p_page_size?: number
        }
        Returns: Json
      }
      get_all_brands: { Args: never; Returns: Json }
      get_delivery_zones: { Args: { p_location_id: string }; Returns: Json }
      get_delivery_options: {
        Args: { p_lat: number; p_lng: number }
        Returns: Json
      }
      upsert_delivery_zone: {
        Args: {
          p_delivery_fee: number
          p_est_minutes_max: number | null
          p_est_minutes_min: number | null
          p_free_delivery_above: number | null
          p_geojson: Json
          p_id: string | null
          p_is_active?: boolean
          p_location_id: string
          p_min_order_amount: number
          p_name: string
          p_name_fr: string | null
        }
        Returns: string
      }
      delete_delivery_zone: { Args: { p_id: string }; Returns: undefined }
      agent_mark_out_for_delivery: { Args: { p_order_id: string }; Returns: Json }
      get_all_pickup_locations: { Args: never; Returns: Json }
      get_checkout_details: { Args: never; Returns: Json }
      get_home_data_v1: {
        Args: {
          p_category_id?: string
          p_location_id?: string
          p_search?: string
        }
        Returns: Json
      }
      get_membership_report: {
        Args: {
          p_date_from?: string
          p_date_to?: string
          p_interval?: string
          p_location_id?: string
          p_membership_status?: string
          p_membership_type?: string
          p_page?: number
          p_page_size?: number
        }
        Returns: Json
      }
      get_my_cart_with_offers: { Args: never; Returns: Json[] }
      get_points_report: {
        Args: {
          p_date_from?: string
          p_date_to?: string
          p_location_id?: string
          p_page?: number
          p_page_size?: number
          p_transaction_type?: string
        }
        Returns: Json
      }
      get_product_detail: { Args: { p_product_id: string }; Returns: Json }
      get_product_offer_price: {
        Args: { p_location_id: string; p_product_id: string }
        Returns: number
      }
      get_product_report: {
        Args: {
          p_brand_id?: string
          p_category_id?: string
          p_date_from?: string
          p_date_to?: string
          p_location_id?: string
          p_page?: number
          p_page_size?: number
        }
        Returns: Json
      }
      get_products_brand: {
        Args: { p_brand_id?: string; p_search?: string }
        Returns: Json
      }
      get_products_by_banner: { Args: { p_banner_id: string }; Returns: Json }
      get_products_categories: {
        Args: { p_category_id?: string; p_search?: string }
        Returns: Json
      }
      get_profile: { Args: never; Returns: Json }
      get_sales_report: {
        Args: {
          p_date_from?: string
          p_date_to?: string
          p_location_id?: string
          p_page?: number
          p_page_size?: number
          p_payment_method?: string
          p_status?: string
        }
        Returns: Json
      }
      get_today_notifications: { Args: never; Returns: Json }
      get_user_order_detail: { Args: { p_order_id: string }; Returns: Json }
      get_user_orders: {
        Args: { p_status?: Database["public"]["Enums"]["order_status"] }
        Returns: Json
      }
      get_user_points_summary: { Args: never; Returns: Json }
      get_user_role: { Args: never; Returns: string }
      is_admin: { Args: never; Returns: boolean }
      is_blocked: { Args: never; Returns: boolean }
      mark_notification_as_read: {
        Args: { p_notification_id: string }
        Returns: undefined
      }
      modify_confirmed_order_payment_method: {
        Args: {
          p_new_payment_method: Database["public"]["Enums"]["payment_method"]
          p_order_id: string
        }
        Returns: Json
      }
      pay_confirmed_order_with_points: {
        Args: { p_order_id: string }
        Returns: Json
      }
      place_order: {
        Args: {
          p_address?: string
          p_fulfillment_type?: Database["public"]["Enums"]["fulfillment_type"]
          p_lat?: number
          p_lng?: number
          p_notes?: string
        }
        Returns: Json
      }
      place_order_old: {
        Args: {
          p_payment_method: Database["public"]["Enums"]["payment_method"]
        }
        Returns: Json
      }
      process_weekly_prepay_bonus: { Args: never; Returns: undefined }
      promote_user_to_agent: {
        Args: { p_location_id: string; p_user_id: string }
        Returns: undefined
      }
      recalculate_order_total: {
        Args: { p_order_id: string }
        Returns: undefined
      }
      register_customer_v2: {
        Args: {
          p_address: string
          p_city: string
          p_coupon_code?: string
          p_email: string
          p_first_name: string
          p_gender: Database["public"]["Enums"]["gender_type"]
          p_last_name: string
          p_location_id: string
          p_nationality: string
          p_postal_code: string
          p_referral_code?: string
          p_state: string
        }
        Returns: Json
      }
      resolve_alternative_product: {
        Args: {
          p_action: string
          p_chosen_item_id?: string
          p_request_id: string
        }
        Returns: Json
      }
      resolve_alternative_product_old: {
        Args: { p_action: string; p_request_id: string }
        Returns: undefined
      }
      restore_failed_order_to_cart: {
        Args: { p_order_id: string }
        Returns: Json
      }
      settle_confirmed_order: {
        Args: {
          p_order_id: string
          p_target_method: Database["public"]["Enums"]["payment_method"]
        }
        Returns: Json
      }
      suggest_alternative_products: {
        Args: {
          p_note: string
          p_order_id: string
          p_order_item_id: string
          p_suggestions: Json
        }
        Returns: Json
      }
      suggest_alternative_products_old: {
        Args: {
          p_note?: string
          p_order_id: string
          p_order_item_id: string
          p_suggestions: Json
        }
        Returns: Json
      }
      update_user_default_location: {
        Args: { p_location_id: string }
        Returns: Json
      }
      upsert_product_with_inventory: {
        Args: {
          p_brand_id?: string
          p_category_id?: string
          p_gallery_urls?: string[]
          p_id?: string
          p_image_url?: string
          p_inventory?: Json
          p_is_active?: boolean
          p_name_en?: string
          p_name_fr?: string
          p_quantity_label?: string
          p_tax_id?: string
        }
        Returns: string
      }
      validate_membership_coupon: {
        Args: { p_coupon_code: string }
        Returns: boolean
      }
    }
    Enums: {
      alternative_request_status: "pending" | "resolved"
      gender_type: "male" | "female" | "other"
      inventory_mode: "tracked" | "in_stock" | "out_stock"
      language_type: "en" | "fr"
      membership_status: "pending_payment" | "active" | "expired" | "cancelled"
      membership_type: "none" | "regular" | "silver_prepay" | "gold_prepay"
      notification_event:
        | "new_order_for_agent"
        | "order_confirmed"
        | "alternative_accepted"
        | "order_completed"
        | "points_earned"
        | "weekly_prepay_points"
        | "prepay_joined"
        | "prepay_cancelled"
        | "prepay_end_options"
        | "alternative_suggested"
        | "order_cancelled"
        | "order_rejected"
        | "admin_announcement"
        | "referral_joined"
        | "referral_completed"
        | "alternative_rejected"
        | "order_placed"
        | "order_ready_for_pickup"
        | "order_cash_at_pickup"
        | "order_payment_success"
        | "order_out_for_delivery"
      order_status:
        | "pending"
        | "confirmed_by_agent"
        | "completed"
        | "cancelled"
        | "rejected"
        | "ready_to_pickup"
        | "payment_failed"
        | "out_for_delivery"
      fulfillment_type: "pickup" | "delivery"
      payment_method: "points" | "cash_at_pickup" | "card"
      payment_status: "initiated" | "success" | "failed" | "refunded"
      point_transaction_type:
        | "purchase_earned"
        | "weekly_bonus"
        | "referral_bonus"
        | "redeemed_for_purchase"
        | "refund"
      prepay_plan_type: "silver" | "gold"
      prepay_status: "active" | "cancelled" | "completed"
      referral_status: "pending" | "completed"
      stripe_payment_status:
        | "initiated"
        | "processing"
        | "requires_action"
        | "success"
        | "failed"
        | "canceled"
        | "refunded"
      user_role: "customer" | "agent" | "admin"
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
      alternative_request_status: ["pending", "resolved"],
      gender_type: ["male", "female", "other"],
      inventory_mode: ["tracked", "in_stock", "out_stock"],
      language_type: ["en", "fr"],
      membership_status: ["pending_payment", "active", "expired", "cancelled"],
      membership_type: ["none", "regular", "silver_prepay", "gold_prepay"],
      notification_event: [
        "new_order_for_agent",
        "order_confirmed",
        "alternative_accepted",
        "order_completed",
        "points_earned",
        "weekly_prepay_points",
        "prepay_joined",
        "prepay_cancelled",
        "prepay_end_options",
        "alternative_suggested",
        "order_cancelled",
        "order_rejected",
        "admin_announcement",
        "referral_joined",
        "referral_completed",
        "alternative_rejected",
        "order_placed",
        "order_ready_for_pickup",
        "order_cash_at_pickup",
        "order_payment_success",
        "order_out_for_delivery",
      ],
      order_status: [
        "pending",
        "confirmed_by_agent",
        "completed",
        "cancelled",
        "rejected",
        "ready_to_pickup",
        "payment_failed",
        "out_for_delivery",
      ],
      fulfillment_type: ["pickup", "delivery"],
      payment_method: ["points", "cash_at_pickup", "card"],
      payment_status: ["initiated", "success", "failed", "refunded"],
      point_transaction_type: [
        "purchase_earned",
        "weekly_bonus",
        "referral_bonus",
        "redeemed_for_purchase",
        "refund",
      ],
      prepay_plan_type: ["silver", "gold"],
      prepay_status: ["active", "cancelled", "completed"],
      referral_status: ["pending", "completed"],
      stripe_payment_status: [
        "initiated",
        "processing",
        "requires_action",
        "success",
        "failed",
        "canceled",
        "refunded",
      ],
      user_role: ["customer", "agent", "admin"],
    },
  },
} as const
