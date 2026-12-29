/* ============================================================
   Unified Dog Personality Catalog
   195 purebred profiles + 14 named NZ & designer crossbreeds
   ============================================================ */

import { breeds, type BreedCategory } from './breeds';
import {
  dogIntelligenceProfiles,
  getNamedCrossParents,
  namedCrossProxyProfiles,
  type DogIntelligenceProfile,
} from './dogIntelligence';

export interface PersonalityBreedProfile extends DogIntelligenceProfile {
  category: BreedCategory;
  isCrossbreed: boolean;
  parentBreeds?: [string, string];
  personalityRank: number;
}

const CATEGORY_BY_NAME = new Map<string, BreedCategory>(
  breeds.map((b) => [b.name.toLowerCase(), b.category])
);

function buildPersonalityCatalog(): PersonalityBreedProfile[] {
  const combined: PersonalityBreedProfile[] = [];

  for (const profile of dogIntelligenceProfiles) {
    combined.push({
      ...profile,
      category: CATEGORY_BY_NAME.get(profile.breed.toLowerCase()) ?? 'clingy',
      isCrossbreed: false,
      personalityRank: 0,
    });
  }

  for (const proxy of namedCrossProxyProfiles) {
    const parents = getNamedCrossParents(proxy.breed);
    combined.push({
      ...proxy,
      category: CATEGORY_BY_NAME.get(proxy.breed.toLowerCase()) ?? 'clingy',
      isCrossbreed: true,
      parentBreeds:
        parents && parents.length >= 2 ? [parents[0]!, parents[1]!] : undefined,
      personalityRank: 0,
    });
  }

  combined.sort((a, b) => b.scores.iq - a.scores.iq || a.breed.localeCompare(b.breed));
  combined.forEach((profile, idx) => {
    profile.personalityRank = idx + 1;
    if (profile.isCrossbreed && profile.rank === 0) {
      profile.rank = idx + 1;
    }
  });

  return combined;
}

export const dogPersonalityProfiles: PersonalityBreedProfile[] = buildPersonalityCatalog();

export const PERSONALITY_PUREBRED_COUNT = dogIntelligenceProfiles.length;
export const PERSONALITY_CROSSBREED_COUNT = namedCrossProxyProfiles.length;

const profileBySlug = new Map<string, PersonalityBreedProfile>();
const profileByName = new Map<string, PersonalityBreedProfile>();

for (const profile of dogPersonalityProfiles) {
  profileBySlug.set(profile.slug.toLowerCase(), profile);
  profileByName.set(profile.breed.toLowerCase(), profile);
  for (const key of profile.breedKeys) {
    profileByName.set(key.toLowerCase(), profile);
  }
}

export function findPersonalityProfileBySlug(
  slug: string
): PersonalityBreedProfile | undefined {
  const trimmed = slug.trim().toLowerCase();
  if (!trimmed) return undefined;
  return profileBySlug.get(trimmed);
}

export function findPersonalityProfileByName(
  name: string
): PersonalityBreedProfile | undefined {
  const trimmed = name.trim().toLowerCase();
  if (!trimmed) return undefined;
  return profileByName.get(trimmed);
}
