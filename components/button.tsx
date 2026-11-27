import Link from "next/link";
import type { ComponentProps, ComponentPropsWithoutRef } from "react";
import styles from "@/components/button.module.css";

type ButtonProps = { variant?: "primary" | "secondary" } & (
  | ComponentProps<typeof Link>
  | (ComponentPropsWithoutRef<"button"> & { href?: never })
);

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  const classes = [styles.button, styles[variant], className].filter(Boolean).join(" ");

  return props.href !== undefined ? (
    <Link {...props} className={classes} />
  ) : (
    <button type="button" {...props} className={classes} />
  );
}