import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [tempLink, setTempLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) window.location.href = '/login';
      else setUser(data.user);
    });
  }, []);

  const baseLink = user ? `lifeguardsbrigade.com/watch/${user.email.split('@')[0]}` : '';

  const generateTempLink = () => {
    const token = Math.random().toString(36).substring(2, 8);
    setTempLink(`${window.location.origin}/watch?ref=${user?.email?.split('@')[0]}&token=${token}`);
    setCopied(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(tempLink);
    setCopied(true);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword
    });
    if (signInError) {
      setPasswordMessage('Current password is incorrect');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setPasswordMessage(error.message);
    else {
      setPasswordMessage('Password updated!');
      setNewPassword('');
      setCurrentPassword('');
    }
  };

  if (!user) return <div style={{background:'black',minHeight:'100vh'}} />;

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex'}}>
      <div style={{width:'80px',borderRight:'1px solid #222',display:'flex',flexDirection:'column',alignItems:'center',paddingTop:'2rem',gap:'2rem'}}>
        <img src="/logo.png" alt="Logo" style={{width:'50px'}} />
        <div style={{fontSize:'1.5rem',color:'#84cc16',cursor:'pointer'}}>⌂</div>
        <div style={{fontSize:'1.5rem',color:'#84cc16',cursor:'pointer'}}>🔍</div>
        <div style={{fontSize:'1.5rem',color:'#84cc16',cursor:'pointer'}}>⤴</div>
        <div onClick={() => setShowPassword(!showPassword)} style={{fontSize:'1.5rem',color:'#84cc16',cursor:'pointer'}} title="Change Password">⚙</div>
      </div>

      <div style={{flex:1,padding:'2rem 3rem'}}>
        <h1 style={{fontSize:'3rem',color:'#84cc16',marginBottom:'2rem',fontWeight:'700'}}>Your Dashboard</h1>

        <div style={{background:'#111',borderRadius:'16px',padding:'1.5rem',marginBottom:'1.5rem',maxWidth:'700px'}}>
          <h2 style={{marginBottom:'0.5rem'}}>Permanent base link</h2>
          <p style={{fontSize:'1.25rem',marginBottom:'1.5rem'}}>{baseLink}</p>
          <button onClick={generateTempLink} style={{background:'#84cc16',color:'black',width:'100%',padding:'14px',border:'none',borderRadius:'10px',fontSize:'1.1rem',fontWeight:'600',cursor:'pointer'}}>
            Create 48-hour share link
          </button>
          {tempLink && (
            <div style={{marginTop:'1rem'}}>
              <p style={{color:'#84cc16',wordBreak:'break-all',marginBottom:'0.75rem'}}>{tempLink}</p>
              <button onClick={copyLink} style={{background:'#222',color:'white',padding:'8px 16px',border:'1px solid #84cc16',borderRadius:'6px',cursor:'pointer'}}>
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          )}
        </div>

        <div style={{background:'#111',borderRadius:'16px',padding:'1.5rem',maxWidth:'700px',marginBottom:'1.5rem'}}>
          <h2 style={{marginBottom:'0.5rem'}}>Your viewers</h2>
          <p style={{color:'#888'}}>No active viewers yet. Share your link to start tracking.</p>
        </div>

        {showPassword && (
          <div style={{background:'#111',borderRadius:'16px',padding:'1.5rem',maxWidth:'400px'}}>
            <h3 style={{marginBottom:'1rem'}}>Change Password</h3>
            <form onSubmit={changePassword} style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
              <input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                style={{padding:'10px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
                required
              />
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
        )}
      </div>
    </div>
  );
}
