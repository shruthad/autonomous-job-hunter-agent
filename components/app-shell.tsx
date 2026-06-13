import { Bot } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type NavItem = {
  label: string;
  icon: LucideIcon;
  phase: string;
  href: string;
};

export function AppShell({ children, navItems }: { children: React.ReactNode; navItems: NavItem[] }) {
  return (
    <main className="min-h-screen overflow-x-hidden bg-mist">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-3 px-3 py-3 sm:px-4 lg:flex-row lg:gap-4 xl:px-6">
        <header className="rounded-lg border border-ink/10 bg-white p-4 shadow-soft lg:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Job Hunter</p>
              <p className="text-xs text-ink/55">AI search agent</p>
            </div>
          </div>
          <nav className="mt-4 flex max-w-full gap-2 overflow-x-auto pb-1" aria-label="Mobile primary">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex shrink-0 items-center gap-2 rounded-md border border-ink/10 px-3 py-2 text-sm text-ink/72"
              >
                <item.icon className="h-4 w-4 text-moss" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <aside className="hidden w-56 shrink-0 self-start rounded-lg border border-ink/10 bg-white p-4 shadow-soft lg:sticky lg:top-3 lg:block xl:w-60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Job Hunter</p>
              <p className="text-xs text-ink/55">AI search agent</p>
            </div>
          </div>
          <nav className="mt-8 space-y-1" aria-label="Primary">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex min-w-0 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-ink/72 hover:bg-mist hover:text-ink"
              >
                <item.icon className="h-4 w-4 shrink-0 text-moss" aria-hidden="true" />
                <span className="min-w-0 truncate">{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 max-w-full flex-1 overflow-x-hidden py-0 lg:py-2">{children}</div>
      </div>
    </main>
  );
}
