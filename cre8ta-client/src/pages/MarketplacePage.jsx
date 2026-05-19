import { useState, useEffect } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Icon } from "../components/ui/Icon";

const API_URL = "http://localhost:5000/api";

export const MarketplacePage = ({ onNavigate }) => {
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [appliedCampaigns, setAppliedCampaigns] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [selectedBudget, setSelectedBudget] = useState("all");

  useEffect(() => {
    const rawUser = localStorage.getItem("cre8ta_current_user");
    if (rawUser) setCurrentUser(JSON.parse(rawUser));

    const savedApplied = localStorage.getItem("cre8ta_applied_campaigns");
    if (savedApplied) setAppliedCampaigns(JSON.parse(savedApplied));

    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await fetch(`${API_URL}/campaigns`);
      const resData = await response.json();
      
      if (response.ok) {
        const data = Array.isArray(resData.data) ? resData.data : [];
        setCampaigns(data);
        setFilteredCampaigns(data);
      } else {
        setCampaigns([]);
        setFilteredCampaigns([]);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setCampaigns([]);
      setFilteredCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (campaign) => {
    if (!currentUser || currentUser.role !== "creator") {
      alert("Only creators can apply for campaigns");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/campaigns/${campaign.id}/apply`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        const updated = [...appliedCampaigns, campaign.id];
        setAppliedCampaigns(updated);
        localStorage.setItem("cre8ta_applied_campaigns", JSON.stringify(updated));
        alert("Success! Your application has been sent.");
        setSelectedCampaign(null);
      }
    } catch (err) {
      alert("Failed to submit application.");
    }
  };

  useEffect(() => {
    // FIX: Check if campaigns is an array before filtering
    if (!Array.isArray(campaigns)) {
      setFilteredCampaigns([]);
      return;
    }

    let filtered = campaigns.filter(c => {
      const catMatch = selectedCategory === "all" || c.category === selectedCategory;
      const platMatch = selectedPlatform === "all" || c.platform === selectedPlatform;
      
      let budgetMatch = true;
      if (selectedBudget === "Under R10K") budgetMatch = c.budget < 10000;
      else if (selectedBudget === "R10K–R20K") budgetMatch = c.budget >= 10000 && c.budget <= 20000;
      else if (selectedBudget === "R20K+") budgetMatch = c.budget > 20000;

      return catMatch && platMatch && budgetMatch;
    });
    setFilteredCampaigns(filtered);
  }, [selectedCategory, selectedPlatform, selectedBudget, campaigns]);

  if (loading) return <div style={{ textAlign: "center", padding: 100 }}><Icon name="loader" size={40} className="animate-spin" /></div>;

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      {selectedCampaign && (
        <div className="modal-backdrop" onClick={() => setSelectedCampaign(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <Badge variant="orange">{selectedCampaign.category}</Badge>
                  <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 10 }}>{selectedCampaign.title}</h2>
                </div>
                <button onClick={() => setSelectedCampaign(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <Icon name="x" size={20} />
                </button>
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
                <div style={{ background: "var(--surface)", padding: 14, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>BUDGET</div>
                  <div style={{ fontWeight: 700, color: "#FF6B35" }}>R{selectedCampaign.budget?.toLocaleString()}</div>
                </div>
                <div style={{ background: "var(--surface)", padding: 14, borderRadius: 10 }}>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>DEADLINE</div>
                  <div style={{ fontWeight: 700 }}>{selectedCampaign.deadline ? new Date(selectedCampaign.deadline).toLocaleDateString() : 'No Deadline'}</div>
                </div>
              </div>

              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.6, marginBottom: 20 }}>{selectedCampaign.description}</p>

              <Button 
                variant="gold" 
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => handleApply(selectedCampaign)}
                disabled={Array.isArray(appliedCampaigns) && appliedCampaigns.includes(selectedCampaign.id)}
              >
                {Array.isArray(appliedCampaigns) && appliedCampaigns.includes(selectedCampaign.id) ? "Already Applied" : "Apply Now"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800 }}>Campaign Marketplace</h1>
        <p style={{ color: "var(--muted)" }}>Find your next brand partnership.</p>
      </div>

      <div className="card" style={{ padding: 20, marginBottom: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
        <select className="input" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {["Fashion", "Tech", "Lifestyle", "Fitness"].map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input" value={selectedPlatform} onChange={e => setSelectedPlatform(e.target.value)}>
          <option value="all">All Platforms</option>
          {["Instagram", "TikTok", "YouTube"].map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="input" value={selectedBudget} onChange={e => setSelectedBudget(e.target.value)}>
          <option value="all">All Budgets</option>
          <option value="Under R10K">Under R10K</option>
          <option value="R10K–R20K">R10K–R20K</option>
          <option value="R20K+">R20K+</option>
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
        {Array.isArray(filteredCampaigns) && filteredCampaigns.length > 0 ? (
          filteredCampaigns.map(c => (
            <div key={c.id} className="card" style={{ cursor: "pointer" }} onClick={() => setSelectedCampaign(c)}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                <h3 style={{ fontWeight: 700 }}>{c.title}</h3>
                {Array.isArray(appliedCampaigns) && appliedCampaigns.includes(c.id) && <Badge variant="green">Applied</Badge>}
              </div>
              <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>{c.description?.substring(0, 80)}...</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--border)", paddingTop: 14 }}>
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