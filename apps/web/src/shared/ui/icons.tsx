import type { SVGProps } from 'react';

export type IconProps = SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number };

const Icon = ({ d, size = 18, strokeWidth = 2, ...rest }: IconProps & { d: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    <path d={d} />
  </svg>
);

export const IconHome = (p: IconProps) => (
  <Icon {...p} d="M3 11.5L12 4l9 7.5V20a1 1 0 01-1 1h-5v-7h-6v7H4a1 1 0 01-1-1v-8.5z" />
);

export const IconList = (p: IconProps) => (
  <Icon {...p} d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
);

export const IconWallet = (p: IconProps) => (
  <Icon
    {...p}
    d="M19 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2v-1h-4a3 3 0 010-6h4V9a2 2 0 00-2-2zM3 9V7a2 2 0 012-2h13"
  />
);

export const IconChart = (p: IconProps) => <Icon {...p} d="M3 3v18h18M7 14l4-4 4 4 5-5" />;

export const IconShop = (p: IconProps) => (
  <Icon {...p} d="M5 8h14l-1 11a2 2 0 01-2 2H8a2 2 0 01-2-2L5 8zM9 8V5a3 3 0 016 0v3" />
);

export const IconBox = (p: IconProps) => (
  <Icon {...p} d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5M21 8v8l-9 5M3 8l9 5l9-5" />
);

export const IconCat = (p: IconProps) => (
  <Icon
    {...p}
    d="M3 5l3 6c1 2 3 3 6 3s5-1 6-3l3-6-4 2-3-2-2 2-2-2-3 2-4-2zM7 15v4M17 15v4M9 19h6"
  />
);

export const IconEye = (p: IconProps) => (
  <Icon {...p} d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z M12 15a3 3 0 100-6 3 3 0 000 6z" />
);

export const IconUser = (p: IconProps) => (
  <Icon {...p} d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z" />
);

export const IconBell = (p: IconProps) => (
  <Icon {...p} d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.7 21a2 2 0 01-3.4 0" />
);

export const IconSearch = (p: IconProps) => (
  <Icon {...p} d="M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3" />
);

export const IconPlus = (p: IconProps) => <Icon {...p} d="M12 5v14M5 12h14" />;

export const IconArrowR = (p: IconProps) => <Icon {...p} d="M5 12h14M13 5l7 7-7 7" />;

export const IconArrowDown = (p: IconProps) => <Icon {...p} d="M12 5v14M5 13l7 7 7-7" />;

export const IconArrowUp = (p: IconProps) => <Icon {...p} d="M12 19V5M5 11l7-7 7 7" />;

export const IconCheck = (p: IconProps) => <Icon {...p} d="M5 12l5 5L20 7" />;

export const IconClose = (p: IconProps) => <Icon {...p} d="M18 6L6 18M6 6l12 12" />;

export const IconSparkle = (p: IconProps) => (
  <Icon {...p} d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5zM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" />
);

export const IconCalendar = (p: IconProps) => (
  <Icon
    {...p}
    d="M19 4H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zM3 10h18M8 2v4M16 2v4"
  />
);

export const IconChevDown = (p: IconProps) => <Icon {...p} d="M6 9l6 6 6-6" />;

export const IconChevRight = (p: IconProps) => <Icon {...p} d="M9 18l6-6-6-6" />;

export const IconFlame = ({ size = 18, ...rest }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    {...rest}
  >
    <path d="M12 2s4 5 4 9a4 4 0 11-8 0c0-2 1-3 1-3s-1 4 1 5a2 2 0 002-2c0-3-2-5-2-5s4 1 4 6a6 6 0 11-12 0c0-5 5-6 5-10 0 0 5 0 5 0z" />
  </svg>
);

export const IconSend = (p: IconProps) => <Icon {...p} d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />;

export const IconRefresh = (p: IconProps) => (
  <Icon {...p} d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5" />
);

export const IconSettings = (p: IconProps) => (
  <Icon
    {...p}
    d="M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 010 2.8 2 2 0 01-2.8 0l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.6V21a2 2 0 01-2 2 2 2 0 01-2-2v-.1a1.7 1.7 0 00-1.1-1.6 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 01-2.8 0 2 2 0 010-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.6-1H3a2 2 0 01-2-2 2 2 0 012-2h.1a1.7 1.7 0 001.6-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 010-2.8 2 2 0 012.8 0l.1.1a1.7 1.7 0 001.8.3h.1A1.7 1.7 0 0011 3.1V3a2 2 0 012-2 2 2 0 012 2v.1a1.7 1.7 0 001 1.6 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 012.8 0 2 2 0 010 2.8l-.1.1a1.7 1.7 0 00-.3 1.8v.1a1.7 1.7 0 001.6 1H21a2 2 0 012 2 2 2 0 01-2 2h-.1a1.7 1.7 0 00-1.5 1z"
  />
);
