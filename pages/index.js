export default function Home() {
  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}>
      <h1>Life Guards Brigade</h1>
      <p>Share the video. Track who watched.</p>
      <a href="/login" style={{background:'#84cc16',color:'black',padding:'10px 20px',textDecoration:'none',borderRadius:'5px'}}>Member Login</a>
    </div>
  );
}
