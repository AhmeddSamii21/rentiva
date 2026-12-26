export type EmptyIconKind = 'heart' | 'bell' | 'tag' | 'search' | 'key' | 'home';

export default function EmptyState({ kind }: { kind: EmptyIconKind }) {
  const paths: Record<EmptyIconKind, React.ReactNode> = {
    heart: <path d="M12 20.7C6.4 16.9 3 13.6 3 9.8 3 6.9 5.2 4.8 8 4.8c1.7 0 3.2.9 4 2.2.8-1.3 2.3-2.2 4-2.2 2.8 0 5 2.1 5 5 0 3.8-3.4 7.1-9 10.9Z" />,
    bell: <path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0" />,
    tag: (
      <>
        <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-8.5 8.5-9.5-8.5Z" />
        <circle cx="7.5" cy="7.5" r="1" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.8-3.8" />
      </>
    ),
    key: (
      <>
        <circle cx="8" cy="15" r="4.5" />
        <path d="M11 12l8.5-8.5M17 6l3 3M14.5 8.5l2.5 2.5" />
      </>
    ),
    home: <path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5" />,
  };

  return (
    <span className="empty-state-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6">
        {paths[kind]}
      </svg>
    </span>
  );
}
