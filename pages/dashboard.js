import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  const [tempLink, setTempLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [enrollmentLink, setEnrollmentLink] = useState('');
  const [viewers, setViewers] = useState([]);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [sentByName, setSentByName] = useState('');
  const [useOtherName, setUseOtherName] = useState(false);
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState('all');
  const [debug, setDebug] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        window.location.href = '/login';
        return;
      }
      setUser(data.user);

      const { data: member, error: memberError } = await supabase
        .from('members')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      setDebug(JSON.stringify({ member, memberError }, null, 2));

      if (member) {
        const role = (member.role || member.Role || '').toLowerCase();
        if (role === 'admin') setIsAdmin(true);
        if (member.first_name) setFirstName(member.first_name);
      }

      if (!member?.first_name && data.user.email) {
        setFirstName(data.user.email.split('@')[0]);
      }
    });
  }, []);

  useEffect(() => {
    if (activeTab === 'tracking') {
      supabase
        .from('Viewers')
        .select('*')
        .order('Started_At', { ascending: false })
        .then(({ data, error }) => {
          if (error) setError(error.message);
          else {
            setViewers(data || []);
            setError('');
          }
        });

      if (isAdmin) {
        supabase.from('members').select('email, first_name').then(({ data }) => {
          setMembers(data || []);
        });
      }
    }
  }, [activeTab, isAdmin]);

  const generateTempLink = () => {
    const token = Math.random().toString(36).substring(2, 8);
    const myRef = user?.email?.split('@')[0] || 'member';
    let link = `https://lifeguardsbrigade.com/watch?ref=${myRef}&token=${token}`;
    if (useOtherName && sentByName.trim()) {
      link += `&sentby=${encodeURIComponent(sentByName.trim())}`;
    }
    setTempLink(link);
    setCopied(false);
  };

  const generateEnrollmentLink = () => {
    const token = Math.random().toString(36).substring(2, 10);
    const expires = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    supabase.from('enrollment_links').insert({ token, expires_at: expires, used: false }).then(() => {
      setEnrollmentLink(`${window.location.origin}/signup?token=${token}`);
    });
  };

  const copyLink = () => {
    navigator.clipboard.writeText(tempLink);
    setCopied(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/login';
  };

  const myRef = user?.email?.split('@')[0];
  const filteredViewers = viewers.filter(v => {
    const monthMatch = selectedMonth === 'all' || (v.Started_At && v.Started_At.startsWith(selectedMonth));
    if (!monthMatch) return false;
    if (isAdmin) {
      if (selectedMember === 'all') return true;
      return v.Referred_by === selectedMember;
    }
    return v.Referred_by === myRef;
  });

  if (!user) return <div style={{background:'black',color:'white',minHeight:'100vh'}}>Loading...</div>;

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column'}}>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',paddingBottom:'90px',textAlign:'center'}}>
        {activeTab === 'home' && (
          <div>
            <p style={{fontSize:'1.4rem',color:'#84cc16',marginBottom:'0.5rem'}}>Welcome {firstName || 'Member'}</p>
            <h1 style={{fontSize:'1.75rem',color:'#84cc16',marginBottom:'2rem'}}>Reverse Engineered 15 min Video</h1>

            {!tempLink ? (
              <button onClick={generateTempLink} style={{background:'#84cc16',color:'black',padding:'14px 32px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer',marginBottom:'1.5rem'}}>
                Generate 48 hr Video Link
              </button>
            ) : (
              <div style={{background:'#111',padding:'1.5rem',borderRadius:'12px',maxWidth:'500px',marginBottom:'1.5rem'}}>
                <p style={{wordBreak:'break-all',marginBottom:'1rem',color:'#84cc16'}}>{tempLink}</p>
                <button onClick={copyLink} style={{background:'#333',color:'white',padding:'8px 20px',border:'1px solid #84cc16',borderRadius:'6px',cursor:'pointer'}}>
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <p style={{marginTop:'1rem',fontSize:'0.8rem',color:'#888'}}>This link expires in 48 hours</p>
                <button onClick={() => setTempLink('')} style={{marginTop:'1rem',background:'transparent',color:'#84cc16',border:'none',cursor:'pointer'}}>
                  Generate new link
                </button>
              </div>
            )}

            <div style={{marginTop:'1rem'}}>
              <label style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'0.75rem',cursor:'pointer',marginBottom:'0.75rem'}}>
                <span
                  onClick={() => setUseOtherName(!useOtherName)}
                  style={{
                    width:'20px',
                    height:'20px',
                    border:'2px solid #84cc16',
                    borderRadius:'4px',
                    background:'black',
                    display:'inline-flex',
                    alignItems:'center',
                    justifyContent:'center',
                    cursor:'pointer'
                  }}
                >
                  {useOtherName && <span style={{color:'#84cc16',fontSize:'14px',fontWeight:'bold'}}>✓</span>}
                </span>
                <span style={{color:'#84cc16'}}>Generate for another member</span>
              </label>

              {useOtherName && (
                <input
                  type="text"
                  placeholder="Their first name"
                  value={sentByName}
                  onChange={(e) => setSentByName(e.target.value)}
                  style={{padding:'10px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white',width:'220px',textAlign:'center'}}
                />
              )}
            </div>

            {debug && (
              <pre style={{marginTop:'2rem',fontSize:'0.7rem',color:'#888',textAlign:'left',maxWidth:'400px',overflow:'auto'}}>
                {debug}
              </pre>
            )}
          </div>
        )}

        {activeTab === 'tracking' && (
          <div style={{width:'100%',maxWidth:'600px'}}>
            <h2 style={{color:'#84cc16',marginBottom:'1rem'}}>Tracking</h2>
            {isAdmin && (
              <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)} style={{marginBottom:'1rem',padding:'8px',background:'#111',color:'white',border:'1px solid #84cc16',borderRadius:'4px'}}>
                <option value="all">All Members</option>
                {members.map(m => (
                  <option key={m.email} value={m.email?.split('@')[0]}>{m.first_name || m.email}</option>
                ))}
              </select>
            )}
            <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} style={{marginBottom:'1rem',padding:'8px',background:'#111',color:'white',border:'1px solid #84cc16',borderRadius:'4px'}}>
              <option value="all">All</option>
              <option value="2026-12">December 2026</option>
              <option value="2027-01">January 2027</option>
            </select>
            {error && <p style={{color:'red'}}>{error}</p>}
            {filteredViewers.length === 0 ? (
              <p style={{color:'#888'}}>No viewers yet</p>
            ) : (
              filteredViewers.map(v => (
                <div key={v.id || v.Started_At} style={{background:'#111',padding:'1rem',marginBottom:'0.75rem',borderRadius:'8px',textAlign:'left'}}>
                  <strong>{v.Name}</strong> — {v.Progress || 0}%
                  <div style={{fontSize:'0.85rem',color:'#888'}}>{v.Referred_by} • {v.Started_At ? new Date(v.Started_At).toLocaleDateString() : ''}</div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h2 style={{color:'#84cc16',marginBottom:'1.5rem'}}>Settings</h2>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const { error } = await supabase.auth.updateUser({ password: newPassword });
              setPasswordMessage(error ? error.message : 'Password updated');
            }} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px',margin:'0 auto'}}>
              <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}} required />
              <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600'}}>Update Password</button>
            </form>
            {passwordMessage && <p style={{marginTop:'1rem',color: passwordMessage.includes('updated') ? '#84cc16' : 'red'}}>{passwordMessage}</p>}

            {isAdmin && (
              <div style={{marginTop:'2.5rem'}}>
                <button onClick={generateEnrollmentLink} style={{background:'#84cc16',color:'black',padding:'12px 24px',border:'none',borderRadius:'8px',fontWeight:'600'}}>
                  Generate Enrollment Link
                </button>
                {enrollmentLink && <p style={{marginTop:'1rem',wordBreak:'break-all',color:'#84cc16'}}>{enrollmentLink}</p>}
              </div>
            )}

            <button
              onClick={handleSignOut}
              style={{marginTop:'3rem',background:'transparent',color:'#84cc16',border:'1px solid #84cc16',padding:'10px 24px',borderRadius:'6px',cursor:'pointer',fontWeight:'600'}}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>

      <div style={{position:'fixed',bottom:0,left:0,right:0,display:'flex',justifyContent:'center',alignItems:'center',height:'70px',borderTop:'1px solid #222',background:'#111',gap:'3rem',zIndex:100}}>
        <div onClick={() => setActiveTab('home')} title="Home" style={{color: activeTab === 'home' ? '#84cc16' : '#666',fontSize:'1.8rem',cursor:'pointer'}}>⌂</div>
        <div onClick={() => setActiveTab('tracking')} title="Tracking" style={{cursor:'pointer',display:'flex',alignItems:'flex-end',gap:'3px',height:'24px'}}>
          <div style={{width:'5px',height:'10px',background: activeTab === 'tracking' ? '#84cc16' : '#444',borderRadius:'1px'}}></div>
          <div style={{width:'5px',height:'16px',background: activeTab === 'tracking' ? '#84cc16' : '#444',borderRadius:'1px'}}></div>
          <div style={{width:'5px',height:'22px',background: activeTab === 'tracking' ? '#84cc16' : '#444',borderRadius:'1px'}}></div>
        </div>
        <div onClick={() => setActiveTab('settings')} title="Settings" style={{color: activeTab === 'settings' ? '#84cc16' : '#666',fontSize:'1.8rem',cursor:'pointer'}}>⚙</div>
      </div>
    </div>
  );
}
