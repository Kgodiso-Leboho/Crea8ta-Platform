import { useState, useEffect } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import { Button } from "../components/ui/Button";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import { Icon } from "../components/ui/Icon";
import { CreatorProfilePage } from "./CreatorProfilePage";
import { CampaignsList } from "../sections/CampaignsList";
import { MarketplacePage } from "./MarketplacePage";
import { AIToolsPage } from "./AIToolsPage";
import { AnalyticsSection } from "../sections/AnalyticsSection";
import { EarningsSection } from "../sections/EarningsSection";

export const CreatorDashboard = ({ section, onSection, onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem("cre8ta_current_user");
    if (rawUser) {
      setCurrentUser(JSON.parse(rawUser));
    } else {
      onNavigate("login");
    }
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, [onNavigate]);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  const greeting = new Date().getHours() < 12 ? "Good morning" : 
                 new Date().getHours() < 18 ? "Good afternoon" : "Good evening";
  
  const userName = currentUser?.name?.split(" ")[0] || "Creator";
  const profile = currentUser?.creatorProfile || {};

  const handleSectionChange = (newSection) => {
    onSection(newSection);
    setSidebarOpen(false);
  };

  const content = {
    overview: (
      <div style={{ animation: "fadeUp .4s ease" }}>
        <div className="dash-header">
          <div>
            <h1 className="dash-title">{greeting}, {userName}</h1>
            <p style={{ color: "var(--muted)", fontSize: 14 }}>
              Manage your creator profile and explore new opportunities.
            </p>
          </div>
          <Button variant="gold" size="sm" onClick={() => handleSectionChange("marketplace")}>
            <Icon name="grid" size={14} /> Browse Campaigns
          </Button>
        </div>

        <div className="stats-grid">
          <StatCard label="Total Earnings" value={`R${profile.totalEarnings || 0}`} delta="+0%" icon="dollar" loading={loading} />
          <StatCard label="Monthly Views" value={profile.monthlyViews?.toLocaleString() || "0"} delta="+0%" icon="eye" color="#3B82F6" loading={loading} />
          <StatCard label="Active Campaigns" value={profile.activeCampaigns || "0"} delta="+0" icon="briefcase" color="#8B5CF6" loading={loading} />
          <StatCard label="Engagement Rate" value={`${profile.engagement || 0}%`} delta="+0%" icon="trending" color="#10B981" loading={loading} />
        </div>

        <div className="dash-two-col">
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>Activity Feed</h3>
            </div>
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
              <Icon name="sparkle" size={24} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p style={{ fontSize: 13 }}>No recent activity. Apply to campaigns to see updates here!</p>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>Profile Completion</h3>
              <span style={{ fontSize: 18, fontWeight: 800, color: "var(--gold-dark)" }}>
                {currentUser?.verified ? "100%" : "40%"}
              </span>
            </div>
            <div className="progress" style={{ marginBottom: 24 }}>
              <div className="progress-bar" style={{ width: currentUser?.verified ? "100%" : "40%" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { text: "Verify email address", done: !!currentUser?.emailVerified },
                { text: "Complete bio & location", done: !!currentUser?.bio },
                { text: "Connect social links", done: Object.keys(profile.socialLinks || {}).length > 0 },
                { text: "Set monthly views & rates", done: !!profile.avgRate }
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                  <div style={{ width: 20, height: 20, borderRadius: "50%", background: item.done ? "var(--gold)" : "var(--surface-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {item.done && <Icon name="check" size={11} color="var(--ink)" />}
                  </div>
                  <span style={{ color: item.done ? "var(--ink)" : "var(--muted)" }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    profile: <CreatorProfilePage isOwner onNavigate={onNavigate} />,
    campaigns: <CampaignsList onNavigate={onNavigate} />,
    marketplace: <MarketplacePage onNavigate={onNavigate} />,
    "ai-tools": <AIToolsPage />,
    analytics: <AnalyticsSection />,
    earnings: <EarningsSection onNavigate={onNavigate} />
  };

  if (!currentUser) return null;

  return (
    <div className="dashboard-root">
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
        <Icon name="menu" size={20} color="var(--white)" />
      </button>

      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <Sidebar
        role="creator"
        activeSection={section}
        onSection={handleSectionChange}
        onNavigate={onNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="dashboard-main">
        {content[section] || content.overview}
      </main>

      <style>{`
        .dashboard-root { display: flex; min-height: 100vh; background: var(--surface); }
        .dashboard-main { flex: 1; margin-left: 240px; padding: clamp(24px, 4vw, 40px); min-width: 0; width: 100%; }
        .mobile-menu-btn { display: none; }
        .sidebar-backdrop { display: none; }
        .dash-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
        .dash-title { font-family: var(--font-display); font-size: clamp(20px, 3vw, 28px); font-weight: 800; margin-bottom: 4px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
        .dash-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .progress { height: 8px; background: var(--surface-2); border-radius: 4px; overflow: hidden; }
        .progress-bar { height: 100%; background: var(--gold); transition: width 0.3s ease; }
        @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px) {
          .dashboard-main { margin-left: 0; padding: 72px 16px 24px; }
          .mobile-menu-btn { display: flex; align-items: center; justify-content: center; position: fixed; top: 16px; left: 16px; z-index: 200; width: 44px; height: 44px; background: var(--gold); border-radius: 12px; border: none; }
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