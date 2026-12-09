'use client';
import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LiveKitRoom, PreJoin, VideoConference, RoomAudioRenderer,
  useLocalParticipant, useParticipants,
} from '@livekit/components-react';

export default function RoomPage({ params }) {
  const { code } = use(params);
  const router = useRouter();
  const [token, setToken] = useState('');
  const [choices, setChoices] = useState(null);
  const [error, setError] = useState('');
  const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;

  const onJoin = async (values) => {
    setError('');
    try {
      const res = await fetch(`/api/token?room=${encodeURIComponent(code)}&name=${encodeURIComponent(values.username)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'টোকেন পাওয়া যায়নি');
      setChoices(values);
      setToken(data.token);
    } catch (e) {
      setError(e.message);
    }
  };

  if (!token) {
    return (
      <div className="prejoin" data-lk-theme="default">
        <div>
          <PreJoin
            joinLabel="এখনই যোগ দিন"
            userLabel="আপনার নাম"
            micLabel="মাইক"
            camLabel="ক্যামেরা"
            onSubmit={onJoin}
            onError={(e) => setError(e.message)}
          />
          {!serverUrl && <p className="err">NEXT_PUBLIC_LIVEKIT_URL সেট করা নেই।</p>}
          {error && <p className="err">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      className="room"
      serverUrl={serverUrl}
      token={token}
      connect
      video={choices.videoEnabled && { deviceId: choices.videoDeviceId }}
      audio={choices.audioEnabled && { deviceId: choices.audioDeviceId }}
      options={{ adaptiveStream: true, dynacast: true }}
      onDisconnected={() => router.push('/')}
    >
      <TopBar code={code} />
      <VideoConference />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function TopBar({ code }) {
  const { localParticipant } = useLocalParticipant();
  const participants = useParticipants();
  const [copied, setCopied] = useState(false);

  const handUp = localParticipant?.attributes?.hand === 'up';
  const raised = participants.filter((p) => p.attributes?.hand === 'up');

  const toggleHand = () =>
    localParticipant.setAttributes({ hand: handUp ? '' : 'up' }).catch(console.error);

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="topbar">
      <span className="code">{code}</span>
      <button className="lk-button" onClick={copyLink}>{copied ? 'কপি হয়েছে ✓' : 'লিংক কপি'}</button>
      <span>👥 {participants.length}</span>
      {raised.length > 0 && (
        <span className="hands">✋ {raised.map((p) => p.name || p.identity).join(', ')}</span>
      )}
      <span className="spacer" />
      <button className="lk-button" onClick={toggleHand} aria-pressed={handUp}>
        {handUp ? '✋ হাত নামান' : '✋ হাত তুলুন'}
      </button>
    </div>
  );
}
