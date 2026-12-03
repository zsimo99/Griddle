import type { CategoryIconKey } from "@/lib/types";

interface IconProps {
  className?: string;
}

export function BurgerOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Top sesame bun */}
      <path d="M8 21C8 12.5 15 8 24 8C33 8 40 12.5 40 21H8Z" />
      <path d="M18 13.5L19.5 14" />
      <path d="M24 12L25 13" />
      <path d="M29.5 14L31 13.5" />
      {/* Wavy lettuce & cheese */}
      <path d="M6 25C8.5 23.5 11 26.5 13.5 25C16 23.5 18.5 26.5 21 25L24 28L27 25C29.5 26.5 32 23.5 34.5 25C37 26.5 39.5 23.5 42 25" />
      {/* Patty */}
      <rect x="7" y="29" width="34" height="5" rx="2.5" />
      {/* Bottom bun */}
      <path d="M9 34H39C39 38 36 40 32 40H16C12 40 9 38 9 34Z" />
    </svg>
  );
}

export function FriesOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Fries sticks */}
      <path d="M15 21V11C15 9.9 15.9 9 17 9H18C19.1 9 20 9.9 20 11V19" />
      <path d="M20 19V8C20 6.9 20.9 6 22 6H24C25.1 6 26 6.9 26 8V19" />
      <path d="M26 19V10C26 8.9 26.9 8 28 8H29C30.1 8 31 8.9 31 10V20" />
      <path d="M31 21V13C31 11.9 31.9 11 33 11H34C35.1 11 36 11.9 36 13V22" />
      {/* Cup */}
      <path d="M12 21L15 40H33L36 21C31 23.5 17 23.5 12 21Z" />
      <path d="M20 27V35" />
      <path d="M24 27.5V35.5" />
      <path d="M28 27V35" />
    </svg>
  );
}

export function PizzaOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M10 38L23 9C31 11.5 36.5 17 39 25L10 38Z" />
      <path d="M20 15C26.5 17 31 21.5 33 28" />
      <circle cx="22" cy="24" r="2.2" />
      <circle cx="27" cy="29" r="2" />
      <circle cx="17.5" cy="30.5" r="1.8" />
    </svg>
  );
}

export function ChickenOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M17 32C12 32 9 28.5 9 24C9 19.5 12.8 16.5 17 17C18.5 13 22.5 11 26.5 12C31 13 33.5 17 32.5 21.5C36 22.5 38 25.8 37 29.5C36 33 32.5 35 28.5 34H17V32Z" />
      <path d="M16 24.5L17.5 25.5" />
      <path d="M24 18.5L25.5 19.5" />
      <path d="M27 27.5L28.5 27" />
    </svg>
  );
}

export function DrinkOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Straw */}
      <path d="M24 14L27 7H32" />
      {/* Dome lid */}
      <path d="M14 20C14 15.5 18.5 13 24 13C29.5 13 34 15.5 34 20" />
      <path d="M12 20H36" />
      {/* Cup body */}
      <path d="M15 20L17.5 40H30.5L33 20" />
      <path d="M16.2 28H31.8" />
    </svg>
  );
}

export function DessertOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Cherry / topper */}
      <circle cx="24" cy="10" r="2.5" />
      {/* Swirl frosting */}
      <path d="M16 20C16 16.5 19.5 14 24 14C28.5 14 32 16.5 32 20" />
      <path d="M12 25C12 21.5 15 19.5 18 20C20 18.5 28 18.5 30 20C33 19.5 36 21.5 36 25C36 27.5 34 29 31.5 29H16.5C14 29 12 27.5 12 25Z" />
      {/* Cupcake wrapper */}
      <path d="M15 29L17.5 40H30.5L33 29" />
      <path d="M21 29L21.8 40" />
      <path d="M27 29L26.2 40" />
    </svg>
  );
}

export function UtensilsOutlineIcon({ className = "w-8 h-8" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M16 9V21C16 23.8 18.2 26 21 26V40" />
      <path d="M21 9V26" />
      <path d="M26 9V21C26 23.8 23.8 26 21 26" />
      <path d="M33 9C30 13 30 22 33 26V40" />
      <path d="M33 9V26" />
    </svg>
  );
}

export function CategoryIcon({
  icon,
  className = "w-9 h-9",
}: {
  icon: CategoryIconKey;
  className?: string;
}) {
  switch (icon) {
    case "burger":
      return <BurgerOutlineIcon className={className} />;
    case "fries":
      return <FriesOutlineIcon className={className} />;
    case "pizza":
      return <PizzaOutlineIcon className={className} />;
    case "chicken":
      return <ChickenOutlineIcon className={className} />;
    case "drink":
      return <DrinkOutlineIcon className={className} />;
    case "dessert":
      return <DessertOutlineIcon className={className} />;
    default:
      return <UtensilsOutlineIcon className={className} />;
  }
}

export function SparkBurstSvg({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 24L11 8" />
      <path d="M18 28L32 13" />
      <path d="M22 38L40 34" />
    </svg>
  );
}

export function UnderlineSwooshSvg({ className = "w-full h-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 280 20"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M4 15C76 5 182 4 274 11"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroBrushSplashSvg({ className = "" }: IconProps) {
  return (
    <svg
      viewBox="0 0 560 420"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M45 368L495 72C518 58 548 76 534 102L472 152L544 128C556 124 562 142 548 152L134 388C98 408 22 382 45 368Z"
        fill="url(#griddle-brush)"
      />
      <defs>
        <linearGradient
          id="griddle-brush"
          x1="50"
          y1="380"
          x2="545"
          y2="80"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ea580c" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BannerSquiggleSvg({ className = "w-8 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 44 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M28 8L18 18L32 20L14 33L24 36L16 46" />
    </svg>
  );
}

export {
  SparkBurstSvg as HeroSparksSvg,
  UnderlineSwooshSvg as HeroSwooshSvg,
  HeroBrushSplashSvg as BrushSlashSvg,
};

