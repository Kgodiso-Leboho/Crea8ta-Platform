import { useState, useEffect, type KeyboardEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { creatorService } from "../api/creatorService";
import { type User } from "../types";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Icon, type IconName } from "./ui/Icon";
import { Badge } from "./ui/Badge";

interface EditProfileProps {
  onClose: () => void;
  onSave?: (updatedUser: User) => void;
}

type SocialPlatform = "instagram" | "tiktok" | "youtube" | "twitter";

const SOCIAL_PLATFORMS: SocialPlatform[] = ["instagram", "tiktok", "youtube", "twitter"];

interface ProfileFormState {
  name: string;
  bio: string;
  location: string;
  website: string;
  niches: string[];
  socialLinks: Record<SocialPlatform, string>;
}

export const EditProfile = ({ onClose, onSave }: EditProfileProps) => {
  const { user, setUser, loading } = useAuth();
  const [saving, setSaving] = useState<boolean>(false);
  const [newNiche, setNewNiche] = useState<string>("");
  const [errors, setErrors] = useState<{ name?: string; general?: string }>({});

  const [formData, setFormData] = useState<ProfileFormState>({
    name: "",
    bio: "",
    location: "",
    website: "",
    niches: [],
    socialLinks: {
      instagram: "",
      tiktok: "",
      youtube: "",
      twitter: "",
    },
  });

  useEffect(() => {
    if (!user) return;

    const isCreator = user.role === "creator";
    const links = user.creatorProfile?.socialLinks || {};

    setFormData({
      name: user.name || "",
      bio: user.bio || "",
      location: user.location || "",
      website: user.brandProfile?.website || "",
      niches: isCreator ? user.creatorProfile?.niches || [] : [],
      socialLinks: {
        instagram: links.instagram || "",
        tiktok: links.tiktok || "",
        youtube: links.youtube || "",
        twitter: links.twitter || "",
      },
    });
  }, [user]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setErrors({ name: "Name is required" });
      return;
    }

    if (!user) return;

    setSaving(true);
    setErrors({});

    try {
      const updatedUser = await creatorService.updateFullProfile(user.role, formData);
      setUser(updatedUser);
      onSave?.(updatedUser);
      onClose();
    } catch (err) {
      setErrors({
        general: err instanceof Error ? err.message : "Failed to save profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const addNiche = () => {
    const trimmed = newNiche.trim();
    if (trimmed && !formData.niches.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        niches: [...prev.niches, trimmed],
      }));
      setNewNiche("");
    }
  };

  const handleNicheKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNiche();
    }
  };

  const removeNiche = (nicheToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      niches: prev.niches.filter((niche) => niche !== nicheToRemove),
    }));
  };

  const updateSocialLink = (platform: SocialPlatform, value: string) => {
    setFormData((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [platform]: value,
      },
    }));
  };

  if (loading) {
    return (
      <div className="modal" style={{ maxWidth: 550, margin: "auto", padding: 60, textAlign: "center" }}>
        <Icon name="loader" size={40} className="animate-spin" />
        <p style={{ marginTop: 12 }}>Loading profile...</p>
      </div>
    );
  }

  const isCreator = user?.role === "creator";

  return (
    <div className="modal" style={{ maxWidth: 550, width: "90%", margin: "auto", maxHeight: "85vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, margin: 0 }}>Edit Profile</h2>
          <p style={{ color: "var(--muted)", fontSize: 13, margin: "4px 0 0 0" }}>Update your cre8ta presence</p>
        </div>
        <button onClick={onClose} className="btn-icon-hover" aria-label="Close">
          <Icon name="x" size={20} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
        {errors.general && (
          <div style={{ fontSize: 12, color: "#FF006E", padding: 10, background: "rgba(255,0,110,0.1)", borderRadius: 8, marginBottom: 16 }}>
            {errors.general}
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Basic Information</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Input
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              error={errors.name}
            />
            <Input
              label="Location"
              placeholder="e.g., Midrand, Gauteng"
              value={formData.location}
              onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
            />
            {!isCreator && (
              <Input
                label="Website"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
              />
            )}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Bio</h3>
          <Input
            label="About You"
            placeholder="Describe your content style or brand mission..."
            value={formData.bio}
            onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
            rows={4}
          />
        </div>

        {isCreator && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Content Niches</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input
                className="input"
                placeholder="e.g., Tech, Fashion"
                value={newNiche}
                onChange={(e) => setNewNiche(e.target.value)}
                onKeyDown={handleNicheKeyDown}
                style={{ flex: 1 }}
              />
              <Button variant="gold" size="sm" onClick={addNiche}>
                <Icon name="plus" size={14} /> Add
              </Button>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {formData.niches.map((niche) => (
                <Badge key={niche} variant="orange">
                  {niche}
                  <button
                    type="button"
                    onClick={() => removeNiche(niche)}
                    style={{ background: "none", border: "none", cursor: "pointer", marginLeft: 6, color: "inherit" }}
                  >
                    <Icon name="x" size={10} />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Social Presence</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {SOCIAL_PLATFORMS.map((plat) => (
              <div key={plat} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 32 }}>
                  <Icon name={plat as IconName} size={18} />
                </div>
                <input
                  className="input"
                  placeholder={`${plat} handle`}
                  value={formData.socialLinks[plat]}
                  onChange={(e) => updateSocialLink(plat, e.target.value)}
                  style={{ flex: 1, fontSize: 13 }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 24px", borderTop: "1px solid var(--border)", display: "flex", gap: 12, justifyContent: "flex-end", flexShrink: 0, background: "var(--white)" }}>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="gold" size="sm" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
};