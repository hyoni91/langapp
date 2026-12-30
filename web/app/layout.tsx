import BackHistory from "@/components/ui/BackHistory";
import StudyTimer from "@/components/timer/StudyTimer";
import "./globals.css";
import { Hachi_Maru_Pop } from "next/font/google";

const hachi = Hachi_Maru_Pop({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-hachi",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${hachi.variable} min-h-screen`}>
      <body className="min-h-dvh bg-sky-50 text-gray-800">
        <BackHistory />
        <StudyTimer>{children}</StudyTimer>
      </body>
    </html>
  );
}


