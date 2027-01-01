import { useState, useEffect } from 'react';
import Head from 'next/head';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [message, setMessage] = useState('');
  const [valid, setValid] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) {
      setMessage('Invalid or expired link.');
      setChecking(false);
      return;
    }

    supabase
      .from('enrollment_links')
      .select('*')
      .eq('token', token)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle()
      .then(({ data }) => {
        if (data) setValid(true);
        else setMessage('This enrollment link is invalid or has expired.');
        setChecking(false);
      });
  }, []);

  const handleSignup = async (e) => {
    e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    const { data: authData, error } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { 
          first_name: firstName,
          last_name: lastName,
          full_name: `${firstName} ${lastName}`
        } 
      }
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    if (authData?.user) {
      await supabase
        .from('members')
        .update({ first_name: firstName, last_name: lastName })
        .eq('id', authData.user.id);
    }

    await supabase
      .from('enrollment_links')
      .update({ used: true })
      .eq('token', token);

    setMessage('Account created! You can now log in.');
  };

  if (checking) return <div style={{background:'black',minHeight:'100vh'}} />;

  if (!valid) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',padding:'2rem'}}>
        <p style={{color:'#84cc16',fontSize:'1.25rem'}}>{message}</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Create Account - Life Guards Brigade</title>
        <meta property="og:title" content="Join Life Guards Brigade" />
        <meta property="og:description" content="Create your account to start sharing the video" />
        <meta property="og:image" content="https://lifeguardsbrigade.com/logo.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Join Life Guards Brigade" />
        <meta name="twitter:image" content="https://lifeguardsbrigade.com/logo.png" />
      </Head>
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem'}}>
        <h1 style={{fontSize:'2rem',color:'#84cc16',marginBottom:'1.5rem'}}>Create Account</h1>
        <form onSubmit={handleSignup} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="text"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <input
            type="text"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>
            Create Account
          </button>
        </form>
        {message && <p style={{marginTop:'1rem',color:'#84cc16'}}>{message}</p>}
        <a href="/login" style={{marginTop:'1.5rem',color:'#84cc16'}}>Already have an account? Log in</a>
      </div>
    </>
  );
}
