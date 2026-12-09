// সার্ভার-সাইড হেল্পার (শুধু API রুট থেকে ব্যবহার করুন)
import { RoomServiceClient, TokenVerifier } from 'livekit-server-sdk';

export function keys() {
  const { LIVEKIT_API_KEY: key, LIVEKIT_API_SECRET: secret, NEXT_PUBLIC_LIVEKIT_URL: url } = process.env;
  if (!key || !secret || !url) return null;
  return { key, secret, httpUrl: url.replace(/^ws/, 'http') };
}

export const roomService = (k) => new RoomServiceClient(k.httpUrl, k.key, k.secret);

export async function verify(k, token) {
  return new TokenVerifier(k.key, k.secret).verify(token);
}
