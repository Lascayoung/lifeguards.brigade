import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [tempLink, setTempLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [enrollmentLink, setEnrollmentLink] = useState('');
  const [viewers, setViewers] = useState([]);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedMember, setSelectedMember] = useState('all');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) window.location.href = '/login';
      else {
        setUser(data.user);
        const name = data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || '';
        setFullName(name.split(' ')[0]);
        const { data: member } = await supabase
          .from('members')
          .select('role, full_name, slug')
          .eq('id', data.user.id)
          .maybeSingle();
        if (member?.role === 'admin') setIsAdmin(true);
      }
    });
  }, []);

  useEffect(() => {
    if (activeTab === 'tracking') {
      supabase.from('Viewers').select('*').order('Started_At', { ascending: false })
        .then(({ data, error }) => {
          if (error) setError(error.message);
          else setViewers(data || []);
        });

      if (isAdmin) {
        supabase.from('members').select('full_name, slug, email').then(({ data }) => {
          setMembers(data || []);
        });
      }
    }
  }, [activeTab, isAdmin]);

  const myRef = user?.email?.split('@')[0] || '';

  const filteredViewers = viewers.filter(v => {
    const referredBy = v['Referred by'] || v.ref || '';
    const memberMatch = isAdmin
      ? (selectedMember === 'all' || referredBy === selectedMember)
      : referredBy === myRef;
    if (!memberMatch) return false;
    if (selectedMonth === 'all') return true;
    if (!v.Started_At) return false;
    const date = new Date(v.Started_At);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return monthKey === selectedMonth;
  });

  const months = [...new Set(viewers.map(v => {
    if (!v.Started_At) return null;
    const d = new Date(v.Started_At);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }).filter(Boolean))].sort().reverse();

  const totalStarted = filteredViewers.length;
  const totalFinished = filteredViewers.filter(v => v.Completed_At || v.Progress === 100).length;

  const generateTempLink = () => {
    const token = Math.random().toString(36).substring(2, 8);
    setTempLink(`https://lifeguardsbrigade.com/watch?ref=${myRef}&token=${token}`);
    setCopied(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(tempLink);
    setCopied(true);
  };

  const refreshLink = () => {
    setTempLink('');
    setCopied(false);
  };

  const generateEnrollmentLink = async () => {
    const token = Math.random().toString(36).substring(2, 12);
    const expires = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase.from('enrollment_links').insert({ token, expires_at: expires });
    if (error) {
      alert('Error creating link: ' + error.message);
      return;
    }
    setEnrollmentLink(`https://lifeguardsbrigade.com/signup?token=${token}`);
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
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem 2rem 90px 2rem'}}>
        <div style={{textAlign:'center',width:'100%',maxWidth:'600px'}}>
          {activeTab === 'home' && (
            <div>
              <h1 style={{fontSize:'1.75rem',color:'#84cc16',marginBottom:'0.5rem'}}>Welcome {fullName}</h1>
              <p style={{fontSize:'1.1rem',color:'#84cc16',marginBottom:'2.5rem'}}>Network Marketing Explained in 15 Min</p>
              {!tempLink ? (
                <button onClick={generateTempLink} style={{background:'#84cc16',color:'black',padding:'16px 40px',border:'none',borderRadius:'10px',fontSize:'1.1rem',fontWeight:'600',cursor:'pointer'}}>
                  Generate 48 hr link
                </button>
              ) : (
                <div>
                  <button onClick={copyLink} style={{background:'#84cc16',color:'black',padding:'16px 40px',border:'none',borderRadius:'10px',fontSize:'1.1rem',fontWeight:'600',cursor:'pointer'}}>
                    {copied ? 'Copied!' : 'Copy Link'}
                  </button>
                  <p style={{marginTop:'1rem',color:'#84cc16',wordBreak:'break-all',fontSize:'0.9rem'}}>{tempLink}</p>
                  <button onClick={refreshLink} style={{marginTop:'1rem',background:'#333',color:'white',padding:'10px 24px',border:'1px solid #84cc16',borderRadius:'8px',cursor:'pointer'}}>
                    Refresh Link
                  </button>
                  <p style={{marginTop:'1rem',fontSize:'0.85rem',color:'#888'}}>Link expires 48 hrs after generated</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'tracking' && (
            <div>
              <h1 style={{fontSize:'2rem',color:'#84cc16',marginBottom:'1rem'}}>Your Viewers</h1>

              <div style={{display:'flex',justifyContent:'center',gap:'1.5rem',marginBottom:'1.5rem',flexWrap:'wrap'}}>
                <div style={{background:'#111',padding:'1rem 1.5rem',borderRadius:'10px',minWidth:'120px'}}>
                  <p style={{fontSize:'0.8rem',color:'#888'}}>Started</p>
                  <p style={{fontSize:'1.8rem',color:'#84cc16',fontWeight:'600'}}>{totalStarted}</p>
                </div>
                <div style={{background:'#111',padding:'1rem 1.5rem',borderRadius:'10px',minWidth:'120px'}}>
                  <p style={{fontSize:'0.8rem',color:'#888'}}>Finished</p>
                  <p style={{fontSize:'1.8rem',color:'#84cc16',fontWeight:'600'}}>{totalFinished}</p>
                </div>
              </div>

              <div style={{marginBottom:'1.5rem',display:'flex',gap:'1rem',justifyContent:'center',flexWrap:'wrap'}}>
                {isAdmin && (
                  <select value={selectedMember} onChange={(e) => setSelectedMember(e.target.value)} style={{padding:'8px 16px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}>
                    <option value="all">All Members</option>
                    {members.map(m => (
                      <option key={m.slug || m.email} value={m.slug || m.email?.split('@')[0]}>
                        {m.full_name || m.email}
                      </option>
                    ))}
                  </select>
                )}
                <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} style={{padding:'8px 16px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}>
                  <option value="all">All</option>
                  {months.map(m => (
                    <option key={m} value={m}>{new Date(m + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })}</option>
                  ))}
                </select>
              </div>

              {error && <p style={{color:'red',marginBottom:'1rem'}}>Error: {error}</p>}
              {filteredViewers.length === 0 && !error ? (
                <p style={{color:'#888'}}>No viewers for this period.</p>
              ) : (
                <div style={{textAlign:'left'}}>
                  {filteredViewers.map(v => (
                    <div key={v.id} style={{background:'#111',padding:'1rem',borderRadius:'8px',marginBottom:'0.75rem'}}>
                      <p style={{fontWeight:'600',color:'#84cc16'}}>{v.Name || v.name}</p>
                      <p style={{fontSize:'0.85rem',color:'#aaa'}}>Started: {v.Started_At ? new Date(v.Started_At).toLocaleString() : '—'}</p>
                      <p style={{fontSize:'0.85rem',color:'#aaa'}}>Finished: {v.Completed_At ? new Date(v.Completed_At).toLocaleString() : 'Still watching'}</p>
                      <p style={{fontSize:'0.85rem',color:'#aaa'}}>Progress: {v.Progress || 0}%</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h1 style={{fontSize:'2rem',color:'#84cc16',marginBottom:'1.5rem'}}>Settings</h1>
              {isAdmin && (
                <div style={{marginBottom:'2rem',background:'#111',padding:'1.5rem',borderRadius:'10px'}}>
                  <p style={{marginBottom:'0.75rem'}}>Enrollment link (48 hrs):</p>
                  {!enrollmentLink ? (
                    <button onClick={generateEnrollmentLink} style={{background:'#84cc16',color:'black',padding:'10px 24px',border:'none',borderRadius:'6px',cursor:'pointer',fontWeight:'600'}}>
                      Generate Enrollment Link
                    </button>
                  ) : (
                    <div>
                      <p style={{color:'#84cc16',wordBreak:'break-all',fontSize:'0.9rem',marginBottom:'1rem'}}>{enrollmentLink}</p>
                      <button onClick={() => { navigator.clipboard.writeText(enrollmentLink); alert('Enrollment link copied!'); }} style={{background:'#84cc16',color:'black',padding:'8px 20px',border:'none',borderRadius:'6px',cursor:'pointer'}}>
                        Copy Link
                      </button>
                    </div>
                  )}
                </div>
              )}
              <form onSubmit={changePassword} style={{display:'flex',flexDirection:'column',gap:'0.75rem'}}>
                <input type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}} required />
                <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}} required />
                <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>Update Password</button>
              </form>
              {passwordMessage && <p style={{marginTop:'1rem',color: passwordMessage.includes('updated') ? '#84cc16' : 'red'}}>{passwordMessage}</p>}
            </div>
          )}
        </div>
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
