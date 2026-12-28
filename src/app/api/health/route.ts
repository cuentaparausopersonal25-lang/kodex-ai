import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const geminiConfigured = Boolean(process.env.GOOGLE_AI_API_KEY);
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );

  return NextResponse.json({
    app: "Kodex AI",
    status: "online",
    mode: geminiConfigured ? "ai-connected" : "configuration-needed",
    integrations: {
      supabase: supabaseConfigured,
      ai: geminiConfigured,
      github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
    },
    note: "La presencia de variables no garantiza que un servicio esté operativo.",
  });
}
