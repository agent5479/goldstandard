/* ============================================================
   Gold Standard Dog Training — Breed Alternative Names & Coat Colours
   Provides:
   1. Bracketed display titles + exhaustive search aliases (AU/NZ/UK/US
      colloquial names, colour-line nicknames, historical names, acronyms).
   2. Structured CoatColor taxonomy + per-breed recognised coat colours
      for walkthrough filtering, table filtering, and the Colour column.
   ============================================================ */

import type { BreedCategory } from './breeds';

export type CoatColor =
  | 'black'
  | 'white_cream'
  | 'gold_yellow'
  | 'red_mahogany'
  | 'brown_liver'
  | 'fawn_tan'
  | 'grey_blue'
  | 'black_tan_tricolour'
  | 'brindle'
  | 'merle_spotted';

export interface CoatColorMeta {
  key: CoatColor;
  label: string;
  shortLabel: string;
  /** Primary CSS background (solid hex or gradient for patterned coats). */
  swatchBackground: string;
  /** Solid hue for filter badges and outlines. */
  hue: string;
  borderColor: string;
  description: string;
  sortOrder: number;
}

export const COAT_COLOR_META: CoatColorMeta[] = [
  {
    key: 'black',
    label: 'Black',
    shortLabel: 'Black',
    swatchBackground: '#232326',
    hue: '#334155',
    borderColor: 'rgba(0, 0, 0, 0.35)',
    description: 'Solid black, tuxedo black-and-white, or black-dominant coats.',
    sortOrder: 1,
  },
  {
    key: 'white_cream',
    label: 'White / Cream',
    shortLabel: 'White',
    swatchBackground: 'linear-gradient(135deg, #FFFFFF 45%, #F3EAD6 100%)',
    hue: '#94A3B8',
    borderColor: '#B8B0A0',
    description: 'Pure white, English cream, ivory, or white-dominant coats.',
    sortOrder: 2,
  },
  {
    key: 'gold_yellow',
    label: 'Gold / Yellow',
    shortLabel: 'Gold',
    swatchBackground: '#E4B44C',
    hue: '#CA8A04',
    borderColor: '#B88928',
    description: 'Golden, yellow, wheaten, lemon, sandy, or biscuit coats.',
    sortOrder: 3,
  },
  {
    key: 'red_mahogany',
    label: 'Red / Mahogany',
    shortLabel: 'Red',
    swatchBackground: '#B6452C',
    hue: '#B6452C',
    borderColor: '#8B2F1B',
    description: 'Irish red, dark mahogany gold, fox-red, rust, chestnut, ruby, or orange coats.',
    sortOrder: 4,
  },
  {
    key: 'brown_liver',
    label: 'Brown / Chocolate',
    shortLabel: 'Brown',
    swatchBackground: '#6B4235',
    hue: '#784737',
    borderColor: '#4E2E24',
    description: 'Chocolate, liver, dark brown, sedge, or deadgrass coats.',
    sortOrder: 5,
  },
  {
    key: 'fawn_tan',
    label: 'Fawn / Tan / Sable',
    shortLabel: 'Fawn',
    swatchBackground: '#CCA272',
    hue: '#B07D48',
    borderColor: '#9E7447',
    description: 'Fawn, tan, apricot, sable, buff, or buckskin coats (often with a dark mask).',
    sortOrder: 6,
  },
  {
    key: 'grey_blue',
    label: 'Grey / Blue / Silver',
    shortLabel: 'Grey/Blue',
    swatchBackground: '#7B8D9E',
    hue: '#64748B',
    borderColor: '#566675',
    description: 'Silver-grey, slate blue, wolf-grey, grizzle, or pepper-and-salt coats.',
    sortOrder: 7,
  },
  {
    key: 'black_tan_tricolour',
    label: 'Black & Tan / Tricolour',
    shortLabel: 'Tri / B&T',
    swatchBackground: 'linear-gradient(135deg, #232326 0%, #232326 46%, #C8753D 47%, #C8753D 76%, #F7F4EC 77%)',
    hue: '#8F5132',
    borderColor: '#4A352A',
    description: 'Black-and-tan, saddle-tan, or classic black, tan, and white tricolour markings.',
    sortOrder: 8,
  },
  {
    key: 'brindle',
    label: 'Brindle',
    shortLabel: 'Brindle',
    swatchBackground:
      'repeating-linear-gradient(135deg, #3A2A1E 0px, #3A2A1E 3px, #B88754 3px, #B88754 6px)',
    hue: '#7D5A3C',
    borderColor: '#543C26',
    description: 'Tiger-striped dark brindling over fawn, gold, red, or grey base coats.',
    sortOrder: 9,
  },
  {
    key: 'merle_spotted',
    label: 'Merle / Spotted / Roan',
    shortLabel: 'Merle/Spot',
    swatchBackground:
      'radial-gradient(circle at 30% 32%, #24292E 18%, transparent 20%), radial-gradient(circle at 70% 65%, #3B4954 20%, transparent 22%), linear-gradient(135deg, #9BB0BF 0%, #EEF2F5 100%)',
    hue: '#4E7A8C',
    borderColor: '#5B7685',
    description: 'Blue or red merle, dapple, harlequin, Dalmatian spots, ticked roan, or belton flecking.',
    sortOrder: 10,
  },
];

export const COAT_COLOR_BY_KEY = new Map<CoatColor, CoatColorMeta>(
  COAT_COLOR_META.map((m) => [m.key, m])
);

export interface BreedAliasConfig {
  /** Short high-recognition alternative names shown in brackets in the breed title (1–2 concise names). */
  titleAliases: string[];
  /** Additional search-only aliases, acronyms, spellings, and nicknames. */
  searchAliases?: string[];
}

/**
 * Curated alternative names for breeds.
 * Note: Any existing parenthetical suffix in canonical `breeds.ts` names
 * (e.g. "Staffy" in "Staffordshire Bull Terrier (Staffy)") is automatically
 * merged with `titleAliases` without duplicate brackets.
 */
