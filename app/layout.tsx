
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "TTS Study Tool - AI-Powered Text-to-Speech Learning",
  description: "Enhance your learning experience with our advanced text-to-speech study tool featuring word-by-word highlighting, progress tracking, and note-taking capabilities.",
  keywords: "text-to-speech, study tool, learning, education, AI, Hume AI, reading comprehension",
  authors: [{ name: "TTS Study Tool Team" }],
  robots: "index, follow",
  openGraph: {
    title: "TTS Study Tool - AI-Powered Learning",
    description: "Transform your study sessions with intelligent text-to-speech technology",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "TTS Study Tool - AI-Powered Learning",
    description: "Transform your study sessions with intelligent text-to-speech technology",
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className="font-sans antialiased">
        <div className="min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
