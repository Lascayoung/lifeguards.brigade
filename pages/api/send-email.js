import { createClient } from '@supabase/supabase-js';

const ADMIN_EMAIL = 'lascayoung@gmail.com';
const DEFAULT_FROM = 'LifeGuards <onboarding@resend.dev>';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !(serviceKey || anonKey)) return null;
  return createClient(url, serviceKey || anonKey);
}

function firstName(value) {
  return String(value || '')
    .trim()
    .split(/\s+/)[0] || 'Someone';
}

function formatWhen(date = new Date()) {
  return date.toLocaleString('en-US', {
    timeZone: 'America/Denver',
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

async function findMemberEmail(supabase, ref) {
  if (!supabase || !ref) return null;
  const cleaned = String(ref).trim();
  if (!cleaned) return null;

  const { data: slugMatches } = await supabase
    .from('members')
    .select('email, slug')
    .ilike('slug', cleaned)
    .limit(1);
  if (slugMatches?.[0]?.email) return slugMatches[0].email;

  const { data: emailMatches } = await supabase
    .from('members')
    .select('email')
    .ilike('email', `${cleaned}%`)
    .limit(10);

  const exactPrefix = (emailMatches || []).find((member) => {
    const prefix = String(member.email || '').split('@')[0].toLowerCase();
    return prefix === cleaned.toLowerCase();
  });
  return exactPrefix?.email || emailMatches?.[0]?.email || null;
}

async function sendResendEmail({ to, subject, text }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || DEFAULT_FROM,
      to: [to],
      subject,
      text
    })
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const body = req.body || {};
  const event = body.event;
  const ref = typeof body.ref === 'string' ? body.ref.trim() : '';
  const viewerName = firstName(body.name);

  let subject = body.subject;
  let message = body.message;

  if (event === 'started' || event === 'finished') {
    if (!ref || !String(body.name || '').trim()) {
      return res.status(400).json({ error: 'name and ref are required' });
    }
    const when = formatWhen();
    if (event === 'started') {
      subject = `${viewerName} started watching`;
      message = `${viewerName} started watching the video at ${when} (Mountain Time). Shared by ${ref}.`;
    } else {
      subject = `${viewerName} finished watching`;
      message = `${viewerName} finished watching the video at ${when} (Mountain Time). Shared by ${ref}.`;
    }
  }

  if (!subject || !message) {
    return res.status(400).json({ error: 'subject and message are required' });
  }

  if (!process.env.RESEND_API_KEY) {
    return res.status(500).json({ error: 'RESEND_API_KEY is not configured' });
  }

  const supabase = getSupabase();
  const memberEmail = await findMemberEmail(supabase, ref);

  const recipients = [ADMIN_EMAIL];
  if (memberEmail && memberEmail.toLowerCase() !== ADMIN_EMAIL) {
    recipients.push(memberEmail);
  }

  const results = [];
  for (const recipient of recipients) {
    try {
      const result = await sendResendEmail({ to: recipient, subject, text: message });
      results.push({ to: recipient, ...result });
    } catch (error) {
      results.push({ to: recipient, ok: false, status: 500, data: { error: error.message } });
    }
  }

  const anySent = results.some((result) => result.ok);
  const failed = results.filter((result) => !result.ok);
  if (failed.length) {
    console.error('Watch email send failed', failed.map((result) => ({
      status: result.status,
      error: result.data
    })));
  }
  return res.status(anySent ? 200 : 502).json({
    ok: anySent,
    sentCount: results.filter((result) => result.ok).length,
    failedCount: failed.length
  });
}
