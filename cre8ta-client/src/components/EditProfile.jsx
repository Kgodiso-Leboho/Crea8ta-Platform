import { useState, useEffect } from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Icon } from "./ui/Icon";
import { Badge } from "./ui/Badge";

const API_URL = "http://localhost:5000/api";

export const EditProfile = ({ onClose, onSave }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    location: "",
    email: "",
    website: "",
    niches: [],
    socialLinks: {
      instagram: "",
      tiktok: "",
      youtube: "",
      twitter: ""
    }
  });
  const [newNiche, setNewNiche] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(`${API_URL}/users/profile`, {
        method: "GET",
        headers: { 
          "Authorization": `Bearer ${token}`, // Ensure space after Bearer
          "Content-Type": "application/json"
        }
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        onNavigate("login");
        return;
      }

    const resData = await response.json();

      if (response.ok) {
        const user = resData.data.user;
        setCurrentUser(user);
        
        const isCreator = user.role === "creator";
        const roleProfile = isCreator ? user.creatorProfile : user.brandProfile;

        setFormData({
          name: user.name || "",
          bio: user.bio || "",
          location: user.location || "",
          email: user.email || "",
          website: roleProfile?.website || "",
          niches: roleProfile?.niches || [],
          socialLinks: {
            instagram: roleProfile?.socialLinks?.instagram || "",
            tiktok: roleProfile?.socialLinks?.tiktok || "",
            youtube: roleProfile?.socialLinks?.youtube || "",
            twitter: roleProfile?.socialLinks?.twitter || ""
          }
        });
      }
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    return newErrors;
  };

  const handleSave = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const headers = {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      };

      const baseUpdate = await fetch(`${API_URL}/users/profile`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          name: formData.name,
          bio: formData.bio,
          location: formData.location
        })
      });

      if (!baseUpdate.ok) throw new Error("Failed to update basic profile");

      const isCreator = currentUser?.role === "creator";
      const roleEndpoint = isCreator 
        ? `${API_URL}/users/profile/creator` 
        : `${API_URL}/users/profile/brand`;

      const rolePayload = isCreator 
        ? { niches: formData.niches, socialLinks: formData.socialLinks }
        : { website: formData.website };

      const roleUpdate = await fetch(roleEndpoint, {
        method: "PUT",
        headers,
        body: JSON.stringify(rolePayload)
      });

      if (!roleUpdate.ok) throw new Error("Failed to update role-specific profile");

      const refreshResponse = await fetch(`${API_URL}/users/profile`, { headers });
      const finalData = await refreshResponse.json();

      if (refreshResponse.ok) {
        localStorage.setItem("cre8ta_current_user", JSON.stringify(finalData.data.user));
        if (onSave) onSave(finalData.data.user);
        if (onClose) onClose();
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const addNiche = () => {
    if (newNiche.trim() && !formData.niches.includes(newNiche.trim())) {
      setFormData({
        ...formData,
        niches: [...formData.niches, newNiche.trim()]
      });
      setNewNiche("");
    }
  };

  const removeNiche = (nicheToRemove) => {
    setFormData({
      ...formData,
      niches: formData.niches.filter(niche => niche !== nicheToRemove)
    });
  };

  const updateSocialLink = (platform, value) => {
    setFormData({
      ...formData,
      socialLinks: {
        ...formData.socialLinks,
        [platform]: value
      }
    });
  };

  if (loading) return (
    <div className="modal" style={{ maxWidth: 550, margin: "auto", padding: 60, textAlign: "center" }}>
      <Icon name="loader" size={40} className="animate-spin" />
      <p style={{ marginTop: 12 }}>Loading profile...</p>
    </div>
  );

  const isCreator = currentUser?.role === "creator";

  return (
    <div className="modal" style={{ maxWidth: 550, width: "90%", margin: "auto", maxHeight: "85vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, margin: 0 }}>Edit Profile</h2>
          <p style={{ color: "var(--muted)", fontSize: 13, margin: "4px 0 0 0" }}>Update your cre8ta presence</p>
        </div>
        <button onClick={onClose} className="btn-icon-hover"><Icon name="x" size={20} /></button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Basic Information</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input label="Full Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} error={errors.name} />
            <Input label="Location" placeholder="e.g., Midrand, Gauteng" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
            {!isCreator && <Input label="Website" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} />}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Bio</h3>
          <Input label="About You" placeholder="Describe your content style or brand mission..." value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} rows={4} />
        </div>

        {isCreator && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Content Niches</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input className="input" placeholder="e.g., Tech, Fashion" value={newNiche} onChange={(e) => setNewNiche(e.target.value)} onKeyPress={(e) => e.key === "Enter" && addNiche()} style={{ flex: 1 }} />
              <Button variant="gold" size="sm" onClick={addNiche}><Icon name="plus" size={14} /> Add</Button>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {formData.niches.map((niche, idx) => (
                <Badge key={idx} variant="orange">
                  {niche}
                  <button onClick={() => removeNiche(niche)} style={{ background: "none", border: "none", cursor: "pointer", marginLeft: 6, color: "inherit" }}><Icon name="x" size={10} /></button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Social Presence</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {["instagram", "tiktok", "youtube", "twitter"].map(plat => (
              <div key={plat} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32 }}><Icon name={plat} size={18} /></div>
                <input className="input" placeholder={`${plat} handle`} value={formData.socialLinks[plat]} onChange={(e) => updateSocialLink(plat, e.target.value)} style={{ flex: 1, fontSize: 13 }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border)", display: "flex", gap: 12, justifyContent: "flex-end", flexShrink: 0, background: "var(--white)" }}>
        <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
        <Button variant="gold" size="sm" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};