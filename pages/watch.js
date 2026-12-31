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

  const referrerName = ref ? ref.charAt(0).toUpperCase() + ref.slice(1) : 'your referrer';

  const handleStart = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const { data } = await supabase
      .from('Viewers')
      .insert({ name: name.trim(), ref, Started_At: new Date().toISOString() })
      .select()
      .single();

    if (data) setViewerId(data.id);
    setStarted(true);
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
  };

  useEffect(() => {
    if (started && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [started]);

  if (!started) {
    return (
      <div style={{background:'#0a0a14',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h1 style={{fontSize:'1.75rem',marginBottom:'0.5rem',fontWeight:'500'}}>Answering the one question everyone asks.</h1>
        <p style={{color:'#3b82f6',fontSize:'1.1rem',marginBottom:'1.5rem'}}>Enter your name so we know you received it</p>
        <form onSubmit={handleStart} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="text"
            placeholder="Your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{padding:'14px',borderRadius:'8px',border:'2px solid #3b82f6',background:'#0a0a14',color:'white',fontSize:'1rem',textAlign:'center'}}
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
      <div style={{background:'#0a0a14',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem 1.5rem',textAlign:'center'}}>
        <div style={{maxWidth:'640px',width:'100%',lineHeight:'1.6'}}>
          <h2 style={{fontSize:'1.6rem',marginBottom:'1.5rem',fontWeight:'600'}}>Thanks for watching!</h2>

          <p style={{marginBottom:'1.25rem',fontSize:'1.05rem'}}>
            If you have a bigger picture for your family's future than what you can attain with the tools you have now, then this could be your 1 chance to change the trajectory of your family's future forever!
          </p>
          <p style={{marginBottom:'1.5rem',fontSize:'1.05rem'}}>
            You don't build the life you have always wanted on cash back. You build it by owning assets that pay ongoing income. This business can be one of the most valuable assets a person ever owns.
          </p>

          <p style={{fontWeight:'600',marginBottom:'1.25rem',fontSize:'1.1rem'}}>Consider your options...</p>

          <div style={{display:'flex',justifyContent:'space-between',gap:'2rem',textAlign:'left',marginBottom:'1.75rem',flexWrap:'wrap'}}>
            <div style={{flex:'1',minWidth:'240px'}}>
              <p style={{fontWeight:'700',marginBottom:'0.75rem',fontSize:'1.1rem'}}>Due today — $139.00</p>
              <p style={{margin:'0.4rem 0'}}>• LIFE Accelerator — $52.00 (buy once, own forever)</p>
              <p style={{margin:'0.4rem 0'}}>• Enrollment — $24.60 (one time)</p>
              <p style={{margin:'0.4rem 0'}}>• Royal Starfish, first month — $62.40</p>
            </div>
            <div style={{flex:'1',minWidth:'240px'}}>
              <p style={{fontWeight:'700',marginBottom:'0.75rem',fontSize:'1.1rem'}}>What renews</p>
              <p style={{margin:'0.4rem 0'}}>• Royal Starfish — $62.40/mo, or $59.28 paid by e-wallet</p>
            </div>
          </div>

          <p style={{marginBottom:'1rem'}}>
            Royal Starfish Orientation Month: in your first 30 days, you get $1 back for every audio you listen to — up to $30 back.
          </p>
          <p style={{marginBottom:'1.5rem'}}>
            30-day refund policy on your initial registration and all Starfish subscription products — not just your first 30 days; that's on any 30 days.
          </p>
          <p style={{marginBottom:'1.25rem'}}>
            Before you pay anything, you can read the full Income Disclosure Statement.
          </p>

          <a
            href="https://lifeguardsbrigade.com/ids.pdf"
            target="_blank"
            rel="noopener noreferrer"
            style={{color:'#3b82f6',textDecoration:'underline',fontSize:'1.05rem',display:'inline-block',marginBottom:'1.5rem'}}
          >
            Read the full Income Disclosure Statement
          </a>

          <div style={{margin:'1.5rem 0',textAlign:'left'}}>
            <p style={{fontWeight:'600',marginBottom:'0.5rem'}}>Or enjoy the perks as a customer</p>
            <p style={{margin:'0.3rem 0'}}>Basic Starfish — $60/year</p>
            <p style={{margin:'0.3rem 0'}}>Additional $5 back on first $100 spent each month on the platform</p>
            <p style={{margin:'0.3rem 0'}}>$5 back/month for 12 months = $60 in additional cash back making it FREE just by using it!</p>
          </div>

          <p style={{margin:'1.25rem 0 0.75rem'}}>
            Reach out to <strong>{referrerName}</strong> to enroll and come meet our amazing community!
          </p>
          <p style={{marginBottom:'1.5rem'}}>
            Or get with <strong>{referrerName}</strong> for the FAQ's most frequently asked questions link and meet with the leaders to see what we are all about!
          </p>
        </div>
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
