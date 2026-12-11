type Props = React.ImgHTMLAttributes<HTMLImageElement> & { src: string; fill?: boolean; priority?: boolean; unoptimized?: boolean; sizes?: string };
export default function Image({ src, fill, priority: _p, unoptimized: _u, style, ...rest }: Props) {
  const s = typeof src === "string" ? src.replace(/^\//, "") : src;
  return <img src={s} decoding="async" style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style} {...rest} />;
}
