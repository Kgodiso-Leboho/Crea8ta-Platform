import { useState, useEffect } from "react";
import { Sidebar } from "../components/layout/Sidebar";
import { Button } from "../components/ui/Button";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon } from "../components/ui/Icon";
import { CampaignsList } from "../sections/CampaignsList";
import { DiscoverCreators } from "./DiscoverCreators";
import { MarketplacePage } from "./MarketplacePage";
import { CreateCampaignPage } from "./CreateCampaignPage";
import { AnalyticsSection } from "../sections/AnalyticsSection";

export const BrandDashboard = ({ section, onSection, onNavigate }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [liveMetrics, setLiveMetrics] = useState({
    activeCampaigns: "0",
    totalApplications: "0",
    totalSpend: "R0",
    avgEngagement: "0%"
  });

  useEffect(() => {
    const rawUser = localStorage.getItem("cre8ta_current_user");
    if (rawUser) {
      const user = JSON.parse(rawUser);
      setCurrentUser(user);
      
      if (user.brandProfile?.metrics) {
        setLiveMetrics({
          activeCampaigns: String(user.brandProfile.metrics.activeCampaigns || 0),
          totalApplications: String(user.brandProfile.metrics.totalApplications || 0),
          totalSpend: `R${user.brandProfile.metrics.totalSpend?.toLocaleString() || 0}`,
          avgEngagement: `${user.brandProfile.metrics.avgEngagement || 0}%`
        });
      }
    } else {
      onNavigate("login");
    }
    setLoading(false);
  }, [onNavigate]);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [sidebarOpen]);

  const brandName = currentUser?.name || "Brand";
  const greeting = new Date().getHours() < 12 ? "Good morning" : "Good afternoon";

  const handleSectionChange = (newSection) => {
    onSection(newSection);
    setSidebarOpen(false);
  };

  const content = {
    "brand-overview": (
      <div style={{ animation: "fadeUp .4s ease" }}>
        <div className="bdash-header">
          <div>
            <h1 className="bdash-title">{greeting}, {brandName}!</h1>
            <p style={{ color: "var(--muted)", fontSize: 14 }}>Manage campaigns and discover South African talent.</p>
          </div>
          <Button variant="gold" onClick={() => handleSectionChange("create-campaign")} size="sm">
            <Icon name="plus" size={16} /> New Campaign
          </Button>
        </div>

        <div className="bdash-stats-grid">
          <StatCard label="Active Campaigns" value={liveMetrics.activeCampaigns} icon="briefcase" color="#8B5CF6" />
          <StatCard label="Total Applications" value={liveMetrics.totalApplications} delta="+0" icon="user" color="#FF6B35" />
          <StatCard label="Total Spend" value={liveMetrics.totalSpend} delta="0%" icon="dollar" color="#FFE600" />
          <StatCard label="Avg. Engagement" value={liveMetrics.avgEngagement} delta="0%" icon="trending" color="#10B981" />
        </div>

        <div className="bdash-two-col">
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>Live Campaigns</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => handleSectionChange("campaigns")}>View all</button>
            </div>
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
              <Icon name="briefcase" size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
              <p>No active campaigns found. Create your first one to get started!</p>
            </div>
          </div>

          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>Top Matches</h3>
              <Badge variant="pink" icon="zap">AI Powered</Badge>
            </div>
            <div style={{ textAlign: "center", padding: "40px 0", color: "var(--muted)" }}>
               <p style={{ fontSize: 14 }}>Complete your brand profile to see AI matches.</p>
               <Button variant="ghost" size="sm" onClick={() => handleSectionChange("discover")} style={{ marginTop: 12 }}>
                Browse Creators
              </Button>
            </div>
          </div>
        </div>
      </div>
    ),
    campaigns: <CampaignsList onNavigate={onNavigate} brand />,
    discover: <DiscoverCreators onNavigate={onNavigate} />,
    marketplace: <MarketplacePage onNavigate={onNavigate} />,
    "create-campaign": <CreateCampaignPage onSection={handleSectionChange} />,
    analytics: <AnalyticsSection />,
  };

  if (loading) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", background: "var(--surface)", alignItems: "center", justifyContent: "center" }}>
        <Icon name="loader" size={48} color="#FF6B35" />
      </div>
    );
  }

  return (
    <div className="bdash-root">
      <button className="bdash-menu-btn" onClick={() => setSidebarOpen(true)}>
        <Icon name="menu" size={20} color="var(--white)" />
      </button>

      {sidebarOpen && <div className="bdash-backdrop" onClick={() => setSidebarOpen(false)} />}

      <Sidebar
        role="brand"
        activeSection={section}
        onSection={handleSectionChange}
        onNavigate={onNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="bdash-main">
        {content[section] || content["brand-overview"]}
      </main>

      <style>{`
        .bdash-root { display: flex; min-height: 100vh; background: var(--surface); }
        .bdash-main { flex: 1; margin-left: 240px; padding: clamp(24px, 4vw, 40px); min-width: 0; width: 100%; }
        .bdash-menu-btn { display: none; }
        .bdash-backdrop { display: none; }
        .bdash-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 28px; flex-wrap: wrap; }
        .bdash-title { font-family: var(--font-display); font-size: clamp(20px, 3vw, 28px); font-weight: 800; margin-bottom: 4px; }
        .bdash-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
        .bdash-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 1024px) { .bdash-stats-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px) {
          .bdash-main { margin-left: 0; padding: 72px 16px 24px; }
          .bdash-menu-btn { display: flex; align-items: center; justify-content: center; position: fixed; top: 16px; left: 16px; z-index: 200; width: 44px; height: 44px; background: var(--gold); border: none; border-radius: 12px; }
          .bdash-backdrop { display: block; position: fixed; inset: 0; background: rgba(0,0,0,.45); backdrop-filter: blur(3px); z-index: 49; }
          .bdash-stats-grid { grid-template-columns: 1fr 1fr; }
          .bdash-two-col { grid-template-columns: 1fr; }
          .bdash-header { flex-direction: column; align-items: flex-start; }
        }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};