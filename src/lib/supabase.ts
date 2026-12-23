import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://mvqnekaobsyreegkouca.supabase.co";
const SUPABASE_KEY = "sb_publishable_WuDQresEEX_duONM1RwKbg_zVYtxoV0";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Extract clean English label from legacy bilingual DB strings like "خانیوال / Khanewal".
 */
export function toEnglishLabel(value?: string | null): string {
  if (!value) return '';
  const trimmed = String(value).trim();
  if (!trimmed) return '';

  // Map known legacy urgency/status labels
  const lower = trimmed.toLowerCase();
  if (lower.includes('resolved') || lower.includes('حل شدہ') || lower.includes('مل گیا')) {
    return 'Resolved';
  }
  if (lower.includes('immediate') || lower.includes('انتہائی فوری')) {
    return 'Immediate';
  }
  if (lower.includes('needed today') || lower.includes('آج درکار')) {
    return 'Needed Today';
  }
  if (lower.includes('needed tomorrow') || lower.includes('کل درکار')) {
    return 'Needed Tomorrow';
  }

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }
  return trimmed;
}

/**
 * Case-insensitive comparison between locations that works with both legacy
 * bilingual Supabase rows ("خانیوال / Khanewal") and pure English labels ("Khanewal").
 */
export function sameLocation(a?: string | null, b?: string | null): boolean {
  const normA = toEnglishLabel(a).toLowerCase();
  const normB = toEnglishLabel(b).toLowerCase();
  return Boolean(normA) && normA === normB;
}

export function isResolvedUrgency(urgency?: string | null): boolean {
  const u = String(urgency || '').toLowerCase();
  return u.includes('resolved') || u.includes('حل شدہ') || u.includes('مل گیا');
}

