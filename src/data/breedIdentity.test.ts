import { describe, expect, it } from 'vitest';
import { breeds } from './breeds';
import {
  BREED_COAT_COLORS,
  breedMatchesAnyQueryTerm,
  COAT_COLOR_META,
  formatBreedWithAliases,
  getBreedTitleParts,
} from './breedIdentity';
import {
  dogIntelligenceProfiles,
  findIntelligenceByBreedName,
} from './dogIntelligence';
import { dogPersonalityProfiles } from './dogPersonalityCatalog';
import {
  DEFAULT_PERSONALITY_STATE,
  filterPersonalityProfiles,
} from './dogPersonalityFilterEngine';
import { matchesTableFilters } from '../pages/intelligence/IntelligenceTableFilters';

describe('breedIdentity — alternative names & bracketed titles', () => {
  it('formats bracketed alternative names cleanly without duplicate or nested parentheses', () => {
    expect(formatBreedWithAliases('Irish Setter')).toBe('Irish Setter (Red Setter)');
    expect(formatBreedWithAliases('Field Golden Retriever')).toContain('Red Golden Retriever');
    expect(formatBreedWithAliases('Australian Cattle Dog (Blue Heeler)')).toBe(
      'Australian Cattle Dog (Blue Heeler, Red Heeler, Queensland Heeler)'
    );

    for (const breed of breeds) {
      const display = formatBreedWithAliases(breed.name);
      const openCount = (display.match(/\(/g) ?? []).length;
      const closeCount = (display.match(/\)/g) ?? []).length;
      expect(openCount).toBeLessThanOrEqual(1);
      expect(openCount).toBe(closeCount);

      const parts = getBreedTitleParts(breed.name);
      expect(parts.primaryName.length).toBeGreaterThan(0);
      expect(parts.allSearchTerms.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('finds breeds by common alternative names via both search matching and direct lookup', () => {
    const cases: [string, string][] = [
      ['Red Setter', 'Irish Setter'],
      ['red golden retriever', 'Field Golden Retriever'],
      ['Red Golden', 'Field Golden Retriever'],
      ['English Cream Golden', 'Show Golden Retriever'],
      ['Sausage Dog', 'Dachshund'],
      ['Alsatian', 'Show-Line German Shepherd'],
      ['Red Heeler', 'Australian Cattle Dog (Blue Heeler)'],
      ['Blue Heeler', 'Australian Cattle Dog (Blue Heeler)'],
      ['Toller', 'Nova Scotia Duck Tolling Retriever'],
      ['Frenchie', 'French Bulldog'],
      ['Dulux Dog', 'Old English Sheepdog'],
      ['GSP', 'German Shorthaired Pointer'],
      ['Grey Ghost', 'Weimaraner'],
      ['Cavapoo', 'Cavoodle / Spoodle'],
      ['Goldendoodle', 'Labradoodle / Groodle'],
    ];

    for (const [alias, expectedCanonical] of cases) {
      expect(
        breedMatchesAnyQueryTerm(expectedCanonical, alias),
        `Expected "${alias}" to match "${expectedCanonical}"`
      ).toBe(true);

      const resolved = findIntelligenceByBreedName(alias);
      expect(
        resolved?.breed,
        `Expected findIntelligenceByBreedName("${alias}") to resolve "${expectedCanonical}"`
      ).toBe(expectedCanonical);
    }
  });
});

describe('breedIdentity — coat colours across catalog, walkthrough & table', () => {
  it('assigns explicit coat colours and notes for every breed in breeds.ts', () => {
    expect(COAT_COLOR_META.length).toBe(10);
    for (const breed of breeds) {
      const entry = BREED_COAT_COLORS[breed.name];
      expect(entry, `Missing explicit BREED_COAT_COLORS for "${breed.name}"`).toBeDefined();
      expect(entry!.colors.length).toBeGreaterThan(0);
      expect(entry!.note.trim().length).toBeGreaterThan(3);
    }

    for (const p of dogPersonalityProfiles) {
      expect(p.coatColors.length).toBeGreaterThan(0);
      expect(p.coatColorNote.length).toBeGreaterThan(0);
      expect(p.displayBreed.length).toBeGreaterThan(0);
    }
  });

  it('filters by included and excluded coat colours in the full table', () => {
    const irishSetter = dogIntelligenceProfiles.find((p) => p.breed === 'Irish Setter')!;
    const samoyed = dogIntelligenceProfiles.find((p) => p.breed === 'Samoyed')!;

    expect(matchesTableFilters(irishSetter, ['color:red_mahogany'], new Set())).toBe(true);
    expect(matchesTableFilters(samoyed, ['color:red_mahogany'], new Set())).toBe(false);

    // Multi-colour OR inclusion
    expect(
      matchesTableFilters(samoyed, ['color:red_mahogany', 'color:white_cream'], new Set())
    ).toBe(true);

    // Exclusion
    expect(
      matchesTableFilters(irishSetter, [], new Set(['color:red_mahogany']))
    ).toBe(false);
    expect(
      matchesTableFilters(samoyed, [], new Set(['color:red_mahogany']))
    ).toBe(true);
  });

  it('filters by coat colour in the walkthrough engine', () => {
    const redMatches = filterPersonalityProfiles(dogPersonalityProfiles, {
      ...DEFAULT_PERSONALITY_STATE,
      colors: ['red_mahogany'],
    });
    expect(redMatches.length).toBeGreaterThan(10);
    expect(redMatches.some((p) => p.breed === 'Irish Setter')).toBe(true);
    expect(redMatches.some((p) => p.breed === 'Field Golden Retriever')).toBe(true);
    expect(redMatches.some((p) => p.breed === 'Samoyed')).toBe(false);
  });
});
