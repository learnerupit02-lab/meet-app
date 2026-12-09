'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { newMeetingCode } from '../lib/code';

export default function Home() {
  const router = useRouter();
  const [code, setCode] = useState('');

  const join = () => {
    let c = code.trim();
    const m = c.match(/\/room\/([^/?#]+)/); // পুরো লিংক পেস্ট করলেও চলবে
    if (m) c = m[1];
    c = c.toLowerCase().replace(/\s+/g, '');
    if (c) router.push(`/room/${c}`);
  };

  return (
    <main className="home">
      <div className="card">
        <h1>ভিডিও মিটিং ও ক্লাস</h1>
        <p>সবার জন্য ভিডিও কল — লিংক শেয়ার করলেই যোগ দেওয়া যায়।</p>
        <button className="btn" onClick={() => router.push(`/room/${newMeetingCode()}`)}>
          নতুন মিটিং শুরু করুন
        </button>
        <div className="row">
          <input
            placeholder="মিটিং কোড বা লিংক"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && join()}
          />
          <button className="btn secondary" onClick={join} disabled={!code.trim()}>যোগ দিন</button>
        </div>
      </div>
    </main>
  );
}
