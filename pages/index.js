export default function Home() {
  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',padding:'2rem',textAlign:'center'}}>
      <img src="/logo.png" alt="Life Guards Brigade" style={{width:'12rem',marginBottom:'1.5rem'}} />
      <p style={{maxWidth:'28rem',marginBottom:'2rem',fontSize:'1.125rem'}}>
        Share the video with temporary links.<br />
        Track who watched and how far they got.
      </p>
      <a href="/login" style={{background:'#84cc16',color:'black',padding:'12px 40px',textDecoration:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.125rem',marginBottom:'1rem'}}>
        Member Login
      </a>
      <a href="/signup" style={{background:'transparent',color:'#84cc16',padding:'12px 40px',textDecoration:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.125rem',border:'2px solid #84cc16'}}>
        Create Account
      </a>
      <p style={{marginTop:'2rem',fontSize:'0.875rem',color:'#84cc16'}}>lifeguardsbrigade.com / your-name</p>
    </div>
  );
}
