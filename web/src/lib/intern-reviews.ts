import { supabase } from './supabase';

export interface InternReview {
  id: string;
  firstlast_name: string;
  nickname: string | null;
  university: string | null;
  position: string | null;
  review: string | null;
  feeling: string | null;
  skill: string | null;
  policie: 'อนุญาต' | 'ไม่อนุญาต';
  image: string | null;
  created_at: string;
}

export async function fetchInternReviews() {
  const { data, error } = await supabase
    .from('intern_reviews')
    .select('*')
    .eq('policie', 'อนุญาต')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching intern reviews:', error);
    throw error;
  }

  return data as InternReview[];
}
