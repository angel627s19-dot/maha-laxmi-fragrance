export interface FragranceNotes {
  top?: string;
  heart?: string;
  base?: string;
  family?: string;
  longevity?: string;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductImage {
  id: number;
  image_url: string;
  alt_text?: string | null;
  is_primary: boolean | number;
  display_order: number;
}

export interface Category {
  id: number;
  name: string;
  name_hindi: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  icon_name?: string;
  display_order: number;
  status: 'active' | 'inactive';
  product_count?: number;
}

export interface Product {
  id: number;
  category_id: number;
  category_name?: string;
  category_name_hindi?: string;
  category_slug?: string;
  slug: string;
  name: string;
  name_hindi: string;
  tagline?: string | null;
  short_description: string;
  full_description: string;
  fragrance_notes?: FragranceNotes | null;
  usage_instructions?: string | null;
  specifications?: ProductSpecification[];
  available_sizes?: string[];
  display_price: number | null;
  compare_price: number | null;
  show_price: boolean;
  is_featured: boolean;
  status: 'published' | 'draft' | 'archived';
  meta_title?: string | null;
  meta_description?: string | null;
  whatsapp_clicks: number;
  view_count: number;
  display_order: number;
  primary_image?: string;
  images?: ProductImage[];
  created_at?: string;
  updated_at?: string;
}

export interface Testimonial {
  id: number;
  customer_name: string;
  customer_city: string;
  customer_photo_url?: string | null;
  rating: number;
  review_text: string;
  product_id?: number | null;
  product_name?: string | null;
  product_slug?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  is_featured: boolean | number;
  display_order: number;
  created_at?: string;
}

export interface WhatsappSettings {
  id?: number;
  business_number: string;
  display_number: string;
  default_message: string;
  product_enquiry_template: string;
  contact_enquiry_template: string;
  floating_button_enabled: boolean | number;
  cta_buttons_enabled: boolean | number;
  show_qr_code: boolean | number;
}

export interface HomepageSection {
  id?: number;
  section_key: string;
  title: string;
  subtitle?: string | null;
  hindi_title?: string | null;
  description?: string | null;
  content?: Record<string, unknown> | null;
  image_url?: string | null;
  cta_text?: string | null;
  cta_link?: string | null;
  is_active: boolean | number;
  display_order: number;
}

export interface Banner {
  id: number;
  page_key: string;
  title: string;
  hindi_title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  image_url?: string | null;
  cta_text?: string | null;
  cta_link?: string | null;
  is_active: boolean | number;
  display_order: number;
}

export interface SiteSettingsMap {
  brand_name?: string;
  brand_name_hindi?: string;
  brand_tagline?: string;
  brand_sub_tagline?: string;
  logo_url?: string;
  favicon_url?: string;
  phone_number?: string;
  email_address?: string;
  address_line?: string;
  full_address?: string;
  business_hours?: string;
  google_maps_embed_url?: string;
  google_maps_link?: string;
  instagram_url?: string;
  facebook_url?: string;
  youtube_url?: string;
  footer_copyright?: string;
  footer_description?: string;
  global_show_prices?: string;
  seo_default_title?: string;
  seo_default_description?: string;
  seo_og_image?: string;
  auto_approve_testimonials?: string;
  [key: string]: string | undefined;
}

export interface BootstrapData {
  settings: SiteSettingsMap;
  whatsapp: WhatsappSettings;
  categories: Category[];
  homepage_sections: Record<string, HomepageSection>;
  banners: Record<string, Banner>;
}

export interface AdminUser {
  id: number;
  role_id: number;
  username: string;
  email: string;
  full_name: string;
  phone?: string | null;
  avatar_url?: string | null;
  status: 'active' | 'inactive' | 'suspended';
  last_login_at?: string | null;
  role_name: string;
  role_slug: 'super_admin' | 'admin' | 'content_manager' | string;
  permissions: string[];
  using_default_password?: boolean;
}

export interface ContactEnquiry {
  id: number;
  enquiry_code: string;
  customer_name: string;
  email?: string | null;
  phone: string;
  city?: string | null;
  subject: string;
  message: string;
  product_id?: number | null;
  product_name?: string | null;
  product_slug?: string | null;
  product_image?: string | null;
  source_page?: string | null;
  status: 'new' | 'in_progress' | 'responded' | 'closed';
  admin_notes?: string | null;
  assigned_to?: number | null;
  assigned_name?: string | null;
  created_at: string;
  updated_at?: string;
}
