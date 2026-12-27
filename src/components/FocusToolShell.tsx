import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface FocusToolShellProps {
  id?: string;
  secondaryLink?: { to: string; label: string };
  rightSlot?: ReactNode;
  children: ReactNode;
}

/**
 * Full-viewport headerless/footerless shell used by interactive studio tools
 * (Breed Analysis Walkthrough, Dog Personality quiz, Exam active mode).
 */
export default function FocusToolShell({
  id,
  secondaryLink,
  rightSlot,
  children,
}: FocusToolShellProps) {
  return (
    <main id={id} className="section-inner wt-shell wt-shell--wide">
      <div className="wt-top-bar">
        <span className="wt-top-links">
          <Link to="/" className="wt-back-link">
            ← Home
          </Link>
          {secondaryLink && (
            <>
              <span aria-hidden="true">·</span>
              <Link to={secondaryLink.to} className="wt-back-link">
                {secondaryLink.label}
              </Link>
            </>
          )}
        </span>
        {rightSlot}
      </div>
      {children}
    </main>
  );
}
