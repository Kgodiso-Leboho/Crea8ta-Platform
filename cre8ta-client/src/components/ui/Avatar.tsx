import { useEffect, useState } from 'react';

interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

const PALETTE = [
  'bg-[#0C0D10] text-white',
  'bg-[#EA580C] text-white',
  'bg-[#1E293B] text-white',
  'bg-[#334155] text-white',
  'bg-[#475569] text-white',
];

export function Avatar({ name = 'Creator', src, size = 'md', className = '' }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const colorIdx = name ? name.charCodeAt(0) % PALETTE.length : 0;

  if (src && !failed) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full bg-neutral-100 ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      </div>
    );
  }

  return (
    <div
      aria-label={name}
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold tracking-tight ${SIZE_CLASSES[size]} ${PALETTE[colorIdx]} ${className}`}
    >
      {initials || 'CR'}
    </div>
  );
}
