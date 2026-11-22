import {type CSSProperties } from "react";

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  style?: CSSProperties;
}

export const Skeleton = ({
  width = "100%",
  height = 16,
  radius = 8,
  style,
}: SkeletonProps) => (
  <div
    className="skeleton"
    style={{ width, height, borderRadius: radius, ...style }}
  />
);