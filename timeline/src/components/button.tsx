const LOOK = {
  solid: "bg-primary text-white hover:bg-primary/85",
  outline: "border bg-background hover:bg-muted",
  ghost: "hover:bg-muted",
};

/** The site's one button. Use `aria-disabled` while something runs: `disabled` would drop keyboard focus. */
export function Button({ look = "outline", ...props }: { look?: keyof typeof LOOK } & Omit<React.ComponentProps<"button">, "className">) {
  return (
    <button
      type="button"
      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors aria-disabled:cursor-wait aria-disabled:opacity-50 ${LOOK[look]}`}
      {...props}
    />
  );
}
