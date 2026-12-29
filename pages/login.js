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
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/login'
    });
    if (error) setMessage(error.message);
    else setMessage('Password reset email sent!');
  };

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}>
      <img src="/logo.png" alt="Logo" style={{width:'8rem',marginBottom:'2rem'}} />
      <h2 style={{marginBottom:'1.5rem'}}>{resetMode ? 'Reset Password' : 'Member Login'}</h2>
      
      {!resetMode ? (
        <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'300px'}}>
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
            Sign In
          </button>
          <button type="button" onClick={() => setResetMode(true)} style={{background:'transparent',color:'#84cc16',border:'none',cursor:'pointer',marginTop:'0.5rem'}}>
            Forgot password?
          </button>
        </form>
      ) : (
        <form onSubmit={handleReset} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'300px'}}>
          <input 
            type="email" 
            placeholder="Your email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            style={{padding:'12px',borderRadius:'6px',border:'2px solid #84cc16',background:'black',color:'white'}}
            required
          />
          <button type="submit" style={{background:'#84cc16',color:'black',padding:'12px',border:'none',borderRadius:'6px',fontWeight:'600',cursor:'pointer'}}>
            Send Reset Email
          </button>
          <button type="button" onClick={() => setResetMode(false)} style={{background:'transparent',color:'#84cc16',border:'none',cursor:'pointer'}}>
            Back to Login
          </button>
        </form>
      )}
      {message && <p style={{color: message.includes('sent') ? '#84cc16' : 'red',marginTop:'1rem'}}>{message}</p>}
    </div>
  );
}
