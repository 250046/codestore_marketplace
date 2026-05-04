export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          parent_id: string | null
          image_url: string | null
          icon: string | null
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          parent_id?: string | null
          image_url?: string | null
          icon?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          parent_id?: string | null
          image_url?: string | null
          icon?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          category_id: string | null
          supplier_id: string | null
          name: string
          slug: string
          description: string | null
          short_description: string | null
          product_type: string
          price: number
          compare_price: number | null
          sku: string | null
          stock_quantity: number
          low_stock_threshold: number
          images: Json
          specifications: Json
          features: Json
          warranty_info: string | null
          delivery_time: string | null
          requires_installation: boolean
          is_featured: boolean
          is_active: boolean
          views_count: number
          rating_average: number
          rating_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          supplier_id?: string | null
          name: string
          slug: string
          description?: string | null
          short_description?: string | null
          product_type?: string
          price: number
          compare_price?: number | null
          sku?: string | null
          stock_quantity?: number
          low_stock_threshold?: number
          images?: Json
          specifications?: Json
          features?: Json
          warranty_info?: string | null
          delivery_time?: string | null
          requires_installation?: boolean
          is_featured?: boolean
          is_active?: boolean
          views_count?: number
          rating_average?: number
          rating_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category_id?: string | null
          supplier_id?: string | null
          name?: string
          slug?: string
          description?: string | null
          short_description?: string | null
          product_type?: string
          price?: number
          compare_price?: number | null
          sku?: string | null
          stock_quantity?: number
          low_stock_threshold?: number
          images?: Json
          specifications?: Json
          features?: Json
          warranty_info?: string | null
          delivery_time?: string | null
          requires_installation?: boolean
          is_featured?: boolean
          is_active?: boolean
          views_count?: number
          rating_average?: number
          rating_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      services: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          icon: string | null
          price: number | null
          price_type: string
          is_free: boolean
          features: Json
          delivery_time: string | null
          sort_order: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          icon?: string | null
          price?: number | null
          price_type?: string
          is_free?: boolean
          features?: Json
          delivery_time?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          icon?: string | null
          price?: number | null
          price_type?: string
          is_free?: boolean
          features?: Json
          delivery_time?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
        }
      }
      banners: {
        Row: {
          id: string
          title: string
          subtitle: string | null
          image_url: string
          link_url: string | null
          button_text: string | null
          sort_order: number
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          subtitle?: string | null
          image_url: string
          link_url?: string | null
          button_text?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          subtitle?: string | null
          image_url?: string
          link_url?: string | null
          button_text?: string | null
          sort_order?: number
          is_active?: boolean
          created_at?: string
        }
      }
    }
  }
}
