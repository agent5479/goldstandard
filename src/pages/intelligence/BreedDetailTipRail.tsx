import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BreedTitleWithAliases } from '../../components/CoatColorSwatches';
import BreedDetailContent, { resolveBreedForDetail } from './BreedDetailContent';

export interface BreedDetailTipState {
  breedName: string;
  breedKeys: string[];
}

interface BreedDetailTipContextValue {
  detailBreed: BreedDetailTipState | null;
  toggleDetailBreed: (breed: BreedDetailTipState) => void;
  clearDetailBreed: () => void;
  isDetailOpen: (breedName: string) => boolean;
}

const BreedDetailTipContext = createContext<BreedDetailTipContextValue | null>(null);

export function BreedDetailTipProvider({ children }: { children: ReactNode }) {
  const [detailBreed, setDetailBreed] = useState<BreedDetailTipState | null>(null);

  const toggleDetailBreed = useCallback((breed: BreedDetailTipState) => {
    setDetailBreed((prev) => (prev?.breedName === breed.breedName ? null : breed));
  }, []);

  const clearDetailBreed = useCallback(() => setDetailBreed(null), []);

  const isDetailOpen = useCallback(
    (breedName: string) => detailBreed?.breedName === breedName,
    [detailBreed]
  );

  const value = useMemo(
    () => ({
      detailBreed,
      toggleDetailBreed,
      clearDetailBreed,
      isDetailOpen,
    }),
    [detailBreed, toggleDetailBreed, clearDetailBreed, isDetailOpen]
  );

  return (
    <BreedDetailTipContext.Provider value={value}>{children}</BreedDetailTipContext.Provider>
  );
}

export function useBreedDetailTip() {
  return useContext(BreedDetailTipContext);
}

export function BreedDetailPanel() {
  const context = useBreedDetailTip();
  const clearDetail = context?.clearDetailBreed;

  useEffect(() => {
    if (!context?.detailBreed || !clearDetail) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') clearDetail();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [context?.detailBreed, clearDetail]);

  if (!context?.detailBreed) return null;

  const { breedName, breedKeys } = context.detailBreed;
  const breed = resolveBreedForDetail(breedName, breedKeys);
  if (!breed) return null;

  return (
    <div className="intelligence-breed-detail-drawer-wrap">
      <div
        className="intelligence-breed-detail-backdrop"
        onClick={context.clearDetailBreed}
        aria-hidden="true"
      />
      <aside
        className="intelligence-breed-detail-panel"
        role="dialog"
        aria-modal="false"
        aria-label={`${breed.name} temperament details`}
      >
        <div className="intelligence-breed-detail-panel-header">
          <h3 className="intelligence-breed-detail-panel-title">
            <BreedTitleWithAliases breedName={breed.name} />
          </h3>
          <button
            type="button"
            className="intelligence-breed-detail-panel-close"
            onClick={context.clearDetailBreed}
            aria-label={`Close ${breed.name} details`}
          >
            ×
          </button>
        </div>
        <div className="intelligence-breed-detail-panel-body">
          <BreedDetailContent breedName={breedName} breedKeys={breedKeys} />
        </div>
      </aside>
    </div>
  );
}
