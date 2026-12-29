'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [tempLink, setTempLink] = useState('');
  const [userName, setUserName] = useState('');
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data: member } = await supabase
        .from('members')
        .select('full_name, slug')
        .eq('id', user.id)
        .single();
      if (member) setUserName(member.full_name);
    };
    checkAuth();
  }, [router, supabase]);

  const createTempLink = () => {
    const code = Math.random().toString(36).substring(2, 8);
    setTempLink(`https://lifeguardsbrigade.com/watch/${userName.toLowerCase().replace(/\s+/g, '-')}?temp=${code}`);
    // TODO: save to share_links table with 48h expiry
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      <div className="flex items-center gap-4 mb-8">
        <img src="/logo.png" alt="Life Guards Brigade" className="w-20 md:w-28" />
        <h1 className="text-3xl md:text-5xl font-bold text-lime-400">Your Dashboard</h1>
      </div>

      <div className="max-w-3xl space-y-6">
        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-xl font-semibold mb-2">Permanent base link</h2>
          <p className="text-lg font-mono mb-4 break-all">
            lifeguardsbrigade.com/watch/{userName.toLowerCase().replace(/\s+/g, '-') || 'your-name'}
          </p>
          <button
            onClick={createTempLink}
            className="w-full bg-lime-500 hover:bg-lime-400 text-black font-semibold py-3 rounded-lg text-lg"
          >
            Create 48-hour share link
          </button>
          {tempLink && (
            <p className="mt-4 text-lime-400 font-mono text-sm break-all">{tempLink}</p>
          )}
        </div>

        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
          <h2 className="text-xl font-semibold mb-2">Your viewers</h2>
          <p className="text-zinc-400">No active viewers yet. Share your link to start streaming.</p>
        </div>
      </div>
    </div>
  );
}
