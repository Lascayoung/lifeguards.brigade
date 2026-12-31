import { useRouter } from 'next/router';
import { useEffect } from 'react';

export default function CleanLink() {
  const router = useRouter();
  const { ref, token } = router.query;

  useEffect(() => {
    if (ref && token) {
      window.location.href = `/watch?ref=${ref}&token=${token}`;
    }
  }, [ref, token]);

  return (
    <div style={{background:'black',color:'white',minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center'}}>
      Loading...
    </div>
  );
}
