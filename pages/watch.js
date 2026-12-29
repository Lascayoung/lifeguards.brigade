import { useState, useRef, useEffect } from 'react';

export default function Watch() {
  const [name, setName] = useState('');
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const videoRef = useRef(null);

  const videoUrl = 'https://tnhgrbernltwuvbuqycj.supabase.co/storage/v1/object/public/Videos/main-video%20copy.mp4';

  const handleStart = (e) => {
    e.preventDefault();
    if (name.trim()) setStarted(true);
  };

  const handleEnded = () => {
    setCompleted(true);
    if (document.fullscreenElement) document.exitFullscreen();
  };

  useEffect(() => {
    if (started && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [started]);

  if (!started) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h1 style={{fontSize:'1.75rem',marginBottom:'0.5rem',fontWeight:'500'}}>Answering the one question everyone asks.</h1>
        <p style={{color:'#84cc16',fontSize:'1.1rem',marginBottom:'1.5rem'}}>Enter your name so we know you received it</p>
        <form onSubmit={handleStart} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="text"
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{padding:'14px',borderRadius:'8px',border:'2px solid #84cc16',background:'black',color:'white',fontSize:'1rem',textAlign:'center'}}
            required
          />
          <button type="submit" style={{background:'#84cc16',color:'black',padding:'14px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer'}}>
            Watch Now
          </button>
        </form>
      </div>
    );
  }

  if (completed) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h2 style={{fontSize:'1.5rem',marginBottom:'1rem'}}>Thanks for watching!</h2>
        <p>Reach out to whoever referred you and try it for yourself.</p>
        <p style={{marginTop:'1rem',color:'#888'}}>If you still have questions, see our most commonly asked questions below.</p>
      </div>
    );
  }

  return (
    <div style={{background:'black',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <video
        ref={videoRef}
        src={videoUrl}
        style={{width:'100%',maxWidth:'900px'}}
        controls
        playsInline
        onEnded={handleEnded}
        onPlay={() => {
          if (videoRef.current?.requestFullscreen) videoRef.current.requestFullscreen().catch(() => {});
        }}
      />
    </div>
  );
}
