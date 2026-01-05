import { cn } from "@/lib/utils";
import type { SVGProps } from "react";

export const MexicanBunIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
    className={cn("fill-current", props.className)}
  >
    <path
      d="M50 95C25.147 95 5 74.853 5 50S25.147 5 50 5s45 20.147 45 45-20.147 45-45 45z"
      fill="#E4A951"
    />
    <path
      d="M50 85.5c-19.6 0-35.5-15.9-35.5-35.5S30.4 14.5 50 14.5 85.5 30.4 85.5 50 69.6 85.5 50 85.5z"
      fill="#F2D6A2"
    />
    <path
      d="M24.2 40.5s-2.1-13 10.1-13.6c0 0 10.3-1.6 15.7 13.6"
      stroke="#C68642"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M75.8 40.5s2.1-13-10.1-13.6c0 0-10.3-1.6-15.7 13.6"
      stroke="#C68642"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M40 68.3s-13-2.1-13.6-10.1c0 0-1.6-10.3 13.6-15.7"
      stroke="#C68642"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M60 68.3s13-2.1 13.6-10.1c0 0 1.6-10.3-13.6-15.7"
      stroke="#C68642"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M48.2 28.5l2.1 12.3m-14-5.3l10.9 6.3M31.1 48.7l12.3 2.1m-6.3 10.9l6.3 10.9m5.3 14l2.1-12.3m14 5.3l-10.9-6.3m14.2-6.8l-12.3-2.1m6.3-10.9l-6.3-10.9"
      stroke="#C68642"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BurntBunIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
    className={cn("fill-current", props.className)}
  >
    <path
      d="M50 95C25.147 95 5 74.853 5 50S25.147 5 50 5s45 20.147 45 45-20.147 45-45 45z"
      fill="#5E412F"
    />
    <path
      d="M50 85.5c-19.6 0-35.5-15.9-35.5-35.5S30.4 14.5 50 14.5 85.5 30.4 85.5 50 69.6 85.5 50 85.5z"
      fill="#3A271C"
    />
    <path
      d="M24.2 40.5s-2.1-13 10.1-13.6c0 0 10.3-1.6 15.7 13.6m25.8-13.6s2.1-13-10.1-13.6c0 0-10.3-1.6-15.7 13.6m-9.9 27.8s-13-2.1-13.6-10.1c0 0-1.6-10.3 13.6-15.7m13.6 25.8s13-2.1 13.6-10.1c0 0 1.6-10.3-13.6-15.7"
      stroke="#1A120B"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M60 25c5 5 5 15-5 20s-15 0-20-5" fill="#1A120B" opacity="0.5" />
  </svg>
);

export const BasketIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 100 100"
    {...props}
    className={cn("fill-current", props.className)}
  >
    <path
      d="M10 40 Q 15 30, 50 30 Q 85 30, 90 40 L 80 90 Q 50 95, 20 90 Z"
      fill="#A0522D"
    />
    <path d="M10 40 Q 50 50, 90 40" stroke="#8B4513" strokeWidth="5" fill="none" />
    <path
      d="M30 30 Q 50 10, 70 30"
      stroke="#8B4513"
      strokeWidth="8"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M20 90 L 22 40 M 35 90 L 37 40 M 50 95 L 50 40 M 65 90 L 63 40 M 80 90 L 78 40"
      stroke="#8B4513"
      strokeWidth="4"
      fill="none"
    />
  </svg>
);

export const ClockIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
      <path d="M15 3l-1.5 3" />
      <path d="M9 3l1.5 3" />
      <text x="12" y="14" fontSize="6" textAnchor="middle" fill="#000" stroke="none">+5</text>
    </svg>
  );
  
  export const MagnetIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14.5 12h-5" />
      <path d="M19.5 12a7.5 7.5 0 0 0-15 0v3a7.5 7.5 0 0 0 15 0z" />
      <path d="M5 12V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" />
    </svg>
  );
  
  export const ScoreMultiplierIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontSize="14" fontWeight="bold" fill="hsl(var(--primary))">2x</text>
    </svg>
  );