export default function Home() {
  return (
    <main style={{ background: 'black', color: 'white', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center' }}>
      <img 
        src="/logo.png" 
        alt="Life Guards Brigade" 
        style={{ width: '12rem', maxWidth: '100%', marginBottom: '1.5rem' }} 
      />
      <p style={{ maxWidth: '28rem', marginBottom: '2rem', fontSize: '1.125rem' }}>
        Share the video with temporary links.<br />
        Track who watched and how far they got.
      </p>
      <a
        href="/login"
        style={{ background: '#84cc16', color: 'black', padding: '0.75rem 2.5rem', borderRadius: '0.5rem', fontWeight: '600', textDecoration: 'none', fontSize: '1.125rem' }}
      >
        Member Login 
      </a>
      <p style={{ marginTop: '2rem', fontSize: '0.875rem', color: '#84cc16' }}>lifeguardsbrigade.com / your-name</p>
    </main>
  );
}
