"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const isLinkActive = (path: string) => {
    if (path === '/jobs') {
      return pathname.startsWith('/jobs') || pathname.startsWith('/candidates');
    }
    return pathname === path;
  };

  const navLinks = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Job Postings", href: "/jobs", icon: Briefcase },
  ];

  return (
    <nav className="bg-slate-950/80 border-b border-slate-900 sticky top-0 z-50 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-200">
            AI
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-white">
            Resume Screener
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "bg-blue-950/50 text-blue-400 border border-blue-900/50"
                    : "text-slate-400 hover:bg-slate-900/50 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* User profile */}
        <div className="flex items-center gap-4">
          <div className="text-sm font-medium text-slate-400 hidden sm:block">
            Welcome, <span className="font-semibold text-slate-200">Jayasri</span>
          </div>
          <div className="w-10 h-10 bg-gradient-to-tr from-slate-800 to-slate-700 text-white rounded-full flex items-center justify-center font-bold shadow-md cursor-pointer border border-slate-700 hover:scale-105 transition-transform duration-200">
            JS
          </div>
        </div>
      </div>
    </nav>
  );
}