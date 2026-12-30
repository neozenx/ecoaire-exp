import alligatorweed from "./assets/species/alligatorweed.webp";
import appleSnail from "./assets/species/apple-snail.webp";
import amphipod from "./assets/species/invasive-amphipod.webp";
import roundGoby from "./assets/species/round-goby.webp";
import waterHyacinth from "./assets/species/water-hyacinth.webp";

export type Species = {
  name: string;
  scientificName: string;
  image: string;
  alt: string;
};

const species = {
  alligatorweed: {
    name: "Alligatorweed",
    scientificName: "Alternanthera philoxeroides",
    image: alligatorweed,
    alt: "Illustration of a green stem with paired narrow leaves and round white flower heads.",
  },
  waterHyacinth: {
    name: "Water hyacinth",
    scientificName: "Eichhornia crassipes",
    image: waterHyacinth,
    alt: "Illustration of a floating plant with swollen leaf stalks, rounded leaves, and purple flowers.",
  },
  appleSnail: {
    name: "Giant apple snail",
    scientificName: "Pomacea maculata",
    image: appleSnail,
    alt: "Illustration of a snail with a rounded brown shell, broad foot, and long tentacles.",
  },
  roundGoby: {
    name: "Round goby",
    scientificName: "Neogobius melanostomus",
    image: roundGoby,
    alt: "Illustration of a mottled fish with a black spot on the first dorsal fin.",
  },
  amphipod: {
    name: "Invasive amphipod",
    scientificName: "Echinogammarus ischnus",
    image: amphipod,
    alt: "Illustration of a small curved crustacean with a segmented body and long antennae.",
  },
} satisfies Record<string, Species>;

export type Direction = "forward" | "reverse";
export type Effect = "positive" | "negative" | "no-effect-detected" | "untested";

type Reference = {
  label: string;
  url: string;
};

export type Result = {
  effect: Effect;
  label: string;
  treatment?: string;
  hypothesis: string;
  operationalization: string;
  evidence: string;
  references: readonly Reference[];
};

type Measurement = {
  label: string;
  results: Record<Direction, Result>;
};

export type Study = {
  id: string;
  citation: string;
  pair: readonly [Species, Species];
  context: string;
  source: string;
  openThesis?: string;
  overview: {
    measurement: string;
    claim: string;
  };
  measurements: readonly [Measurement, ...Measurement[]];
};

const wundrowSource = "https://doi.org/10.1371/journal.pone.0048444";
const mezaLopezSource = "https://doi.org/10.1111/fwb.12582";
const mezaLopezThesis = "https://repository.rice.edu/server/api/core/bitstreams/f879a563-9fa9-400c-a69d-24af508f8b32/content";
const kestrupPdf = "https://redpath-staff.mcgill.ca/ricciardi/Kestrup%26Ricciardi2009_JGLR.pdf";
const floatingPlantTreatment = "Water hyacinth + water lettuce";

const snailReverse: Result = {
  effect: "no-effect-detected",
  label: "No snail benefit detected",
  hypothesis: "Could alligatorweed also improve the invader that feeds on it?",
  operationalization:
    "Compare tanks with snails alone, plants introduced first, and simultaneous introductions. The authors measured adult size and mass, egg clutch volume, and juvenile abundance.",
  evidence: "None of the four snail measures showed a statistically detectable benefit from alligatorweed.",
  references: [
    { label: "Open thesis · Fig. 2-3", url: `${mezaLopezThesis}#page=41` },
    { label: "Journal Fig. 3 · p. 1480", url: mezaLopezSource },
  ],
};

const gobyReverse: Result = {
  effect: "untested",
  label: "Benefit to the goby untested",
  hypothesis: "Would the invasive amphipod improve the performance of the round goby?",
  operationalization:
    "The lab and field experiments measured responses of amphipods. They did not measure goby growth, survival, or reproduction.",
  evidence: "The study provides no test of facilitation in this direction.",
  references: [{ label: "Methods · pp. 393–394", url: `${kestrupPdf}#page=2` }],
};

