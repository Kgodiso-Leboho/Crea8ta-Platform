import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { campaignService, type Campaign } from "../api/campaignService";
import { type PageRoute } from "../types";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Icon } from "../components/ui/Icon";

interface MarketplacePageProps {
  onNavigate?: (page: PageRoute) => void;
}

const CATEGORIES = ["Fashion", "Tech", "Food", "Travel", "Lifestyle", "Fitness"] as const;
const PLATFORMS = ["Instagram", "TikTok", "YouTube", "Twitter"] as const;
const BUDGET_RANGES = ["Under R10K", "R10K–R20K", "R20K+"] as const;

export const MarketplacePage = ({ onNavigate }: MarketplacePageProps) => {
  const { user } = useAuth();
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [applying, setApplying] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const [appliedIds, setAppliedIds] = useState<(string | number)[]>(() => {
    try {
      const saved = localStorage.getItem("cre8ta_applied_campaigns");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");
  const [selectedBudget, setSelectedBudget] = useState<string>("all");

  useEffect(() => {
    const loadCampaigns = async () => {
      try {
        const data = await campaignService.getCampaigns();
        setCampaigns(Array.isArray(data) ? data : []);
      } catch {
        setCampaigns([]);
      } finally {
        setLoading(false);
      }
    };

    loadCampaigns();
  }, []);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      const catMatch = selectedCategory === "all" || c.category === selectedCategory;
      const platMatch = selectedPlatform === "all" || c.platform === selectedPlatform;

      let budgetMatch = true;
      if (selectedBudget === "Under R10K") budgetMatch = c.budget < 10000;
      else if (selectedBudget === "R10K–R20K") budgetMatch = c.budget >= 10000 && c.budget <= 20000;
      else if (selectedBudget === "R20K+") budgetMatch = c.budget > 20000;

      return catMatch && platMatch && budgetMatch;
    });
  }, [campaigns, selectedCategory, selectedPlatform, selectedBudget]);

  const openCampaignModal = (campaign: Campaign) => {
    setFeedback(null);
    setSelectedCampaign(campaign);
  };

  const handleApply = async (campaign: Campaign) => {
    if (!user) {
      onNavigate?.("login");
      return;
    }

    if (user.role !== "creator") {
      setFeedback({ type: "error", text: "Only creator accounts can apply to campaigns." });
      return;
    }

    setApplying(true);
    setFeedback(null);

    try {
      await campaignService.applyToCampaign(campaign.id);
      const updated = [...appliedIds, campaign.id];
      setAppliedIds(updated);
      localStorage.setItem("cre8ta_applied_campaigns", JSON.stringify(updated));
      setFeedback({ type: "success", text: "Application submitted successfully!" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to submit application.",
      });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Icon name="loader" size={40} className="animate-spin" />
      </div>
    );
  }

  const isAlreadyApplied = selectedCampaign ? appliedIds.includes(selectedCampaign.id) : false;

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      {selectedCampaign && (
        <div className="modal-backdrop" onClick={() => setSelectedCampaign(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <Badge variant="orange">{selectedCampaign.category}</Badge>
                  <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 10 }}>{selectedCampaign.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedCampaign(null)}
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                  aria-label="Close modal"
                >
                  <Icon name="x" size={20} />
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                <div style={{ background: "var(--surface)", padding: 14, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>BUDGET</div>
                  <div style={{ fontWeight: 700, color: "#FF6B35" }}>
                    R{selectedCampaign.budget?.toLocaleString()}
                  </div>
                </div>
                <div style={{ background: "var(--surface)", padding: 14, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>DEADLINE</div>
                  <div style={{ fontWeight: 700 }}>
                    {selectedCampaign.deadline
                      ? new Date(selectedCampaign.deadline).toLocaleDateString()
                      : "No Deadline"}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6, marginBottom: 20 }}>
                {selectedCampaign.description}
              </p>

              {feedback && (
                <div
                  style={{
                    fontSize: 13,
                    padding: 10,
                    borderRadius: 8,
                    marginBottom: 16,
                    textAlign: "center",
                    color: feedback.type === "error" ? "#FF006E" : "#15803D",
                    background: feedback.type === "error" ? "rgba(255,0,110,0.1)" : "rgba(21,128,61,0.1)",
                  }}
                >
                  {feedback.text}
                </div>
              )}

              <Button
                variant="gold"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => handleApply(selectedCampaign)}
                disabled={applying || isAlreadyApplied}
              >
                {applying ? "Submitting..." : isAlreadyApplied ? "Already Applied" : "Apply Now"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Campaign Marketplace</h1>
        <p style={{ color: "var(--muted)" }}>Find your next brand partnership.</p>
      </div>

      <div
        className="card"
        style={{
          padding: 20,
          marginBottom: 24,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: 12,
        }}
      >
        <select className="input" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select className="input" value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)}>
          <option value="all">All Platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select className="input" value={selectedBudget} onChange={(e) => setSelectedBudget(e.target.value)}>
          <option value="all">All Budgets</option>
          {BUDGET_RANGES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
        {filteredCampaigns.length > 0 ? (
          filteredCampaigns.map((c) => (
            <div key={c.id} className="card" style={{ cursor: "pointer" }} onClick={() => openCampaignModal(c)}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                <h3 style={{ fontWeight: 700 }}>{c.title}</h3>
                {appliedIds.includes(c.id) && <Badge variant="green">Applied</Badge>}
              </div>
              <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>
                {c.description?.length > 80 ? `${c.description.substring(0, 80)}...` : c.description}
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderTop: "1px solid var(--border)",
                  paddingTop: 14,
                }}
              >
                <div style={{ fontWeight: 700, color: "#FF6B35" }}>R{c.budget?.toLocaleString()}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{c.platform}</div>
              </div>
            </div>
          ))
        ) : (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "var(--muted)" }}>
            No campaigns found matching your criteria.
          </div>
        )}
      </div>
    </div>
  );
};