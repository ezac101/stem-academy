import Image from "next/image";

export default function StemLogo({ size = 40 }: { size?: number }) {
  return (
    <Image
      src="/branding/stem.webp"
      alt="STEM Academy Jos"
      width={size}
      height={size}
      priority
      style={{ width: size, height: size, objectFit: "contain", display: "block", flexShrink: 0 }}
    />
  );
}