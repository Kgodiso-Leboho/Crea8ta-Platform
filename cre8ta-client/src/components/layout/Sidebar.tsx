import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { type PageRoute, type UserRole } from "../../types";
import { Icon } from "../ui/Icon";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";

interface SidebarProps {
  role?: UserRole;
  activeSection: string;
  onSection: (section: string) => void;
  onNavigate: (page: PageRoute) => void;
  isOpen?: boolean;
  onClose?: (() => void) | null;
}

interface NavLink {
  id: string;
  icon: string;
  label: string;
}

const CREATOR_LINKS: NavLink[] = [
  { id: "overview", icon: "home", label: "Overview" },
  { id: "profile", icon: "user", label: "My Profile" },
  { id: "campaigns", icon: "briefcase", label: "Campaigns" },
  { id: "marketplace", icon: "grid", label: "Marketplace" },
  { id: "ai-tools", icon: "zap", label: "AI Tools" },
  { id: "earnings", icon: "dollar", label: "Earnings" },
  { id: "analytics", icon: "chart", label: "Analytics" },
];

const BRAND_LINKS: NavLink[] = [
  { id: "brand-overview", icon: "home", label: "Overview" },
  { id: "campaigns", icon: "briefcase", label: "Campaigns" },
  { id: "discover", icon: "search", label: "Discover Creators" },
  { id: "create-campaign", icon: "plus", label: "Create Campaign" },
  { id: "analytics", icon: "chart", label: "Analytics" },
];

export const Sidebar = ({
  role = "creator",
  activeSection,
  onSection,
  onNavigate,
  isOpen = false,
  onClose = null,
}: SidebarProps) => {
  const { user, logout } = useAuth();

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const displayName =
    user?.brandProfile?.companyName ||
    user?.name ||
    [user?.firstName, user?.first_name].find(Boolean) ||
    (role === "creator" ? "Creator" : "Brand");

  const links = role === "creator" ? CREATOR_LINKS : BRAND_LINKS;
  const badgeVariant = role === "creator" ? "pink" : "purple";
  const badgeLabel = role === "creator" ? "Creator" : "Brand";
  const hasRing = Boolean(user?.verified || user?.emailVerified || user?.is_verified);

  const handleLinkClick = (linkId: string) => {
    onSection(linkId);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    onNavigate("landing");
  };

  return (
    <>
      {isOpen && onClose && (
        <div
          onClick={onClose}
          style={{
            display: "none",
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(2px)",
            zIndex: 49,
          }}
          className="sidebar-backdrop"
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div
              style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}
              onClick={() => onNavigate("landing")}
            >
              <div
                className="gold-gradient"
                style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
              >
                <Icon name="sparkle" size={14} color="#0D0D0D" />
              </div>
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 18 }}>Cre8ta</span>
            </div>

            {onClose && isOpen && (
              <button
                onClick={onClose}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 8,
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="x" size={18} color="var(--muted)" />
              </button>
            )}
          </div>
        </div>

        <div style={{ padding: "12px 0", flex: 1, overflowY: "auto" }}>
          <div style={{ padding: "4px 16px 8px", fontSize: 11, fontWeight: 600, color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            {role === "creator" ? "Creator Hub" : "Brand Hub"}
          </div>

          {links.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <div
                key={link.id}
                className={`sidebar-link ${isActive ? "active" : ""}`}
                onClick={() => handleLinkClick(link.id)}
                style={{
                  animation: "slideIn .3s ease both",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 16px",
                  margin: "2px 8px",
                  borderRadius: 10,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  background: isActive ? "var(--gold)" : "transparent",
                  color: isActive ? "var(--ink)" : "var(--muted)",
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                <Icon name={link.icon} size={16} color={isActive ? "var(--ink)" : "var(--muted)"} />
                <span style={{ fontSize: 14 }}>{link.label}</span>
              </div>
            );
          })}
        </div>

        <div style={{ padding: 16, borderTop: "1px solid var(--border)", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <Avatar
              name={displayName}
              image={user?.avatar}
              size={36}
              ring={hasRing}
            />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</div>
              <Badge variant={badgeVariant}>{badgeLabel}</Badge>
            </div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ width: "100%", justifyContent: "center", gap: 6, padding: "8px 12px", cursor: "pointer" }}
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
};