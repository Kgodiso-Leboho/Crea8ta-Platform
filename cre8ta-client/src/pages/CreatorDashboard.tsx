import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { type PageRoute } from "../types";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Button } from "../components/ui/Button";
import { StatCard } from "../components/ui/StatCard";
import { Icon } from "../components/ui/Icon";
import { CreatorProfilePage } from "./CreatorProfilePage";
import { CampaignsList } from "../sections/CampaignsList";
import { MarketplacePage } from "./MarketplacePage";
import { AIToolsPage } from "./AIToolsPage";
import { AnalyticsSection } from "../sections/AnalyticsSection";
import { EarningsSection } from "../sections/EarningsSection";

interface CreatorDashboardProps {
  section: string;
  onSection: (section: string) => void;
  onNavigate: (page: PageRoute) => void;
}

export const CreatorDashboard = ({
  section,
  onSection,
  onNavigate,
}: CreatorDashboardProps) => {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      onNavigate("login");
    }
  }, [loading, user, onNavigate]);

  if (!loading && !user) return null;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const rawName = user?.firstName || user?.first_name || user?.name || "";
  const firstName = rawName.split(" ")[0] || "Creator";
  const profile = user?.creatorProfile || {};

  const checklist = [
    {
      text: "Verify email address",
      done: Boolean(user?.emailVerified || user?.is_verified || user?.verified),
    },
    {
      text: "Complete bio & location",
      done: Boolean(user?.bio),
    },
    {
      text: "Connect social links",
      done: Object.keys(profile.socialLinks || {}).length > 0,
    },
    {
      text: "Set monthly views & rates",
      done: Boolean(profile.avgRate),
    },
  ];

  const completedCount = checklist.filter((item) => item.done).length;
  const completionPct = Math.round((completedCount / checklist.length) * 100);

  const renderSection = () => {
    switch (section) {
      case "profile":
        return <CreatorProfilePage isOwner onNavigate={onNavigate} />;
      case "campaigns":
        return <CampaignsList onNavigate={onNavigate} />;
      case "marketplace":
        return <MarketplacePage onNavigate={onNavigate} />;
      case "ai-tools":
        return <AIToolsPage />;
      case "analytics":
        return <AnalyticsSection />;
      case "earnings":
        return <EarningsSection onNavigate={onNavigate} />;
      default:
        return (
          <div style={{ animation: "fadeUp .4s ease" }}>
            <div className="dash-header">
              <div>
                <h1 className="dash-title">
                  {greeting}, {firstName}
                </h1>
                <p style={{ color: "var(--muted)", fontSize: 14 }}>
                  Manage your creator profile and explore new opportunities.
                </p>
              </div>
              <Button
                variant="gold"
                size="sm"
                onClick={() => onSection("marketplace")}
              >
                <Icon name="grid" size={14} /> Browse Campaigns
              </Button>
            </div>

            <div className="stats-grid">
              <StatCard
                label="Total Earnings"
                value={`R${(profile.totalEarnings ?? 0).toLocaleString()}`}
                delta="+0%"
                icon="dollar"
                loading={loading}
              />
              <StatCard
                label="Monthly Views"
                value={(profile.monthlyViews ?? 0).toLocaleString()}
                delta="+0%"
                icon="eye"
                color="#3B82F6"
                loading={loading}
              />
              <StatCard
                label="Active Campaigns"
                value={profile.activeCampaigns ?? 0}
                delta="+0"
                icon="briefcase"
                color="#8B5CF6"
                loading={loading}
              />
              <StatCard
                label="Engagement Rate"
                value={`${profile.engagement ?? 0}%`}
                delta="+0%"
                icon="trending"
                color="#10B981"
                loading={loading}
              />
            </div>

            <div className="dash-two-col">
              <div className="card">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 20,
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    Activity Feed
                  </h3>
                </div>
                <div
                  style={{
                    textAlign: "center",
                    padding: "40px 0",
                    color: "var(--muted)",
                  }}
                >
                  <Icon
                    name="sparkle"
                    size={24}
                    style={{ marginBottom: 12, opacity: 0.5 }}
                  />
                  <p style={{ fontSize: 13 }}>
                    No recent activity. Apply to campaigns to see updates here!
                  </p>
                </div>
              </div>

              <div className="card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <h3
                    style={{
                      fontFamily: "var(--font-display)",
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    Profile Completion
                  </h3>
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: "var(--gold-dark)",
                    }}
                  >
                    {completionPct}%
                  </span>
                </div>
                <div
                  style={{
                    height: 8,
                    background: "var(--surface-2)",
                    borderRadius: 4,
                    overflow: "hidden",
                    marginBottom: 24,
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      background: "var(--gold)",
                      transition: "width 0.3s ease",
                      width: `${completionPct}%`,
                    }}
                  />
                </div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 12 }}
                >
                  {checklist.map((item) => (
                    <div
                      key={item.text}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        fontSize: 13,
                      }}
                    >
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: "50%",
                          background: item.done
                            ? "var(--gold)"
                            : "var(--surface-2)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.done && (
                          <Icon name="check" size={11} color="var(--ink)" />
                        )}
                      </div>
                      <span
                        style={{
                          color: item.done ? "var(--ink)" : "var(--muted)",
                        }}
                      >
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout
      role="creator"
      activeSection={section}
      onSection={onSection}
      onNavigate={onNavigate}
    >
      {renderSection()}
    </DashboardLayout>
  );
};