import { useState, useEffect } from 'react';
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

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          first_name: firstName.trim(),
          last_name: lastName.trim()
        }
      }
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data.user) {
      // Update the members table with first and last name
      await supabase
        .from('members')
        .update({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          full_name: fullName,
          slug: firstName.trim().toLowerCase().replace(/\s+/g, '-')
        })
        .eq('id', data.user.id);
    }

    // Mark the enrollment link as used
    if (token) {
      await supabase
        .from('enrollment_links')
        .update({ used: true })
        .eq('token', token);
    }

    setMessage('Account created! You can now log in.');
    setTimeout(() => {
      window.location.href = '/login';
    }, 1500);
  };

  if (checking) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
        Checking link...
      </div>
    );
  }

  if (!valid) {
    return (
      <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem',textAlign:'center'}}>
        <p style={{color:'#84cc16'}}>{message}</p>
        <a href="/login" style={{marginTop:'1.5rem',color:'#84cc16'}}>Go to login</a>
      </div>
    );
  }

  return (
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
  );
}
