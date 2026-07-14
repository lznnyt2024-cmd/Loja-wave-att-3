// Official Pix logo shape (simplified)
export function PixIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Pix logo — four diamond quadrants meeting at center */}
      <path
        d="M14.25 2.41c-.97-.97-2.53-.97-3.5 0L8.41 4.75a.5.5 0 01-.7 0L5.5 2.54a.5.5 0 00-.71 0L2.54 4.79a.5.5 0 000 .71l2.2 2.21a.5.5 0 010 .71L2.41 10.75c-.97.97-.97 2.53 0 3.5l2.33 2.33a.5.5 0 01.71 0l2.21-2.2a.5.5 0 01.7 0l2.34 2.33c.97.97 2.53.97 3.5 0l2.33-2.33a.5.5 0 01.71 0l2.21 2.2a.5.5 0 00.71 0l2.25-2.25a.5.5 0 000-.71l-2.2-2.21a.5.5 0 010-.7l2.33-2.34c.97-.97.97-2.53 0-3.5l-2.25-2.25a.5.5 0 00-.71 0L16.5 5.46a.5.5 0 01-.71 0L14.25 2.4z"
        fill="#32BCAD"
      />
    </svg>
  );
}
