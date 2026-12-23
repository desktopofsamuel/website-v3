import { Link } from "next-view-transitions";

type AppLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  target?: "_blank" | "_self";
  title?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  "aria-current"?: "page" | "step" | "location" | "date" | "time" | "true" | "false";
  "aria-label"?: string;
};

function AppLink({
  href,
  children,
  className = "",
  style = {},
  target = "_self",
  title = "",
  onClick,
  ...rest
}: AppLinkProps) {
  const internal = /^\/(?!\/)/.test(href);

  if (internal) {
    return (
      <Link
        href={href}
        className={className}
        style={style}
        title={title}
        data-app-link=""
        onClick={onClick}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={className}
      style={style}
      target={target}
      rel={target === "_blank" ? "noreferrer noopener" : undefined}
      title={title}
      onClick={onClick}
      {...rest}
    >
      {children}
    </a>
  );
}

export default AppLink;
export { AppLink as Link };
