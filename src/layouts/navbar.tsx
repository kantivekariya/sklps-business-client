import clsx from "clsx";
import { LogOut, Menu, PlusCircle, User, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useUserAuth } from "@/modules/auth/user-auth-context";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Directory", path: "/directory" },
  { name: "Jobs", path: "/jobs" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();
  const { user, logout } = useUserAuth();
  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between" style={{ minHeight: 64 }}>
          {/* ── Logo ── */}
          <div className="shrink-0 py-2">
            <Logo iconSize={48} />
          </div>

          {/* ── Desktop nav links — center ── */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={clsx(
                  "px-4 py-2 rounded-md text-[13.5px] font-medium transition-all",
                  isActive(link.path)
                    ? "text-primary bg-accent font-semibold"
                    : "text-foreground/60 hover:text-foreground hover:bg-wash"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* ── Desktop action buttons ── */}
          <div className="hidden md:flex items-center gap-2.5">
            <Link to="/business-login">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-md font-medium text-[13px] h-9 px-4 text-foreground/65 hover:text-foreground"
              >
                Business Login
              </Button>
            </Link>
            {user ? (
              <div className="flex items-center gap-1">
                <span className="flex max-w-[140px] items-center gap-1.5 truncate px-2 text-[13px] font-medium text-foreground/80">
                  <User className="h-4 w-4 shrink-0 text-primary" />
                  <span className="truncate">{user.name}</span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="h-9 gap-1.5 rounded-md px-3 text-[13px] text-foreground/65 hover:text-foreground"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Log out
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 rounded-md px-4 text-[13px] font-medium text-foreground/65 hover:text-foreground"
                >
                  Log in
                </Button>
              </Link>
            )}
            <Link to="/add-business">
              <Button size="sm" className="rounded-md font-semibold text-[13px] px-5 h-9 gap-1.5">
                <PlusCircle className="h-3.5 w-3.5" />
                Add Business
              </Button>
            </Link>
          </div>

          {/* ── Mobile toggle ── */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-foreground/60 hover:text-foreground hover:bg-wash transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile menu ── */}
      {isOpen && (
        <div className="md:hidden border-t bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={clsx(
                "block px-4 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive(link.path)
                  ? "bg-primary/10 text-primary"
                  : "text-foreground/65 hover:bg-wash hover:text-foreground"
              )}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <Button
                variant="outline"
                className="w-full rounded-md"
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out ({user.name})
              </Button>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full rounded-md">
                  Log in / Register
                </Button>
              </Link>
            )}
            <Link to="/business-login" onClick={() => setIsOpen(false)}>
              <Button variant="outline" className="w-full rounded-md">
                Business Login
              </Button>
            </Link>
            <Link to="/add-business" onClick={() => setIsOpen(false)}>
              <Button className="w-full rounded-md">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Your Business
              </Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
