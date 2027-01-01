import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Watch() {
  const router = useRouter();
  const { ref, token, sentby } = router.query;
  const [name, setName] = useState('');
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const videoRef = useRef(null);

  const videoUrl = 'https://tnhgrbernltwuvbuqycj.supabase.co/storage/v1/object/public/Videos/main-video%20copy.mp4';

  const getFirstName = (fullRef) => {
    if (!fullRef) return 'your referrer';
    if (fullRef.includes(' ')) {
      const first = fullRef.trim().split(' ')[0];
      return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
    }
    const cleaned = fullRef.replace(/[^a-zA-Z]/g, '');
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
  };

  const handleStart = (e) => {
    e.preventDefault();
    if (name.trim()) {
      setStarted(true);
      if (ref) {
        supabase.from('Viewers').insert({
          Name: name.trim(),
          Referred_by: ref,
          Token: token || null,
          Started_At: new Date().toISOString(),
          Progress: 0
        }).then(({ error }) => {
          if (error) console.error(error);
        });
      }
    }
  };

  const handleEnded = () => {
    setCompleted(true);
    if (document.fullscreenElement) document.exitFullscreen();
    if (ref && name) {
      supabase.from('Viewers')
        .update({ Progress: 100, Finished_At: new Date().toISOString() })
        .eq('Name', name.trim())
        .eq('Referred_by', ref)
        .order('Started_At', { ascending: false })
        .limit(1)
        .then(({ error }) => {
          if (error) console.error(error);
        });
    }
  };

  useEffect(() => {
    if (started && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [started]);

  useEffect(() => {
    document.body.style.background = 'black';
    document.body.style.margin = '0';
    document.documentElement.style.background = 'black';
    return () => {
      document.body.style.background = '';
      document.documentElement.style.background = '';
    };
  }, []);

  if (!started) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h1 style={{fontSize:'1.75rem',marginBottom:'0.5rem',fontWeight:'500'}}>Answering the one question everyone asks.</h1>
        <p style={{color:'#4da6ff',fontSize:'1.1rem',marginBottom:'1.5rem'}}>Enter your name so {getFirstName(ref)} knows you received it</p>
        <form onSubmit={handleStart} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="text"
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{padding:'14px',borderRadius:'8px',border:'2px solid #4da6ff',background:'black',color:'white',fontSize:'1rem',textAlign:'center'}}
            required
          />
          <button type="submit" style={{background:'#4da6ff',color:'black',padding:'14px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer'}}>
            Watch Now
          </button>
        </form>
      </div>
    );
  }

  if (completed) {
    const referrerName = sentby
      ? decodeURIComponent(sentby)
      : getFirstName(ref);

    return (
      <div style={{background:'black',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h2 style={{fontSize:'2.2rem',marginBottom:'1.5rem',fontWeight:'600',color:'#4da6ff'}}>Thanks for Watching!</h2>
        <p style={{fontSize:'1.2rem',color:'#4da6ff',maxWidth:'520px',lineHeight:'1.65',marginBottom:'2rem'}}>
          Reach out to {referrerName} for the FAQ's link and get your questions answered. Come meet the Leaders & Community at our next local event to learn more!
        </p>
        <a href="/ids.pdf" target="_blank" rel="noopener noreferrer" style={{color:'#4da6ff',textDecoration:'underline',fontSize:'1.05rem'}}>
          Income Disclosure Statement
        </a>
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
