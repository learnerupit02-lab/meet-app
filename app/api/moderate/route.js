import { TrackSource } from 'livekit-server-sdk';
import { keys, roomService, verify } from '../../../lib/livekit';

// হোস্টের কন্ট্রোল: mute (একজন), muteAll, remove, lowerHand
export async function POST(req) {
  const k = keys();
  if (!k) return Response.json({ error: 'LiveKit সেট করা নেই' }, { status: 500 });

  const { token, action, identity } = await req.json().catch(() => ({}));
  let claims;
  try {
    claims = await verify(k, token);
  } catch {
    return Response.json({ error: 'অবৈধ টোকেন' }, { status: 401 });
  }
  const room = claims.video?.room;
  if (!claims.video?.roomAdmin || !room) {
    return Response.json({ error: 'শুধু হোস্ট এটা করতে পারে' }, { status: 403 });
  }

  const svc = roomService(k);
  const muteMic = async (p) => {
    for (const t of p.tracks) {
      if (t.source === TrackSource.MICROPHONE && !t.muted) {
        await svc.mutePublishedTrack(room, p.identity, t.sid, true);
      }
    }
  };

  try {
    if (action === 'mute' || action === 'muteAll') {
      const all = await svc.listParticipants(room);
      const targets = action === 'mute'
        ? all.filter((p) => p.identity === identity)
        : all.filter((p) => p.identity !== claims.sub);
      await Promise.all(targets.map(muteMic));
    } else if (action === 'remove') {
      await svc.removeParticipant(room, identity);
    } else if (action === 'lowerHand') {
      await svc.updateParticipant(room, identity, { attributes: { hand: '' } });
    } else {
      return Response.json({ error: 'অজানা action' }, { status: 400 });
    }
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
