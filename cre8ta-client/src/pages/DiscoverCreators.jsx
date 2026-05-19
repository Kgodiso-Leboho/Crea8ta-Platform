import { useState, useEffect } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon } from "../components/ui/Icon";

const API_URL = "http://localhost:5000/api";

export const DiscoverCreators = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("All Platforms");
  const [selectedNiche, setSelectedNiche] = useState("All Niches");
  const [creators, setCreators] = useState([]);
  const [filteredCreators, setFilteredCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [invitedCreators, setInvitedCreators] = useState([]);

  useEffect(() => {
    fetchCreators();
  }, []);

  const fetchCreators = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/users?role=creator`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const resData = await response.json();
      
      if (response.ok) {
        setCreators(resData.data || []);
        setFilteredCreators(resData.data || []);
      }
    } catch (error) {
      console.error("Error fetching creators:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = creators.filter(c => {
      const profile = c.creatorProfile || {};
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (c.bio || "").toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesPlatform = selectedPlatform === "All Platforms" || 
                              Object.keys(profile.socialLinks || {}).some(p => p.toLowerCase() === selectedPlatform.toLowerCase());
      
      const matchesNiche = selectedNiche === "All Niches" || 
                           (profile.niches || []).some(n => n.toLowerCase().includes(selectedNiche.toLowerCase()));

      return matchesSearch && matchesPlatform && matchesNiche;
    });
    setFilteredCreators(filtered);
  }, [searchTerm, selectedPlatform, selectedNiche, creators]);

  const handleInvite = (creatorId, creatorName) => {
    if (invitedCreators.includes(creatorId)) {
      setInvitedCreators(invitedCreators.filter(id => id !== creatorId));
    } else {
      setInvitedCreators([...invitedCreators, creatorId]);
      alert(`Invitation sent to ${creatorName}!`);
    }
  };

  if (loading) return <div style={{ textAlign: "center", padding: 100 }}><Icon name="loader" size={40} /></div>;

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800 }}>Discover Creators</h1>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>Find perfect talent for your brand.</p>
        </div>
        <Badge variant="purple" icon="users">{filteredCreators.length} Available</Badge>
      </div>
      
      <div className="card" style={{ padding: 20, marginBottom: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <input className="input" placeholder="Search by name or bio..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <select className="input" value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)}>
          {["All Platforms", "Instagram", "TikTok", "YouTube"].map(p => <option key={p}>{p}</option>)}
        </select>
        <select className="input" value={selectedNiche} onChange={(e) => setSelectedNiche(e.target.value)}>
          {["All Niches", "Fashion", "Lifestyle", "Tech", "Beauty"].map(n => <option key={n}>{n}</option>)}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {filteredCreators.map((c) => {
          const profile = c.creatorProfile || {};
          return (
            <div key={c.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <Avatar name={c.name} image={c.avatar} size={56} />
                <Badge variant="orange" icon="zap">AI Match</Badge>
              </div>
              
              <h3 style={{ fontWeight: 700, fontSize: 18 }}>{c.name}</h3>
              <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 8 }}>{c.location || "South Africa"}</p>
              <p style={{ fontSize: 12, color: "var(--ink)", marginBottom: 12, height: "36px", overflow: "hidden" }}>{c.bio}</p>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
                <div style={{ background: "var(--surface)", borderRadius: 8, padding: 8 }}>
                  <div style={{ fontSize: 10, color: "var(--muted)" }}>Monthly Views</div>
                  <div style={{ fontWeight: 700 }}>{profile.monthlyViews?.toLocaleString() || "0"}</div>
                </div>
                <div style={{ background: "var(--surface)", borderRadius: 8, padding: 8 }}>
                  <div style={{ fontSize: 10, color: "var(--muted)" }}>Avg Rate</div>
                  <div style={{ fontWeight: 700 }}>R{profile.avgRate || "0"}</div>
                </div>
              </div>
              
              <Button 
                variant={invitedCreators.includes(c.id) ? "ghost" : "gold"} 
                size="sm" 
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => handleInvite(c.id, c.name)}
              >
                <Icon name={invitedCreators.includes(c.id) ? "check" : "briefcase"} size={14} />
                {invitedCreators.includes(c.id) ? " Invited" : " Invite to Campaign"}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
};