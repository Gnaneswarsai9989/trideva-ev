/**
 * Model name with a bold, oversized capital X at the end (StormX, GraviX),
 * so both names carry the same brand mark. Screen readers get the plain name.
 */
export default function ModelName({ name }: { name: string }) {
  const m = name.match(/^(.*?)([xX])$/);
  if (!m) return <>{name}</>;
  return (
    <span aria-label={name}>
      <span aria-hidden>
        {m[1]}
        <span className="inline-block origin-bottom scale-[1.3] pl-[0.06em] font-extrabold leading-none">X</span>
      </span>
    </span>
  );
}
