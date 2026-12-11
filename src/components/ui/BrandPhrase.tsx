/** Frase de marca con la palabra clave resaltada en recuadro de color (.mark). */
export function BrandPhrase({ phrase, highlight }: { phrase: string; highlight?: string | null }) {
  if (!highlight) return <>{phrase}</>;
  const i = phrase.toLowerCase().indexOf(highlight.toLowerCase());
  if (i < 0) return <>{phrase}</>;
  return (
    <>
      {phrase.slice(0, i)}
      <span className="mark">{phrase.slice(i, i + highlight.length)}</span>
      {phrase.slice(i + highlight.length)}
    </>
  );
}
