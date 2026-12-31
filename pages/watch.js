import { useState, useRef, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Watch() {
  const [name, setName] = useState('');
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [viewerId, setViewerId] = useState(null);
  const videoRef = useRef(null);

  const videoUrl = 'https://tnhgrbernltwuvbuqycj.supabase.co/storage/v1/object/public/Videos/main-video%20copy.mp4';

  const ref = typeof window !== 'undefined' 
    ? new URLSearchParams(window.location.search).get('ref') || '' 
    : '';

  const sendEmail = async (subject, message) => {
    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message, ref })
      });
    } catch (e) {
      console.error('Email failed', e);
    }
  };

  const handleStart = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const { data } = await supabase
      .from('Viewers')
      .insert({ Name: name.trim(), 'Referred by': ref, Started_At: new Date().toISOString() })
      .select()
      .single();

    if (data) setViewerId(data.id);
    setStarted(true);

    sendEmail(
      `${name} started watching`,
      `${name} just started watching the video (shared by ${ref}).`
    );
  };

  const handleEnded = async () => {
    setCompleted(true);
    if (document.fullscreenElement) document.exitFullscreen();

    if (viewerId) {
      await supabase
        .from('Viewers')
        .update({ Completed_At: new Date().toISOString(), Progress: 100 })
        .eq('id', viewerId);
    }

    sendEmail(
      `${name} finished watching`,
      `${name} just finished watching the video (shared by ${ref}).`
    );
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
        <p style={{color:'#3b82f6',fontSize:'1.1rem',marginBottom:'1.5rem'}}>Enter your name so we know you received it</p>
        <form onSubmit={handleStart} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="text"
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{padding:'14px',borderRadius:'8px',border:'2px solid #3b82f6',background:'black',color:'white',fontSize:'1rem',textAlign:'center'}}
            required
          />
          <button type="submit" style={{background:'#3b82f6',color:'white',padding:'14px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer'}}>
            Watch Now
          </button>
        </form>
      </div>
    );
  }

  if (completed) {
    return (
      <div style={{background:'black',color:'#3b82f6',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h2 style={{fontSize:'2rem',marginBottom:'1.5rem'}}>Thanks for watching!</h2>
        <p style={{fontSize:'1.3rem',maxWidth:'500px',lineHeight:'1.5'}}>
          Reach out to whoever referred you and get your FAQ's link of questions and try it out for yourself!<br />
          You won't regret it!
        </p>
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
