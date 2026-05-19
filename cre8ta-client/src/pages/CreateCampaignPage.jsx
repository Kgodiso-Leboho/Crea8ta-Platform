import { useState, useEffect } from "react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Icon } from "../components/ui/Icon";

const API_URL = "http://localhost:5000/api";

export const CreateCampaignPage = ({ onSection }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({ 
    title: "", 
    budget: "", 
    description: "", 
    requirements: "", 
    platform: "", 
    category: "", 
    deadline: "",
    deliverables: "1"
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem("cre8ta_current_user");
    if (rawUser) {
      setCurrentUser(JSON.parse(rawUser));
    }
  }, []);

  const handleSubmit = async () => {
    const e = {};
    if (!form.title) e.title = "Campaign title is required";
    if (!form.budget) e.budget = "Budget is required";
    if (!form.description) e.description = "Description is required";
    if (!form.platform) e.platform = "Select a platform";
    if (!form.category) e.category = "Select a category";
    if (!form.deadline) e.deadline = "Set a deadline";
    
    if (Object.keys(e).length) { 
      setErrors(e); 
      return; 
    }
    
    setLoading(true);
    setErrors({});

    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(`${API_URL}/campaigns`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          budget: parseFloat(form.budget.replace(/[^0-9.]/g, '')),
          category: form.category,
          platform: form.platform,
          deliverables: parseInt(form.deliverables),
          deadline: new Date(form.deadline).toISOString(),
          requirements: form.requirements.split('\n').filter(r => r.trim())
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || resData.errors?.[0]?.message || "Failed to create campaign");
      }

      setSubmitted(true);
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
      <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(255,0,110,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
        <Icon name="check" size={32} color="#FF006E" />
      </div>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Campaign Created! 🎉</h2>
      <p style={{ color: "var(--muted)", marginBottom: 28, textAlign: "center", maxWidth: 360 }}>
        Your campaign "{form.title}" is now live.
      </p>
      <div style={{ display: "flex", gap: 12 }}>
        <Button variant="gold" onClick={() => onSection("campaigns")}>
          View My Campaigns
        </Button>
        <Button variant="ghost" onClick={() => {
          setSubmitted(false);
          setForm({ title: "", budget: "", description: "", requirements: "", platform: "", category: "", deadline: "", deliverables: "1" });
        }}>
          Create Another
        </Button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Create a Campaign</h1>
        <p style={{ color: "var(--muted)", fontSize: 14 }}>Publish your campaign to the marketplace.</p>
      </div>
      
      <div className="card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Input label="Campaign Title" placeholder="e.g., Summer Drop 2025" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} error={errors.title} />
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Input label="Budget (ZAR)" type="number" placeholder="15000" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} error={errors.budget} />
          <Input label="Deliverables (Count)" type="number" value={form.deliverables} onChange={e => setForm(f => ({ ...f, deliverables: e.target.value }))} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500 }}>Platform</label>
            <select className="input" value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}>
              <option value="">Select</option>
              {["Instagram", "TikTok", "YouTube", "Twitter"].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <Input label="Deadline" type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} error={errors.deadline} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 500 }}>Category</label>
          <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
            <option value="">Select</option>
            {["Fashion", "Tech", "Food", "Travel", "Lifestyle"].map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        <Input label="Description" placeholder="Campaign vision..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} error={errors.description} rows={4} />
        
        <Input label="Requirements (one per line)" placeholder="e.g., 50K+ followers" value={form.requirements} onChange={e => setForm(f => ({ ...f, requirements: e.target.value }))} rows={4} />
        
        <div style={{ display: "flex", gap: 12, paddingTop: 8 }}>
          <Button variant="gold" onClick={handleSubmit} disabled={loading} style={{ flex: 1, justifyContent: "center" }}>
            {loading ? "Publishing..." : "Publish Campaign"}
          </Button>
          <Button variant="ghost" onClick={() => onSection("brand-overview")}>Cancel</Button>
        </div>

        {errors.submit && <div style={{ color: "#FF006E", fontSize: 13, textAlign: "center" }}>{errors.submit}</div>}
      </div>
    </div>
  );
};