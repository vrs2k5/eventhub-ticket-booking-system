import type { ReactNode } from "react";
import { Ticket } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center justify-center gap-3 text-white">
          <div className="rounded-xl bg-indigo-600 p-3">
            <Ticket size={28} />
          </div>
          <span className="text-3xl font-bold">
            EventHub
          </span>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            {title}
          </h1>

          <p className="mb-6 mt-2 text-sm text-slate-500">
            {subtitle}
          </p>

          {children}
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          Discover. Book. Experience.
        </p>
      </div>
    </main>
  );
}
