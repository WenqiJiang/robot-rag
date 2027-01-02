/* ============================================================================
   All numbers shown on the page live in this file. Source: the paper, as of
   30 December 2026, 22:10 (Sections 3 to 5, Figures 2 and 4, Table 2, and the
   appendix: Task Details, Tasks Not Selected, Demonstrations Used).
   To update the page after the paper changes, edit the values here; the text of
   index.html reads them through data-v="path.to.value" attributes, and site.js
   draws the tables from them.
   Rule: the page shows nothing that the paper does not say.
   ========================================================================== */
window.PAPER = {
  updated: "30 December 2026",

  /* Fill in when they exist. An empty link shows its button as "coming soon". */
  links: {
    arxiv: "https://arxiv.org/abs/2612.48582",
    github: "https://github.com/nectaredge/robodb-in-context-learning",
    service: "https://robodb.app"
  },

  /* The corpus behind RoboDB (Section 3.2, rounded as in the paper). */
  corpus: { episodes: "about 150K", datasets: "more than 11K", uploaders: "more than 2K", families: 7 },

  /* Parameters of the experiments (Section 4.1). */
  setup: { K: 10, T: 40, B: 4, runsPerTask: 20, layouts: 5 },

  /* The context settings, in the order and colours of Figure 2. */
  settings: {
    none:       { name: "No demonstration",         short: "None",       color: "#CFCFCF" },
    irrelevant: { name: "Irrelevant demonstration", short: "Irrelevant", color: "#FFB482" },
    robodb:     { name: "RoboDB demonstration",     short: "RoboDB",     color: "#A1C9F4" },
    own:        { name: "Own demonstration",        short: "Own",        color: "#8DE5A1" }
  },

  /* Figure 2, "All": the three tasks together, 15 runs per context setting. */
  headline: {
    success:  { none: 47, irrelevant: 33, robodb: 67, own: 87 },   /* % of runs that complete the task */
    progress: { none: 70, irrelevant: 65, robodb: 84, own: 90 },   /* mean progress score, 0 to 100 */
    plan:     { none: 7,  irrelevant: 0,  robodb: 67, own: 100 }   /* % of cases in which the optimal plan is the first plan in the agent's notes */
  },

  /* Figure 2 per task (5 runs per context setting), and the numbers of Section 4.3. */
  tasks: {
    towel: {
      name: "Towel",
      instruction: "Fold the white towel in half once more",
      success:  { none: 40, irrelevant: 20, robodb: 80, own: 100 },
      progress: { none: 84, irrelevant: 84, robodb: 96, own: 100 },
      plan:     { none: 0,  irrelevant: 0,  robodb: 60, own: 100 },
      firstGrip: { none: "0.5", robodb: "0.3" },          /* mean position of the first grip along the towel's end */
      cornerRuns: 9, cornerGood: 100, middleRuns: 11, middleGood: 27
    },
    cup: {
      name: "Cup",
      instruction: "Move the object from the cup onto the plate, without knocking over or dropping the cup",
      success:  { none: 80, irrelevant: 60, robodb: 80, own: 100 },
      progress: { none: 85, irrelevant: 70, robodb: 95, own: 100 },
      plan:     { none: 20, irrelevant: 0,  robodb: 100, own: 100 },
      planWithoutPouringDemo: 10,                          /* % of cases without a pouring demonstration in which pouring is the first plan */
      reachAttempts: 18, reachCaught: 11,
      pourRuns: 14, pourSuccess: 93, reachRuns: 6, reachSuccess: 50
    },
    tag: {
      name: "Key tag",
      instruction: "Move the key tag on the pad onto the plate, without letting it fall onto the table",
      success:  { none: 20, irrelevant: 20, robodb: 40, own: 60 },
      progress: { none: 40, irrelevant: 40, robodb: 60, own: 70 },
      plan:     { none: 0,  irrelevant: 0,  robodb: 40, own: 100 },
      planAsFallback: { robodb: 60 },                      /* edge grip named as the fallback after one direct pinch */
      maxEmptyCloses: "seven"
    },
    /* Appendix "Tasks Not Selected": the card (Table 3: progress score on each layout) and the pen. */
    card: {
      name: "Card",
      instruction: "Move the card on the pad onto the plate, without letting the card fall onto the table",
      success:  { none: 60, irrelevant: 80, robodb: 60, own: 80 },
      scores: {
        none:       [100, 20, 40, 100, 100],
        irrelevant: [100, 100, 100, 20, 100],
        robodb:     [100, 100, 100, 40, 40],
        own:        [100, 40, 100, 100, 100]
      },
      noteSets: 20
    },
    pen: {
      name: "Pen",
      instruction: "Pick up the black pen and put it in the glass bottle",
      success:  { none: 100 },
      calls: [27, 22, 16, 24, 21],                         /* model calls of the run on each layout */
      meanCalls: 22
    }
  },

  /* Figure 4 and Section 4.4: search only, top K = 10 results, with 1%, 10% and 100% of the datasets.
     found: % of the subsets whose top 10 hold a demonstration of the optimal plan; share: their share of the top 10.
     mean: the average of "found" over the three tasks. */
  scale: {
    datasets: "6.9K",
    cup: { found: { p1: 10, p10: 30, p100: 100 }, share: { p1: 2, p10: 6, p100: 50 } },
    mean: { found: { p1: 23, p10: 50, p100: 100 } }
  },

  /* Table 2 and Section 4.5, "Influence of the Prompt". Share of the notes (%) in which the
     optimal plan is the first plan (first) or is named at all (any), by the passage of the
     instruction that says how to treat the demonstration: none, free, adapt, strict.
     Plans only: the notes were written again and the robot was not run.
     (The paper's data file calls "adapt" "start" and "none" "plain".) */
  prompt: {
    nodemo: { towel: { first: 0, any: 0 }, cup: { first: 0, any: 20 }, tag: { first: 0, any: 7 } },
    robodb: {
      none:   { towel: { first: 100, any: 100 }, cup: { first: 100, any: 100 }, tag: { first: 0,   any: 53 } },
      free:   { towel: { first: 100, any: 100 }, cup: { first: 100, any: 100 }, tag: { first: 0,   any: 53 } },
      adapt:  { towel: { first: 100, any: 100 }, cup: { first: 100, any: 100 }, tag: { first: 53,  any: 100 } },
      strict: { towel: { first: 100, any: 100 }, cup: { first: 100, any: 100 }, tag: { first: 100, any: 100 } }
    },
    irrelevant: {
      none:   { towel: { first: 0, any: 0 }, cup: { first: 0,  any: 20 }, tag: { first: 0, any: 0 } },
      free:   { towel: { first: 0, any: 0 }, cup: { first: 40, any: 40 }, tag: { first: 0, any: 7 } },
      adapt:  { towel: { first: 0, any: 0 }, cup: { first: 0,  any: 80 }, tag: { first: 0, any: 67 } },
      strict: { towel: { first: 0, any: 0 }, cup: { first: 0,  any: 0 },  tag: { first: 0, any: 0 } }
    }
  },

  /* The clips of "All runs": one run per layout (1 to 5) and context setting.
     The clip of a run is assets/video/<task>_<setting>_<layout>.mp4, its poster assets/poster/<same>.jpg. */
  clips: {
    towel: ["none", "irrelevant", "robodb", "own"],
    cup:   ["none", "irrelevant", "robodb", "own"],
    tag:   ["none", "irrelevant", "robodb", "own"],
    card:  ["none", "irrelevant", "robodb", "own"],
    pen:   ["none"]
  },

  /* Which demonstration was shown on each layout (1 to 5): keys into "demos" below.
     Public episodes as in the paper's table "Demonstrations Used". */
  shown: {
    towel: {
      irrelevant: ["towel_2", "towel_3", "towel_4", "towel_5", "towel_6"],
      robodb:     ["towel_1", "towel_1", "towel_1", "towel_1", "towel_1"],
      own:        ["towel_7", "towel_7", "towel_7", "towel_7", "towel_7"]
    },
    cup: {
      irrelevant: ["cup_4", "cup_5", "cup_6", "cup_7", "cup_8"],
      robodb:     ["cup_1", "cup_2", "cup_1", "cup_3", "cup_3"],
      own:        ["cup_9", "cup_9", "cup_9", "cup_9", "cup_9"]
    },
    tag: {
      irrelevant: ["tag_2", "tag_2", "tag_2", "tag_2", "tag_2"],
      robodb:     ["tag_1", "tag_1", "tag_1", "tag_1", "tag_1"]
    },
    card: {
      irrelevant: ["card_3", "card_4", "card_5", "card_6", "card_7"],
      robodb:     ["card_1", "card_2", "card_2", "card_2", "card_2"],
      own:        ["card_8", "card_9", "card_9", "card_9", "card_9"]
    }
  },

  /* The demonstrations. Each has a strip of frames in assets/img/demos/<key>.jpg.
     own: recorded by us on the robot and scene of the experiments. */
  demos: {
    towel_1: { repo: "tmhoanggg/so101-fold-towel", episode: 33 },
    towel_2: { repo: "tshiamor/mcxcard-so101-session3", episode: 16 },
    towel_3: { repo: "ApostolosApostolou/so101_pick_place_20260606_165110", episode: 12 },
    towel_4: { repo: "YSanYi/so101_stack_same_color_blocks", episode: 56 },
    towel_5: { repo: "mkm16207/so101_unplug_ethernet_20261022_025009_20261022_025735", episode: 192 },
    towel_6: { repo: "justintiensmith/VLA_Reasoning_Training_Dataset_1200_2cam", episode: 137 },
    towel_7: { own: true },
    cup_1: { repo: "ammiellewb/so101_liquid_pouring", episode: 32 },
    cup_2: { repo: "BlackWhite123/pour_cup_all", episode: 26 },
    cup_3: { repo: "amais23/so101_cube_pouring_trimmed", episode: 4 },
    cup_4: { repo: "YSanYi/so101_stack_same_color_blocks", episode: 56 },
    cup_5: { repo: "aHiroakiIshikawa/so101-fold-towel-2camera-20_20260719_145048", episode: 14 },
    cup_6: { repo: "zenbyte/20260213_real_so101_rj45_ep20_cond_2_switch_task_3cam", episode: 26 },
    cup_7: { repo: "tshiamor/mcxcard-so101-session3", episode: 16 },
    cup_8: { repo: "mkm16207/so101_unplug_ethernet_20261022_025009_20261022_025735", episode: 192 },
    cup_9: { own: true },
    tag_1: { repo: "leafsmomo/so101_card_data_v8", episode: 3 },
    tag_2: { repo: "Kimjeongmin/sock_folding_v2", episode: 6 },
    card_1: { repo: "praneetnayak/so101-pick-place", episode: 15 },
    card_2: { repo: "leafsmomo/so101_card_data_v8", episode: 3 },
    card_3: { repo: "Kimjeongmin/sock_folding_v2", episode: 6 },
    card_4: { repo: "zenbyte/20250208_real_so101_rj45_ep20_cond_2_switch_task_3cam", episode: 14 },
    card_5: { repo: "T1g3rGE/so100_shaver_insert", episode: 12 },
    card_6: { repo: "klvarshaa/so101_washbasin_cleaning_ep50_v2", episode: 47 },
    card_7: { repo: "theomishin/so101_fold_v1", episode: 5 },
    card_8: { own: true },
    card_9: { own: true }
  },

  /* Public Hugging Face datasets whose frames appear on this page. All state Apache-2.0
     on their dataset pages (read through the Hugging Face API on 30 December 2026). */
  datasets: [
    { repo: "tmhoanggg/so101-fold-towel", use: "towel, RoboDB demonstration; overview figure" },
    { repo: "kaoruuy/so101_clothfold_white_towel", use: "overview figure" },
    { repo: "aHiroakiIshikawa/so101-fold-towel-2camera-3_20260630_210117", use: "overview figure" },
    { repo: "ammiellewb/so101_liquid_pouring", use: "cup, RoboDB demonstration" },
    { repo: "BlackWhite123/pour_cup_all", use: "cup, RoboDB demonstration" },
    { repo: "amais23/so101_cube_pouring_trimmed", use: "cup, RoboDB demonstration" },
    { repo: "leafsmomo/so101_card_data_v8", use: "key tag and card, RoboDB demonstration" },
    { repo: "praneetnayak/so101-pick-place", use: "card, RoboDB demonstration" },
    { repo: "Kimjeongmin/sock_folding_v2", use: "key tag and card, irrelevant demonstration" },
    { repo: "YSanYi/so101_stack_same_color_blocks", use: "towel and cup, irrelevant demonstration" },
    { repo: "tshiamor/mcxcard-so101-session3", use: "towel and cup, irrelevant demonstration" },
    { repo: "mkm16207/so101_unplug_ethernet_20261022_025009_20261022_025735", use: "towel and cup, irrelevant demonstration" },
    { repo: "ApostolosApostolou/so101_pick_place_20260606_165110", use: "towel, irrelevant demonstration" },
    { repo: "justintiensmith/VLA_Reasoning_Training_Dataset_1200_2cam", use: "towel, irrelevant demonstration" },
    { repo: "aHiroakiIshikawa/so101-fold-towel-2camera-20_20260719_145048", use: "cup, irrelevant demonstration" },
    { repo: "zenbyte/20260213_real_so101_rj45_ep20_cond_2_switch_task_3cam", use: "cup, irrelevant demonstration" },
    { repo: "zenbyte/20250208_real_so101_rj45_ep20_cond_2_switch_task_3cam", use: "card, irrelevant demonstration" },
    { repo: "T1g3rGE/so100_shaver_insert", use: "card, irrelevant demonstration" },
    { repo: "klvarshaa/so101_washbasin_cleaning_ep50_v2", use: "card, irrelevant demonstration" },
    { repo: "theomishin/so101_fold_v1", use: "card, irrelevant demonstration" }
  ]
};