export const BREED_ALIASES: Record<string, BreedAliasConfig> = {
  // ── Clingy / Gundogs / Retrievers / Bull Companions ──
  'Staffordshire Bull Terrier (Staffy)': {
    titleAliases: ['English Staffy'],
    searchAliases: ['SBT', 'Stafford', 'Brindle Staffy', 'Blue Staffy'],
  },
  'American Staffordshire Terrier': {
    titleAliases: ['AmStaff'],
    searchAliases: ['American Staffy'],
  },
  'Pit Bull type': {
    titleAliases: ['APBT', 'Pittie'],
    searchAliases: ['American Pit Bull Terrier', 'Pitbull', 'Red Nose Pit', 'Blue Nose Pit'],
  },
  'American Bulldog': {
    titleAliases: ['Old Country Bulldog'],
    searchAliases: ['Scott Bulldog', 'Johnson Bulldog'],
  },
  'English Labrador Retriever': {
    titleAliases: ['Show Lab', 'Blockhead Lab'],
    searchAliases: ['Bench Labrador', 'Yellow Lab', 'Black Lab', 'Chocolate Lab', 'White Lab'],
  },
  'American Labrador Retriever': {
    titleAliases: ['Field Lab', 'Fox-Red Lab'],
    searchAliases: ['Working Labrador', 'Red Labrador', 'Red Lab', 'Yellow Lab', 'Black Lab', 'Chocolate Lab'],
  },
  'Show Golden Retriever': {
    titleAliases: ['English Cream Golden', 'Bench Golden'],
    searchAliases: ['White Golden Retriever', 'Light Golden Retriever', 'Cream Golden'],
  },
  'Field Golden Retriever': {
    titleAliases: ['Red Golden Retriever', 'Working Golden'],
    searchAliases: ['Dark Golden Retriever', 'Mahogany Golden', 'Canadian Golden', 'Red Golden'],
  },
  'Flat-Coated Retriever': {
    titleAliases: ['Flattie'],
    searchAliases: ['Black Golden Retriever lookalike', 'Flatcoat'],
  },
  'Chesapeake Bay Retriever': {
    titleAliases: ['Chessie'],
    searchAliases: ['Deadgrass Retriever'],
  },
  'Curly-Coated Retriever': {
    titleAliases: ['Curly'],
  },
  'Nova Scotia Duck Tolling Retriever': {
    titleAliases: ['Toller', 'Duck Toller'],
    searchAliases: ['Little River Duck Dog', 'NSDTR', 'Red Retriever'],
  },
  Boxer: {
    titleAliases: ['German Boxer'],
    searchAliases: ['Deutscher Boxer'],
  },
  Vizsla: {
    titleAliases: ['Hungarian Vizsla'],
    searchAliases: ['Smooth Vizsla', 'Red Pointer', 'Russet Pointer'],
  },
  'Wirehaired Vizsla': {
    titleAliases: ['Hungarian Wirehaired Vizsla'],
    searchAliases: ['HWV'],
  },
  Weimaraner: {
    titleAliases: ['Grey Ghost'],
    searchAliases: ['Silver Ghost', 'Weim'],
  },
  'Show Cocker Spaniel': {
    titleAliases: ['English Cocker', 'Bench Cocker'],
    searchAliases: ['American Cocker Spaniel'],
  },
  'Working Cocker Spaniel': {
    titleAliases: ['Field Cocker'],
    searchAliases: ['WCS', 'Working English Cocker'],
  },
  'Show Springer Spaniel': {
    titleAliases: ['English Springer', 'Bench Springer'],
    searchAliases: ['ESS'],
  },
  'Working Springer Spaniel': {
    titleAliases: ['Field Springer'],
    searchAliases: ['Working English Springer'],
  },
  'Welsh Springer Spaniel': {
    titleAliases: ['Welshie'],
    searchAliases: ['Red and White Spaniel', 'Llanidloes Setter'],
  },
  'Irish Water Spaniel': {
    titleAliases: ['Whiptail', 'Rat-Tail Spaniel'],
    searchAliases: ['IWS', 'Shannon Spaniel'],
  },
  'Spanish Water Dog': {
    titleAliases: ['Perro de Agua'],
    searchAliases: ['SWD', 'Turco Andaluz'],
  },
  'French Brittany': {
    titleAliases: ['Épagneul Breton'],
    searchAliases: ['Epagneul Breton', 'Breton Spaniel'],
  },
  'American Brittany': {
    titleAliases: ['Brittany Spaniel'],
    searchAliases: ['Red and White Brittany', 'Orange Brittany'],
  },
  'Clumber Spaniel': {
    titleAliases: ['White Spaniel'],
  },
  'English Pointer': {
    titleAliases: ['Pointer'],
    searchAliases: ['Bird Dog'],
  },
  'German Shorthaired Pointer': {
    titleAliases: ['GSP'],
    searchAliases: ['Kurzhaar', 'Deutsch Kurzhaar'],
  },
  'German Wirehaired Pointer': {
    titleAliases: ['GWP', 'Drahthaar'],
    searchAliases: ['Deutsch Drahthaar'],
  },
  'Irish Setter': {
    titleAliases: ['Red Setter'],
    searchAliases: ['Irish Red Setter', 'Modder Rhu'],
  },
  'Gordon Setter': {
    titleAliases: ['Black & Tan Setter'],
    searchAliases: ['Scottish Setter'],
  },
  'Show English Setter': {
    titleAliases: ['Bench Setter', 'Laverack'],
    searchAliases: ['Belton Setter'],
  },
  'Field English Setter (Llewellin)': {
    titleAliases: ['Working Setter'],
    searchAliases: ['Llewellin Setter', 'Field Setter'],
  },
  'Hungarian Pointer': {
    titleAliases: ['Magyar Vizsla'],
    searchAliases: ['Rövidszőrű Magyar Vizsla'],
  },
  'Portuguese Water Dog': {
    titleAliases: ['Portie', 'PWD'],
    searchAliases: ['Cao de Agua'],
  },
  'Lagotto Romagnolo': {
    titleAliases: ['Truffle Dog'],
    searchAliases: ['Italian Water Dog', 'Romagna Water Dog'],
  },
  Dalmatian: {
    titleAliases: ['Carriage Dog', 'Firehouse Dog'],
    searchAliases: ['Spotted Coach Dog', 'Dally'],
  },
  'Poodle (Standard)': {
    titleAliases: ['Standard Poodle'],
    searchAliases: ['Caniche', 'Spoo', 'Konigspudel'],
  },
  'Miniature Poodle': {
    titleAliases: ['Mini Poodle'],
  },
  'Toy Poodle': {
    titleAliases: ['Teacup / Toy Caniche'],
  },
  'Labradoodle / Groodle': {
    titleAliases: ['Goldendoodle'],
    searchAliases: ['Australian Cobberdog', 'Golden Doodle', 'Labrapoo'],
  },
  'Cavoodle / Spoodle': {
    titleAliases: ['Cavapoo'],
    searchAliases: ['Cavadoodle', 'Springerpoo'],
  },
  Cockapoo: {
    titleAliases: ['Cockerpoo'],
    searchAliases: ['Cockerdoodle'],
  },
  Schnoodle: {
    titleAliases: ['Giant / Mini Schnoodle'],
    searchAliases: ['Schnauzerdoodle', 'Schnauzer Poo'],
  },
  Bernedoodle: {
    titleAliases: ['Bernese Poo'],
  },
  'Retrodoodle / Sheepadoodle': {
    titleAliases: ['Sheepdog Poo'],
    searchAliases: ['Old English Poo'],
  },
  'Bulldog (British)': {
    titleAliases: ['English Bulldog'],
    searchAliases: ['British Bulldog'],
  },
  'Bull Terrier': {
    titleAliases: ['English Bull Terrier'],
    searchAliases: ['EBT', 'Bully', 'Spuds MacKenzie Dog'],
  },
  'Hungarian Pumi': {
    titleAliases: ['Pumi'],
    searchAliases: ['Hungarian Herding Terrier'],
  },

  // ── Sighthounds ──
  Greyhound: {
    titleAliases: ['English Greyhound'],
    searchAliases: ['Ex-Racer'],
  },
  Whippet: {
    titleAliases: ['Snap Dog'],
    searchAliases: ['Mini Greyhound'],
  },
  'Italian Greyhound': {
    titleAliases: ['Iggy'],
    searchAliases: ['IG', 'Piccolo Levriero'],
  },
  Saluki: {
    titleAliases: ['Persian Greyhound'],
    searchAliases: ['Gazelle Hound', 'Royal Dog of Egypt'],
  },
  Borzoi: {
    titleAliases: ['Russian Wolfhound'],
  },
  'Afghan Hound': {
    titleAliases: ['Tazi'],
    searchAliases: ['Baluchi Hound'],
  },
  'Irish Wolfhound': {
    titleAliases: ['Wolfhound'],
    searchAliases: ['Cu Faoil'],
  },
  'Scottish Deerhound': {
    titleAliases: ['Deerhound'],
    searchAliases: ['Highland Deerhound'],
  },
  Lurcher: {
    titleAliases: ['Sighthound Cross'],
    searchAliases: ['Longdog'],
  },
  'Staghound (NZ hunting type)': {
    titleAliases: ['Kangaroo Dog'],
    searchAliases: ['Australian Staghound', 'American Staghound'],
  },
  'Pharaoh Hound': {
    titleAliases: ['Kelb tal-Fenek'],
    searchAliases: ['Rabbit Hound'],
  },
  'Ibizan Hound': {
    titleAliases: ['Podenco Ibicenco'],
    searchAliases: ['Beezer'],
  },
  Azawakh: {
    titleAliases: ['Tuareg Sloughi'],
  },
  Sloughi: {
    titleAliases: ['Arabian Greyhound'],
  },

  // ── Herding ──
  'Show Border Collie': {
    titleAliases: ['Bench Collie'],
    searchAliases: ['Australian Show Collie'],
  },
  'Working Border Collie': {
    titleAliases: ['Farm Sheepdog'],
    searchAliases: ['Trial Border Collie', 'ISDS Collie'],
  },
  'NZ Heading Dog': {
    titleAliases: ['NZ Eye Dog'],
    searchAliases: ['New Zealand Heading Dog', 'Strong-Eye Collie'],
  },
  'NZ Huntaway': {
    titleAliases: ['Huntaway'],
    searchAliases: ['New Zealand Huntaway', 'Barking Sheepdog'],
  },
  'Rough / Smooth Collie': {
    titleAliases: ['Scottish Collie', 'Lassie Collie'],
    searchAliases: ['Rough Collie', 'Smooth Collie'],
  },
  'Bearded Collie': {
    titleAliases: ['Beardie'],
    searchAliases: ['Highland Collie'],
  },
  'Show Australian Shepherd': {
    titleAliases: ['Aussie'],
  },
  'Working Australian Shepherd': {
    titleAliases: ['Working Aussie'],
    searchAliases: ['Ranch Aussie'],
  },
  'Mini Australian Shepherd': {
    titleAliases: ['Mini Aussie', 'MAS'],
    searchAliases: ['Miniature American Shepherd'],
  },
  'Australian Cattle Dog (Blue Heeler)': {
    titleAliases: ['Red Heeler', 'Queensland Heeler'],
    searchAliases: ['ACD', 'Cattle Dog', 'Heeler'],
  },
  'Australian Stumpy Tail Cattle Dog': {
    titleAliases: ['Stumpy Heeler'],
  },
  'Smithfield (Smithfield Collie)': {
    titleAliases: ['Tasmanian Smithfield'],
    searchAliases: ['Stumpy Collie'],
  },
  Kelpie: {
    titleAliases: ['Australian Kelpie'],
    searchAliases: ['Working Kelpie', 'Barb'],
  },
  Koolie: {
    titleAliases: ['Australian Koolie'],
    searchAliases: ['German Coolie', 'Coolie'],
  },
  'Shetland Sheepdog (Sheltie)': {
    titleAliases: ['Miniature Collie'],
    searchAliases: ['Toy Collie', 'Shetland Collie'],
  },
  'Old English Sheepdog': {
    titleAliases: ['Dulux Dog', 'Bobtail'],
    searchAliases: ['OES'],
  },
  'Pembroke Welsh Corgi': {
    titleAliases: ['Corgi'],
    searchAliases: ['Queen Corgi', 'Pembrokeshire Corgi'],
  },
  'Cardigan Welsh Corgi': {
    titleAliases: ['Cardi Corgi'],
  },
  'Swedish Vallhund': {
    titleAliases: ['Viking Dog'],
    searchAliases: ['Vastgotaspets', 'Västgötaspets', 'Wolf Corgi'],
  },
  'Belgian Shepherd (Groenendael)': {
    titleAliases: ['Black Belgian Shepherd'],
    searchAliases: ['Chien de Berger Belge'],
  },
  'Belgian Tervuren': {
    titleAliases: ['Belgian Shepherd Tervuren'],
    searchAliases: ['Terv'],
  },
  Briard: {
    titleAliases: ['Berger de Brie'],
  },
  'Bouvier des Flandres': {
    titleAliases: ['Bouvier'],
    searchAliases: ['Flanders Cattle Dog'],
  },
  Puli: {
    titleAliases: ['Hungarian Corded Dog'],
    searchAliases: ['Mop Dog'],
  },
  'Polish Lowland Sheepdog': {
    titleAliases: ['PON'],
    searchAliases: ['Polski Owczarek Nizinny'],
  },
  'Border Collie x Huntaway': {
    titleAliases: ['Heading x Huntaway', 'Handy Dog'],
    searchAliases: ['NZ Farm Cross'],
  },
  'White Swiss Shepherd': {
    titleAliases: ['White German Shepherd'],
    searchAliases: ['Berger Blanc Suisse', 'White Shepherd'],
  },

  // ── Spitz ──
  'Siberian Husky': {
    titleAliases: ['Husky'],
    searchAliases: ['Sibe', 'Arctic Husky'],
  },
  'Alaskan Malamute': {
    titleAliases: ['Mally'],
    searchAliases: ['Mal'],
  },
  Samoyed: {
    titleAliases: ['Sammy'],
    searchAliases: ['Smiling Sammy', 'Bjelkier'],
  },
  'Shiba Inu': {
    titleAliases: ['Shiba'],
    searchAliases: ['Doge', 'Japanese Shiba'],
  },
  Basenji: {
    titleAliases: ['Barkless Dog'],
    searchAliases: ['Congo Dog'],
  },
  Keeshond: {
    titleAliases: ['Dutch Barge Dog'],
    searchAliases: ['Wolfspitz'],
  },
  Schipperke: {
    titleAliases: ['Belgian Barge Dog'],
    searchAliases: ['Little Captain'],
  },
  'Norwegian Elkhound': {
    titleAliases: ['Norsk Elghund'],
    searchAliases: ['Grey Elkhound'],
  },
  'Finnish Lapphund': {
    titleAliases: ['Lappie'],
    searchAliases: ['Suomenlapinkoira'],
  },
  'Finnish Spitz': {
    titleAliases: ['Finkie'],
    searchAliases: ['Suomenpystykorva'],
  },
  'German Spitz': {
    titleAliases: ['Mittel / Klein Spitz'],
  },
  'Japanese Spitz': {
    titleAliases: ['Jap Spitz'],
  },
  Eurasier: {
    titleAliases: ['Eurasian'],
  },
  Pomsky: {
    titleAliases: ['Mini Husky Cross'],
    searchAliases: ['Pomeranian Husky'],
  },
  'Alaskan Klee Kai': {
    titleAliases: ['Mini Husky', 'AKK'],
  },

  // ── Terriers ──
  'Jack Russell Terrier': {
    titleAliases: ['JRT'],
    searchAliases: ['Shorty Jack', 'Jack Russell'],
  },
  'Parson Russell Terrier': {
    titleAliases: ['PRT'],
    searchAliases: ['Leggy Jack Russell'],
  },
  'Fox Terrier': {
    titleAliases: ['Smooth / Wire Foxie'],
    searchAliases: ['Wire Fox Terrier', 'Smooth Fox Terrier'],
  },
  'Border Terrier': {
    titleAliases: ['Otter-Head Terrier'],
  },
  'Cairn Terrier': {
    titleAliases: ['Toto Terrier'],
  },
  'West Highland White Terrier (Westie)': {
    titleAliases: [],
    searchAliases: ['Poltalloch Terrier', 'White Scottie'],
  },
  'Scottish Terrier': {
    titleAliases: ['Scottie'],
    searchAliases: ['Aberdeen Terrier'],
  },
  'Airedale Terrier': {
    titleAliases: ['King of Terriers'],
    searchAliases: ['Bingley Terrier', 'Waterside Terrier'],
  },
  'Patterdale Terrier': {
    titleAliases: ['Black Fell Terrier'],
    searchAliases: ['Fell Terrier'],
  },
  'Bedlington Terrier': {
    titleAliases: ['Lamb Terrier'],
    searchAliases: ['Rothbury Terrier'],
  },
  'Manchester Terrier': {
    titleAliases: ['Black & Tan Terrier'],
  },
  'Norfolk / Norwich Terrier': {
    titleAliases: ['Norfolk', 'Norwich'],
  },
  'Rat Terrier': {
    titleAliases: ['Rattie', 'Feist'],
  },
  'Irish Terrier': {
    titleAliases: ['Red Terrier'],
    searchAliases: ['Daredevil Terrier'],
  },
  'Kerry Blue Terrier': {
    titleAliases: ['Irish Blue Terrier'],
  },
  'Soft-Coated Wheaten Terrier': {
    titleAliases: ['Wheaten'],
  },
  'Standard Schnauzer': {
    titleAliases: ['Mittelschnauzer'],
  },
  'Miniature Schnauzer': {
    titleAliases: ['Mini Schnauzer'],
    searchAliases: ['Zwergschnauzer'],
  },
  'Australian Terrier': {
    titleAliases: ['Aussie Terrier'],
  },
  'Tenterfield Terrier': {
    titleAliases: ['Tentie'],
  },
  'Miniature Fox Terrier': {
    titleAliases: ['Mini Foxie'],
  },
  'Pig Dog (NZ hunting cross)': {
    titleAliases: ['Bull-Grey / Holder'],
    searchAliases: ['Bailer', 'Finder'],
  },
  'Bull Arab': {
    titleAliases: ['Aussie Pig Dog'],
  },
  'Catahoula Leopard Dog': {
    titleAliases: ['Catahoula Cur'],
    searchAliases: ['Louisiana Catahoula'],
  },
  'Spaniel-cross working dog': {
    titleAliases: ['Sprollie / Field Cross'],
  },

  // ── Scenthounds ──
  Beagle: {
    titleAliases: ['Pocket / English Beagle'],
  },
  'Harrier Hound': {
    titleAliases: ['Harrier'],
  },
  Dachshund: {
    titleAliases: ['Sausage Dog', 'Doxie'],
    searchAliases: ['Wiener Dog', 'Teckel', 'Dashound'],
  },
  'Miniature Dachshund': {
    titleAliases: ['Mini Sausage Dog', 'Mini Doxie'],
    searchAliases: ['Mini Wiener Dog', 'Dapple Dachshund'],
  },
  'Basset Hound': {
    titleAliases: ['Basset'],
    searchAliases: ['Hush Puppy'],
  },
  Bloodhound: {
    titleAliases: ['St. Hubert Hound'],
  },
  'Foxhound (English / American)': {
    titleAliases: [],
    searchAliases: ['English Foxhound', 'American Foxhound'],
  },
  Coonhound: {
    titleAliases: ['Redbone / Bluetick / Black & Tan'],
    searchAliases: ['Treeing Walker Coonhound', 'Plott Hound'],
  },
  'Petit Basset Griffon Vendéen': {
    titleAliases: ['PBGV'],
    searchAliases: ['Petit Basset Griffon Vendeen'],
  },
  'Hamiltonstövare': {
    titleAliases: ['Swedish Foxhound'],
    searchAliases: ['Hamiltonstovare'],
  },
  'Beagle-cross': {
    titleAliases: ['Puggle / Beaglier'],
  },

  // ── Guardians ──
  'Show-Line German Shepherd': {
    titleAliases: ['Alsatian', 'Show GSD'],
    searchAliases: ['German Shepherd Dog'],
  },
  'Working-Line German Shepherd': {
    titleAliases: ['Working Alsatian', 'DDR / Czech GSD'],
    searchAliases: ['Black German Shepherd', 'Sable GSD'],
  },
  'Belgian Malinois': {
    titleAliases: ['Maligator', 'Malinois'],
    searchAliases: ['Belgian Shepherd Malinois'],
  },
  Rottweiler: {
    titleAliases: ['Rottie'],
  },
  Doberman: {
    titleAliases: ['Dobermann', 'Dobie'],
    searchAliases: ['Doberman Pinscher'],
  },
  'English Mastiff': {
    titleAliases: ['Old English Mastiff'],
    searchAliases: ['Mastiff'],
  },
  'Neapolitan Mastiff': {
    titleAliases: ['Neo Mastiff', 'Mastino'],
  },
  Bullmastiff: {
    titleAliases: ['Gamekeeper Night Dog'],
  },
  'Cane Corso': {
    titleAliases: ['Italian Mastiff'],
  },
  Boerboel: {
    titleAliases: ['South African Mastiff'],
  },
  'Dogue de Bordeaux': {
    titleAliases: ['French Mastiff'],
    searchAliases: ['Hooch Dog', 'Bordeaux Mastiff'],
  },
  'Presa Canario': {
    titleAliases: ['Canary Mastiff'],
    searchAliases: ['Dogo Canario'],
  },
  'Rhodesian Ridgeback': {
    titleAliases: ['African Lion Hound', 'Ridgeback'],
  },
  Akita: {
    titleAliases: ['Akita Inu', 'American Akita'],
    searchAliases: ['Japanese Akita'],
  },
  'Shar Pei': {
    titleAliases: ['Chinese Shar-Pei'],
    searchAliases: ['Wrinkle Dog'],
  },
  'Chow Chow': {
    titleAliases: ['Chow'],
    searchAliases: ['Lion Dog'],
  },
  'Tibetan Mastiff': {
    titleAliases: ['Do-Khyi'],
  },
  'Dogo Argentino': {
    titleAliases: ['Argentine Mastiff'],
  },
  Beauceron: {
    titleAliases: ['Bas-Rouge', 'French Shepherd'],
  },
  'Giant Schnauzer': {
    titleAliases: ['Riesenschnauzer'],
  },
  'Black Russian Terrier': {
    titleAliases: ['BRT'],
    searchAliases: ['Stalin Dog', 'Chernysh'],
  },

  // ── Giants ──
  'Great Dane': {
    titleAliases: ['German Mastiff'],
    searchAliases: ['Deutsche Dogge', 'Scooby Doo Dog'],
  },
  'Anatolian Shepherd': {
    titleAliases: ['Kangal', 'Karabash'],
    searchAliases: ['Turkish Shepherd'],
  },
  'Maremma Sheepdog': {
    titleAliases: ['Maremma'],
    searchAliases: ['Maremmano-Abruzzese'],
  },
  'Great Pyrenees (Pyrenean Mountain Dog)': {
    titleAliases: ['Pyr'],
    searchAliases: ['Chien de Montagne des Pyrenees'],
  },
  Komondor: {
    titleAliases: ['Hungarian Mop Dog'],
  },
  Kuvasz: {
    titleAliases: ['Hungarian White Guardian'],
  },
  'Bernese Mountain Dog': {
    titleAliases: ['Berner'],
    searchAliases: ['Berner Sennenhund'],
  },
  'Greater Swiss Mountain Dog': {
    titleAliases: ['Swissy'],
    searchAliases: ['Grosser Schweizer Sennenhund'],
  },
  Newfoundland: {
    titleAliases: ['Newfie', 'Landseer'],
  },
  'St Bernard': {
    titleAliases: ['Saint Bernard'],
    searchAliases: ['Alpine Mastiff'],
  },
  Leonberger: {
    titleAliases: ['Leo'],
  },
  'Pyrenean Mastiff': {
    titleAliases: ['Mastín del Pirineo'],
  },
  'Caucasian Shepherd': {
    titleAliases: ['Caucasian Ovcharka'],
  },
  'Central Asian Shepherd': {
    titleAliases: ['Alabai'],
    searchAliases: ['Central Asian Ovcharka'],
  },
  'Estrela Mountain Dog': {
    titleAliases: ['Serra da Estrela'],
  },

  // ── Small ──
  Chihuahua: {
    titleAliases: ['Chi'],
    searchAliases: ['Apple Head Chihuahua', 'Deer Head Chihuahua'],
  },
  'Shih Tzu': {
    titleAliases: ['Chrysanthemum Dog'],
  },
  Maltese: {
    titleAliases: ['Maltese Terrier'],
    searchAliases: ['Bichon Maltais'],
  },
  Pomeranian: {
    titleAliases: ['Pom'],
    searchAliases: ['Zwergspitz'],
  },
  Papillon: {
    titleAliases: ['Butterfly Dog', 'Phalène'],
    searchAliases: ['Phalene'],
  },
  'Bichon Frise': {
    titleAliases: ['Bichon'],
  },
  'Cavalier King Charles Spaniel': {
    titleAliases: ['Cavalier', 'Cavvie'],
    searchAliases: ['CKCS', 'Cav', 'Blenheim Spaniel', 'Ruby Spaniel'],
  },
  'King Charles Spaniel': {
    titleAliases: ['English Toy Spaniel'],
  },
  Pug: {
    titleAliases: ['Carlin', 'Mops'],
  },
  'French Bulldog': {
    titleAliases: ['Frenchie'],
    searchAliases: ['Bouledogue Francais'],
  },
  'Boston Terrier': {
    titleAliases: ['Boston Bull'],
  },
  'Yorkshire Terrier': {
    titleAliases: ['Yorkie'],
  },
  'Silky Terrier': {
    titleAliases: ['Sydney Silky'],
    searchAliases: ['Australian Silky Terrier'],
  },
  'Lhasa Apso': {
    titleAliases: ['Lhasa'],
  },
  Pekingese: {
    titleAliases: ['Peke'],
  },
  Havanese: {
    titleAliases: ['Havana Silk Dog'],
  },
  'Coton de Tulear': {
    titleAliases: ['Coton'],
  },
  'Miniature Pinscher': {
    titleAliases: ['Min Pin'],
    searchAliases: ['Zwergpinscher'],
  },
  'Brussels Griffon': {
    titleAliases: ['Griffon Bruxellois'],
    searchAliases: ['Petit Brabancon'],
  },
  'Japanese Chin': {
    titleAliases: ['Japanese Spaniel'],
  },
  'Tibetan Spaniel': {
    titleAliases: ['Tibbie'],
  },
  'Chinese Crested': {
    titleAliases: ['Hairless / Powderpuff'],
  },
  Affenpinscher: {
    titleAliases: ['Monkey Terrier'],
  },
  'Maltese Shih Tzu cross': {
    titleAliases: ['Malshi', 'Shih-Malt'],
  },
  'Chihuahua cross': {
    titleAliases: ['Chi-Cross', 'Jackchi'],
  },
};

