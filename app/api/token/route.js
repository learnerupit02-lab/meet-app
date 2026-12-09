import { AccessToken } from 'livekit-server-sdk';
import { isValidCode } from '../../../lib/code';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const room = (searchParams.get('room') || '').toLowerCase();
  const name = (searchParams.get('name') || '').trim().slice(0, 40);

  if (!isValidCode(room) || !name) {
    return Response.json({ error: 'room ও name দরকার' }, { status: 400 });
  }
  const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    return Response.json({ error: 'সার্ভারে LiveKit কী সেট করা নেই (.env.local দেখুন)' }, { status: 500 });
  }

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: `${name}-${crypto.randomUUID().slice(0, 8)}`,
    name,
    ttl: '6h',
  });
  at.addGrant({
    room,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canUpdateOwnMetadata: true, // হাত তোলার জন্য
  });
  return Response.json({ token: await at.toJwt() });
}
