/** Shared page container: wide layout (1440px) with responsive gutters. */
export function Container({
  children,
  className = "",
  as: Tag = "div",
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "header" | "footer";
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={`mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12 ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
