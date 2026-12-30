/** Ícone oficial do Pix (losango verde-água do Banco Central), em SVG. */
export function PixMark({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="inline-block shrink-0 align-[-2px]">
      <path fill="#32BCAD" d="M12 1.8 22.2 12 12 22.2 1.8 12Z" />
      <path fill="#fff" d="M12 6.2 17.8 12 12 17.8 6.2 12Z" />
      <path fill="#32BCAD" d="M12 9.4 14.6 12 12 14.6 9.4 12Z" />
    </svg>
  );
}
