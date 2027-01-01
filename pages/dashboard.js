import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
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
  const [membersList, setMembersList] = useState([]);
  const [selectedMember, setSelectedMember] = useState('all');

  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = '/login';
        return;
      }
      setUser(user);

      const { data: memberData, error: memberError } = await supabase
        .from('members')
        .select('role, first_name, email, slug')
        .eq('id', user.id)
        .maybeSingle();

      if (memberError) console.error('Member lookup error:', memberError);
      setMember(memberData);
      setIsAdmin(memberData?.role === 'admin');
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (activeTab !== 'tracking' || !user) return;

    const loadTracking = async () => {
      const { data, error: viewersError } = await supabase
        .from('Viewers')
        .select('*')
        .order('Started_At', { ascending: false });

      if (viewersError) {
        setError(viewersError.message);
        setViewers([]);
      } else {
        setViewers(data || []);
        setError('');
      }

      if (isAdmin) {
        const { data: allMembers } = await supabase
          .from('members')
          .select('email, first_name, slug, id');
        setMembersList(allMembers || []);
      }
    };
    loadTracking();
  }, [activeTab, isAdmin, user]);

  const getMyRef = () => {
    return member?.slug || user?.email?.split('@')[0] || 'member';
  };

  const generateTempLink = () => {
    const token = Math.random().toString(36).substring(2, 8);
    const myRef = getMyRef();
    let link = `https://lifeguardsbrigade.com/watch?ref=${myRef}&token=${token}`;

    if (useOtherName && sentByName.trim()) {
      link += `&sentby=${encodeURIComponent(sentByName.trim())}`;
    }

    setTempLink(link);
    setCopied(false);
  };

  const generateEnrollmentLink = async () => {
    const token = Math.random().toString(36).substring(2, 10);
    const expires = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase.from('enrollment_links').insert({
      token,
      expires_at: expires,
      used: false
    });
    if (!error) {
      setEnrollmentLink(`${window.location.origin}/signup?token=${token}`);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(tempLink);
    setCopied(true);
  };

  const myRef = getMyRef();

  const filteredViewers = viewers.filter(v => {
    const monthMatch = selectedMonth === 'all' || (v.Started_At && v.Started_At.startsWith(selectedMonth));
    if (!monthMatch) return false;

    if (isAdmin) {
      if (selectedMember === 'all') return true;
      return v.Referred_by === selectedMember;
    }
    return v.Referred_by === myRef;
  });

  if (!user) return <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>Loading...</div>;

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column'}}>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',paddingBottom:'100px',textAlign:'center'}}>
        {activeTab === 'home' && (
          <div>
            <h1 style={{fontSize:'1.75rem',color:'#84cc16',marginBottom:'0.5rem'}}>Network Marketing Explained in 15 Min</h1>
            <p style={{color:'#84cc16',marginBottom:'2rem'}}>Welcome, {member?.first_name || user.email?.split('@')[0]}</p>

            <div style={{marginBottom:'1.5rem'}}>
              <label style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'0.5rem',cursor:'pointer',marginBottom:'0.75rem'}}>
                <input
                  type="checkbox"
                  checked={useOtherName}
                  onChange={(e) => setUseOtherName(e.target.checked)}
                  style={{width:'18px',height:'18px'}}
                />
                <span style={{color:'#84cc16'}}>Sending for someone else</span>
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

            {!tempLink ? (
              <button onClick={generateTempLink} style={{background:'#84cc16',color:'black',padding:'14px 32px',border:'none',borderRadius:'8px',fontWeight:'600',fontSize:'1.1rem',cursor:'pointer'}}>
                Generate 48 hr link
              </button>
            ) : (
              <div style={{background:'#111',padding:'1.5rem',borderRadius:'12px',maxWidth:'500px'}}>
                <p style={{wordBreak:'break-all',marginBottom:'1rem',color:'#84cc16'}}>{tempLink}</p>
                <button onClick={copyLink} style={{background:'#333',color:'white',padding:'8px 20px',border:'1px solid #84cc16',borderRadius:'6px',cursor:'pointer'}}>
                  {copied ? 'Copied!' : 'Copy Link'}
                </button>
                <p style={{marginTop:'1rem',fontSize:'0.8rem',color:'#888'}}>This link expires in 48 hours</p>
                <button onClick={() => { setTempLink(''); setCopied(false); }} style={{marginTop:'1rem',background:'transparent',color:'#84cc16',border:'none',cursor:'pointer'}}>
                  Generate new link
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'tracking' && (
          <div style={{width:'100%',maxWidth:'600px'}}>
            <h2 style={{color:'#84cc16',marginBottom:'1rem'}}>Tracking</h2>

            {isAdmin && (
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                style={{marginBottom:'1rem',padding:'8px',background:'#111',color:'white',border:'1px solid #84cc16',width:'100%',maxWidth:'300px'}}
              >
                <option value="all">All Members</option>
                {membersList.map(m => (
                  <option key={m.id} value={m.slug || m.email?.split('@')[0]}>
                    {m.first_name || m.email}
                  </option>
                ))}
              </select>
            )}

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{marginBottom:'1rem',padding:'8px',background:'#111',color:'white',border:'1px solid #84cc16'}}
            >
              <option value="all">All</option>
              <option value="2026-12">December 2026</option>
              <option value="2027-01">January 2027</option>
            </select>

            {error && <p style={{color:'red'}}>{error}</p>}

            {filteredViewers.length === 0 ? (
              <p>No viewers yet</p>
            ) : (
              filteredViewers.map(v => (
                <div key={v.id || Math.random()} style={{background:'#111',padding:'1rem',marginBottom:'0.75rem',borderRadius:'8px',textAlign:'left'}}>
                  <strong>{v.Name}</strong> — {v.Progress || 0}%
                  <div style={{fontSize:'0.85rem',color:'#888'}}>
                    {v.Referred_by} • {v.Started_At ? new Date(v.Started_At).toLocaleDateString() : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h2 style={{color:'#84cc16',marginBottom:'1.5rem'}}>Settings</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const { error } = await supabase.auth.updateUser({ password: newPassword });
                setPasswordMessage(error ? error.message : 'Password updated');
                if (!error) setNewPassword('');
              }}
              style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px',margin:'0 auto'}}
            >
              <input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
                required
              />
              <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600'}}>
                Update Password
              </button>
            </form>
            {passwordMessage && (
              <p style={{marginTop:'1rem',color: passwordMessage.includes('updated') ? '#84cc16' : 'red'}}>
                {passwordMessage}
              </p>
            )}

            {isAdmin && (
              <div style={{marginTop:'3rem'}}>
                <button
                  onClick={generateEnrollmentLink}
                  style={{background:'#84cc16',color:'black',padding:'12px 24px',border:'none',borderRadius:'8px',fontWeight:'600'}}
                >
                  Generate Enrollment Link
                </button>
                {enrollmentLink && (
                  <p style={{marginTop:'1rem',wordBreak:'break-all',color:'#84cc16'}}>{enrollmentLink}</p>
                )}
              </div>
            )}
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
