import { AccessToken } from 'livekit-server-sdk';
import { isValidCode } from '../../../lib/code';
import { keys, roomService } from '../../../lib/livekit';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const room = (searchParams.get('room') || '').toLowerCase();
  const name = (searchParams.get('name') || '').trim().slice(0, 40);

  if (!isValidCode(room) || !name) {
    return Response.json({ error: 'room ও name দরকার' }, { status: 400 });
  }
  const k = keys();
  if (!k) {
    return Response.json({ error: 'সার্ভারে LiveKit-এর তিনটা মান সেট করা নেই (.env.local দেখুন)' }, { status: 500 });
  }

  // রুমে এখন কেউ না থাকলে যে প্রথম ঢুকবে সে হোস্ট
  let isHost = false;
  try {
    isHost = (await roomService(k).listParticipants(room)).length === 0;
  } catch {
    isHost = true; // রুম এখনো তৈরি হয়নি
  }

  const at = new AccessToken(k.key, k.secret, {
    identity: `${name}-${crypto.randomUUID().slice(0, 8)}`,
    name,
    ttl: '6h',
  });
  at.attributes = { role: isHost ? 'host' : 'guest' };
  at.addGrant({
    room,
    roomJoin: true,
    roomAdmin: isHost,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canUpdateOwnMetadata: true, // হাত তোলার জন্য
  });
  return Response.json({ token: await at.toJwt(), isHost });
}