export const effectLabels: Record<Effect, string> = {
  positive: "Positive effect",
  negative: "Negative effect",
  "no-effect-detected": "No effect detected",
  untested: "Untested",
};

export const studies: readonly Study[] = [
  {
    id: "wundrow",
    citation: "Wundrow et al. (2012)",
    pair: [species.alligatorweed, species.waterHyacinth],
    context: "Shoreline removal experiment in Armand Bayou, Texas.",
    source: wundrowSource,
    overview: {
      measurement:
        "New patch establishment and growth of existing patches. Alligatorweed reduced hyacinth establishment and increased growth of existing hyacinth patches.",
      claim:
        "Do rooted and floating invaders benefit each other? Hyacinth grew more with alligatorweed. Alligatorweed grew less when hyacinth and water lettuce were present together.",
    },
    measurements: [
      {
        label: "Patch growth",
        results: {
          forward: {
            effect: "positive",
            label: "More hyacinth growth",
            hypothesis: "Could established alligatorweed help existing water hyacinth patches expand?",
            operationalization:
              "Compare the change in hyacinth cover in established patches with and without alligatorweed.",
            evidence: "Hyacinth grew more where alligatorweed was present. The reported Cohen’s d was +3.76.",
            references: [
              { label: "Fig. 2B · p. 5", url: "https://doi.org/10.1371/journal.pone.0048444.g002" },
              { label: "Results · p. 3", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0048444#s3" },
            ],
          },
          reverse: {
            effect: "negative",
            label: "Less alligatorweed growth",
            treatment: floatingPlantTreatment,
            hypothesis: "Could floating invaders also help established alligatorweed patches grow?",
            operationalization:
              "Compare alligatorweed cover in existing patches with floating plants present or removed. The treatment removed water hyacinth and water lettuce together.",
            evidence: "Alligatorweed grew less when the floating plants were present. The reported Cohen’s d was −2.53.",
            references: [{ label: "Fig. 2B · p. 5", url: "https://doi.org/10.1371/journal.pone.0048444.g002" }],
          },
        },
      },
      {
        label: "Patch establishment",
        results: {
          forward: {
            effect: "negative",
            label: "Less hyacinth establishment",
            hypothesis: "Could established alligatorweed help water hyacinth colonize new patches?",
            operationalization:
              "Remove floating plants and record new hyacinth cover between visits in plots with and without alligatorweed.",
            evidence: "Less hyacinth established where alligatorweed was present. The reported Cohen’s d was −2.70.",
            references: [
              { label: "Fig. 2A · p. 5", url: "https://doi.org/10.1371/journal.pone.0048444.g002" },
              { label: "Results · p. 3", url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0048444#s3" },
            ],
          },
          reverse: {
            effect: "no-effect-detected",
            label: "No establishment effect detected",
            treatment: floatingPlantTreatment,
            hypothesis: "Could floating invaders help alligatorweed establish in new patches?",
            operationalization:
              "Track new alligatorweed cover after removing it from plots. Compare plots with water hyacinth and water lettuce present or removed together.",
            evidence: "The removal contrast did not detect a change in alligatorweed establishment.",
            references: [{ label: "Fig. 2A · p. 5", url: "https://doi.org/10.1371/journal.pone.0048444.g002" }],
          },
        },
      },
    ],
  },
  {
    id: "meza-lopez",
    citation: "Meza-Lopez & Siemann (2015)",
    pair: [species.appleSnail, species.alligatorweed],
    context: "Wetland tank experiment in Houston, Texas, using invaders collected at Armand Bayou.",
    source: mezaLopezSource,
    openThesis: `${mezaLopezThesis}#page=22`,
    overview: {
      measurement:
        "Alligatorweed dry mass and share of total plant mass. With snails arriving first, alligatorweed had less dry mass and a higher share than in plant-only tanks.",
      claim:
        "Do the snail and plant benefit each other? The plant gained a relative advantage. The experiment detected no benefit to the snail.",
    },
    measurements: [
      {
        label: "Share of plant biomass",
        results: {
          forward: {
            effect: "positive",
            label: "Higher share when snails arrived first",
            hypothesis: "Could snail grazing give alligatorweed a relative advantage over native plants?",
            operationalization:
              "Compare alligatorweed’s dry mass as a percentage of total plant dry mass across invasion sequences.",
            evidence:
              "Alligatorweed made up the highest share when snails arrived first. Native plants also had their lowest dry mass in that treatment, consistent with an indirect relative advantage.",
            references: [
              {
                label: "Open thesis · Figs. 2-1 and 2-2",
                url: `${mezaLopezThesis}#page=39`,
              },
              { label: "Journal Figs. 1B and 2A · pp. 1478–1479", url: mezaLopezSource },
            ],
          },
          reverse: snailReverse,
        },
      },
      {
        label: "Dry biomass",
        results: {
          forward: {
            effect: "negative",
            label: "Less alligatorweed dry mass",
            hypothesis: "Does alligatorweed itself accumulate more biomass in the presence of the snail?",
            operationalization:
              "Compare alligatorweed dry mass in grams across plant-only, snail-first, and simultaneous introductions.",
            evidence:
              "Alligatorweed dry mass was lower in both treatments that included snails. Its larger share in the snail-first treatment reflects changes to the whole plant community.",
            references: [
              { label: "Open thesis · Fig. 2-1", url: `${mezaLopezThesis}#page=39` },
              { label: "Journal Fig. 1A · p. 1478", url: mezaLopezSource },
            ],
          },
          reverse: snailReverse,
        },
      },
    ],
  },
  {
    id: "kestrup",
    citation: "Kestrup & Ricciardi (2009)",
    pair: [species.roundGoby, species.amphipod],
    context: "Laboratory trials and predator exclusions in the St. Lawrence River.",
    source: "https://doi.org/10.1016/j.jglr.2009.03.001",
    overview: {
      measurement:
        "Mortality of native and invasive amphipods in lab trials, and the invasive amphipod’s share of total amphipods in field exclusions.",
      claim:
        "Could selective goby predation favor the invasive amphipod? The lab detected no selective advantage. The field treatment included multiple fish species.",
    },
    measurements: [
      {
        label: "Lab mortality",
        results: {
          forward: {
            effect: "no-effect-detected",
            label: "No selective benefit detected",
            hypothesis: "Could round gobies promote replacement by preying more heavily on the native amphipod?",
            operationalization:
              "Compare mortality of the native Gammarus fasciatus and the invasive Echinogammarus ischnus in goby exposure trials, with the amphipods alone or together.",
            evidence:
              "The tests detected no species difference in mortality in either single-species or mixed-species trials.",
            references: [{ label: "Fig. 2 · p. 395", url: `${kestrupPdf}#page=4` }],
          },
          reverse: gobyReverse,
        },
      },
      {
        label: "Field relative abundance",
        results: {
          forward: {
            effect: "negative",
            label: "Lower share at low-goby site",
            treatment: "Fish access (mixed predators)",
            hypothesis: "Does fish access increase the share of invasive amphipods where gobies occur?",
            operationalization:
              "Compare the proportion of invasive amphipods on bricks with fish access or exclusion, at sites with low and high goby abundance.",
            evidence:
              "With fish access, the invader’s share fell from 25% to 9% at the low-goby site. At the high-goby site the contrast detected no difference. The treatment admitted multiple fish species, so the low-goby site result concerns fish access as a whole.",
            references: [{ label: "Fig. 5 · p. 396", url: `${kestrupPdf}#page=5` }],
          },
          reverse: gobyReverse,
        },
      },
    ],
  },
];
