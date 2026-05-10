import { supabase } from './supabase';

export interface Review {
  review_id: string;
  service_id: string;
  sme_uid: string;
  rating: number;
  body: string;
  created_at: string;
  sme_profile?: {
    company_name: string;
    full_name: string;
  };
}

export interface Comment {
  comment_id: string;
  review_id: string;
  author_uid: string;
  parent_id: string | null;
  body: string;
  created_at: string;
  deleted_at: string | null;
  author_profile?: {
    name: string;
    role: string;
  };
}

export async function fetchServiceReviews(serviceId: string) {
  // Fetch reviews with SME details
  const { data: reviews, error: reviewError } = await supabase
    .from('reviews')
    .select(`
      *,
      sme_profile:users!reviews_sme_uid_fkey(
        uid,
        role,
        sme_profiles(company_name, full_name)
      )
    `)
    .eq('service_id', serviceId)
    .order('created_at', { ascending: false });

  if (reviewError) throw reviewError;

  if (!reviews || reviews.length === 0) return { reviews: [], comments: [] };

  const reviewIds = reviews.map((r: any) => r.review_id);

  // Fetch comments for these reviews
  const { data: comments, error: commentError } = await supabase
    .from('comments')
    .select('*')
    .in('review_id', reviewIds)
    .order('created_at', { ascending: true });

  if (commentError) throw commentError;

  // We need to fetch author names for comments. 
  // Author could be SME or TN. We fetch from users table, which might not have full names,
  // but we can query applications and sme_profiles.
  const authorUids = [...new Set((comments || []).map((c: any) => c.author_uid))];
  
  let authorProfiles: Record<string, {name: string, role: string}> = {};
  if (authorUids.length > 0) {
    const { data: usersData } = await supabase
      .from('users')
      .select('uid, role')
      .in('uid', authorUids);

    const { data: smeData } = await supabase.from('sme_profiles').select('uid, full_name, company_name').in('uid', authorUids);
    const { data: tnData } = await supabase.from('applications').select('uid, full_name').in('uid', authorUids);

    usersData?.forEach((u: any) => {
      let name = "Unknown User";
      if (u.role === 'sme') {
        const p = smeData?.find(s => s.uid === u.uid);
        if (p) name = p.company_name || p.full_name;
      } else {
        const p = tnData?.find(t => t.uid === u.uid);
        if (p) name = p.full_name;
      }
      authorProfiles[u.uid] = { name, role: u.role };
    });
  }

  const formattedReviews = reviews.map((r: any) => {
    let name = "SME";
    if (r.sme_profile && r.sme_profile.sme_profiles && r.sme_profile.sme_profiles.length > 0) {
      name = r.sme_profile.sme_profiles[0].company_name || r.sme_profile.sme_profiles[0].full_name;
    }
    return {
      ...r,
      sme_profile: {
        company_name: name,
        full_name: name
      }
    };
  });

  const formattedComments = (comments || []).map((c: any) => ({
    ...c,
    author_profile: authorProfiles[c.author_uid] || { name: "Unknown", role: "tn" }
  }));

  return { reviews: formattedReviews as Review[], comments: formattedComments as Comment[] };
}

export async function submitReview(serviceId: string, smeUid: string, rating: number, body: string) {
  // Upsert review (Supabase handles UNIQUE constraint via ON CONFLICT if we use upsert, but we can also just check and update)
  // Let's check first to be safe
  const { data: existing } = await supabase
    .from('reviews')
    .select('review_id')
    .eq('service_id', serviceId)
    .eq('sme_uid', smeUid)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('reviews')
      .update({ rating, body })
      .eq('review_id', existing.review_id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('reviews')
      .insert({ service_id: serviceId, sme_uid: smeUid, rating, body })
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function submitComment(reviewId: string, authorUid: string, body: string, parentId: string | null = null) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ review_id: reviewId, author_uid: authorUid, body, parent_id: parentId })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteComment(commentId: string) {
  const { error } = await supabase
    .from('comments')
    .update({ deleted_at: new Date().toISOString() })
    .eq('comment_id', commentId);
  
  if (error) throw error;
}
