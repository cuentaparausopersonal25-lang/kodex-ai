import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Kodex AI", description: "Tu espacio de inteligencia artificial, código y automatización controlada.", applicationName: "Kodex AI" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }
