const L = 'abcdefghijkmnopqrstuvwxyz';
const pick = (n) => Array.from({ length: n }, () => L[Math.floor(Math.random() * L.length)]).join('');
// Google Meet-স্টাইল কোড: abc-defg-hij
export const newMeetingCode = () => `${pick(3)}-${pick(4)}-${pick(3)}`;
export const isValidCode = (c) => /^[a-z0-9-]{3,40}$/.test(c);
