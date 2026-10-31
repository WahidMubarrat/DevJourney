import { entryFilterSchema, entrySchema } from '@/lib/schemas';
import { supabase } from '@/lib/supabase';

const PAGE_SIZE = 20;

function toRow(payload, userId) {
  const parsed = entrySchema.parse(payload);
  return {
    user_id: userId,
    type: parsed.type,
    title: parsed.title,
    notes: parsed.notes || null,
    link: parsed.link || null,
    tags: parsed.tags,
    occurred_on: parsed.occurred_on,
    metadata: parsed.metadata,
  };
}

async function currentUserId() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Not signed in');
  return data.user.id;
}

export async function listEntries(filters = {}) {
  const parsed = entryFilterSchema.parse({ limit: PAGE_SIZE, ...filters });
  let query = supabase
    .from('entries')
    .select('*')
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(parsed.limit);

  if (parsed.type) query = query.eq('type', parsed.type);
  if (parsed.tag) query = query.contains('tags', [parsed.tag]);
  if (parsed.from) query = query.gte('occurred_on', parsed.from);
  if (parsed.to) query = query.lte('occurred_on', parsed.to);
  if (parsed.search) {
    const q = `%${parsed.search.replace(/[%_]/g, '')}%`;
    query = query.or(`title.ilike.${q},notes.ilike.${q}`);
  }
  if (parsed.cursor) query = query.lt('occurred_on', parsed.cursor);

  const { data, error } = await query;
  if (error) throw error;
  return {
    items: data || [],
    nextCursor: data?.length === parsed.limit ? data[data.length - 1].occurred_on : null,
  };
}

export async function getEntry(id) {
  const { data, error } = await supabase.from('entries').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createEntry(payload) {
  const userId = await currentUserId();
  const row = toRow(payload, userId);
  const { data, error } = await supabase.from('entries').insert(row).select('*').single();
  if (error) throw error;
  return data;
}

export async function updateEntry(id, payload) {
  const userId = await currentUserId();
  const row = toRow(payload, userId);
  delete row.user_id;
  const { data, error } = await supabase.from('entries').update(row).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
}

export async function deleteEntry(id) {
  const { error } = await supabase.from('entries').delete().eq('id', id);
  if (error) throw error;
}

export async function listAllTags() {
  const { data, error } = await supabase.rpc('list_all_tags');
  if (!error && Array.isArray(data)) return data;

  const { data: rows, error: fallbackError } = await supabase.from('entries').select('tags');
  if (fallbackError) throw fallbackError;
  return Array.from(new Set((rows || []).flatMap((row) => row.tags || []))).sort();
}
