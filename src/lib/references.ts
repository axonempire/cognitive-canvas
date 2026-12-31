/** The papers behind the brain figures, in the order the page first cites them. */
export const references = [
  {
    id: "raichle-2002",
    authors: "Raichle & Gusnard",
    year: 2002,
    title: "Appraising the brain's energy budget",
    journal: "PNAS",
    doi: "10.1073/pnas.172399499",
    figure: "The brain is about 2% of the body's weight and uses about 20% of its energy.",
  },
  {
    id: "lennie-2003",
    authors: "Lennie",
    year: 2003,
    title: "The cost of cortical computation",
    journal: "Current Biology",
    doi: "10.1016/s0960-9822(03)00135-0",
    figure: "Spikes are so costly that the cortex can only afford about 0.16 per second per neuron. An estimate.",
  },
  {
    id: "pakkenberg-2003",
    authors: "Pakkenberg et al.",
    year: 2003,
    title: "Aging and the human neocortex",
    journal: "Experimental Gerontology",
    doi: "10.1016/s0531-5565(02)00151-1",
    figure: "About 150 trillion synapses in the neocortex.",
  },
  {
    id: "pakkenberg-1997",
    authors: "Pakkenberg & Gundersen",
    year: 1997,
    title: "Neocortical neuron number in humans: effect of sex and age",
    journal: "Journal of Comparative Neurology",
    doi: "10.1002/(sici)1096-9861(19970728)384:2<312::aid-cne10>3.0.co;2-k",
    figure: "19 billion neocortical neurons in women, 23 billion in men. ~21B is the midpoint, which makes ~7K synapses each.",
  },
  {
    id: "wang-2016",
    authors: "Wang et al.",
    year: 2016,
    title: "Firing frequency maxima of fast-spiking neurons in human, monkey, and mouse neocortex",
    journal: "Frontiers in Cellular Neuroscience",
    doi: "10.3389/fncel.2016.00239",
    figure: "Human fast-spiking cells reach a mean of 338 Hz.",
  },
  {
    id: "zuo-2005",
    authors: "Zuo et al.",
    year: 2005,
    title: "Development of long-term dendritic spine stability in diverse regions of cerebral cortex",
    journal: "Neuron",
    doi: "10.1016/j.neuron.2005.04.001",
    figure: "In adult mice, 3–5% of dendritic spines are lost and formed over two weeks.",
  },
  {
    id: "azevedo-2009",
    authors: "Azevedo et al.",
    year: 2009,
    title:
      "Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain",
    journal: "Journal of Comparative Neurology",
    doi: "10.1002/cne.21974",
    figure: "86.1 billion neurons and 84.6 billion other cells in the adult male brain.",
  },
] as const;

export type ReferenceId = (typeof references)[number]["id"];
