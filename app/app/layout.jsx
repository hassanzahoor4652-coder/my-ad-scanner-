import './globals.css';

export const metadata = {
  title: 'AdSwipe — Meta Ad Library Scanner & Transcript Studio',
  description: 'Extract every ad copy, headline, and creative angle of any brand instantly.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
