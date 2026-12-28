import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, Bell, Bot, GitPullRequest, LockKeyhole, Settings, ShieldCheck, Users, ArrowUpRight, Command } from "lucide-react";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export const metadata = {
  title: "Kodex Admin",
  robots: { index: false, follow: false },
};

const sections = [
  { href: "/admin/notifications", title: "Notificaciones", description: "Avisos privados y alertas del sistema.", icon: Bell },
  { href: "/admin/guardian", title: "Guardian", description: "Informes, supervisión y propuestas.", icon: Bot },
  { href: "/admin/updates", title: "Actualizaciones", description: "Revisar cambios y aprobaciones.", icon: GitPullRequest },
  { href: "/admin/users", title: "Usuarios", description: "Estadísticas y administración de cuentas.", icon: Users },
  { href: "/admin/performance", title: "Rendimiento", description: "Métricas y estado de servicios.", icon: Activity },
  { href: "/admin/security", title: "Seguridad", description: "Permisos, sesiones y controles.", icon: ShieldCheck },
  { href: "/admin/settings", title: "Configuración", description: "Preferencias del centro de control.", icon: Settings },
];

export default async function AdminPage() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return <SetupMessage message="Falta configurar NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en Render." />;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const ownerEmail = process.env.KODEX_OWNER_EMAIL?.trim().toLowerCase();
  if (!ownerEmail) {
    return <SetupMessage message="Falta configurar KODEX_OWNER_EMAIL en Render con el correo de Google autorizado como propietario." />;
  }

  if (!user.email || user.email.toLowerCase() !== ownerEmail) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
        <section className="max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl">
          <LockKeyhole className="mx-auto text-red-500" size={36} />
          <h1 className="mt-4 text-2xl font-bold">Acceso no autorizado</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Esta cuenta no tiene permisos de propietario para Kodex Admin.</p>
          <form action="/auth/signout" method="post" className="mt-6">
            <button className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">Salir</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-blue-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white"><Command size={21}/></span>
            <span><span className="block font-extrabold tracking-tight">KODEX <span className="text-blue-600">ADMIN</span></span><span className="block text-[11px] text-slate-500">Centro de control privado</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:block">{user.email}</span>
            <form action="/auth/signout" method="post"><button className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50">Cerrar sesión</button></form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Panel del propietario</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Centro de control</h1><p className="mt-2 text-sm text-slate-500">Administrá Kodex desde un espacio separado de la aplicación pública.</p></div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Sesión autenticada</span>
        </div>
        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat icon={<Bell size={19}/>} label="Notificaciones sin leer" value="—" note="Pendiente de conectar"/>
          <Stat icon={<GitPullRequest size={19}/>} label="Actualizaciones pendientes" value="—" note="Pendiente de conectar"/>
          <Stat icon={<Activity size={19}/>} label="Estado de servicios" value="—" note="Verificación pendiente"/>
          <Stat icon={<Users size={19}/>} label="Usuarios registrados" value="—" note="Pendiente de conectar"/>
        </section>
        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Administración</h2><span className="text-xs text-slate-400">Acceso exclusivo del propietario</span></div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sections.map(({href,title,description,icon:Icon})=><Link key={href} href={href} className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm shadow-blue-950/[.025] transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-950/[.06]"><div className="flex items-start justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon size={21}/></span><ArrowUpRight className="text-slate-300 transition group-hover:text-blue-600" size={18}/></div><h3 className="mt-4 font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{description}</p></Link>)}
          </div>
        </section>
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><ShieldCheck className="mt-0.5 shrink-0" size={19}/><p><strong>Modo inicial:</strong> el acceso privado ya está diseñado, pero las métricas, notificaciones y acciones de Guardian todavía no están conectadas. Ningún botón de este panel ejecuta despliegues ni cambios automáticos.</p></div>
      </div>
    </main>
  );
}

function Stat({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm shadow-blue-950/[.025]"><div className="flex items-center justify-between text-blue-600"><span className="text-sm font-semibold text-slate-600">{label}</span>{icon}</div><div className="mt-4 text-3xl font-extrabold">{value}</div><p className="mt-1 text-xs text-slate-400">{note}</p></div>;
}

function SetupMessage({ message }: { message: string }) {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900"><section className="max-w-lg rounded-2xl border border-amber-200 bg-white p-7 shadow-sm"><h1 className="text-xl font-bold">Configuración pendiente</h1><p className="mt-3 text-sm leading-6 text-slate-600">{message}</p></section></main>;
}
