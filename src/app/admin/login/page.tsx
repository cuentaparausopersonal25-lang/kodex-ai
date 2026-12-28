import LoginForm from "./login-form";

export const metadata = {
  title: "Acceso privado | Kodex Admin",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
      <section className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-8 shadow-xl shadow-blue-950/5">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-xl font-black text-white">K</div>
          <div>
            <p className="text-lg font-bold tracking-tight">KODEX <span className="text-blue-600">ADMIN</span></p>
            <p className="text-xs text-slate-500">Centro de control privado</p>
          </div>
        </div>
        <h1 className="text-2xl font-bold">Acceso de propietario</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Iniciá sesión con Google usando la cuenta autorizada para administrar Kodex.
        </p>
        <div className="mt-7">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          Esta área está restringida. Tener una cuenta de Kodex no concede permisos de administración.
        </p>
      </section>
    </main>
  );
}