export interface BreedTitleParts {
  /** Base title without trailing parentheses, e.g. "Irish Setter" or "Australian Cattle Dog". */
  primaryName: string;
  /** Comma-joined alternative names inside brackets, e.g. "Red Setter" or "Blue Heeler, Red Heeler, Queensland Heeler". */
  bracketSummary: string | null;
  /** Combined display string: "Irish Setter (Red Setter)". */
  fullDisplayTitle: string;
  /** Deduplicated list of all aliases + canonical name for search indexing. */
  allSearchTerms: string[];
}

export function getBreedTitleParts(breedName: string): BreedTitleParts {
  const trimmed = breedName.trim();
  const parenMatch = trimmed.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  const primaryName = parenMatch ? parenMatch[1]!.trim() : trimmed;
  const existingParenItems = parenMatch
    ? parenMatch[2]!
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const cfg = BREED_ALIASES[trimmed];
  const mergedBracketItems: string[] = [];
  const seenLower = new Set<string>([primaryName.toLowerCase()]);

  for (const item of [...existingParenItems, ...(cfg?.titleAliases ?? [])]) {
    const key = item.toLowerCase();
    if (!seenLower.has(key)) {
      seenLower.add(key);
      mergedBracketItems.push(item);
    }
  }

  const bracketSummary = mergedBracketItems.length > 0 ? mergedBracketItems.join(', ') : null;
  const fullDisplayTitle = bracketSummary
    ? `${primaryName} (${bracketSummary})`
    : primaryName;

  const allSet = new Set<string>();
  const outTerms: string[] = [];
  const pushTerm = (term: string) => {
    const t = term.trim();
    if (!t) return;
    const low = t.toLowerCase();
    if (!allSet.has(low)) {
      allSet.add(low);
      outTerms.push(t);
    }
  };

  pushTerm(trimmed);
  pushTerm(primaryName);
  pushTerm(fullDisplayTitle);
  for (const item of existingParenItems) pushTerm(item);
  for (const item of cfg?.titleAliases ?? []) pushTerm(item);
  for (const item of cfg?.searchAliases ?? []) pushTerm(item);

  return {
    primaryName,
    bracketSummary,
    fullDisplayTitle,
    allSearchTerms: outTerms,
  };
}

