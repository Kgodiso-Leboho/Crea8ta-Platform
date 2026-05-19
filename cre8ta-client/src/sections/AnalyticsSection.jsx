import { useState, useEffect } from "react";
import { StatCard } from "../components/ui/StatCard";
import { Icon } from "../components/ui/Icon";

const API_URL = "http://localhost:5000/api";

export const AnalyticsSection = () => {
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState("weekly");
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedPeriod]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("userRole");

      let endpoint = `${API_URL}/analytics/growth/metrics`;
      
      if (role === 'creator') {
        endpoint = `${API_URL}/analytics/creator/dashboard`;
      } else if (role === 'brand') {
        endpoint = `${API_URL}/analytics/brand/dashboard`;
      }

      const response = await fetch(`${endpoint}?period=${selectedPeriod}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const resData = await response.json();
      if (response.ok) {
        setAnalyticsData(resData.data);
      }
    } catch (err) {
      console.error("Analytics fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const renderBarChart = (data, color = "#FF6B35") => {
    const values = Object.values(data || {});
    const maxValue = values.length > 0 ? Math.max(...values, 1) : 1;
    
    return (
      <div style={{ display: "flex", gap: 12, alignItems: "flex-end", height: 150 }}>
        {Object.entries(data || {}).map(([label, value]) => (
          <div key={label} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ 
              height: `${(value / maxValue) * 120}px`, 
              background: `linear-gradient(180deg, ${color}, ${color}88)`,
              borderRadius: "8px 8px 4px 4px",
              position: "relative",
              marginBottom: 8
            }}>
              <div style={{ position: "absolute", top: -20, left: "50%", transform: "translateX(-50%)", fontSize: 11, fontWeight: 600, color: color }}>
                {value}%
              </div>
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>{label}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderLineChart = () => {
    const data = analyticsData?.chartData || [];
    if (data.length === 0) {
      return (
        <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
          No trend data available for this period
        </div>
      );
    }
    
    const maxVal = Math.max(...data.map(d => d.value), 1);
    
    return (
      <div style={{ position: "relative", paddingTop: 20 }}>
        <svg width="100%" height="200" viewBox="0 0 400 200" preserveAspectRatio="none" style={{ position: "absolute", top: 0, left: 0 }}>
          <polyline
            points={data.map((d, i) => `${(i / (data.length - 1)) * 400},${200 - (d.value / maxVal) * 150}`).join(" ")}
            fill="none"
            stroke="#FF6B35"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {data.map((d, i) => (
            <circle key={i} cx={(i / (data.length - 1)) * 400} cy={200 - (d.value / maxVal) * 150} r="5" fill="#FFF" stroke="#FF6B35" strokeWidth="2" />
          ))}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 170, position: "relative", zIndex: 1 }}>
          {data.map((d, i) => (
            <div key={i} style={{ fontSize: 10, color: "var(--muted)", fontWeight: 500 }}>{d.label}</div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ animation: "fadeUp .4s ease" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, marginBottom: 24 }}>Analytics</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 16 }} />)}
        </div>
        <div className="skeleton" style={{ height: 320, borderRadius: 20 }} />
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800 }}>Analytics</h1>
        <div style={{ display: "flex", gap: 8, background: "var(--surface)", padding: 4, borderRadius: 12 }}>
          {["weekly", "monthly", "yearly"].map(period => (
            <button key={period} onClick={() => setSelectedPeriod(period)}
              className={`btn ${selectedPeriod === period ? "btn-gold" : "btn-ghost"} btn-sm`}
              style={{ textTransform: "capitalize", borderRadius: 8 }}>
              {period}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Reach" value={analyticsData?.summary?.reach || "0"} delta={analyticsData?.summary?.reachDelta} icon="globe" color="#3A86FF" />
        <StatCard label="Engagement" value={analyticsData?.summary?.engagement || "0%"} delta={analyticsData?.summary?.engagementDelta} icon="trending" color="#10B981" />
        <StatCard label="Submissions" value={analyticsData?.summary?.submissions || "0"} delta={analyticsData?.summary?.submissionsDelta} icon="grid" color="#8B5CF6" />
        <StatCard label="Collaborations" value={analyticsData?.summary?.collabs || "0"} delta={analyticsData?.summary?.collabsDelta} icon="briefcase" color="#FF6B35" />
      </div>

      <div className="card" style={{ marginBottom: 24, padding: 24 }}>
        <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, marginBottom: 24 }}>Growth Trend</h3>
        {renderLineChart()}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, marginBottom: 24 }}>Audience Age</h3>
          {renderBarChart(analyticsData?.demographics?.age, "#3A86FF")}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, marginBottom: 24 }}>Top Reach by City</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {Object.entries(analyticsData?.demographics?.location || {}).map(([city, percent]) => (
              <div key={city}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, fontWeight: 500 }}>
                  <span>{city}</span>
                  <span style={{ color: "#FF6B35" }}>{percent}%</span>
                </div>
                <div style={{ height: 8, background: "var(--surface)", borderRadius: 10, overflow: "hidden" }}>
                  <div style={{ width: `${percent}%`, height: "100%", background: "linear-gradient(90deg, #FF6B35, #E85D04)", borderRadius: 10 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};