export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { subject, message } = req.body;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: 'LifeGuards <onboarding@resend.dev>',
        to: 'lascayoung@gmail.com',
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
