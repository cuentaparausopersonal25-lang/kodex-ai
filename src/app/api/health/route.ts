import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET(){return NextResponse.json({app:"Kodex AI",status:"online",mode:"scaffold",integrations:{supabase:Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),ai:Boolean(process.env.OPENAI_API_KEY||process.env.ANTHROPIC_API_KEY||process.env.GOOGLE_AI_API_KEY),github:Boolean(process.env.GITHUB_CLIENT_ID&&process.env.GITHUB_CLIENT_SECRET)},note:"La presencia de variables no garantiza que un servicio esté operativo."});}
