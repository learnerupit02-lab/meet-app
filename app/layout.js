import '@livekit/components-styles';
import './globals.css';

export const metadata = { title: 'Meet — ভিডিও মিটিং ও ক্লাস' };

export default function RootLayout({ children }) {
  return (
    <html lang="bn" data-lk-theme="default">
      <body>{children}</body>
    </html>
  );
}
