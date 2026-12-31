import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { subject, message, ref } = req.body;

  // Look up the member's email from the ref
  let memberEmail = null;
  if (ref) {
    const { data } = await supabase
      .from('members')
      .select('email')
      .ilike('email', `${ref}%`)
      .maybeSingle();
    if (data) memberEmail = data.email;
  }

  const recipients = ['lascayoung@gmail.com'];
  if (memberEmail && memberEmail !== 'lascayoung@gmail.com') {
    recipients.push(memberEmail);
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: 'LifeGuards <onboarding@resend.dev>',
        to: recipients,
        subject,
        text: message
      })
    });

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