export function isMissingTableError(error: any): boolean {
  if (!error) return false;
  const msg = String(error.message || '').toLowerCase();
  const code = String(error.code || '');
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

function isMissingColumnError(error: any): boolean {
  if (!error) return false;
  const msg = String(error.message || '').toLowerCase();
  const code = String(error.code || '');
  return (
    code === 'PGRST204' ||
    code === '42703' ||
    msg.includes('schema cache') ||
    msg.includes('column')
  );
}

/**
 * Normalizes an object by removing hidden unicode characters (e.g. Zero-Width Space \u200B)
 * from keys and aliasing commonly mismatched column names.
 * Never overwrites an existing valid non-null/non-empty value with a null/empty value.
 */
export function normalizeRow<T = any>(raw: any): T {
  if (!raw || typeof raw !== 'object') return raw;
  const clean: any = {};
  for (const [k, v] of Object.entries(raw)) {
    const cleanKey = k.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
    if (v !== null && v !== undefined && v !== '') {
      clean[cleanKey] = v;
    } else if (!(cleanKey in clean)) {
      clean[cleanKey] = v;
    }
  }
  // Harmonize blood group aliases
  if (!clean.blood_group && clean.bloodgroup) clean.blood_group = clean.bloodgroup;
  if (!clean.bloodgroup && clean.blood_group) clean.bloodgroup = clean.blood_group;

  // Harmonize contact/phone aliases
  if (!clean.phone && clean.contact) clean.phone = clean.contact;
  if (!clean.contact && clean.phone) clean.contact = clean.phone;

  // Harmonize units aliases
  if (!clean.units_needed && clean.units) clean.units_needed = clean.units;

  return clean as T;
}

/**
 * Checks if a row represents a guide video rather than a genuine patient blood appeal.
 * Keeps legacy Urdu/English markers so old database rows are never shown as blood appeals.
 */
export function isGuideVideoRow(raw: any): boolean {
  if (!raw) return false;
  const r = normalizeRow(raw);
  const urg = String(r.urgency || '').toLowerCase();
  const bg = String(r.blood_group || r.bloodgroup || '').toLowerCase();
  const city = String(r.city || '').toLowerCase();
  const hosp = String(r.hospital || '').toLowerCase();
  const name = String(r.patient_name || '').toLowerCase();

  return (
    urg.includes('admin_video') ||
    urg.includes('video') ||
    urg.includes('ویڈیو') ||
    urg.includes('رہنمائی') ||
    urg.includes('گائیڈ') ||
    urg.includes('guide') ||
    bg.includes('ویڈیو') ||
    bg.includes('video') ||
    bg.includes('vid_guide') ||
    city.includes('معلوماتی گائیڈ') ||
    city.includes('گائیڈ') ||
    city.includes('guide') ||
    hosp.includes('گائیڈ') ||
    hosp.includes('video') ||
    hosp.includes('youtube') ||
    hosp.includes('youtu.be') ||
    name.includes('ویڈیو گائیڈ') ||
    name.includes('deleted_guide_video') ||
    name.includes('prevention and treatment') ||
    name.includes('dengue fever') ||
    name.includes('video') ||
    name.includes('اینیمیشن')
  );
}

/**
 * Permanently delete a record from requests table in Supabase
 */
export async function deleteRequestPermanently(requestId: string | number) {
  try {
    const res = await supabase.from('requests').delete().eq('id', requestId);
    return res;
  } catch (err) {
    console.error("Error deleting request permanently:", err);
    return { error: err };
  }
}

/**
 * Resilient request insertion supporting units_needed and legacy zero-width space columns.
 */
export async function insertRequestSafe(payload: {
  patient_name: string;
  blood_group: string;
  province: string;
  city: string;
  hospital: string;
  contact: string;
  urgency: string;
  units_needed?: string;
}) {
  const corePayload = {
    patient_name: payload.patient_name,
    blood_group: payload.blood_group,
    province: payload.province,
    city: payload.city,
    hospital: payload.hospital,
    contact: payload.contact,
    urgency: payload.urgency,
  };

  // 1. Try inserting with units_needed if provided
  let res = payload.units_needed
    ? await supabase.from('requests').insert([{ ...corePayload, units_needed: payload.units_needed }]).select()
    : await supabase.from('requests').insert([corePayload]).select();

  // 2. Retry without units_needed if column hasn't been added via supabase_setup.sql yet
  if (res.error && payload.units_needed && isMissingColumnError(res.error)) {
    res = await supabase.from('requests').insert([corePayload]).select();
  }

  // 3. Fallback for legacy schemas with zero-width space column prefixes
  if (res.error && isMissingColumnError(res.error)) {
    const zwspPayload: Record<string, any> = {};
    for (const [k, v] of Object.entries(corePayload)) {
      zwspPayload['\u200b' + k] = v;
    }
    res = await supabase.from('requests').insert([zwspPayload]).select();
  }

  if (res.data) {
    res.data = res.data.map(normalizeRow);
  }
  return res;
}

/**
 * Mark a request as resolved so it leaves active appeals AND stays in Supabase
 * for cross-device Resolved History.
 */
export async function resolveRequestSafe(requestId: string | number) {
  try {
    const updateRes = await supabase
      .from('requests')
      .update({ urgency: 'Resolved' })
      .eq('id', requestId)
      .select();

    if (!updateRes.error) {
      return { success: true, mode: 'updated' as const, updateRes };
    }

    // Fallback: delete if update policy is restricted
    const deleteRes = await supabase
      .from('requests')
      .delete()
      .eq('id', requestId);

    return { success: !deleteRes.error, mode: 'deleted' as const, updateRes, deleteRes };
  } catch (err) {
    console.error("Error resolving request:", err);
    return { success: false, error: err };
  }
}

/**
 * Resilient donor insertion that saves extended profile fields (tehsil, area,
 * hospital_near, photo_url) when columns exist, and cleanly falls back to the
 * 5 core columns before supabase_setup.sql is run.
 */
export async function insertDonorSafe(payload: {
  name: string;
  blood_group?: string;
  bloodgroup?: string;
  province: string;
  city: string;
  phone: string;
  tehsil?: string | null;
  area?: string | null;
  hospital_near?: string | null;
  photo_url?: string | null;
}) {
  const bg = payload.bloodgroup || payload.blood_group || 'O+';
  const cleanPhone = payload.phone.trim();
  const cleanName = payload.name.trim();

  const corePayload = {
    name: cleanName,
    bloodgroup: bg,
    province: payload.province,
    city: payload.city,
    phone: cleanPhone,
  };

  const extendedPayload: Record<string, any> = { ...corePayload };
  if (payload.tehsil) extendedPayload.tehsil = payload.tehsil;
  if (payload.area) extendedPayload.area = payload.area;
  if (payload.hospital_near) extendedPayload.hospital_near = payload.hospital_near;
  if (payload.photo_url) extendedPayload.photo_url = payload.photo_url;

  const hasExtras = Object.keys(extendedPayload).length > Object.keys(corePayload).length;

  // 1. Try full extended payload first
  let res = await supabase.from('donors').insert([extendedPayload]).select();

  // 2. Fallback to core 5 columns if optional columns aren't in DB yet
  if (res.error && hasExtras && isMissingColumnError(res.error)) {
    res = await supabase.from('donors').insert([corePayload]).select();
  }

  // 3. Fallback if the database uses blood_group instead of bloodgroup
  if (res.error && isMissingColumnError(res.error)) {
    res = await supabase.from('donors').insert([{
      name: cleanName,
      blood_group: bg,
      province: payload.province,
      city: payload.city,
      phone: cleanPhone,
    }]).select();
  }

  if (res.data) {
    res.data = res.data.map(normalizeRow);
  }
  return res;
}

/**
 * Fetch global community poll vote counts from Supabase.
 * Returns null if the community_poll_votes table hasn't been created yet.
 */
export async function fetchPollCounts(): Promise<Record<string, number> | null> {
  try {
    const { data, error } = await supabase
      .from('community_poll_votes')
      .select('option_id, votes');

    if (error) {
      if (isMissingTableError(error)) return null;
      return null;
    }

    const counts: Record<string, number> = {};
    (data || []).forEach((row: any) => {
      if (row.option_id) {
        counts[String(row.option_id)] = Number(row.votes) || 0;
      }
    });
    return counts;
  } catch {
    return null;
  }
}

/**
 * Record a community poll vote in Supabase (prefers atomic RPC, falls back to update/upsert).
 */
export async function submitPollVote(optionId: string): Promise<{ synced: boolean; votes?: number }> {
  try {
    const rpcRes = await supabase.rpc('increment_poll_vote', { opt_id: optionId });
    if (!rpcRes.error && rpcRes.data !== null && rpcRes.data !== undefined) {
      return { synced: true, votes: Number(rpcRes.data) };
    }

    // Fallback: direct read + upsert if RPC isn't available
    const existing = await supabase
      .from('community_poll_votes')
      .select('votes')
      .eq('option_id', optionId)
      .maybeSingle();

    if (existing.error) {
      return { synced: false };
    }

    const nextVotes = (Number(existing.data?.votes) || 0) + 1;
    const upsertRes = await supabase
      .from('community_poll_votes')
      .upsert({ option_id: optionId, votes: nextVotes, updated_at: new Date().toISOString() });

    if (upsertRes.error) return { synced: false };
    return { synced: true, votes: nextVotes };
  } catch {
    return { synced: false };
  }
}
