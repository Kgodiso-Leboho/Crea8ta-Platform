import { useState, useEffect, type CSSProperties } from "react";
import { Icon } from "./Icon";

interface AvatarProps {
  name?: string;
  src?: string;
  image?: string;
  size?: number;
  ring?: boolean;
}

const AVATAR_COLORS = ["#FF6B35", "#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EC4899"];

export const Avatar = ({ name, src, image, size = 40, ring = false }: AvatarProps) => {
  const [imgError, setImgError] = useState<boolean>(false);
  const avatarUrl = image || src;

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const initials = name
    ?.trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const colorIndex = name ? name.charCodeAt(0) % AVATAR_COLORS.length : 0;
  const bg = AVATAR_COLORS[colorIndex];

  const baseStyle: CSSProperties = {
    width: size,
    height: size,
    borderRadius: "50%",
    flexShrink: 0,
    border: ring ? "3px solid #FF6B35" : "none",
  };

  if (avatarUrl && !imgError) {
    return (
      <div
        style={{
          ...baseStyle,
          overflow: "hidden",
          position: "relative",
          background: "#f0f0f0",
        }}
      >
        <img
          src={avatarUrl}
          alt={name || "User avatar"}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
          }}
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        ...baseStyle,
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.35,
        fontWeight: 700,
        color: "white",
        fontFamily: "var(--font-display)",
      }}
    >
      {initials || <Icon name="user" size={size * 0.5} />}
    </div>
  );
};