import type { FlagConfig } from '@/types';
import { cn } from '@/lib/utils';

interface FlagSvgProps {
  flag: FlagConfig;
  className?: string;
}

function Emblem({ emblem, color }: { emblem: FlagConfig['emblem']; color: string }) {
  if (emblem === 'none') return null;

  if (emblem === 'star') {
    // Ngôi sao la bàn 8 cánh cách điệu (bát giác huy hiệu) để giữ tương thích key 'star' mà không trùng ngôi sao 5 cánh quốc kỳ thật
    return (
      <g fill={color}>
        <polygon points="0,-11 2,-2.5 11,0 2,2.5 0,11 -2,2.5 -11,0 -2,-2.5" />
        <polygon
          points="0,-7.5 1.5,-1.5 7.5,0 1.5,1.5 0,7.5 -1.5,1.5 -7.5,0 -1.5,-1.5"
          transform="rotate(45)"
          opacity="0.85"
        />
        <circle cx="0" cy="0" r="1.8" fill="none" stroke={color} strokeWidth="0.9" opacity="0.6" />
      </g>
    );
  }

  if (emblem === 'sun') {
    return (
      <g fill={color}>
        <circle cx="0" cy="0" r="4.5" />
        <circle cx="0" cy="0" r="6.8" fill="none" stroke={color} strokeWidth="1" opacity="0.7" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect
            key={deg}
            x="-1"
            y="-10.8"
            width="2"
            height="3.2"
            rx="1"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    );
  }

  if (emblem === 'lotus') {
    return (
      <g fill={color}>
        <path d="M0,-10 C3,-4 3,2 0,6 C-3,2 -3,-4 0,-10 Z" />
        <path d="M0,6 C5,4 9,-1 8,-6 C4,-4 2,0 0,6 Z" opacity="0.9" />
        <path d="M0,6 C-5,4 -9,-1 -8,-6 C-4,-4 -2,0 0,6 Z" opacity="0.9" />
        <rect x="-6" y="7" width="12" height="1.8" rx="0.9" />
      </g>
    );
  }

  // eagle
  return (
    <path
      d="M0,-9 L2,-4 L10,-5 L5,1 L8,6 L0,3 L-8,6 L-5,1 L-10,-5 L-2,-4 Z"
      fill={color}
    />
  );
}

export function FlagSvg({ flag, className }: FlagSvgProps) {
  const [c1, c2, c3] = flag.colors;
  const emblemPos = flag.layout === 'canton' ? 'translate(22, 18)' : 'translate(45, 30)';

  return (
    <svg
      viewBox="0 0 90 60"
      className={cn('rounded-sm border border-border/80 shadow-sm shrink-0', className)}
      aria-label="Quốc kỳ"
    >
      {flag.layout === 'horizontal' && (
        <>
          <rect x="0" y="0" width="90" height="20" fill={c1} />
          <rect x="0" y="20" width="90" height="20" fill={c2} />
          <rect x="0" y="40" width="90" height="20" fill={c3} />
        </>
      )}
      {flag.layout === 'vertical' && (
        <>
          <rect x="0" y="0" width="30" height="60" fill={c1} />
          <rect x="30" y="0" width="30" height="60" fill={c2} />
          <rect x="60" y="0" width="30" height="60" fill={c3} />
        </>
      )}
      {flag.layout === 'canton' && (
        <>
          <rect x="0" y="0" width="90" height="60" fill={c2} />
          <rect x="0" y="20" width="90" height="20" fill={c3} opacity="0.85" />
          <rect x="0" y="0" width="44" height="36" fill={c1} />
        </>
      )}
      {flag.layout === 'diagonal' && (
        <>
          <rect x="0" y="0" width="90" height="60" fill={c1} />
          <polygon points="0,60 90,0 90,60" fill={c2} />
          <polygon points="0,50 75,0 90,0 90,10 15,60 0,60" fill={c3} opacity="0.9" />
        </>
      )}
      <g transform={emblemPos}>
        <Emblem emblem={flag.emblem} color={flag.layout === 'horizontal' ? c1 : c3} />
      </g>
    </svg>
  );
}
