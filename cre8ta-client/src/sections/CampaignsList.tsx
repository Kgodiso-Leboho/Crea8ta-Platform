import { useState, useEffect, useMemo, useCallback } from "react";
import {
  campaignService,
  type Campaign,
  type CampaignApplication,
} from "../api/campaignService";
import { type PageRoute } from "../types";
import { Button } from "../components/ui/Button";
import { Badge, type BadgeVariant } from "../components/ui/Badge";
import { Icon, type IconName } from "../components/ui/Icon";

type FilterStatus = "all" | "draft" | "active" | "completed";

interface CampaignsListProps {
  brand?: boolean;
  onNavigate?: (page: PageRoute) => void;
  onCreateCampaign?: () => void;
}

interface FilterOption {
  id: FilterStatus;
  label: string;
  icon: IconName;
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: "all", label: "All", icon: "grid" },
  { id: "draft", label: "Drafts", icon: "copy" },
  { id: "active", label: "Active", icon: "check" },
  { id: "completed", label: "Completed", icon: "briefcase" },
];

const getStatusBadgeVariant = (status?: string): BadgeVariant => {
  const s = (status || "").toLowerCase();
  if (s === "active" || s === "accepted" || s === "approved") return "green";
  if (s === "draft" || s === "pending") return "gold";
  return "gray";
};

export const CampaignsList = ({
  brand = false,
  onCreateCampaign,
}: CampaignsListProps) => {
  const [items, setItems] = useState<(Campaign | CampaignApplication)[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = brand
        ? await campaignService.getMyCampaigns()
        : await campaignService.getMyApplications();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load campaigns");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [brand]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const handlePublish = async (id: string) => {
    setActionId(id);
    try {
      const updated = await campaignService.publishCampaign(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated, status: "active" } : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish campaign");
    } finally {
      setActionId(null);
    }
  };

  const handleClose = async (id: string) => {
    setActionId(id);
    try {
      const updated = await campaignService.closeCampaign(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updated, status: "completed" } : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to close campaign");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionId(id);
    try {
      await campaignService.deleteCampaign(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete campaign");
    } finally {
      setActionId(null);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const campaign = brand
        ? (item as Campaign)
        : (item as CampaignApplication).campaign;

      if (!campaign) return false;
      if (filter === "all") return true;

      return (campaign.status || "").toLowerCase() === filter;
    });
  }, [items, filter, brand]);

  if (loading) {
    return (
      <div style={{ padding: 60, textAlign: "center" }}>
        <Icon name="loader" size={40} className="animate-spin" />
        <p style={{ marginTop: 12, color: "var(--muted)" }}>Fetching data...</p>
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 26,
            fontWeight: 800,
          }}
        >
          {brand ? "Your Campaigns" : "My Applications"}
        </h1>
        {brand && onCreateCampaign && (
          <Button variant="gold" onClick={onCreateCampaign}>
            <Icon name="plus" size={16} /> New Campaign
          </Button>
        )}
      </div>

      {error && (
        <div
          className="card"
          style={{
            marginBottom: 16,
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#FF006E",
            background: "rgba(255,0,110,0.08)",
          }}
        >
          <span style={{ fontSize: 13 }}>{error}</span>
          <Button variant="ghost" size="sm" onClick={fetchCampaigns}>
            Retry
          </Button>
        </div>
      )}

      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {FILTER_OPTIONS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`btn ${filter === f.id ? "btn-gold" : "btn-ghost"} btn-sm`}
            >
              <Icon name={f.icon} size={14} /> {f.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => {
            const isApp = !brand;
            const application = isApp ? (item as CampaignApplication) : null;
            const data = isApp ? application!.campaign : (item as Campaign);
            const displayStatus = isApp && application?.status ? application.status : data.status;
            const isBusy = actionId === data.id;
            const appCount = data.applications?.length ?? 0;

            return (
              <div key={item.id} className="card" style={{ padding: 20 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: 16,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                      <Badge variant={getStatusBadgeVariant(displayStatus)}>
                        {displayStatus}
                      </Badge>
                      <Badge variant="orange">{data.category}</Badge>
                      {brand && (
                        <Badge variant="purple">
                          {appCount} {appCount === 1 ? "Application" : "Applications"}
                        </Badge>
                      )}
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: 18 }}>{data.title}</h3>
                    <p
                      style={{
                        color: "var(--muted)",
                        fontSize: 13,
                        marginTop: 8,
                        lineHeight: 1.5,
                      }}
                    >
                      {data.description?.length > 140
                        ? `${data.description.substring(0, 140)}...`
                        : data.description}
                    </p>
                    <div style={{ display: "flex", gap: 20, marginTop: 12, fontSize: 13 }}>
                      <div style={{ fontWeight: 700, color: "#FF6B35" }}>
                        R{data.budget?.toLocaleString()}
                      </div>
                      <div style={{ color: "var(--muted)" }}>{data.platform}</div>
                      {data.deadline && (
                        <div style={{ color: "var(--muted)" }}>
                          Due {new Date(data.deadline).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>

                  {brand && (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {data.status === "draft" && (
                        <Button
                          variant="gold"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handlePublish(data.id)}
                        >
                          {isBusy ? "Publishing..." : "Publish"}
                        </Button>
                      )}
                      {data.status === "active" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleClose(data.id)}
                        >
                          Close Campaign
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleDelete(data.id)}
                      >
                        <Icon name="trash" size={14} />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div
            className="card"
            style={{
              textAlign: "center",
              padding: 60,
              border: "2px dashed var(--border)",
              color: "var(--muted)",
            }}
          >
            <p>No campaigns found.</p>
          </div>
        )}
      </div>
    </div>
  );
};