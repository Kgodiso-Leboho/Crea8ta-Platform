import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { type PageRoute } from "../types";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Button } from "../components/ui/Button";
import { StatCard } from "../components/ui/StatCard";
import { Badge } from "../components/ui/Badge";
import { Icon } from "../components/ui/Icon";
import { CampaignsList } from "../sections/CampaignsList";
import { DiscoverCreators } from "./DiscoverCreators";
import { MarketplacePage } from "./MarketplacePage";
import { CreateCampaignPage } from "./CreateCampaignPage";
import { AnalyticsSection } from "../sections/AnalyticsSection";

interface BrandDashboardProps {
  section: string;
  onSection: (section: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export const BrandDashboard = ({ section, onSection, onNavigate }: BrandDashboardProps) => {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      onNavigate("login");
    }
  }, [loading, user, onNavigate]);

  if (!loading && !user) return null;

  const brandName = user?.brandProfile?.companyName || user?.name || "Brand";
  const metrics = user?.brandProfile?.metrics || {};
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const renderSection = () => {
    switch (section) {
      case "campaigns":
        return <CampaignsList onNavigate={onNavigate} brand />;
      case "discover":
        return <DiscoverCreators onNavigate={onNavigate} />;
      case "marketplace":
        return <MarketplacePage onNavigate={onNavigate} />;
      case "create-campaign":
        return <CreateCampaignPage onSection={onSection} />;
      case "analytics":
        return <AnalyticsSection />;
      default:
        return (
          <div style={{ animation: "fadeUp .4s ease" }}>
            <div className="dash-header">
              <div>
                <h1 className="dash-title">{greeting}, {brandName}!</h1>
                <p style={{ color: "var(--muted)", fontSize: 14 }}>
                  Manage campaigns and discover South African talent.
                </p>
              </div>
              <Button variant="gold" onClick={() => onSection("create-campaign")} size="sm">
                <Icon name="plus" size={16} /> New Campaign
              </Button>
            </div>

            <div className="stats-grid">
              <StatCard
                label="Active Campaigns"
                value={metrics.activeCampaigns ?? 0}
                icon="briefcase"
                color="#8B5CF6"
                loading={loading}
              />
              <StatCard
                label="Total Applications"
                value={metrics.totalApplications ?? 0}
                delta="+0"
                icon="user"
                color="#FF6B35"
                loading={loading}
              />
              <StatCard
                label="Total Spend"
                value={`R${(metrics.totalSpend ?? 0).toLocaleString()}`}
                delta="0%"
                icon="dollar"
                color="#FFE600"
                loading={loading}
              />
              <StatCard
                label="Avg. Engagement"
                value={`${metrics.avgEngagement ?? 0}%`}
                delta="0%"
                icon="trending"
                color="#10B981"
                loading={loading}
              />
            </div>

            <div className="dash-two-col">
              <div className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>Live Campaigns</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => onSection("campaigns")}>
                    View all
                  </button>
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
                  <Button variant="ghost" size="sm" onClick={() => onSection("discover")} style={{ marginTop: 12 }}>
                    Browse Creators
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout
      role="brand"
      activeSection={section}
      onSection={onSection}
      onNavigate={onNavigate}
    >
      {renderSection()}
    </DashboardLayout>
  );
};