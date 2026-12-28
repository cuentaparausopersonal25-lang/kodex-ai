import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase-server";

const pages: Record<string, { title: string; description: string }> = {
  notifications: { title: "Notificaciones", description: "Avisos privados para el propietario. La entrega push y el buzón se conectarán en una siguiente etapa." },
  guardian: { title: "Kodex Guardian", description: "Informes y propuestas de supervisión. La ejecución y aprobación de cambios todavía no están habilitadas." },
  updates: { title: "Actualizaciones", description: "Revisión de cambios, pruebas, pull requests y planes de reversión." },
  users: { title: "Usuarios", description: "Estadísticas y herramientas de administración de cuentas." },
  performance: { title: "Rendimiento", description: "Métricas de disponibilidad, latencia y errores." },
  security: { title: "Seguridad", description: "Permisos, sesiones y eventos de auditoría." },
  settings: { title: "Configuración", description: "Preferencias del panel privado de Kodex." },
};

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = pages[section];
  if (!page) notFound();

  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/admin");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const ownerEmail = process.env.KODEX_OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail || !user.email || user.email.toLowerCase() !== ownerEmail) redirect("/admin");

  return <main className="min-h-screen bg-slate-50 px-5 py-12 text-slate-900"><div className="mx-auto max-w-3xl"><Link href="/admin" className="text-sm font-semibold text-blue-600 hover:text-blue-700">← Volver al centro de control</Link><div className="mt-8 rounded-3xl border border-blue-100 bg-white p-8 shadow-sm"><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Kodex Admin</p><h1 className="mt-3 text-3xl font-extrabold">{page.title}</h1><p className="mt-3 leading-7 text-slate-600">{page.description}</p><div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Sección creada como estructura inicial. Todavía no realiza acciones ni muestra datos reales.</div></div></div></main>;
}
