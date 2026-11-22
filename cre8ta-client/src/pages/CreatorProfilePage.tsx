import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { creatorService } from "../api/creatorService";
import type { PageRoute, User } from "../types";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Avatar } from "../components/ui/Avatar";
import { Icon, type IconName } from "../components/ui/Icon";
import { EditProfile } from "../components/EditProfile";

type ProfileTab = "portfolio" | "metrics" | "reviews";

interface CreatorProfilePageProps {
  isOwner?: boolean;
  onNavigate: (page: PageRoute) => void;
  creatorId?: string | number;
}

const TABS: ProfileTab[] = ["portfolio", "metrics", "reviews"];

const SOCIAL_URLS: Record<string, (handle: string) => string> = {
  instagram: (h) => `https://instagram.com/${h.replace(/^@/, "")}`,
  tiktok: (h) => `https://tiktok.com/@${h.replace(/^@/, "")}`,
  youtube: (h) => `https://youtube.com/@${h.replace(/^@/, "")}`,
  twitter: (h) => `https://x.com/${h.replace(/^@/, "")}`,
};

export const CreatorProfilePage = ({
  isOwner = false,
  creatorId,
}: CreatorProfilePageProps) => {
  const { user: authUser, setUser, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<ProfileTab>("portfolio");
  const [publicUser, setPublicUser] = useState<User | null>(null);
  const [fetchingPublic, setFetchingPublic] = useState<boolean>(false);
  const [showEditProfile, setShowEditProfile] = useState<boolean>(false);

  const isViewingSelf =
    isOwner || !creatorId || String(creatorId) === String(authUser?.id);

  useEffect(() => {
    if (isViewingSelf || !creatorId) return;

    const loadCreator = async () => {
      setFetchingPublic(true);
      try {
        const data = await creatorService.getCreatorById(creatorId);
        setPublicUser(data);
      } catch {
        setPublicUser(null);
      } finally {
        setFetchingPublic(false);
      }
    };

    loadCreator();
  }, [isViewingSelf, creatorId]);

  const userData = isViewingSelf ? authUser : publicUser;
  const loading = isViewingSelf ? authLoading : fetchingPublic;

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 100 }}>
        <Icon name="loader" size={40} className="animate-spin" />
      </div>
    );
  }

  const profile = userData?.creatorProfile || {};
  const niches = profile.niches?.length ? profile.niches : ["General"];
  const activeSocials = Object.entries(profile.socialLinks || {}).filter(
    ([, handle]) => Boolean(handle && handle.trim())
  );

  const metrics = {
    followers: (profile.followers ?? 0).toLocaleString(),
    engagement: `${profile.engagement ?? 0}%`,
    avgRate: `R${(profile.avgRate ?? 0).toLocaleString()}`,
    name: userData?.name || "Creator",
    location: userData?.location || "South Africa",
    bio: userData?.bio || "No bio set yet.",
    niches,
    tagline: profile.niches?.[0]
      ? `${profile.niches[0]} Creator`
      : "Content Creator",
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    setShowEditProfile(false);
  };

  return (
    <div style={{ maxWidth: 920, animation: "fadeUp .4s ease" }}>
      {showEditProfile && (
        <div
          className="modal-backdrop"
          onClick={() => setShowEditProfile(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(8px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: "100%", maxWidth: 550 }}
          >
            <EditProfile
              onClose={() => setShowEditProfile(false)}
              onSave={handleProfileUpdate}
            />
          </div>
        </div>
      )}

      <div
        className="card"
        style={{ marginBottom: 24, padding: 0, overflow: "hidden" }}
      >
        <div
          style={{
            height: 140,
            background: "linear-gradient(135deg, #111111 0%, #261710 100%)",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "15%",
              right: "8%",
              width: 220,
              height: 220,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,107,53,.28) 0%, transparent 70%)",
            }}
          />
        </div>

        <div
          style={{
            padding: "0 32px 32px",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              marginTop: -46,
              marginBottom: 20,
              gap: 16,
            }}
          >
            <div
              style={{
                borderRadius: "50%",
                padding: 4,
                background: "var(--white)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.12)",
              }}
            >
              <Avatar
                name={metrics.name}
                image={userData?.avatar}
                size={84}
                ring={isViewingSelf}
              />
            </div>

            <div style={{ paddingBottom: 4 }}>
              {isViewingSelf ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEditProfile(true)}
                >
                  <Icon name="settings" size={14} /> Edit Profile
                </Button>
              ) : (
                <Button variant="gold" size="sm">
                  <Icon name="briefcase" size={14} /> Hire Me
                </Button>
              )}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: "-0.5px",
                marginBottom: 4,
              }}
            >
              {metrics.name}
            </h2>
            <p
              style={{
                color: "var(--muted)",
                fontSize: 13,
                fontWeight: 500,
                marginBottom: 14,
              }}
            >
              {metrics.tagline} · {metrics.location}
            </p>
            <p
              style={{
                fontSize: 14,
                color: "var(--ink)",
                maxWidth: 640,
                lineHeight: 1.65,
                marginBottom: 18,
              }}
            >
              {metrics.bio}
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {metrics.niches.map((tag) => (
                  <Badge key={tag} variant="orange">
                    {tag}
                  </Badge>
                ))}
              </div>

              {activeSocials.length > 0 && (
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {activeSocials.map(([platform, handle]) => {
                    const formattedHandle = handle.startsWith("@")
                      ? handle
                      : `@${handle}`;
                    const href = SOCIAL_URLS[platform]?.(handle) || "#";
                    const label = `${platform.charAt(0).toUpperCase() + platform.slice(1)}: ${formattedHandle}`;

                    return (
                      <a
                        key={platform}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={label}
                        aria-label={label}
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: "50%",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--ink)",
                          background: "var(--surface)",
                          border: "1px solid var(--border)",
                          textDecoration: "none",
                          transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#FF6B35";
                          e.currentTarget.style.color = "#FF6B35";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "var(--border)";
                          e.currentTarget.style.color = "var(--ink)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        <Icon name={platform as IconName} size={16} />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 14,
              paddingTop: 20,
              borderTop: "1px solid var(--border)",
            }}
          >
            {(
              [
                [metrics.followers, "Followers"],
                [metrics.engagement, "Engagement"],
                [metrics.avgRate, "Avg Rate"],
              ] as const
            ).map(([value, label]) => (
              <div
                key={label}
                style={{
                  textAlign: "center",
                  padding: "16px 12px",
                  background: "var(--surface)",
                  borderRadius: 12,
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#E85D04",
                  }}
                >
                  {value}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--muted)",
                    marginTop: 4,
                    fontWeight: 500,
                  }}
                >
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        className="tabs"
        style={{
          marginBottom: 24,
          display: "flex",
          gap: 24,
          borderBottom: "1px solid var(--border)",
        }}
      >
        {TABS.map((t) => (
          <div
            key={t}
            className={`tab ${activeTab === t ? "active" : ""}`}
            onClick={() => setActiveTab(t)}
            style={{
              paddingBottom: 12,
              cursor: "pointer",
              fontSize: 14,
              fontWeight: activeTab === t ? 700 : 500,
              color: activeTab === t ? "var(--ink)" : "var(--muted)",
              borderBottom:
                activeTab === t
                  ? "2px solid var(--gold)"
                  : "2px solid transparent",
              textTransform: "capitalize",
            }}
          >
            {t}
          </div>
        ))}
      </div>

      {activeTab === "portfolio" && (
        <div
          className="card"
          style={{ textAlign: "center", padding: 60, color: "var(--muted)" }}
        >
          <Icon
            name="grid"
            size={32}
            style={{ opacity: 0.5, marginBottom: 10 }}
          />
          <p>Portfolio is currently empty. Start adding your best work!</p>
        </div>
      )}

      {activeTab === "metrics" && (
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>
            Detailed Analytics
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 16,
            }}
          >
            <div
              style={{
                padding: 16,
                background: "var(--surface)",
                borderRadius: 12,
              }}
            >
              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                Monthly Views
              </div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                {(profile.monthlyViews ?? 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "reviews" && (
        <div
          className="card"
          style={{ textAlign: "center", padding: 60, color: "var(--muted)" }}
        >
          <Icon
            name="star"
            size={32}
            style={{ opacity: 0.5, marginBottom: 10 }}
          />
          <p>No brand reviews yet.</p>
        </div>
      )}
    </div>
  );
};