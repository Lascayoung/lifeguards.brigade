import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { createAppClient } from '../lib/supabase-client';

const supabase = createAppClient();

export default function Watch() {
  const router = useRouter();
  const { ref, token, sentby } = router.query;
  const [name, setName] = useState('');
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const videoRef = useRef(null);
  const viewerIdRef = useRef(null);
  const startLockRef = useRef(false);
  const finishLockRef = useRef(false);
  const startEmailSentRef = useRef(false);
  const finishEmailSentRef = useRef(false);

  const videoUrl = 'https://tnhgrbernltwuvbuqycj.supabase.co/storage/v1/object/public/Videos/main-video%20copy.mp4';

  const sessionKey = (event) => {
    const viewer = name.trim().toLowerCase();
    return `lgb-watch-${event}:${ref || ''}:${token || ''}:${viewer}`;
  };

  const alreadyNotified = (event) => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(sessionKey(event)) === '1';
    } catch {
      return false;
    }
  };

  const markNotified = (event) => {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(sessionKey(event), '1');
    } catch {
      // Ignore storage failures; in-memory refs still prevent duplicates.
    }
  };

  const sendWatchEmail = async (event) => {
    if (!ref || !name.trim()) return;
    if (event === 'started' && startEmailSentRef.current) return;
    if (event === 'finished' && finishEmailSentRef.current) return;
    if (alreadyNotified(event)) return;

    if (event === 'started') startEmailSentRef.current = true;
    if (event === 'finished') finishEmailSentRef.current = true;
    markNotified(event);

    try {
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event,
          name: name.trim(),
          ref
        })
      });
    } catch (error) {
      console.error('Email failed', error);
    }
  };

  const insertViewer = async () => {
    const startedAt = new Date().toISOString();
    const currentRow = {
      Name: name.trim(),
      Referred_by: ref,
      Token: token || null,
      Started_At: startedAt,
      Progress: 0
    };
    const liveRow = {
      Name: name.trim(),
      'Referred by': ref,
      Started_At: startedAt,
      Progress: 0
    };

    let { error } = await supabase.from('Viewers').insert(liveRow);
    if (error) {
      ({ error } = await supabase.from('Viewers').insert(currentRow));
    }
    if (error) {
      console.error(error);
      return;
    }

    const { data } = await supabase
      .from('Viewers')
      .select('id')
      .eq('Name', name.trim())
      .order('Started_At', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data?.id) viewerIdRef.current = data.id;
  };

  const updateViewerFinished = async () => {
    const finishedAt = new Date().toISOString();
    const applyUpdate = (fields, referredColumn) => {
      let query = supabase.from('Viewers').update(fields);
      if (viewerIdRef.current) return query.eq('id', viewerIdRef.current);
      return query
        .eq('Name', name.trim())
        .eq(referredColumn, ref)
        .order('Started_At', { ascending: false })
        .limit(1);
    };

    let { error } = await applyUpdate({ Progress: 100, Completed_At: finishedAt }, 'Referred by');
    if (error) {
      ({ error } = await applyUpdate({ Progress: 100, Finished_At: finishedAt }, 'Referred_by'));
    }
    if (error) console.error(error);
  };

  const handleStart = async (e) => {
    e.preventDefault();
    if (!name.trim() || startLockRef.current) return;
    startLockRef.current = true;
    setStarted(true);

    if (ref) {
      await insertViewer();
      await sendWatchEmail('started');
    }
  };

  const handleEnded = async () => {
    if (finishLockRef.current) return;
    finishLockRef.current = true;
    setCompleted(true);
    if (document.fullscreenElement) document.exitFullscreen();

    if (ref && name.trim()) {
      await updateViewerFinished();
      await sendWatchEmail('finished');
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
  }, []);

  const referrerName = sentby
    ? decodeURIComponent(sentby)
    : 'your referrer';

  if (!started) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <h1 style={{fontSize:'1.75rem',marginBottom:'0.5rem',fontWeight:'500'}}>Answering the one question everyone asks.</h1>
        <p style={{color:'#4da6ff',fontSize:'1.1rem',marginBottom:'1.5rem'}}>
          Enter your name so {referrerName} knows you received it
        </p>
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
