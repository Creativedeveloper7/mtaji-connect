export const SEARCH_ICON = 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4';

/** A single-path line icon on a 24 x 24 grid, coloured by the surrounding text. */
export default function Icon({ d, size = 20, weight = 2, join = 'round', style }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin={join}
    >
      <path d={d} />
    </svg>
  );
}
