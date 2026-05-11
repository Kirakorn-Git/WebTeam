import { adminSupabase } from './adminAuth';

export interface Conversation {
  conversation_id: string;
  tn_uid: string;
  sme_uid: string;
  service_id: string;
  created_at: string;
  last_message_at: string;
  other_user?: {
    uid: string;
    name: string;
    role: string;
  };
  last_message?: Message;
  service?: {
    title: string;
  };
}

export interface Message {
  message_id: string;
  conversation_id: string;
  sender_uid: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export async function fetchConversations(currentUserUid: string, role: string) {
  const { data: convs, error } = await adminSupabase
    .from('conversations')
    .select(`
      *,
      service:services(title)
    `)
    .or(`tn_uid.eq.${currentUserUid},sme_uid.eq.${currentUserUid}`)
    .order('last_message_at', { ascending: false });

  if (error) throw error;
  if (!convs || convs.length === 0) return [];

  // Fetch other users' profiles
  const otherUids = convs.map((c: any) => (role === 'SME' || role === 'MENTOR') ? c.tn_uid : c.sme_uid);
  
  const { data: smeData } = await adminSupabase.from('sme_profiles').select('uid, company_name, full_name').in('uid', otherUids);
  const { data: tnData } = await adminSupabase.from('applications').select('uid, full_name').in('uid', otherUids);
  
  // Fetch last messages
  const convIds = convs.map((c: any) => c.conversation_id);

  const { data: messages } = await adminSupabase
    .from('messages')
    .select('*')
    .in('conversation_id', convIds)
    .order('created_at', { ascending: false });

  return convs.map((c: any) => {
    const otherUserUid = (role === 'SME' || role === 'MENTOR') ? c.tn_uid : c.sme_uid;
    const smeProfile = smeData?.find(s => s.uid === otherUserUid);
    const tnProfile = tnData?.find(t => t.uid === otherUserUid);
    
    return {
      ...c,
      other_user: {
        uid: otherUserUid,
        name: smeProfile ? (smeProfile.company_name || smeProfile.full_name) : (tnProfile?.full_name || 'User'),
        role: smeProfile ? 'SME' : 'TN'
      },
      last_message: messages?.find(m => m.conversation_id === c.conversation_id)
    };
  });
}

export async function fetchMessages(conversationId: string) {
  const { data, error } = await adminSupabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function sendMessage(conversationId: string, senderUid: string, content: string) {
  const { data, error } = await adminSupabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_uid: senderUid,
      content
    })
    .select()
    .single();

  if (error) throw error;

  // Update last_message_at in conversation
  await adminSupabase
    .from('conversations')
    .update({ last_message_at: new Date().toISOString() })
    .eq('conversation_id', conversationId);

  return data;
}

export async function markMessagesAsRead(conversationId: string, currentUserUid: string) {
  await adminSupabase
    .from('messages')
    .update({ is_read: true })
    .eq('conversation_id', conversationId)
    .neq('sender_uid', currentUserUid)
    .eq('is_read', false);
}

export async function getOrCreateConversation(smeUid: string, tnUid: string, serviceId: string) {
  const { data: existing, error: searchError } = await adminSupabase
    .from('conversations')
    .select('conversation_id')
    .eq('sme_uid', smeUid)
    .eq('tn_uid', tnUid)
    .eq('service_id', serviceId)
    .maybeSingle();

  if (searchError) throw searchError;
  if (existing) return existing.conversation_id;

  const { data: newConv, error: insertError } = await adminSupabase
    .from('conversations')
    .insert({
      sme_uid: smeUid,
      tn_uid: tnUid,
      service_id: serviceId,
      last_message_at: new Date().toISOString()
    })
    .select('conversation_id')
    .single();

  if (insertError) throw insertError;
  return newConv.conversation_id;
}

export async function getUnreadCount(currentUserUid: string) {
  // First get all conversations for this user
  const { data: convs } = await adminSupabase
    .from('conversations')
    .select('conversation_id')
    .or(`tn_uid.eq.${currentUserUid},sme_uid.eq.${currentUserUid}`);

  if (!convs || convs.length === 0) return 0;

  const convIds = convs.map(c => c.conversation_id);

  const { count, error } = await adminSupabase
    .from('messages')
    .select('*', { count: 'exact', head: true })
    .eq('is_read', false)
    .neq('sender_uid', currentUserUid)
    .in('conversation_id', convIds);

  if (error) return 0;
  return count || 0;
}