export function formatBreedWithAliases(breedName: string): string {
  return getBreedTitleParts(breedName).fullDisplayTitle;
}

export interface BreedCoatColorInfo {
  colors: CoatColor[];
  note: string;
}

export const BREED_COAT_COLORS: Record<string, BreedCoatColorInfo> = {
  // ── Clingy ──
  'Staffordshire Bull Terrier (Staffy)': {
    colors: ['brindle', 'black', 'red_mahogany', 'fawn_tan', 'grey_blue', 'white_cream'],
    note: 'Brindle, black, red, fawn, blue, or white',
  },
  'American Staffordshire Terrier': {
    colors: ['grey_blue', 'fawn_tan', 'brindle', 'black', 'red_mahogany', 'white_cream'],
    note: 'Blue, fawn, brindle, black, red, or pied',
  },
  'Pit Bull type': {
    colors: ['fawn_tan', 'red_mahogany', 'grey_blue', 'brindle', 'black', 'white_cream'],
    note: 'Red, fawn, blue, brindle, black, or white',
  },
  'American Bulldog': {
    colors: ['white_cream', 'brindle', 'fawn_tan', 'red_mahogany'],
    note: 'White solid or with brindle, red, or fawn patches',
  },
  'English Labrador Retriever': {
    colors: ['gold_yellow', 'black', 'brown_liver', 'white_cream'],
    note: 'Yellow/cream, black, or chocolate',
  },
  'American Labrador Retriever': {
    colors: ['black', 'gold_yellow', 'red_mahogany', 'brown_liver'],
    note: 'Black, yellow, fox-red, or chocolate',
  },
  'Show Golden Retriever': {
    colors: ['white_cream', 'gold_yellow'],
    note: 'English cream to lustrous mid-gold',
  },
  'Field Golden Retriever': {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Rich dark gold to deep mahogany red',
  },
  'Flat-Coated Retriever': {
    colors: ['black', 'brown_liver'],
    note: 'Glossy solid black or liver',
  },
  'Chesapeake Bay Retriever': {
    colors: ['brown_liver', 'fawn_tan', 'red_mahogany'],
    note: 'Brown, sedge (reddish), or deadgrass',
  },
  'Curly-Coated Retriever': {
    colors: ['black', 'brown_liver'],
    note: 'Solid black or liver curls',
  },
  'Nova Scotia Duck Tolling Retriever': {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Copper-red to orange with white markings',
  },
  Boxer: {
    colors: ['fawn_tan', 'brindle', 'white_cream'],
    note: 'Fawn or brindle (often with white flash), or white',
  },
  Vizsla: {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Solid golden-rust / russet red',
  },
  'Wirehaired Vizsla': {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Golden-rust to sandy russet',
  },
  Weimaraner: {
    colors: ['grey_blue'],
    note: 'Distinctive silver-grey / mouse-grey',
  },
  'Show Cocker Spaniel': {
    colors: ['gold_yellow', 'black', 'red_mahogany', 'brown_liver', 'merle_spotted', 'black_tan_tricolour'],
    note: 'Gold, black, red, liver, blue/orange roan, or black & tan',
  },
  'Working Cocker Spaniel': {
    colors: ['black', 'red_mahogany', 'gold_yellow', 'brown_liver', 'merle_spotted'],
    note: 'Black, red/gold, chocolate/liver, or roan',
  },
  'Show Springer Spaniel': {
    colors: ['brown_liver', 'black', 'white_cream', 'black_tan_tricolour', 'merle_spotted'],
    note: 'Liver & white, black & white, tricolour, or roan',
  },
  'Working Springer Spaniel': {
    colors: ['brown_liver', 'white_cream', 'black', 'merle_spotted'],
    note: 'Liver & white or black & white (often ticked)',
  },
  'Welsh Springer Spaniel': {
    colors: ['red_mahogany', 'white_cream'],
    note: 'Rich dark red and pearly white',
  },
  'Irish Water Spaniel': {
    colors: ['brown_liver'],
    note: 'Rich dark puce-liver curls',
  },
  'Spanish Water Dog': {
    colors: ['brown_liver', 'black', 'white_cream', 'fawn_tan'],
    note: 'Brown, black, white, beige, or particolour',
  },
  'French Brittany': {
    colors: ['red_mahogany', 'white_cream', 'brown_liver', 'black', 'black_tan_tricolour', 'merle_spotted'],
    note: 'Orange & white, liver, black, tricolour, or roan',
  },
  'American Brittany': {
    colors: ['red_mahogany', 'white_cream', 'brown_liver'],
    note: 'Orange & white or liver & white',
  },
  'Clumber Spaniel': {
    colors: ['white_cream', 'gold_yellow'],
    note: 'White with lemon or orange markings',
  },
  'Field Spaniel': {
    colors: ['brown_liver', 'black', 'merle_spotted', 'black_tan_tricolour'],
    note: 'Liver, black, roan, or with tan points',
  },
  'English Pointer': {
    colors: ['white_cream', 'gold_yellow', 'red_mahogany', 'brown_liver', 'black'],
    note: 'White with lemon, orange, liver, or black',
  },
  'German Shorthaired Pointer': {
    colors: ['brown_liver', 'merle_spotted', 'black', 'white_cream'],
    note: 'Solid liver, liver & white ticked/roan, or black & white',
  },
  'German Wirehaired Pointer': {
    colors: ['brown_liver', 'merle_spotted', 'black'],
    note: 'Liver & white roan/ticked, solid liver, or black roan',
  },
  'Irish Setter': {
    colors: ['red_mahogany'],
    note: 'Rich mahogany / chestnut red',
  },
  'Gordon Setter': {
    colors: ['black_tan_tricolour'],
    note: 'Coal black with rich chestnut-tan points',
  },
  'Show English Setter': {
    colors: ['merle_spotted', 'white_cream', 'red_mahogany', 'gold_yellow'],
    note: 'Blue, orange, lemon, or tricolour belton flecking on white',
  },
  'Field English Setter (Llewellin)': {
    colors: ['white_cream', 'merle_spotted', 'black_tan_tricolour', 'red_mahogany'],
    note: 'White with black, tan, or orange ticking/belton',
  },
  'Hungarian Pointer': {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Russet gold',
  },
  'Portuguese Water Dog': {
    colors: ['black', 'brown_liver', 'white_cream'],
    note: 'Black, brown, white, or black/brown & white',
  },
  'Lagotto Romagnolo': {
    colors: ['brown_liver', 'white_cream', 'red_mahogany'],
    note: 'Brown roan, solid brown, off-white, or orange & white',
  },
  Dalmatian: {
    colors: ['merle_spotted', 'white_cream'],
    note: 'Pure white with black or liver spots',
  },
  'Poodle (Standard)': {
    colors: ['black', 'white_cream', 'fawn_tan', 'brown_liver', 'grey_blue', 'red_mahogany'],
    note: 'Black, white, cream, apricot, red, brown, or silver',
  },
  'Miniature Poodle': {
    colors: ['black', 'white_cream', 'fawn_tan', 'red_mahogany', 'brown_liver', 'grey_blue'],
    note: 'Black, white, apricot, red, brown, or silver',
  },
  'Toy Poodle': {
    colors: ['red_mahogany', 'fawn_tan', 'white_cream', 'black', 'brown_liver', 'grey_blue'],
    note: 'Red, apricot, white, cream, black, brown, or silver',
  },
  'Labradoodle / Groodle': {
    colors: ['gold_yellow', 'white_cream', 'red_mahogany', 'black', 'brown_liver'],
    note: 'Cream, gold, apricot, red, chocolate, or black',
  },
  'Cavoodle / Spoodle': {
    colors: ['red_mahogany', 'fawn_tan', 'gold_yellow', 'white_cream', 'black', 'black_tan_tricolour'],
    note: 'Ruby red, apricot/gold, blenheim (red & white), black, or tricolour',
  },
  Cockapoo: {
    colors: ['fawn_tan', 'gold_yellow', 'red_mahogany', 'black', 'brown_liver', 'white_cream'],
    note: 'Apricot, gold, red, black, chocolate, or cream',
  },
  Schnoodle: {
    colors: ['grey_blue', 'black', 'white_cream', 'fawn_tan', 'black_tan_tricolour'],
    note: 'Salt-and-pepper grey, black, silver, cream, or sable',
  },
  Bernedoodle: {
    colors: ['black_tan_tricolour', 'black', 'white_cream', 'merle_spotted'],
    note: 'Black-white-rust tricolour, black & white, or merle',
  },
  'Retrodoodle / Sheepadoodle': {
    colors: ['grey_blue', 'black', 'white_cream'],
    note: 'Black & white or silver-grey & white tuxedo/panda',
  },
  'Bulldog (British)': {
    colors: ['red_mahogany', 'fawn_tan', 'white_cream', 'brindle'],
    note: 'Red & white, fawn, fallow, brindle, or white',
  },
  'Bull Terrier': {
    colors: ['white_cream', 'brindle', 'red_mahogany', 'black_tan_tricolour', 'fawn_tan'],
    note: 'Pure white, brindle, red, fawn, or tricolour',
  },
  'Hungarian Pumi': {
    colors: ['grey_blue', 'black', 'white_cream', 'fawn_tan'],
    note: 'Slate grey, black, white, or fawn curls',
  },

  // ── Sighthounds ──
  Greyhound: {
    colors: ['black', 'brindle', 'fawn_tan', 'grey_blue', 'white_cream', 'red_mahogany'],
    note: 'Black, brindle, fawn, blue, red, or white & parti',
  },
  Whippet: {
    colors: ['fawn_tan', 'brindle', 'grey_blue', 'black', 'white_cream', 'red_mahogany'],
    note: 'Fawn, brindle, blue, black, cream, or particolour',
  },
  'Italian Greyhound': {
    colors: ['grey_blue', 'fawn_tan', 'black', 'white_cream'],
    note: 'Blue/slate grey, fawn/isabella, black, or with white',
  },
  Saluki: {
    colors: ['white_cream', 'gold_yellow', 'red_mahogany', 'fawn_tan', 'black_tan_tricolour'],
    note: 'Cream, gold, red, grizzle & tan, or black & tan',
  },
  Borzoi: {
    colors: ['white_cream', 'gold_yellow', 'red_mahogany', 'black', 'grey_blue', 'brindle'],
    note: 'White with gold, red, grey, brindle, or black markings',
  },
  'Afghan Hound': {
    colors: ['gold_yellow', 'white_cream', 'black', 'fawn_tan', 'brindle', 'red_mahogany'],
    note: 'Gold/cream with dark mask, black, silver, red, or brindle',
  },
  'Irish Wolfhound': {
    colors: ['grey_blue', 'brindle', 'fawn_tan', 'red_mahogany', 'black', 'white_cream'],
    note: 'Steel grey, brindle, wheaten, red, black, or white',
  },
  'Scottish Deerhound': {
    colors: ['grey_blue', 'brindle', 'fawn_tan'],
    note: 'Dark blue-grey, grey brindle, or yellow/sandy fawn',
  },
  Lurcher: {
    colors: ['brindle', 'black', 'fawn_tan', 'grey_blue', 'white_cream'],
    note: 'Brindle, black, fawn, grizzle, or collie-marked',
  },
  'Staghound (NZ hunting type)': {
    colors: ['grey_blue', 'brindle', 'fawn_tan', 'black', 'white_cream'],
    note: 'Grizzle grey, brindle, wheaten/fawn, or black',
  },
  'Pharaoh Hound': {
    colors: ['red_mahogany', 'fawn_tan'],
    note: 'Rich tan to chestnut red with white tip markings',
  },
  'Ibizan Hound': {
    colors: ['red_mahogany', 'white_cream'],
    note: 'Red and white (solid or pied)',
  },
  Azawakh: {
    colors: ['red_mahogany', 'fawn_tan', 'brindle'],
    note: 'Clear sand to dark red or brindle with white stockings',
  },
  Sloughi: {
    colors: ['fawn_tan', 'red_mahogany', 'brindle'],
    note: 'Light sand to red-fawn or brindle (often black mask)',
  },

  // ── Herding ──
  'Show Border Collie': {
    colors: ['black', 'white_cream', 'brown_liver', 'merle_spotted', 'red_mahogany', 'gold_yellow'],
    note: 'Black & white, chocolate, blue/red merle, or Australian red/gold',
  },
  'Working Border Collie': {
    colors: ['black', 'white_cream', 'black_tan_tricolour', 'brown_liver', 'merle_spotted'],
    note: 'Black & white, black-tan-white tricolour, red/brown, or merle',
  },
  'NZ Heading Dog': {
    colors: ['black', 'white_cream', 'black_tan_tricolour'],
    note: 'Black & white or black, white, and tan',
  },
  'NZ Huntaway': {
    colors: ['black_tan_tricolour', 'black', 'brindle'],
    note: 'Black & tan (most classic), tricolour, or brindle',
  },
  'Rough / Smooth Collie': {
    colors: ['fawn_tan', 'black_tan_tricolour', 'merle_spotted', 'white_cream'],
    note: 'Sable & white, tricolour, blue merle, or white-factored',
  },
  'Bearded Collie': {
    colors: ['grey_blue', 'black', 'brown_liver', 'fawn_tan', 'white_cream'],
    note: 'Slate grey, black, brown, or fawn with white markings',
  },
  'Show Australian Shepherd': {
    colors: ['merle_spotted', 'black_tan_tricolour', 'black', 'brown_liver'],
    note: 'Blue merle, red merle, black tri/bi, or red (liver) tri/bi',
  },
  'Working Australian Shepherd': {
    colors: ['merle_spotted', 'black_tan_tricolour', 'black', 'brown_liver'],
    note: 'Blue/red merle, black tricolour, or red/liver working coats',
  },
  'Mini Australian Shepherd': {
    colors: ['merle_spotted', 'black_tan_tricolour', 'black', 'brown_liver'],
    note: 'Blue merle, red merle, black tricolour, or red tricolour',
  },
  'Australian Cattle Dog (Blue Heeler)': {
    colors: ['grey_blue', 'red_mahogany', 'merle_spotted'],
    note: 'Blue speckled/mottled (with tan) or red speckled',
  },
  'Australian Stumpy Tail Cattle Dog': {
    colors: ['grey_blue', 'red_mahogany', 'merle_spotted'],
    note: 'Blue or red speckled (without tan points)',
  },
  'Smithfield (Smithfield Collie)': {
    colors: ['black', 'grey_blue', 'white_cream', 'fawn_tan'],
    note: 'Black & white, grizzle grey, or sandy/wheaten shaggy coat',
  },
  Kelpie: {
    colors: ['black_tan_tricolour', 'brown_liver', 'black', 'red_mahogany', 'fawn_tan', 'grey_blue'],
    note: 'Black & tan, red & tan, solid red/chocolate, black, fawn, or smoke blue',
  },
  Koolie: {
    colors: ['merle_spotted', 'black', 'brown_liver', 'black_tan_tricolour'],
    note: 'Blue or red merle, solid black/chocolate, or bi/tricolour',
  },
  'Shetland Sheepdog (Sheltie)': {
    colors: ['fawn_tan', 'black_tan_tricolour', 'merle_spotted'],
    note: 'Sable & white, tricolour, blue merle, or black & white',
  },
  'Old English Sheepdog': {
    colors: ['grey_blue', 'white_cream'],
    note: 'Grizzle, blue, or grey with white head and forequarters',
  },
  'Pembroke Welsh Corgi': {
    colors: ['red_mahogany', 'fawn_tan', 'black_tan_tricolour'],
    note: 'Red, sable, fawn, or black-headed tricolour with white',
  },
  'Cardigan Welsh Corgi': {
    colors: ['brindle', 'merle_spotted', 'black_tan_tricolour', 'red_mahogany', 'fawn_tan'],
    note: 'Brindle, blue merle, black with tan/brindle points, red, or sable',
  },
  'Swedish Vallhund': {
    colors: ['grey_blue', 'fawn_tan', 'red_mahogany'],
    note: 'Wolf-grey (sable grey) to reddish-yellow harness markings',
  },
  'Belgian Shepherd (Groenendael)': {
    colors: ['black'],
    note: 'Solid glossy jet black',
  },
  'Belgian Tervuren': {
    colors: ['fawn_tan', 'red_mahogany', 'grey_blue'],
    note: 'Rich fawn to mahogany with black overlay and mask (or grey)',
  },
  Briard: {
    colors: ['fawn_tan', 'black', 'grey_blue'],
    note: 'Tawny/fawn, slate black, or grey',
  },
  'Bouvier des Flandres': {
    colors: ['fawn_tan', 'black', 'grey_blue', 'brindle'],
    note: 'Fawn, black, grey/salt-and-pepper, or brindle',
  },
  Puli: {
    colors: ['black', 'white_cream', 'fawn_tan', 'grey_blue'],
    note: 'Rusty-black, pure white, fakó (masked fawn), or grey cords',
  },
  'Polish Lowland Sheepdog': {
    colors: ['white_cream', 'grey_blue', 'black', 'brown_liver'],
    note: 'White with black, grey, or chocolate patches',
  },
  'Border Collie x Huntaway': {
    colors: ['black_tan_tricolour', 'black', 'white_cream'],
    note: 'Black & tan with white chest, tricolour, or black & white',
  },
  'White Swiss Shepherd': {
    colors: ['white_cream'],
    note: 'Pure snow white',
  },

  // ── Spitz ──
  'Siberian Husky': {
    colors: ['black', 'grey_blue', 'red_mahogany', 'white_cream', 'fawn_tan'],
    note: 'Black & white, grey/silver, copper-red & white, agouti, or pure white',
  },
  'Alaskan Malamute': {
    colors: ['grey_blue', 'black', 'red_mahogany', 'fawn_tan', 'white_cream'],
    note: 'Wolf-grey, seal/black & white, red & white, sable, or solid white',
  },
  Samoyed: {
    colors: ['white_cream'],
    note: 'Pure white, cream, or white & biscuit',
  },
  'Shiba Inu': {
    colors: ['red_mahogany', 'black_tan_tricolour', 'white_cream', 'fawn_tan'],
    note: 'Fox-red, black & tan, sesame, or cream',
  },
  Basenji: {
    colors: ['red_mahogany', 'black', 'black_tan_tricolour', 'brindle'],
    note: 'Chestnut red, pure black, tricolour, or brindle (all with white points)',
  },
  Keeshond: {
    colors: ['grey_blue', 'black', 'fawn_tan'],
    note: 'Plush silver-grey, black, and cream with dark spectacles',
  },
  Schipperke: {
    colors: ['black', 'fawn_tan'],
    note: 'Solid jet black (occasionally cream/fawn)',
  },
  'Norwegian Elkhound': {
    colors: ['grey_blue'],
    note: 'Medium silver-grey with black-tipped guard hairs',
  },
  'Finnish Lapphund': {
    colors: ['black_tan_tricolour', 'black', 'brown_liver', 'fawn_tan', 'grey_blue'],
    note: 'Black & tan, wolf-sable, brown, cream, or tricolour',
  },
  'Finnish Spitz': {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Bright reddish-gold / fox-red',
  },
  'German Spitz': {
    colors: ['white_cream', 'black', 'red_mahogany', 'grey_blue', 'brown_liver'],
    note: 'White, black, orange/cream-sable, wolf-grey, or brown',
  },
  'Japanese Spitz': {
    colors: ['white_cream'],
    note: 'Pure snow white',
  },
  Eurasier: {
    colors: ['fawn_tan', 'red_mahogany', 'grey_blue', 'black', 'black_tan_tricolour'],
    note: 'Fawn, red, wolf-grey, solid black, or black & tan',
  },
  Pomsky: {
    colors: ['grey_blue', 'black', 'white_cream', 'red_mahogany', 'fawn_tan'],
    note: 'Grey & white, black & white, copper, cream, or wolf-sable',
  },
  'Alaskan Klee Kai': {
    colors: ['grey_blue', 'black', 'red_mahogany', 'white_cream'],
    note: 'Grey & white, black & white, red & white, or solid white',
  },

  // ── Terriers ──
  'Jack Russell Terrier': {
    colors: ['white_cream', 'black_tan_tricolour', 'fawn_tan'],
    note: 'Predominantly white with tan, black, or tricolour markings',
  },
  'Parson Russell Terrier': {
    colors: ['white_cream', 'black_tan_tricolour', 'fawn_tan'],
    note: 'White or white with tan, lemon, or black head markings',
  },
  'Fox Terrier': {
    colors: ['white_cream', 'black_tan_tricolour', 'fawn_tan'],
    note: 'White dominant with black & tan, tan, or black markings',
  },
  'Border Terrier': {
    colors: ['red_mahogany', 'fawn_tan', 'grey_blue'],
    note: 'Red, wheaten, grizzle & tan, or blue & tan',
  },
  'Cairn Terrier': {
    colors: ['gold_yellow', 'red_mahogany', 'grey_blue', 'brindle', 'fawn_tan'],
    note: 'Cream, wheaten, red, grey, or nearly-black brindle',
  },
  'West Highland White Terrier (Westie)': {
    colors: ['white_cream'],
    note: 'Pure white harsh double coat',
  },
  'Scottish Terrier': {
    colors: ['black', 'gold_yellow', 'brindle'],
    note: 'Jet black, wheaten, or brindle',
  },
  'Airedale Terrier': {
    colors: ['black_tan_tricolour'],
    note: 'Rich tan with black or dark grizzle saddle',
  },
  'Patterdale Terrier': {
    colors: ['black', 'red_mahogany', 'brown_liver', 'black_tan_tricolour'],
    note: 'Black, red, chocolate/liver, or black & tan',
  },
  'Lakeland Terrier': {
    colors: ['black_tan_tricolour', 'red_mahogany', 'gold_yellow', 'grey_blue'],
    note: 'Black & tan, blue & tan, red, wheaten, or red grizzle',
  },
  'Bedlington Terrier': {
    colors: ['grey_blue', 'brown_liver', 'fawn_tan'],
    note: 'Pale blue, sandy, or liver (with or without tan)',
  },
  'Manchester Terrier': {
    colors: ['black_tan_tricolour'],
    note: 'Jet black with rich mahogany-tan points',
  },
  'Norfolk / Norwich Terrier': {
    colors: ['red_mahogany', 'gold_yellow', 'black_tan_tricolour', 'grey_blue'],
    note: 'All shades of red, wheaten, black & tan, or grizzle',
  },
  'Rat Terrier': {
    colors: ['white_cream', 'black_tan_tricolour', 'brown_liver', 'red_mahogany'],
    note: 'White pied with black, tan, chocolate, red, or blue patches',
  },
  'Welsh Terrier': {
    colors: ['black_tan_tricolour'],
    note: 'Black (or grizzle) jacket with rich tan head and legs',
  },
  'Irish Terrier': {
    colors: ['red_mahogany', 'gold_yellow'],
    note: 'Bright red, red-wheaten, or golden-red',
  },
  'Kerry Blue Terrier': {
    colors: ['grey_blue'],
    note: 'Born black, clearing to any shade of slate/silver blue-grey',
  },
  'Soft-Coated Wheaten Terrier': {
    colors: ['gold_yellow', 'white_cream'],
    note: 'Clear warm wheaten to ripening golden-cream',
  },
  'Standard Schnauzer': {
    colors: ['grey_blue', 'black'],
    note: 'Pepper-and-salt grey or pure black',
  },
  'Miniature Schnauzer': {
    colors: ['grey_blue', 'black', 'black_tan_tricolour', 'white_cream'],
    note: 'Pepper-and-salt, solid black, black & silver, or pure white',
  },
  'Australian Terrier': {
    colors: ['grey_blue', 'red_mahogany', 'fawn_tan'],
    note: 'Blue-and-tan or clear sandy/red',
  },
  'Tenterfield Terrier': {
    colors: ['white_cream', 'black_tan_tricolour', 'brown_liver'],
    note: 'Predominantly white with black, tan, or liver tricolour markings',
  },
  'Miniature Fox Terrier': {
    colors: ['white_cream', 'black_tan_tricolour', 'fawn_tan'],
    note: 'White body with black & tan, black, or tan markings',
  },
  'Pig Dog (NZ hunting cross)': {
    colors: ['brindle', 'white_cream', 'black', 'fawn_tan', 'grey_blue'],
    note: 'Brindle, white pied, black, fawn, or blue',
  },
  'Bull Arab': {
    colors: ['white_cream', 'merle_spotted', 'brindle', 'brown_liver', 'black'],
    note: 'White with black, liver, red, or brindle patches and ticking',
  },
  'Catahoula Leopard Dog': {
    colors: ['merle_spotted', 'brindle', 'black_tan_tricolour', 'red_mahogany'],
    note: 'Blue/red leopard merle, brindle, patchwork, or solid with trim',
  },
  'Spaniel-cross working dog': {
    colors: ['black', 'brown_liver', 'white_cream', 'gold_yellow'],
    note: 'Black & white, liver & white, or solid working colours',
  },

  // ── Scenthounds ──
  Beagle: {
    colors: ['black_tan_tricolour', 'gold_yellow', 'red_mahogany', 'white_cream'],
    note: 'Classic black-tan-white tricolour, lemon & white, or red & white',
  },
  'Harrier Hound': {
    colors: ['black_tan_tricolour', 'gold_yellow', 'white_cream'],
    note: 'Tricolour, lemon & white, or red & white hound markings',
  },
  Dachshund: {
    colors: ['red_mahogany', 'black_tan_tricolour', 'brown_liver', 'merle_spotted', 'brindle', 'white_cream'],
    note: 'Red, black & tan, chocolate & tan, dapple (merle), brindle, or shaded cream',
  },
  'Miniature Dachshund': {
    colors: ['red_mahogany', 'black_tan_tricolour', 'brown_liver', 'merle_spotted', 'white_cream', 'brindle'],
    note: 'Red, black & tan, chocolate, silver/choc dapple, English cream, or brindle',
  },
  'Basset Hound': {
    colors: ['black_tan_tricolour', 'red_mahogany', 'gold_yellow', 'white_cream'],
    note: 'Black-white-tan tricolour, red & white, or lemon & white',
  },
  Bloodhound: {
    colors: ['black_tan_tricolour', 'brown_liver', 'red_mahogany'],
    note: 'Black & tan, liver & tan, or tawny red',
  },
  'Foxhound (English / American)': {
    colors: ['black_tan_tricolour', 'gold_yellow', 'white_cream'],
    note: 'Tricolour, tan & white, or lemon pied',
  },
  Coonhound: {
    colors: ['black_tan_tricolour', 'red_mahogany', 'merle_spotted', 'brindle'],
    note: 'Black & tan, solid red (Redbone), bluetick, tricolour (Walker), or brindle (Plott)',
  },
  Otterhound: {
    colors: ['grey_blue', 'black_tan_tricolour', 'fawn_tan', 'gold_yellow'],
    note: 'Grizzle, blue & tan, black & tan, wheaten, or sandy',
  },
  'Petit Basset Griffon Vendéen': {
    colors: ['white_cream', 'fawn_tan', 'black_tan_tricolour', 'grey_blue'],
    note: 'White with lemon, orange, grizzle, sable, or tricolour patches',
  },
  'Hamiltonstövare': {
    colors: ['black_tan_tricolour'],
    note: 'Black mantle with rich tan and crisp white markings',
  },
  'Beagle-cross': {
    colors: ['black_tan_tricolour', 'fawn_tan', 'red_mahogany', 'white_cream'],
    note: 'Tricolour, fawn with mask, or red & white',
  },

  // ── Guardians ──
  'Show-Line German Shepherd': {
    colors: ['black_tan_tricolour', 'red_mahogany', 'black', 'fawn_tan'],
    note: 'Black & rich red-tan saddle, black & gold, or solid black',
  },
  'Working-Line German Shepherd': {
    colors: ['fawn_tan', 'black', 'black_tan_tricolour', 'grey_blue'],
    note: 'Dark wolf-sable, solid black, bi-colour black & tan, or grey sable',
  },
  'Belgian Malinois': {
    colors: ['fawn_tan', 'red_mahogany'],
    note: 'Fawn to mahogany red with black mask and charbonnage',
  },
  Rottweiler: {
    colors: ['black_tan_tricolour'],
    note: 'Black with rich rust-to-mahogany tan markings',
  },
  Doberman: {
    colors: ['black_tan_tricolour', 'brown_liver', 'grey_blue', 'fawn_tan'],
    note: 'Black & rust, red/brown & rust, blue & rust, or fawn (Isabella)',
  },
  'English Mastiff': {
    colors: ['fawn_tan', 'brindle'],
    note: 'Fawn, apricot-fawn, or brindle (all with dark black mask)',
  },
  'Neapolitan Mastiff': {
    colors: ['grey_blue', 'black', 'brown_liver', 'fawn_tan', 'brindle'],
    note: 'Lead-grey/blue, black, mahogany, tawny, or brindle',
  },
  Bullmastiff: {
    colors: ['fawn_tan', 'red_mahogany', 'brindle'],
    note: 'Fawn, red, or brindle with dark mask',
  },
  'Cane Corso': {
    colors: ['black', 'grey_blue', 'fawn_tan', 'brindle', 'red_mahogany'],
    note: 'Black, slate grey/blue, formentino/fawn, stag red, or brindle',
  },
  Boerboel: {
    colors: ['fawn_tan', 'red_mahogany', 'brindle', 'brown_liver'],
    note: 'Fawn, red, brown, or brindle (typically with black mask)',
  },
  'Dogue de Bordeaux': {
    colors: ['red_mahogany', 'fawn_tan'],
    note: 'Fawn to deep mahogany red with red, brown, or black mask',
  },
  'Presa Canario': {
    colors: ['brindle', 'fawn_tan'],
    note: 'Verdino/dark brindle or fawn to sandy with black mask',
  },
  'Rhodesian Ridgeback': {
    colors: ['gold_yellow', 'red_mahogany', 'fawn_tan'],
    note: 'Light wheaten to red-wheaten',
  },
  Akita: {
    colors: ['red_mahogany', 'fawn_tan', 'brindle', 'white_cream', 'black'],
    note: 'Red-fawn with urajiro, sesame, brindle, white, or pinto with dark mask',
  },
  'Shar Pei': {
    colors: ['fawn_tan', 'red_mahogany', 'black', 'white_cream', 'grey_blue', 'brown_liver'],
    note: 'Fawn, red, cream, black, chocolate, blue, or sable',
  },
  'Chow Chow': {
    colors: ['red_mahogany', 'black', 'fawn_tan', 'grey_blue', 'white_cream'],
    note: 'Shaded red, black, cinnamon/fawn, blue, or cream',
  },
  'Tibetan Mastiff': {
    colors: ['black_tan_tricolour', 'black', 'red_mahogany', 'gold_yellow', 'grey_blue'],
    note: 'Black & tan, solid black, rich red/gold, or blue-grey',
  },
  'Dogo Argentino': {
    colors: ['white_cream'],
    note: 'Pure white (single dark head patch permitted)',
  },
  Beauceron: {
    colors: ['black_tan_tricolour', 'merle_spotted'],
    note: 'Black & squirrel-red tan (bas-rouge) or harlequin grey-black-tan',
  },
  'Giant Schnauzer': {
    colors: ['black', 'grey_blue'],
    note: 'Solid jet black or pepper-and-salt grey',
  },
  'Black Russian Terrier': {
    colors: ['black'],
    note: 'Solid black (or black with scattered grey hairs)',
  },

  // ── Giants ──
  'Great Dane': {
    colors: ['fawn_tan', 'brindle', 'black', 'grey_blue', 'merle_spotted'],
    note: 'Fawn, brindle, black, steel blue, mantle, harlequin, or merle',
  },
  'Anatolian Shepherd': {
    colors: ['fawn_tan', 'white_cream', 'brindle'],
    note: 'Fawn/sesame with black mask and ears (Karabash), white, or brindle',
  },
  'Maremma Sheepdog': {
    colors: ['white_cream'],
    note: 'Solid white (slight ivory or pale lemon ear shading allowed)',
  },
  'Great Pyrenees (Pyrenean Mountain Dog)': {
    colors: ['white_cream'],
    note: 'White or white with badger, grey, or pale tan markings',
  },
  Komondor: {
    colors: ['white_cream'],
    note: 'Ivory white corded coat',
  },
  Kuvasz: {
    colors: ['white_cream'],
    note: 'Pure white to ivory',
  },
  'Bernese Mountain Dog': {
    colors: ['black_tan_tricolour'],
    note: 'Jet black with rich rust-red cheeks/eyebrows and white blaze/chest',
  },
  'Greater Swiss Mountain Dog': {
    colors: ['black_tan_tricolour'],
    note: 'Black with rich rust and symmetric white Swiss markings',
  },
  Newfoundland: {
    colors: ['black', 'brown_liver', 'white_cream', 'grey_blue'],
    note: 'Black, dark brown, white-and-black (Landseer), or grey',
  },
  'St Bernard': {
    colors: ['red_mahogany', 'white_cream', 'brindle'],
    note: 'White with mahogany-red or reddish-brindle mantle and dark mask',
  },
  Leonberger: {
    colors: ['gold_yellow', 'red_mahogany', 'fawn_tan'],
    note: 'Lion-gold, red, reddish-brown, or sandy with black mask',
  },
  'Pyrenean Mastiff': {
    colors: ['white_cream', 'gold_yellow', 'grey_blue'],
    note: 'Pure white with distinct gold, grey, or badger mask and patches',
  },
  'Caucasian Shepherd': {
    colors: ['grey_blue', 'fawn_tan', 'white_cream', 'brindle', 'red_mahogany'],
    note: 'Wolf-grey, fawn, rust, straw, white, or brindle',
  },
  'Central Asian Shepherd': {
    colors: ['white_cream', 'black', 'fawn_tan', 'brindle', 'grey_blue'],
    note: 'White, black, fawn, brindle, grey, or pied',
  },
  'Estrela Mountain Dog': {
    colors: ['fawn_tan', 'grey_blue', 'brindle'],
    note: 'Fawn, wolf-grey, or brindle with dark mask',
  },

  // ── Small ──
  Chihuahua: {
    colors: ['fawn_tan', 'black_tan_tricolour', 'white_cream', 'brown_liver', 'black', 'red_mahogany'],
    note: 'Fawn, cream, black & tan, chocolate, white, red, or blue',
  },
  'Shih Tzu': {
    colors: ['gold_yellow', 'white_cream', 'black', 'brown_liver', 'brindle'],
    note: 'Gold & white, black & white, solid black, liver, or brindle',
  },
  Maltese: {
    colors: ['white_cream'],
    note: 'Pure silky white (light lemon ear tint permitted)',
  },
  Pomeranian: {
    colors: ['red_mahogany', 'fawn_tan', 'white_cream', 'black', 'black_tan_tricolour', 'merle_spotted'],
    note: 'Orange, red, cream/white, orange-sable, black, black & tan, or merle',
  },
  Papillon: {
    colors: ['white_cream', 'red_mahogany', 'black_tan_tricolour', 'fawn_tan'],
    note: 'White with red, sable, lemon, black, or tricolour ear/mask markings',
  },
  'Bichon Frise': {
    colors: ['white_cream'],
    note: 'Pure white (soft buff/apricot shading on ears in puppies)',
  },
  'Cavalier King Charles Spaniel': {
    colors: ['red_mahogany', 'white_cream', 'black_tan_tricolour'],
    note: 'Blenheim (chestnut & white), tricolour, ruby (solid red), or black & tan',
  },
  'King Charles Spaniel': {
    colors: ['black_tan_tricolour', 'red_mahogany', 'white_cream'],
    note: 'King Charles (black & tan), Prince Charles (tricolour), Blenheim, or Ruby',
  },
  Pug: {
    colors: ['fawn_tan', 'black'],
    note: 'Silver/apricot fawn with black mask, or solid black',
  },
  'French Bulldog': {
    colors: ['fawn_tan', 'brindle', 'white_cream', 'black'],
    note: 'Fawn, brindle, cream, or pied (brindle/fawn & white)',
  },
  'Boston Terrier': {
    colors: ['black', 'brindle', 'white_cream'],
    note: 'Black, seal, or brindle tuxedo with crisp white markings',
  },
  'Yorkshire Terrier': {
    colors: ['grey_blue', 'fawn_tan', 'black_tan_tricolour'],
    note: 'Dark steel-blue body with rich golden-tan head and chest',
  },
  'Silky Terrier': {
    colors: ['grey_blue', 'fawn_tan'],
    note: 'Slate to silver-blue with deep rich tan markings',
  },
  'Lhasa Apso': {
    colors: ['gold_yellow', 'fawn_tan', 'white_cream', 'grey_blue', 'black'],
    note: 'Gold, sandy, honey, dark grizzle, slate, black, or particolour',
  },
  Pekingese: {
    colors: ['gold_yellow', 'red_mahogany', 'fawn_tan', 'black', 'white_cream'],
    note: 'Gold, red, sable, fawn (with dark mask), black, or cream',
  },
  Havanese: {
    colors: ['white_cream', 'fawn_tan', 'black', 'brown_liver', 'gold_yellow'],
    note: 'Cream, white, gold, sable, chocolate, black, or particolour',
  },
  'Coton de Tulear': {
    colors: ['white_cream'],
    note: 'White cotton coat (occasionally light grey or champagne ear shading)',
  },
  'Miniature Pinscher': {
    colors: ['red_mahogany', 'black_tan_tricolour', 'brown_liver'],
    note: 'Clear stag-red, black & rust-tan, or chocolate & rust',
  },
  'Brussels Griffon': {
    colors: ['red_mahogany', 'black_tan_tricolour', 'black'],
    note: 'Reddish-brown, black & tan, belge (black & reddish-brown), or solid black',
  },
  'Japanese Chin': {
    colors: ['black', 'white_cream', 'red_mahogany'],
    note: 'Black & white or red/lemon & white',
  },
  'Tibetan Spaniel': {
    colors: ['gold_yellow', 'fawn_tan', 'red_mahogany', 'black_tan_tricolour', 'white_cream'],
    note: 'Sable, gold, cream, fawn, red, or black & tan',
  },
  'Chinese Crested': {
    colors: ['white_cream', 'grey_blue', 'black', 'fawn_tan', 'merle_spotted'],
    note: 'Any colour or spotted skin/crest combination (white, slate, bronze, black)',
  },
  Affenpinscher: {
    colors: ['black', 'grey_blue', 'red_mahogany', 'black_tan_tricolour'],
    note: 'Black, grey/silver, red, black & tan, or belge',
  },
  'Maltese Shih Tzu cross': {
    colors: ['white_cream', 'gold_yellow', 'fawn_tan', 'black'],
    note: 'White, cream & biscuit, gold & white, or black & white',
  },
  'Chihuahua cross': {
    colors: ['fawn_tan', 'white_cream', 'black_tan_tricolour', 'brown_liver'],
    note: 'Fawn, tan & white, tricolour, or chocolate',
  },
};

