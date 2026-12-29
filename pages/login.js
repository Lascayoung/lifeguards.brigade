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

  const handleLogin = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    else window.location.href = '/dashboard';
  };

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column'}}>
      <img src="/logo.png" alt="Logo" style={{width:'8rem',marginBottom:'2rem'}} />
      <h2 style={{marginBottom:'1.5rem'}}>Member Login</h2>
      <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:'1rem',width:'300px'}}>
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
          Sign In
        </button>
      </form>
      {message && <p style={{color:'red',marginTop:'1rem'}}>{message}</p>}
    </div>
  );
}
