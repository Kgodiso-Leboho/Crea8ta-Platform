import { useState, useEffect } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Icon } from "../components/ui/Icon";

const API_URL = "http://localhost:5000/api";

export const CampaignsList = ({ brand, onNavigate }) => {
  const [campaigns, setCampaigns] = useState([]); // Initialized as array
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState(null);

  const fetchCampaigns = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      
      const endpoint = brand 
        ? `${API_URL}/campaigns/my-campaigns` 
        : `${API_URL}/applications/creator/my-applications`;

      const response = await fetch(endpoint, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || "Failed to load campaigns");
      }

      // Fix: Extract the array correctly from the nested backend response
      const incomingData = resData.data?.applications || resData.data || [];
      setCampaigns(Array.isArray(incomingData) ? incomingData : []);
      
    } catch (err) {
      setError(err.message);
      setCampaigns([]); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [brand]);

  const getStatusText = (deadline) => {
    if (!deadline) return "Active";
    const today = new Date();
    const deadlineDate = new Date(deadline);
    if (deadlineDate < today) return "Expired";
    if (deadlineDate - today < 7 * 24 * 60 * 60 * 1000) return "Ending Soon";
    return "Active";
  };

  const getStatusColor = (status) => {
    if (status === "Active") return "green";
    if (status === "Ending Soon") return "gold";
    return "gray";
  };

  // Fix: Defensive filter check
  const filteredCampaigns = Array.isArray(campaigns) ? campaigns.filter(c => {
    if (filter === "all") return true;
    // For creators, the deadline is inside c.campaign.deadline
    const date = brand ? c.deadline : c.campaign?.deadline;
    const status = getStatusText(date);
    return status.toLowerCase().replace(" ", "") === filter;
  }) : [];

  if (loading) return (
    <div style={{ padding: 60, textAlign: "center" }}>
      <Icon name="loader" size={40} />
      <p style={{ marginTop: 12, color: "var(--muted)" }}>Fetching data...</p>
    </div>
  );

  if (error) return (
    <div className="card" style={{ textAlign: "center", padding: 40 }}>
      <Icon name="alert" size={32} color="#FF6B35" />
      <p style={{ marginTop: 12 }}>{error}</p>
      <Button variant="ghost" onClick={fetchCampaigns} style={{ marginTop: 16 }}>Retry</Button>
    </div>
  );

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800 }}>
          {brand ? "Your Campaigns" : "My Applications"}
        </h1>
        {brand && (
          <Button variant="gold" onClick={() => onNavigate("create-campaign")}>
            <Icon name="plus" size={16} /> New Campaign
          </Button>
        )}
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { id: "all", label: "All", icon: "grid" },
            { id: "active", label: "Active", icon: "check" },
            { id: "endingsoon", label: "Ending Soon", icon: "zap" },
            { id: "expired", label: "Expired", icon: "x" }
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={`btn ${filter === f.id ? "btn-gold" : "btn-ghost"} btn-sm`}>
              <Icon name={f.icon} size={14} /> {f.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filteredCampaigns.length > 0 ? (
          filteredCampaigns.map((item) => {
            // Logic to handle Brand data (Campaign) vs Creator data (Application)
            const isApp = !brand;
            const data = isApp ? item.campaign : item;
            const status = getStatusText(data.deadline);

            return (
              <div key={item.id} className="card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                      <Badge variant={getStatusColor(status)}>{isApp ? item.status : status}</Badge>
                      <Badge variant="orange">{data.category}</Badge>
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: 18 }}>{data.title}</h3>
                    <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 8 }}>
                      {data.description?.substring(0, 120)}...
                    </p>
                    <div style={{ display: "flex", gap: 20, marginTop: 12 }}>
                      <div style={{ fontWeight: 700, color: "#FF6B35" }}>R{data.budget?.toLocaleString()}</div>
                      <div style={{ color: "var(--muted)", fontSize: 12 }}>{data.platform}</div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => console.log("Action on:", item.id)}>
                    {brand ? "Manage Apps" : "View Details"}
                  </Button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="card" style={{ textAlign: "center", padding: 60, border: "2px dashed var(--border)" }}>
            <p>No records found.</p>
          </div>
        )}
      </div>
    </div>
  );
};