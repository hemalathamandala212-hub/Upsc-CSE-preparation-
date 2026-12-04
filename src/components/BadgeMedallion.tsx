import React from 'react';

interface BadgeMedallionProps {
  badgeId: string;
  unlocked: boolean;
}

export const BadgeMedallion: React.FC<BadgeMedallionProps> = ({ badgeId, unlocked }) => {
  const strokeColor = unlocked ? 'currentColor' : 'currentColor';
  const containerClass = unlocked
    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700/70'
    : 'bg-slate-100 dark:bg-slate-800/70 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700';

  const renderGlyph = () => {
    switch (badgeId) {
      case 'badge-polity-scholar':
        return (
          <path
            d="M6 19h12M8 16V9m4 7V9m4 7V9M5 9l7-4 7 4H5z"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case 'badge-history-chronicler':
        return (
          <path
            d="M7 5h10a1 1 0 011 1v13l-6-3-6 3V6a1 1 0 011-1z"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case 'badge-economy-strategist':
        return (
          <path
            d="M5 17l5-5 4 3 5-7M15 8h4v4"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case 'badge-geo-steward':
        return (
          <>
            <circle cx="12" cy="12" r="7" stroke={strokeColor} strokeWidth="1.6" />
            <path
              d="M5 12h14M12 5a10 10 0 010 14M12 5a10 10 0 000 14"
              stroke={strokeColor}
              strokeWidth="1.4"
            />
          </>
        );
      case 'badge-seven-day-resolve':
        return (
          <path
            d="M12 4l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.2l5-.7L12 4z"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        );
      case 'badge-prelims-centurion':
        return (
          <>
            <circle cx="12" cy="12" r="7" stroke={strokeColor} strokeWidth="1.6" />
            <circle cx="12" cy="12" r="3" stroke={strokeColor} strokeWidth="1.6" />
          </>
        );
      case 'badge-mock-veteran':
        return (
          <path
            d="M12 4l6 3v5c0 4.2-2.6 7.3-6 8.5C8.6 19.3 6 16.2 6 12V7l6-3z"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        );
      default:
        return (
          <path
            d="M7 10h10M7 14h6m-7 5l2.5-2.5H18a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7.5A2.5 2.5 0 006.5 17H8"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <div
      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${containerClass}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
        {renderGlyph()}
      </svg>
    </div>
  );
};
