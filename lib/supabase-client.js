import { createClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://placeholder.supabase.co';
const FALLBACK_KEY = 'placeholder-anon-key';

export function createAppClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_KEY
  );
}

export function viewerReferredBy(viewer) {
  return viewer?.Referred_by || viewer?.['Referred by'] || viewer?.ref || '';
}

export function viewerStartedAt(viewer) {
  return viewer?.Started_At || viewer?.started_at || null;
}

export function viewerFinishedAt(viewer) {
  return viewer?.Finished_At || viewer?.Completed_At || viewer?.completed_at || null;
}

export function viewerDisplayName(viewer) {
  return viewer?.Name || viewer?.name || '';
}
