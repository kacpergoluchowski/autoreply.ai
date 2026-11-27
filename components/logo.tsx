import Image from "next/image";

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      className={className}
      src="/images/logo.webp"
      width={980}
      height={327}
      sizes="320px"
      alt="AutoReply AI"
      priority
    />
  );
}