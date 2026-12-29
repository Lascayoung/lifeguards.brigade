import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) window.location.href = '/login';
      else setUser(data.user);
    });
  }, []);

  const generateLink = () => {
    const token = Math.random().toString(36).substring(2, 10);
    const newLink = `${window.location.origin}/watch?ref=${user?.email?.split('@')[0]}&token=${token}`;
    setLink(newLink);
    setCopied(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
  };

  if (!user) return <div style={{background:'black',color:'white',minHeight:'100vh'}}>Loading...</div>;

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',padding:'2rem',textAlign:'center'}}>
      <img src="/logo.png" alt="Life Guards Brigade" style={{width:'10rem',marginBottom:'1.5rem'}} />
      <h1 style={{marginBottom:'0.5rem'}}>Dashboard</h1>
      <p style={{color:'#84cc16',marginBottom:'2rem'}}>Welcome, {user.email}</p>

      <button onClick={generateLink} style={{background:'#84cc16',color:'black',padding:'14px 32px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer'}}>
        Create Temporary Link (48 hrs)
      </button>

      {link && (
        <div style={{marginTop:'2rem',background:'#111',padding:'1.5rem',borderRadius:'12px',maxWidth:'500px',marginLeft:'auto',marginRight:'auto'}}>
          <p style={{marginBottom:'0.5rem',fontSize:'0.9rem'}}>Your temporary link:</p>
          <p style={{wordBreak:'break-all',marginBottom:'1rem',color:'#84cc16'}}>{link}</p>
          <button onClick={copyLink} style={{background:'#333',color:'white',padding:'8px 20px',border:'1px solid #84cc16',borderRadius:'6px',cursor:'pointer'}}>
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <p style={{marginTop:'1rem',fontSize:'0.8rem',color:'#888'}}>This link expires in 48 hours</p>
        </div>
      )}
    </div>
  );
}
