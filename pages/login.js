import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [resetMode, setResetMode] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else window.location.href = '/dashboard';
  };

  const handleReset = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) setMessage(error.message);
    else setMessage('Password reset email sent.');
  };

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'2rem'}}>
      <h1 style={{fontSize:'2rem',color:'#84cc16',marginBottom:'1.5rem'}}>Member Login</h1>
      {!resetMode ? (
        <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>
            Log In
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'280px'}}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>
            Send Reset Email
          </button>
        </form>
      )}
      {message && <p style={{marginTop:'1rem',color:'#84cc16'}}>{message}</p>}
      <button
        onClick={() => setResetMode(!resetMode)}
        style={{marginTop:'1.5rem',background:'none',border:'none',color:'#84cc16',cursor:'pointer'}}
      >
        {resetMode ? 'Back to login' : 'Forgot password?'}
      </button>
    </div>
  );
}
