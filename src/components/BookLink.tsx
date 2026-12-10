"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

type BookLinkProps = ComponentProps<typeof Link>;

export function BookLink({ href, onMouseEnter, onFocus, onTouchStart, ...rest }: BookLinkProps) {
  const router = useRouter();
  const target = typeof href === "string" ? href : href.pathname || "";

  const warm = () => {
    if (target) router.prefetch(target);
  };

  return (
    <Link
      href={href}
      prefetch={true}
      onMouseEnter={(e) => {
        warm();
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
      {...rest}
    />
  );
}