const CATEGORY_DEFAULT_COLORS: Record<BreedCategory, BreedCoatColorInfo> = {
  clingy: { colors: ['gold_yellow', 'black', 'brown_liver'], note: 'Gold, black, or brown' },
  sighthound: { colors: ['fawn_tan', 'brindle', 'black'], note: 'Fawn, brindle, or black' },
  herding: { colors: ['black', 'white_cream', 'black_tan_tricolour'], note: 'Black & white or tricolour' },
  spitz: { colors: ['grey_blue', 'white_cream', 'red_mahogany'], note: 'Grey, white, or red' },
  terrier: { colors: ['white_cream', 'black_tan_tricolour', 'red_mahogany'], note: 'White, tan, or black & tan' },
  scenthound: { colors: ['black_tan_tricolour', 'red_mahogany'], note: 'Tricolour or red & white' },
  guardian: { colors: ['black_tan_tricolour', 'fawn_tan', 'black'], note: 'Black & tan, fawn, or black' },
  giant: { colors: ['white_cream', 'fawn_tan', 'black_tan_tricolour'], note: 'White, fawn, or tricolour' },
  small: { colors: ['white_cream', 'fawn_tan', 'black'], note: 'White, cream, fawn, or black' },
};

export function getBreedCoatColorInfo(
  breedName: string,
  fallbackCategory: BreedCategory = 'clingy'
): BreedCoatColorInfo {
  const exact = BREED_COAT_COLORS[breedName.trim()];
  if (exact) return exact;
  return CATEGORY_DEFAULT_COLORS[fallbackCategory];
}

export function breedMatchesAnyQueryTerm(
  breedName: string,
  query: string,
  extraKeys: readonly string[] = []
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const parts = getBreedTitleParts(breedName);
  if (parts.allSearchTerms.some((term) => term.toLowerCase().includes(q))) {
    return true;
  }
  if (extraKeys.some((k) => k.toLowerCase().includes(q))) {
    return true;
  }
  const colorInfo = BREED_COAT_COLORS[breedName.trim()];
  if (colorInfo) {
    if (colorInfo.note.toLowerCase().includes(q)) return true;
    for (const c of colorInfo.colors) {
      const meta = COAT_COLOR_BY_KEY.get(c);
      if (meta && meta.label.toLowerCase().includes(q)) return true;
    }
  }
  return false;
}

export function primaryCoatColorSortOrder(colors: readonly CoatColor[]): number {
  const first = colors[0];
  if (!first) return 99;
  return COAT_COLOR_BY_KEY.get(first)?.sortOrder ?? 99;
}
