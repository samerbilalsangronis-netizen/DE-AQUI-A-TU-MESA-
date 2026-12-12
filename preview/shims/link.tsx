import { forwardRef } from "react";
export function toHash(href: string): string {
  if (!href || href.startsWith("#") || /^[a-z]+:/i.test(href)) return href;
  const [pathPart, query] = href.split("#")[0].split("?");
  const path = pathPart.replace(/^\/+|\/+$/g, "");
  const known = (window as unknown as { __SLUGS__: string[] }).__SLUGS__ ?? [];
  if (!path) return "#inicio";
  if (path === "login") return "#panel";
  const [first, second] = path.split("/");
  const ok =
    (known.includes(first) && (!second || second === "pedido")) ||
    (first === "pedido" && !!second) ||
    path === "pedidos" ||
    path === "buscar" ||
    first === "panel" ||
    path === "aliados" ||
    path === "delivery" ||
    path === "perfil";
  return ok ? `#${path}${query ? `?${query}` : ""}` : "#proximamente";
}
type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean; scroll?: boolean; replace?: boolean };
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, scroll: _s, replace: _r, ...rest }, ref) {
  return <a ref={ref} href={toHash(href)} {...rest} />;
});
export default Link;
