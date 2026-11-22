import { useState, useEffect, type ReactNode } from "react";
import type { PageRoute, UserRole } from "../../types";
import { Sidebar } from "./Sidebar";
import { Icon } from "../ui/Icon";

interface DashboardLayoutProps {
  role: UserRole;
  activeSection: string;
  onSection: (section: string) => void;
  onNavigate: (page: PageRoute) => void;
  children: ReactNode;
}

export const DashboardLayout = ({
  role,
  activeSection,
  onSection,
  onNavigate,
  children,
}: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const handleSectionChange = (newSection: string) => {
    onSection(newSection);
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-root">
      <button
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        <Icon name="menu" size={20} color="var(--white)" />
      </button>

      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar
        role={role}
        activeSection={activeSection}
        onSection={handleSectionChange}
        onNavigate={onNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dashboard-main">{children}</main>

      <style>{`
        .dashboard-root { display: flex; min-height: 100vh; background: var(--surface); }
        .dashboard-main { flex: 1; margin-left: 240px; padding: clamp(24px, 4vw, 40px); min-width: 0; width: 100%; }
        .mobile-menu-btn { display: none; }
        .sidebar-backdrop { display: none; }
        .dash-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
        .dash-title { font-family: var(--font-display); font-size: clamp(20px, 3vw, 28px); font-weight: 800; margin-bottom: 4px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
        .dash-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px) {
          .dashboard-main { margin-left: 0; padding: 72px 16px 24px; }
          .mobile-menu-btn { display: flex; align-items: center; justify-content: center; position: fixed; top: 16px; left: 16px; z-index: 200; width: 44px; height: 44px; background: var(--gold); border: none; border-radius: 12px; }
          .sidebar-backdrop { display: block; position: fixed; inset: 0; background: rgba(0,0,0,.45); backdrop-filter: blur(3px); z-index: 49; }
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .dash-two-col { grid-template-columns: 1fr; }
          .dash-header { flex-direction: column; align-items: flex-start; }
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};