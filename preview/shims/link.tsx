import { forwardRef } from "react";
export function toHash(href: string): string {
  if (!href || href.startsWith("#") || /^[a-z]+:/i.test(href)) return href;
  const path = href.split("#")[0].replace(/^\/+|\/+$/g, "");
  const known = (window as unknown as { __SLUGS__: string[] }).__SLUGS__ ?? [];
  if (!path) return "#inicio";
  return known.includes(path) ? `#${path}` : "#proximamente";
}
type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; scroll?: boolean; replace?: boolean };
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, scroll: _s, replace: _r, ...rest }, ref) {
  return <a ref={ref} href={toHash(href)} {...rest} />;
});
export default Link;
