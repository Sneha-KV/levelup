import type { Metadata } from "next"
import { Lato } from "next/font/google"
import { Geist_Mono } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/layout/navbar"

const lato = Lato({
  weight: ["300", "400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-lato",
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "LevelUp — Interview Prep Platform",
  description: "Interactive, visual interview prep for Senior/Staff engineers. System Design, DSA, Design Patterns, FE System Design, AI Proficiency.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${lato.variable} ${geistMono.variable} dark`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased font-[family-name:var(--font-lato)]">
        <Navbar />
        <main className="flex-1 pb-16 sm:pb-0">{children}</main>
      </body>
    </html>
  )
}
