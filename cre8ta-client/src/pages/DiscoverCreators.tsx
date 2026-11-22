import { useState, useEffect, useMemo } from "react";
import { creatorService } from "../api/creatorService";
import type { PageRoute, User } from "../types";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon } from "../components/ui/Icon";

interface DiscoverCreatorsProps {
  onNavigate?: (page: PageRoute) => void;
}

const PLATFORMS = ["All Platforms", "Instagram", "TikTok", "YouTube", "Twitter"] as const;
const NICHES = ["All Niches", "Fashion", "Lifestyle", "Tech", "Beauty", "Food", "Travel"] as const;

export const DiscoverCreators = ({ onNavigate }: DiscoverCreatorsProps) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("All Platforms");
  const [selectedNiche, setSelectedNiche] = useState<string>("All Niches");
  const [creators, setCreators] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [invitedIds, setInvitedIds] = useState<(string | number)[]>([]);
  const [inviteNotice, setInviteNotice] = useState<string>("");

  useEffect(() => {
    const loadCreators = async () => {
      try {
        const data = await creatorService.getCreators();
        setCreators(Array.isArray(data) ? data : []);
      } catch {
        setCreators([]);
      } finally {
        setLoading(false);
      }
    };

    loadCreators();
  }, []);

  const filteredCreators = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return creators.filter((c) => {
      const profile = c.creatorProfile || {};
      const name = (c.name || "").toLowerCase();
      const bio = (c.bio || "").toLowerCase();

      const matchesSearch = !query || name.includes(query) || bio.includes(query);

      const matchesPlatform =
        selectedPlatform === "All Platforms" ||
        Object.entries(profile.socialLinks || {}).some(
          ([platform, handle]) =>
            Boolean(handle) && platform.toLowerCase() === selectedPlatform.toLowerCase()
        );

      const matchesNiche =
        selectedNiche === "All Niches" ||
        (profile.niches || []).some((n) =>
          n.toLowerCase().includes(selectedNiche.toLowerCase())
        );

      return matchesSearch && matchesPlatform && matchesNiche;
    });
  }, [searchTerm, selectedPlatform, selectedNiche, creators]);

  const handleInvite = (creatorId: string | number, creatorName?: string) => {
    if (invitedIds.includes(creatorId)) {
      setInvitedIds((prev) => prev.filter((id) => id !== creatorId));
      setInviteNotice("");
    } else {
      setInvitedIds((prev) => [...prev, creatorId]);
      setInviteNotice(`Invitation sent to ${creatorName || "creator"}!`);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Icon name="loader" size={40} className="animate-spin" />
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeUp .4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800 }}>Discover Creators</h1>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>Find perfect talent for your brand.</p>
        </div>
        <Badge variant="purple" icon="user">{filteredCreators.length} Available</Badge>
      </div>

      {inviteNotice && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 16px",
            marginBottom: 20,
            borderRadius: 10,
            background: "rgba(16, 185, 129, 0.1)",
            color: "#15803D",
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span>{inviteNotice}</span>
          <button
            onClick={() => setInviteNotice("")}
            style={{ background: "none", border: "none", cursor: "pointer", color: "inherit" }}
            aria-label="Dismiss notification"
          >
            <Icon name="x" size={14} />
          </button>
        </div>
      )}

      <div className="card" style={{ padding: 20, marginBottom: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <input
          className="input"
          placeholder="Search by name or bio..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select className="input" value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)}>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select className="input" value={selectedNiche} onChange={(e) => setSelectedNiche(e.target.value)}>
          {NICHES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
        {filteredCreators.length > 0 ? (
          filteredCreators.map((c) => {
            const profile = c.creatorProfile || {};
            const isInvited = invitedIds.includes(c.id);

            return (
              <div key={c.id} className="card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                  <Avatar name={c.name} image={c.avatar} size={56} />
                  <Badge variant="orange" icon="zap">AI Match</Badge>
                </div>

                <h3
                  style={{ fontWeight: 700, fontSize: 18, cursor: onNavigate ? "pointer" : "default" }}
                  onClick={() => onNavigate?.("creator-profile")}
                >
                  {c.name || "Creator"}
                </h3>
                <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 8 }}>{c.location || "South Africa"}</p>
                <p style={{ fontSize: 12, color: "var(--ink)", marginBottom: 12, height: 36, overflow: "hidden" }}>
                  {c.bio || "No bio available."}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
                  <div style={{ background: "var(--surface)", borderRadius: 8, padding: 8 }}>
                    <div style={{ fontSize: 10, color: "var(--muted)" }}>Monthly Views</div>
                    <div style={{ fontWeight: 700 }}>{(profile.monthlyViews ?? 0).toLocaleString()}</div>
                  </div>
                  <div style={{ background: "var(--surface)", borderRadius: 8, padding: 8 }}>
                    <div style={{ fontSize: 10, color: "var(--muted)" }}>Avg Rate</div>
                    <div style={{ fontWeight: 700 }}>R{(profile.avgRate ?? 0).toLocaleString()}</div>
                  </div>
                </div>

                <Button
                  variant={isInvited ? "ghost" : "gold"}
                  size="sm"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => handleInvite(c.id, c.name)}
                >
                  <Icon name={isInvited ? "check" : "briefcase"} size={14} />
                  {isInvited ? " Invited" : " Invite to Campaign"}
                </Button>
              </div>
            );
          })
        ) : (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 40, color: "var(--muted)" }}>
            No creators found matching your filters.
          </div>
        )}
      </div>
    </div>
  );
};