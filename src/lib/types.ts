export interface Waitlist {
  id: string;
  slug: string;
  name: string;
  description: string;
  creator_email: string;
  launched: boolean;
  primary_color: string;
  logo_url: string | null;
  plan: "free" | "pro";
  created_at: string;
}

export interface Subscriber {
  id: string;
  waitlist_id: string;
  email: string;
  referral_code: string;
  referred_by: string | null;
  referral_count: number;
  created_at: string;
}
