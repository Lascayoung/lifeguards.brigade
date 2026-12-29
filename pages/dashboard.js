import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [tempLink, setTempLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) window.location.href = '/login';
      else setUser(data.user);
    });
  }, []);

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
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column'}}>
      {/* Main content */}
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        {activeTab === 'home' && (
          <div>
            <h1 style={{fontSize:'2.5rem',color:'#84cc16',marginBottom:'2rem'}}>Your Dashboard</h1>
            {!tempLink ? (
              <button onClick={generateTempLink} style={{background:'#84cc16',color:'black',padding:'16px 48px',border:'none',borderRadius:'10px',fontSize:'1.2rem',fontWeight:'600',cursor:'pointer'}}>
                Generate Link
              </button>
            ) : (
              <div>
                <button onClick={copyLink} style={{background:'#84cc16',color:'black',padding:'16px 48px',border:'none',borderRadius:'10px',fontSize:'1.2rem',fontWeight:'600',cursor:'pointer'}}>
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <p style={{marginTop:'1.5rem',fontSize:'0.9rem',color:'#888'}}>Link expires 48 hrs after generated</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'tracking' && (
          <div>
            <h1 style={{fontSize:'2.5rem',color:'#84cc16',marginBottom:'1rem'}}>Tracking</h1>
            <p style={{color:'#888'}}>No active viewers yet. Share your link to start tracking.</p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div style={{maxWidth:'400px',width:'100%'}}>
            <h1 style={{fontSize:'2.5rem',color:'#84cc16',marginBottom:'1.5rem'}}>Settings</h1>
            <form onSubmit={changePassword} style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
              <input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
                required
              />
              <input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
                required
              />
              <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>
                Update Password
              </button>
            </form>
            {passwordMessage && <p style={{marginTop:'1rem',color: passwordMessage.includes('updated') ? '#84cc16' : 'red'}}>{passwordMessage}</p>}
          </div>
        )}
      </div>

      {/* Bottom menu bar */}
      <div style={{display:'flex',justifyContent:'space-around',alignItems:'center',height:'70px',borderTop:'1px solid #222',background:'#111'}}>
        <div onClick={() => setActiveTab('home')} style={{color: activeTab === 'home' ? '#84cc16' : '#666',fontSize:'1.5rem',cursor:'pointer',textAlign:'center'}}>
          ⌂<br /><span style={{fontSize:'0.7rem'}}>Home</span>
        </div>
        <div onClick={() => setActiveTab('tracking')} style={{color: activeTab === 'tracking' ? '#84cc16' : '#666',fontSize:'1.5rem',cursor:'pointer',textAlign:'center'}}>
          📊<br /><span style={{fontSize:'0.7rem'}}>Tracking</span>
        </div>
        <div onClick={() => setActiveTab('settings')} style={{color: activeTab === 'settings' ? '#84cc16' : '#666',fontSize:'1.5rem',cursor:'pointer',textAlign:'center'}}>
          ⚙<br /><span style={{fontSize:'0.7rem'}}>Settings</span>
        </div>
      </div>
    </div>
  );
}
