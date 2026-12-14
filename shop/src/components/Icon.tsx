import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";

type IconProps = {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
};

// Every icon of the app goes through here (Hugeicons, MIT). They are decorative: the text
// or the aria-label next to them says what they mean.
export function Icon({ icon, size = 20, strokeWidth = 1.5 }: IconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      color="currentColor"
      aria-hidden="true"
    />
  );
}
