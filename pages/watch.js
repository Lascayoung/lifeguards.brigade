import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Watch() {
  const router = useRouter();
  const { ref, token } = router.query;
  const [name, setName] = useState('');
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const videoRef = useRef(null);

  const videoUrl = 'https://tnhgrbernltwuvbuqycj.supabase.co/storage/v1/object/public/Videos/main-video%20copy.mp4';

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

  if (!started) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h1 style={{fontSize:'1.75rem',marginBottom:'0.5rem',fontWeight:'500'}}>Answering the one question everyone asks.</h1>
        <p style={{color:'#4da6ff',fontSize:'1.1rem',marginBottom:'1.5rem'}}>Enter your name so {ref || 'we'} know you received it</p>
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
    const referrerName = ref ? ref.charAt(0).toUpperCase() + ref.slice(1) : 'your referrer';
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',padding:'2.5rem 1.5rem 4rem',textAlign:'center',lineHeight:'1.65',maxWidth:'700px',margin:'0 auto'}}>
        <h2 style={{fontSize:'1.8rem',marginBottom:'1.75rem',fontWeight:'600'}}>Thanks for watching!</h2>
        
        <p style={{marginBottom:'1.5rem',fontSize:'1.05rem',color:'#ddd'}}>What it looks like to get started…</p>
        
        <p style={{fontWeight:'600',fontSize:'1.15rem',margin:'1.5rem 0 0.75rem'}}>Investment — $139.00</p>
        <p style={{margin:'0.4rem 0'}}>LIFE Accelerator — $52.00 (buy once, own forever)</p>
        <p style={{margin:'0.4rem 0'}}>Enrollment — $24.60 (one time)</p>
        <p style={{margin:'0.4rem 0 1.5rem'}}>Royal Starfish, first month — $62.40</p>

        <p style={{fontWeight:'600',fontSize:'1.15rem',margin:'1.75rem 0 0.75rem'}}>What renews</p>
        <p style={{margin:'0.4rem 0 1.5rem'}}>Royal Starfish — $62.40/mo, or $59.28 paid by e-wallet</p>

        <p style={{margin:'1.5rem 0',fontSize:'0.98rem'}}>
          Royal Starfish Orientation Month: in your first 30 days, you get $1 back for every audio you listen to — up to $30 back.
        </p>

        <p style={{margin:'1.5rem 0',fontSize:'0.98rem'}}>
          30-day refund policy on your initial registration and all Starfish subscription products — not just your first 30 days; that's on any 30 days.
        </p>

        <p style={{margin:'1.5rem 0'}}>
          Before you pay anything, you can read the full{' '}
          <a href="/ids.pdf" target="_blank" rel="noopener noreferrer" style={{color:'#4da6ff',textDecoration:'underline'}}>
            Income Disclosure Statement
          </a>
          .
        </p>

        <p style={{margin:'2rem 0 1.25rem',fontWeight:'600',fontSize:'1.2rem'}}>OR</p>

        <p style={{fontWeight:'600',fontSize:'1.1rem',marginBottom:'0.5rem'}}>Basic Starfish — $60/year</p>
        <p style={{margin:'0.4rem 0'}}>Additional $5 back on first $100 spent each month on the platform</p>
        <p style={{margin:'0.4rem 0 1.75rem'}}>$5 back/month for 12 months = $60 in additional cash back making it FREE just by using it!</p>

        <p style={{margin:'2rem 0 0.75rem',fontSize:'1.05rem'}}>
          Reach out to {referrerName} to enroll and come meet our amazing community!
        </p>

        <p style={{margin:'1.75rem 0 1.25rem',fontWeight:'600',fontSize:'1.2rem'}}>OR</p>

        <p style={{marginBottom:'1rem',fontSize:'1.05rem'}}>
          get with {referrerName} for the FAQ's most frequently asked questions link and meet with the leaders to learn what we are all about!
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
