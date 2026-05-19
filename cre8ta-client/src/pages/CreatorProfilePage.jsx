import { useState, useEffect } from "react";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon } from "../components/ui/Icon";
import { EditProfile } from "../components/EditProfile";

export const CreatorProfilePage = ({ isOwner = false, onNavigate, creatorId }) => {
  const [activeTab, setActiveTab] = useState("portfolio");
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  
  useEffect(() => {
    const rawUser = localStorage.getItem("cre8ta_current_user");
    if (rawUser) {
      setUserData(JSON.parse(rawUser));
    }
    setLoading(false);
  }, []);

  const profile = userData?.creatorProfile || {};
  const metrics = {
    followers: profile.followers?.toLocaleString() || "0",
    engagement: `${profile.engagement || 0}%`,
    avgRate: `R${profile.avgRate || 0}`,
    name: userData?.name || "Creator",
    location: userData?.location || "South Africa",
    bio: userData?.bio || "No bio set yet.",
    niches: profile.niches || ["General"],
    tagline: profile.niches?.[0] ? `${profile.niches[0]} Creator` : "Content Creator"
  };

  const handleProfileUpdate = (updatedUser) => {
    localStorage.setItem("cre8ta_current_user", JSON.stringify(updatedUser));
    setUserData(updatedUser);
    setShowEditProfile(false);
  };

  if (loading) return <div style={{ textAlign: "center", padding: 100 }}><Icon name="loader" size={40} /></div>;
  
  return (
    <div style={{ maxWidth: 900, animation: "fadeUp .4s ease" }}>
      {showEditProfile && (
        <div className="modal-backdrop" onClick={() => setShowEditProfile(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 550 }}>
            <EditProfile onClose={() => setShowEditProfile(false)} onSave={handleProfileUpdate} />
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 24, padding: 0, overflow: "hidden" }}>
        <div style={{ height: 160, background: "linear-gradient(135deg, #0D0D0D 0%, #1A1A1A 100%)", position: "relative" }}>
          <div style={{ position: "absolute", top: "30%", right: "10%", width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,107,53,.2) 0%, transparent 70%)" }} />
        </div>
        
        <div style={{ padding: "0 28px 28px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: -44, marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
            <Avatar name={metrics.name} image={userData?.avatar} size={80} ring={isOwner} />
            <div style={{ display: "flex", gap: 10 }}>
              {isOwner ? (
                <Button variant="ghost" size="sm" onClick={() => setShowEditProfile(true)}>
                  <Icon name="settings" size={14} /> Edit Profile
                </Button>
              ) : (
                <Button variant="gold" size="sm"><Icon name="briefcase" size={14} /> Hire Me</Button>
              )}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{metrics.name}</h2>
              <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 12 }}>{metrics.tagline} · {metrics.location}</p>
              <p style={{ fontSize: 14, color: "var(--ink)", maxWidth: 500, lineHeight: 1.7, marginBottom: 16 }}>{metrics.bio}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {metrics.niches.map((tag, idx) => <Badge key={idx} variant="orange">{tag}</Badge>)}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, minWidth: 280 }}>
              {[[metrics.followers, "Followers"], [metrics.engagement, "Engagement"], [metrics.avgRate, "Avg Rate"]].map(([v, l], idx) => (
                <div key={idx} style={{ textAlign: "center", padding: "16px 12px", background: "var(--surface)", borderRadius: 12 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 800, color: "#E85D04" }}>{v}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 24, display: "flex", gap: 20, borderBottom: "1px solid var(--border)" }}>
        {["portfolio", "metrics", "reviews"].map((t) => (
          <div key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)} style={{ paddingBottom: 10, cursor: "pointer", fontWeight: activeTab === t ? 700 : 400, borderBottom: activeTab === t ? "2px solid var(--gold)" : "none", textTransform: "capitalize" }}>
            {t}
          </div>
        ))}
      </div>

      {activeTab === "portfolio" && (
        <div style={{ textAlign: "center", padding: 60, color: "var(--muted)" }}>
          <Icon name="grid" size={32} style={{ opacity: 0.5, marginBottom: 10 }} />
          <p>Portfolio is currently empty. Start adding your best work!</p>
        </div>
      )}
      
      {activeTab === "metrics" && (
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Detailed Analytics</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
            <div style={{ padding: 16, background: "var(--surface)", borderRadius: 12 }}>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Monthly Views</div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>{profile.monthlyViews?.toLocaleString() || 0}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};