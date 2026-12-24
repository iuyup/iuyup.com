import Image from "next/image";
import monetBackground from "@/assets/monet-background-3840.jpg";

const PAPER_OVERLAY = "linear-gradient(rgba(245, 240, 230, 0.85), rgba(245, 240, 230, 0.85))";

interface MonetBackgroundProps {
  /** Stacking position; the page itself must not create a containing block for fixed children. */
  className?: string;
  overlay?: string;
  saturation?: number;
}

/**
 * The painting behind every page. It goes through next/image so each device downloads
 * a suitably sized file, and pages share the same cached response.
 */
export default function MonetBackground({
  className = "-z-20",
  overlay = PAPER_OVERLAY,
  saturation,
}: MonetBackgroundProps) {
  return (
    <div className={`fixed inset-0 ${className}`} aria-hidden="true">
      <Image
        src={monetBackground}
        alt=""
        fill
        preload
        sizes="100vw"
        quality={75}
        className="object-cover"
        style={saturation === undefined ? undefined : { filter: `saturate(${saturation})` }}
      />
      <div className="absolute inset-0" style={{ background: overlay }} />
    </div>
  );
}
