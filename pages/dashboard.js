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
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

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

  const changePassword = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setPasswordMessage(error.message);
    else {
      setPasswordMessage('Password updated!');
      setNewPassword('');
    }
  };

  if (!user) return <div style={{background:'black',color:'white',minHeight:'100vh'}}>Loading...</div>;

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',padding:'2rem',textAlign:'center'}}>
      <img src="/logo.png" alt="Life Guards Brigade" style={{width:'10rem',marginBottom:'1rem'}} />
      <h1>Dashboard</h1>
      <p style={{color:'#84cc16',marginBottom:'2rem'}}>Welcome, {user.email}</p>

      <button onClick={generateLink} style={{background:'#84cc16',color:'black',padding:'14px 32px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer',marginBottom:'2rem'}}>
        Create Temporary Link (48 hrs)
      </button>

      {link && (
        <div style={{background:'#111',padding:'1.5rem',borderRadius:'12px',maxWidth:'500px',margin:'0 auto 2rem'}}>
          <p style={{marginBottom:'0.5rem'}}>Your temporary link:</p>
          <p style={{wordBreak:'break-all',color:'#84cc16',marginBottom:'1rem'}}>{link}</p>
          <button onClick={copyLink} style={{background:'#333',color:'white',padding:'8px 20px',border:'1px solid #84cc16',borderRadius:'6px',cursor:'pointer'}}>
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <p style={{marginTop:'1rem',fontSize:'0.8rem',color:'#888'}}>Expires in 48 hours</p>
        </div>
      )}

      <div style={{background:'#111',padding:'1.5rem',borderRadius:'12px',maxWidth:'400px',margin:'0 auto'}}>
        <h3 style={{marginBottom:'1rem'}}>Change Password</h3>
        <form onSubmit={changePassword} style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            style={{padding:'10px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <button type="submit" style={{background:'#84cc16',color:'black',padding:'10px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>
            Update Password
          </button>
        </form>
        {passwordMessage && <p style={{marginTop:'0.75rem',color: passwordMessage.includes('updated') ? '#84cc16' : 'red'}}>{passwordMessage}</p>}
      </div>
    </div>
  );
}
