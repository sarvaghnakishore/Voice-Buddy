import { Inter } from "next/font/google";
import "./globals.css";
import { AudioProvider } from "../context/AudioContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Voice Buddy",
  description: "Smart Speech. Smarter Notes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans h-screen bg-vb-bg text-vb-text-primary overflow-hidden`}>
        <AudioProvider>
          {children}
        </AudioProvider>
      </body>
    </html>
  );
}
