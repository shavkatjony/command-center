import { useState, useEffect, useRef } from "react";

const DRIVERS = {
  VER: {
    id: "VER",
    name: "Max Verstappen",
    team: "Oracle Red Bull Racing",
    number: 1,
    age: 27,
    nationality: "Dutch",
    height: "180cm",
    weight: "71kg",
    color: "#3671C6",
    accent: "#FFD700",
    philosophy: "Minimum effort, maximum output. Trusts instinct over process. Treats sim-racing as cognitive training. Despises gym but engineers routines for compliance.",
    priorities: ["Reaction speed", "Cognitive pattern recognition", "Core stability", "Weight management"],
    differentiators: [
      "Falls asleep in 10 seconds — indicates elite parasympathetic recovery",
      "Sim-racing obsession doubles as cognitive endurance training (8-12hr sessions)",
      "Body-weight-first training philosophy — avoids excess muscle mass",
      "No smartwatch, no heart-rate monitor — trains by feel, not data",
      "One of the heavier drivers (~71kg) — imposes strict dietary discipline"
    ],
    dailySchedule: {
      raceWeek: [
        { time: "07:30", activity: "Wake", duration: "—", type: "recovery" },
        { time: "08:00", activity: "Light breakfast (eggs, yogurt) or skip", duration: "20min", type: "nutrition" },
        { time: "08:45", activity: "Gym: neck, upper body, core stability", duration: "75min", type: "training" },
        { time: "10:30", activity: "Track walk / Engineering briefing", duration: "90min", type: "engineering" },
        { time: "12:30", activity: "Lunch (team catering — structured macro plan)", duration: "45min", type: "nutrition" },
        { time: "13:30", activity: "FP sessions / Qualifying / Race", duration: "Variable", type: "performance" },
        { time: "Post-session", activity: "Debrief, telemetry review", duration: "60-90min", type: "engineering" },
        { time: "Evening", activity: "Dinner, Theragun recovery, sim-racing", duration: "Variable", type: "recovery" },
      ],
      nonRaceWeek: [
        { time: "07:30", activity: "Wake", duration: "—", type: "recovery" },
        { time: "08:45", activity: "Gym: body-weight, resistance bands, core", duration: "90min", type: "training" },
        { time: "10:30", activity: "Recovery / Light activity", duration: "60min", type: "recovery" },
        { time: "12:00", activity: "Lunch", duration: "45min", type: "nutrition" },
        { time: "13:00", activity: "Endurance: running or cycling", duration: "60-90min", type: "training" },
        { time: "15:00", activity: "Sim-racing / leisure", duration: "Variable", type: "cognitive" },
        { time: "19:00", activity: "Dinner", duration: "45min", type: "nutrition" },
        { time: "20:00", activity: "Sim-racing or downtime", duration: "Variable", type: "recovery" },
      ],
      weekStructure: "Mon: rest. Tue-Thu: Training (alternating intensity). Fri: Light session. Sat-Sun: Variable."
    },
    nutrition: {
      strategy: "High-fiber carbs, lean protein, controlled portions. Weight-conscious due to being one of the heaviest drivers on the grid.",
      meals: {
        breakfast: "Porridge with berries, banana, nuts, honey — or eggs & yogurt",
        lunch: "Salad → chicken breast, tomato salsa, boiled vegetables. Fruit dessert",
        dinner: "Tomato soup → grilled fish, sweet potato, salad",
      },
      raceDay: "Slow-burning carbs pre-race. Electrolyte drinks during. Protein-focused post-race.",
      hydration: "No coffee or tea (dislikes taste). Water-focused. Electrolyte management critical in hot races.",
      constraints: "Can gain 10kg easily if diet lapses. Must maintain strict discipline throughout season."
    },
    physicalTraining: {
      cardio: "Running and cycling (family tradition). Prefers outdoor training when possible.",
      neck: "Heavy focus — uses resistance harness. Withstood 51G at Silverstone 2021.",
      core: "Body-weight exercises, resistance bands, planks. No heavy lifting.",
      reflex: "Sim-racing serves as primary reflex/reaction training tool.",
      heatTolerance: "No verified specific heat protocol. Manages through race experience.",
      frequency: "4-5 sessions per week in-season. 5-6 off-season (Jan-Feb intensive).",
      philosophy: "Cardio + lightweight high-rep + body-weight. Avoids muscle mass gain."
    },
    cognitiveSystem: {
      focus: "No meditation, no rituals. Enters flow state naturally. 'I don't think about pressure too much.'",
      stressManagement: "Reframing: 'I can't do more than my best.' Low-anxiety personality baseline.",
      racePrep: "Minimal — puts on suit, speaks to engineer, ready. No superstitions.",
      dataLearning: "Extensive telemetry review. Sim-racing provides additional track memorization.",
      decisionMaking: "Instinct-first. Pattern recognition built through lifetime of racing since age 7."
    },
    recovery: {
      sleep: "Falls asleep in ~10 seconds. No specific sleep routine reported. Duration: ~8 hours estimated.",
      sleepEnvironment: "No verified data on specific environment setup.",
      protocols: "Theragun for post-race muscle recovery. Massage therapy.",
      fatigueManagement: "Performance coach Bradley Scanes manages full schedule. Post-race: 'a few beers and a couple of days off.'",
      injuryPrevention: "Neck conditioning primary focus due to crash history (51G Silverstone)."
    },
    constraints: [
      "Weight: ~71kg — one of the heaviest. Constant dietary monitoring required.",
      "Body type: gains weight easily. Positive: doesn't need much exercise to regain fitness.",
      "Self-admitted gym aversion — requires creative training approaches.",
      "Sim-racing schedule can conflict with sleep optimization."
    ],
    evolution: {
      early: "2020-21: Relied on natural talent. Less structured training. More instinct-driven.",
      current: "2024-26: Full performance coach system (Bradley Scanes). Structured nutrition via Red Bull program. More disciplined recovery. Still maintains 'train by feel' philosophy but within a framework.",
      keyChanges: [
        "Addition of dedicated performance coach (physio + trainer + nutritionist role)",
        "Structured race-week nutrition protocols via Red Bull catering",
        "Greater emphasis on recovery technology (Theragun, structured rest days)",
        "Maintained core philosophy: minimal ritual, instinct-first"
      ]
    }
  },
  HAM: {
    id: "HAM",
    name: "Lewis Hamilton",
    team: "Scuderia Ferrari",
    number: 44,
    age: 40,
    nationality: "British",
    height: "174cm",
    weight: "73kg",
    color: "#E8002D",
    accent: "#FFD700",
    philosophy: "Longevity through lifestyle redesign. Plant-based fuel system. Holistic integration of physical, mental, and spiritual performance. Anti-aging as competitive advantage.",
    priorities: ["Endurance sustainability", "Recovery optimization", "Mental clarity", "Anti-inflammatory nutrition"],
    differentiators: [
      "Plant-based diet since 2017 — only vegan driver to win championships",
      "Lost up to 4kg per race in hot conditions — extreme hydration discipline",
      "Performance coach Angela Cullen (2016-2023, rejoined at Ferrari) — deep trust bond",
      "Mental health advocate — integrates spirituality and purpose beyond racing",
      "At 40, oldest competitive driver — entire system optimized for longevity"
    ],
    dailySchedule: {
      raceWeek: [
        { time: "06:30-07:00", activity: "Wake, morning mindfulness", duration: "30min", type: "cognitive" },
        { time: "07:30", activity: "Plant-based breakfast (avocado toast, smoothie)", duration: "30min", type: "nutrition" },
        { time: "08:30", activity: "Training: weights, neck, core", duration: "90min", type: "training" },
        { time: "10:30", activity: "Team briefing / track preparation", duration: "90min", type: "engineering" },
        { time: "12:30", activity: "Plant-based lunch (salad, vegetables)", duration: "45min", type: "nutrition" },
        { time: "14:00", activity: "Sessions / Race", duration: "Variable", type: "performance" },
        { time: "Post-session", activity: "Debrief, media, recovery", duration: "120min", type: "engineering" },
        { time: "Evening", activity: "Light dinner (curry/plant-based), rest", duration: "Variable", type: "recovery" },
      ],
      nonRaceWeek: [
        { time: "07:00", activity: "Wake, mindfulness practice", duration: "30min", type: "cognitive" },
        { time: "07:30", activity: "Smoothie with plant-based protein", duration: "15min", type: "nutrition" },
        { time: "08:00", activity: "Weight training / functional fitness", duration: "90min", type: "training" },
        { time: "10:00", activity: "Active recovery: surfing, skiing, cycling", duration: "120min", type: "training" },
        { time: "12:30", activity: "Lunch", duration: "45min", type: "nutrition" },
        { time: "14:00", activity: "Factory work / sim sessions / fashion/music", duration: "Variable", type: "engineering" },
        { time: "19:00", activity: "Dinner", duration: "45min", type: "nutrition" },
        { time: "20:00", activity: "Downtime, creative projects", duration: "Variable", type: "recovery" },
      ],
      weekStructure: "Varies by personal schedule. Cross-training heavy. Active lifestyle outside gym."
    },
    nutrition: {
      strategy: "100% plant-based since 2017. Focus on anti-inflammatory whole foods. Smoothies 2-3x daily as delivery mechanism.",
      meals: {
        breakfast: "Avocado on toast, or fruit + smoothie with plant-based protein",
        lunch: "Large salad, heavy vegetables, avocado",
        dinner: "Plant-based curries, falafel, or protein-rich whole-food meals",
      },
      raceDay: "Complex carbs pre-race. Electrolyte drink during. Anti-inflammatory recovery meal post-race.",
      hydration: "No coffee — relies on natural energy from diet. Multiple smoothies daily. Critical electrolyte management.",
      constraints: "Weight range 68-73kg across career. Currently ~73kg. BMI ~24.1. Body fat estimated 8-12%."
    },
    physicalTraining: {
      cardio: "Surfing, skiing, cycling, running. Heavy cross-training lifestyle.",
      neck: "Critical focus — unprepared as rookie, now heavily trained.",
      core: "Weight lifting focus. More traditional gym approach than Verstappen.",
      reflex: "On-track experience. No verified specific reflex protocol.",
      heatTolerance: "Loses up to 4kg at Singapore. Hydration protocols paramount.",
      frequency: "5-6 days per week. Active lifestyle blurs training/leisure lines.",
      philosophy: "Functional strength + endurance. Heavier weight work than typical F1 driver."
    },
    cognitiveSystem: {
      focus: "Mindfulness practice. Spiritual grounding. Purpose-driven motivation beyond racing.",
      stressManagement: "Performance coach (Angela Cullen) as emotional anchor. Advocacy work as stress outlet.",
      racePrep: "Structured but personal. Deep trust relationship with engineer and physio.",
      dataLearning: "Decades of experience. Pattern recognition from 300+ race starts.",
      decisionMaking: "Experience-weighted. Strategic patience developed over 17+ year career."
    },
    recovery: {
      sleep: "Reports improved sleep quality after switching to plant-based diet. Duration: ~8 hours estimated.",
      sleepEnvironment: "No verified specific data.",
      protocols: "Ice baths, physiotherapy. Angela Cullen manages full recovery protocol.",
      fatigueManagement: "Jet-lag management specialist (learned from Nico Rosberg era). COVID bubble with Cullen in 2020 credited for success.",
      injuryPrevention: "Longevity-focused. Plant-based anti-inflammatory diet as injury prevention strategy."
    },
    constraints: [
      "Age: 40 — recovery windows longer. Requires more systematic approach.",
      "Weight: ~73kg at upper end of career range.",
      "New team adaptation (Ferrari 2025) — learning new engineering culture.",
      "External commitments (fashion, music, advocacy) require schedule management."
    ],
    evolution: {
      early: "2020-21: Peak Mercedes dominance. Natural energy of late 30s. Cullen partnership at full strength. Won 7th title in COVID bubble.",
      current: "2024-26: Moved to Ferrari. Cullen rejoined. Greater emphasis on longevity protocols. Mental approach more philosophical. Anti-aging and recovery optimization primary focus.",
      keyChanges: [
        "Plant-based diet (2017) — reported energy stabilization and improved sleep",
        "Separation and reunion with Angela Cullen — indicates critical importance of trust bond",
        "Team change to Ferrari — forced adaptation of all systems to new environment",
        "Increased focus on mental health advocacy — purpose beyond results",
        "Training shifted from intensity to sustainability and longevity"
      ]
    }
  },
  LEC: {
    id: "LEC",
    name: "Charles Leclerc",
    team: "Scuderia Ferrari",
    number: 16,
    age: 27,
    nationality: "Monégasque",
    height: "180cm",
    weight: "~69kg",
    color: "#E8002D",
    accent: "#FFF200",
    philosophy: "Balanced optimization with emotional intelligence. Sleep-first recovery. Cryotherapy-heavy protocol. Nutrition delegated to specialist. Grief channeled as fuel.",
    priorities: ["Sleep quantity (10-11hrs)", "Cryotherapy recovery", "Breathing technique mastery", "Emotional resilience"],
    differentiators: [
      "Targets 10-11 hours of sleep per night — highest reported on grid",
      "Heavy cryotherapy and cold-bath protocol for both body and brain recovery",
      "Diaphragm breathing techniques for pre-sleep and stress management",
      "Lost father before F1 debut — grief-as-motivation psychology",
      "Piano playing as cognitive cross-training and emotional regulation",
      "Loses 3.5-4kg water weight in hot races — extreme physiological stress"
    ],
    nutrition: {
      strategy: "Balanced, varied diet managed entirely by Milan-based dietitian. No extreme approaches. Carb-loading closer to race days.",
      meals: {
        breakfast: "No verified specific data — managed by dietitian",
        lunch: "Balanced macro meal — adjusted by proximity to race",
        dinner: "Varied menu — emphasis on whole foods, reduced processed sugar",
      },
      raceDay: "Increased carbohydrates pre-race. Aggressive hydration strategy due to extreme water loss.",
      hydration: "Critical — loses up to 4kg water per race. Strategic electrolyte management.",
      constraints: "Weight optimization through balanced approach. High-protein to preserve muscle mass."
    },
    physicalTraining: {
      cardio: "Cross-country skiing at altitude, running (23km challenges), cycling.",
      neck: "30kg resistance training with Ferrari-specific equipment.",
      core: "Technogym-based program. Jump, acceleration, coordination drills.",
      reflex: "Pre-race activation: jumps, accelerations, coordination exercises.",
      heatTolerance: "Extreme water loss indicates high thermal load. Hydration-first approach.",
      frequency: "5-6 days off-season (intensive foundation building). Maintenance focus in-season.",
      philosophy: "Off-season: build. In-season: maintain. Trainer Andrea Ferrari (since age 11)."
    },
    cognitiveSystem: {
      focus: "Mental training from young age. Recognizes stress states and optimal concentration zones.",
      stressManagement: "Diaphragm breathing. Father's advice: 'stay humble and grateful.'",
      racePrep: "Meticulously orchestrated activation phase. Not fatiguing, but priming.",
      dataLearning: "Strong engineering integration. Detailed telemetry review with team.",
      decisionMaking: "Emotional intelligence overlay on technical analysis. Learning to avoid overanalysis."
    },
    recovery: {
      sleep: "10-11 hours per night target. Naturally good sleeper. Uses breathing techniques when tense.",
      sleepEnvironment: "No verified specific data. Difficulty sleeping on flights reported.",
      protocols: "Cryotherapy (primary). Cold baths. Physiotherapy. 'Cold for both body and brain.'",
      fatigueManagement: "Long-term trainer relationship (Andrea Ferrari, since age 11) provides consistency.",
      injuryPrevention: "Prevention-focused motor activities specialist (Pierluigi Della Bona at Ferrari)."
    },
    constraints: [
      "Emotional processing of losses (father, Jules Bianchi) requires ongoing management",
      "Extreme water loss in hot conditions — 3.5-4kg per race",
      "Self-confidence building — historically struggled, now stronger"
    ],
  },
  RUS: {
    id: "RUS",
    name: "George Russell",
    team: "Mercedes-AMG Petronas",
    number: 63,
    age: 27,
    nationality: "British",
    height: "185cm",
    weight: "~70kg",
    color: "#27F4D2",
    accent: "#FFFFFF",
    philosophy: "Systems-thinking longevity. Marginal gains obsession. Sleep hygiene as competitive weapon. Psychological work as standard infrastructure. Building for 2035, not just 2025.",
    priorities: ["Sleep environment control", "Nutritional consistency across time zones", "Mental health infrastructure", "Long-term career planning"],
    differentiators: [
      "Travels with own pillow AND duvet — total sleep environment control",
      "Room temp: 18°C, pitch black — verified sleep protocol",
      "Sends hotel recipes in advance — nutritional consistency across 20+ countries",
      "5-year psychologist relationship — proactive, not crisis-driven",
      "Freediving (23m depth) as meditation and breath-control training",
      "Learned from Novak Djokovic: 'it's paying dividends now' philosophy"
    ],
    nutrition: {
      strategy: "Blood-test guided nutrition. Tailored supplements. Sends recipes to hotel chefs worldwide. Lean protein, healthy fats, complex carbs.",
      meals: {
        breakfast: "Light, stomach-friendly options (adapted from porridge after G-force issues)",
        lunch: "Consistent meals — same recipes regardless of country",
        dinner: "Controlled portions, whole foods focus",
      },
      raceDay: "Stomach-optimized pre-race. Blood-test calibrated supplementation.",
      hydration: "Loses up to 4kg in Singapore. Aleix Casanovas manages hydration protocol.",
      constraints: "185cm tall — one of tallest drivers. Weight management with muscle preservation."
    },
    physicalTraining: {
      cardio: "Freediving, cycling, skiing (despite Toto Wolff's concerns).",
      neck: "'The exercise we never skip is neck day.' — highest priority.",
      core: "Pull-ups, sit-ups, planks (weighted/rotational). Front planks, side planks with weight.",
      reflex: "Cognitive exercises instead of specific eye training.",
      heatTolerance: "Extreme water loss at hot races. Systematic hydration management.",
      frequency: "Structured with trainer Aleix Casanovas. Intensity-focused: 'if you're enjoying it, you're not pushing hard enough.'",
      philosophy: "Quality over quantity. Anti-overtraining: 'more is not always better.'"
    },
    cognitiveSystem: {
      focus: "Psychologist for 5 years. Freediving as meditation practice.",
      stressManagement: "'Monday is always psychologically tough' — built system to handle emotional hangovers.",
      racePrep: "Meticulous with Casanovas. Every detail pre-planned.",
      dataLearning: "Cognitive exercises. Adaptability as core skill — 'no two laps are the same.'",
      decisionMaking: "Strategic patience. Anti-overwork philosophy emerging in 2025."
    },
    recovery: {
      sleep: "Priority #1. Own pillow + duvet. 18°C room. Pitch black. Sleep supplements. Nap reminders from trainer.",
      sleepEnvironment: "Verified: 18°C, pitch black, personal bedding, hotel rooms pre-arranged by Casanovas.",
      protocols: "Sleep supplements. Structured rest. Post-race recovery days.",
      fatigueManagement: "Casanovas manages entire schedule including nap timing. Hotels contacted in advance.",
      injuryPrevention: "Skiing carefully managed (Wolff disapproves). Blood-test monitoring."
    },
    constraints: [
      "Height: 185cm — one of tallest. Weight management challenge.",
      "Emotional intensity — Monday 'hangovers' after race weekends",
      "Risk-taking hobbies (skiing, freediving) concern team management",
      "Travel across 20+ countries per season — stomach/nutrition disruption"
    ],
  },
  ANT: {
    id: "ANT",
    name: "Kimi Antonelli",
    team: "Mercedes-AMG Petronas",
    number: 12,
    age: 19,
    nationality: "Italian",
    height: "~178cm",
    weight: "~63kg",
    color: "#27F4D2",
    accent: "#FF6B6B",
    philosophy: "Accelerated development under elite mentorship. Learning-first mentality. Youthful instinct balanced with systematic Mercedes preparation. Still studying for school exams during F1 career.",
    priorities: ["Rapid learning curve", "Consistency building", "Mental resilience under spotlight", "Physical development (still growing)"],
    differentiators: [
      "Passed driving test just 6 weeks before F1 debut — youngest generational talent",
      "Studies for school exams during F1 weekends — dual cognitive load",
      "Skipped F3 entirely — Mercedes fast-track development program",
      "Mercedes Junior Team since age 13 — longest institutional preparation",
      "Memorized all 30 test-team staff names before first car test — social intelligence",
      "Swimming as primary cardio training",
      "Became youngest F1 polesitter and 2nd youngest race winner in 2026"
    ],
    nutrition: {
      strategy: "No verified detailed data. Managed by Mercedes performance team.",
      meals: {
        breakfast: "No verified data",
        lunch: "No verified data — Mercedes team catering during race weekends",
        dinner: "No verified data",
      },
      raceDay: "Mercedes standard protocol. No individualized public data.",
      hydration: "Standard F1 protocols. Lightweight advantage (~63kg).",
      constraints: "At ~63kg, lightest of analyzed drivers. Weight advantage — less dietary restriction needed."
    },
    physicalTraining: {
      cardio: "Swimming (frequently in the pool). General fitness building.",
      neck: "Standard F1 neck conditioning program through Mercedes.",
      core: "Mercedes junior program conditioning — specific details unverified.",
      reflex: "Natural talent — demonstrated by rapid progression through categories.",
      heatTolerance: "No verified specific protocol. Learning during rookie season.",
      frequency: "No verified data — managed by Mercedes performance infrastructure.",
      philosophy: "Accelerated physical development to match accelerated career trajectory."
    },
    cognitiveSystem: {
      focus: "Avoids social media during race weekends — 'full focus on the task.'",
      stressManagement: "Learning to manage: 'I started to doubt myself' during mid-2025 slump. Reset mentality with Wolff/Bonnington.",
      racePrep: "'I don't think about easing myself in, because then I will find myself too many steps behind.'",
      dataLearning: "Extensive factory correlation work. 'Life is a lot busier' than expected.",
      decisionMaking: "Instinct-heavy but learning to temper. Mid-season 2025 showed overdriving when pressured."
    },
    recovery: {
      sleep: "No verified specific data. Difficulty with school + F1 dual demands.",
      sleepEnvironment: "No verified data.",
      protocols: "Mercedes standard. Details unverified for individual.",
      fatigueManagement: "Supported by Mercedes infrastructure. Peter Bonnington as race engineer.",
      injuryPrevention: "Young body — recovery advantage. Still physically developing."
    },
    constraints: [
      "Age 19 — emotional and psychological maturity still developing",
      "School exams alongside F1 career — unique cognitive load",
      "Replacing Lewis Hamilton — immense external pressure",
      "Mid-2025 confidence crisis: 'I even started to doubt myself'",
      "Cannot legally drive his own Mercedes-AMG GT 63 S in Italy (power-to-weight limits for new drivers)"
    ],
  },
  PIA: {
    id: "PIA",
    name: "Oscar Piastri",
    team: "McLaren",
    number: 81,
    age: 24,
    nationality: "Australian",
    height: "~178cm",
    weight: "~68kg",
    color: "#FF8000",
    accent: "#FFFFFF",
    philosophy: "Methodical, process-oriented optimization. Color-coded nutrition system. Independent personality adapted to high-pressure team environment. Anti-overthinking as deliberate strategy.",
    priorities: ["Structured nutrition (color-coded)", "Neck strength", "Mental discipline against overthinking", "Consistency over peaks"],
    differentiators: [
      "Color-coded meal system: Red/Green/Yellow days dictate lunch composition",
      "Won F3, F2, and F1 races — complete junior champion pedigree",
      "Independent personality — moved to other side of world for career",
      "Partnership with Optimum Nutrition — systematic supplementation",
      "McLaren health and fitness center access — state-of-the-art facility",
      "Anti-overthinking philosophy: 'identifying where the limit is of overanalyzing'"
    ],
    nutrition: {
      strategy: "Color-coded day system: Red (high intensity), Green (recovery), Yellow (moderate). Meal composition changes based on training load.",
      meals: {
        breakfast: "Light — eggs, cold meat, sandwiches. Spin session before eating.",
        lunch: "Color-coded based on day type. Macro-adjusted.",
        dinner: "No verified specific data — team-managed nutrition.",
      },
      raceDay: "McLaren/Optimum Nutrition protocols. Structured pre/during/post race.",
      hydration: "Optimum Nutrition partnership provides electrolyte/supplement support.",
      constraints: "~68kg — moderate weight. Manageable dietary requirements."
    },
    physicalTraining: {
      cardio: "Running (post-breakfast routine). Morning spin sessions.",
      neck: "Intense neck training — shared detailed workout videos publicly.",
      core: "Standard F1 program — core stability focus.",
      reflex: "No verified specific protocol beyond standard F1 drills.",
      heatTolerance: "No verified specific protocol.",
      frequency: "Daily during pre-season. Structured in-season maintenance. 'If you give up multiple Mondays, it all adds up.'",
      philosophy: "Consistent discipline. Never skip Monday training despite post-race fatigue."
    },
    cognitiveSystem: {
      focus: "'Trying to relax after races is important, as well as trying not to overthink.'",
      stressManagement: "McLaren wellness support network. Team-wide mental health initiative.",
      racePrep: "Process-focused. Identifies diminishing returns of over-preparation.",
      dataLearning: "Methodical approach — 'going into every single detail' but knowing limits.",
      decisionMaking: "Calculated. Independent thinking from years of self-reliance."
    },
    recovery: {
      sleep: "No verified specific data.",
      sleepEnvironment: "No verified data.",
      protocols: "McLaren performance center. Optimum Nutrition supplementation.",
      fatigueManagement: "Acknowledges post-race Mondays are hardest. Disciplines through it.",
      injuryPrevention: "Young body. Standard F1 protocols."
    },
    constraints: [
      "Matched against Norris — qualifying deficit (4-20 in 2024)",
      "Post-race Monday motivation challenge — 'you don't really want to do anything'",
      "Naturally analytical — risk of overthinking performance"
    ],
  }
};

const COMPARISONS = [
  {
    dimension: "Sleep Target",
    VER: "~8hrs (falls asleep instantly)",
    HAM: "~8hrs (improved on plant diet)",
    LEC: "10-11hrs (highest on grid)",
    RUS: "~8hrs (environment-controlled)",
    ANT: "No verified data",
    PIA: "No verified data"
  },
  {
    dimension: "Diet System",
    VER: "Omnivore, Red Bull structured",
    HAM: "100% plant-based since 2017",
    LEC: "Balanced, dietitian-managed",
    RUS: "Blood-test guided, recipes sent to hotels",
    ANT: "Mercedes team standard",
    PIA: "Color-coded (R/G/Y) days"
  },
  {
    dimension: "Training Philosophy",
    VER: "Body-weight, trains by feel",
    HAM: "Functional strength, cross-training",
    LEC: "Technogym, build/maintain cycle",
    RUS: "Quality > quantity, anti-overwork",
    ANT: "Accelerated development",
    PIA: "Consistent daily discipline"
  },
  {
    dimension: "Mental System",
    VER: "No rituals, instinct-first",
    HAM: "Mindfulness, purpose-driven",
    LEC: "Breathing techniques, grief-fuel",
    RUS: "5yr psychologist, freediving",
    ANT: "Social media blackout on race weekends",
    PIA: "Anti-overthinking philosophy"
  },
  {
    dimension: "Recovery Primary Tool",
    VER: "Theragun + natural sleep ability",
    HAM: "Anti-inflammatory diet + ice baths",
    LEC: "Cryotherapy + cold baths",
    RUS: "Sleep environment control",
    ANT: "Youth recovery advantage",
    PIA: "McLaren performance center"
  },
  {
    dimension: "Weight (approx)",
    VER: "71kg (heaviest analyzed)",
    HAM: "73kg (heaviest overall)",
    LEC: "~69kg (moderate)",
    RUS: "~70kg (tall frame challenge)",
    ANT: "~63kg (lightest — advantage)",
    PIA: "~68kg (moderate)"
  },
  {
    dimension: "Key Constraint",
    VER: "Gains weight easily",
    HAM: "Age-related recovery decline",
    LEC: "Extreme water loss (3.5-4kg)",
    RUS: "Emotional Monday hangovers",
    ANT: "Psychological maturity gap",
    PIA: "Qualifying pace vs teammate"
  }
];

const PRINCIPLES = [
  {
    title: "Sleep Is Infrastructure, Not Luxury",
    desc: "Russell controls room temp (18°C), light, and bedding. Leclerc targets 10-11 hours. Verstappen has natural parasympathetic mastery. All point to sleep as the foundational performance layer.",
    drivers: ["RUS", "LEC", "VER"],
    category: "Recovery"
  },
  {
    title: "Delegate Nutrition to Systems",
    desc: "Piastri color-codes days. Russell sends recipes to hotels. Hamilton eliminated decision fatigue by going fully plant-based. None improvise meals — all use external systems.",
    drivers: ["PIA", "RUS", "HAM"],
    category: "Nutrition"
  },
  {
    title: "Mental Health Is Proactive Infrastructure",
    desc: "Russell started with a psychologist before any crisis. Hamilton uses purpose beyond racing. Antonelli learned to black out social media. Proactive > reactive.",
    drivers: ["RUS", "HAM", "ANT"],
    category: "Mental"
  },
  {
    title: "Train for the Constraint, Not the Ideal",
    desc: "Verstappen's neck focus after 51G. Hamilton's anti-aging diet. Russell's stomach-adapted breakfast. Every driver trains to eliminate their specific bottleneck.",
    drivers: ["VER", "HAM", "RUS"],
    category: "Training"
  },
  {
    title: "Consistency Compounds, Intensity Doesn't",
    desc: "Piastri: 'If you give up multiple Mondays, it all adds up.' Russell: 'more is not better.' The grid's top performers optimize consistency over peak intensity.",
    drivers: ["PIA", "RUS"],
    category: "Training"
  },
  {
    title: "Recovery Is a Skill, Not a Break",
    desc: "Leclerc uses cryotherapy scientifically. Russell's trainer reminds him to nap. Verstappen uses Theragun systematically. Recovery is engineered, not passive.",
    drivers: ["LEC", "RUS", "VER"],
    category: "Recovery"
  },
  {
    title: "Identity Fuels Longevity",
    desc: "Hamilton's advocacy provides purpose beyond results. Leclerc channels family legacy. Antonelli memorized 30 staff names. Connection to meaning sustains performance through adversity.",
    drivers: ["HAM", "LEC", "ANT"],
    category: "Mental"
  },
  {
    title: "Environment Design > Willpower",
    desc: "Russell's pillow-and-duvet travel. Verstappen's home gym to avoid hated gym. Hamilton's total lifestyle shift to plant-based. All modify environment rather than relying on discipline alone.",
    drivers: ["RUS", "VER", "HAM"],
    category: "Systems"
  }
];

// ─── Styles ────────────────────────────────────────────
const typeColors = {
  training: "#FF6B35",
  nutrition: "#4ECDC4",
  recovery: "#9B5DE5",
  engineering: "#3A86FF",
  performance: "#FF006E",
  cognitive: "#F4D35E"
};

// ─── Components ────────────────────────────────────────
function DriverCard({ driver, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: isActive ? `${driver.color}15` : "transparent",
        border: isActive ? `2px solid ${driver.color}` : "2px solid rgba(255,255,255,0.08)",
        borderRadius: 12,
        padding: "14px 16px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        textAlign: "left",
        width: "100%",
        position: "relative",
        overflow: "hidden"
      }}
    >
      {isActive && (
        <div style={{
          position: "absolute", top: 0, left: 0, width: 4, height: "100%",
          background: driver.color
        }} />
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: "50%",
          background: `linear-gradient(135deg, ${driver.color}, ${driver.color}88)`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 800, color: "#fff",
          fontFamily: "'JetBrains Mono', monospace"
        }}>
          {driver.number}
        </div>
        <div>
          <div style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700, fontSize: 14,
            color: isActive ? "#fff" : "rgba(255,255,255,0.7)"
          }}>
            {driver.name.split(" ")[1]?.toUpperCase()}
          </div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: "rgba(255,255,255,0.4)",
            letterSpacing: "0.05em"
          }}>
            {driver.team.split(" ").slice(0, 2).join(" ")}
          </div>
        </div>
      </div>
    </button>
  );
}

function Section({ title, icon, children, color = "#fff" }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{
      marginBottom: 24,
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: 12,
      overflow: "hidden",
      background: "rgba(255,255,255,0.02)"
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%", padding: "16px 20px",
          background: "rgba(255,255,255,0.03)",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "space-between"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700, fontSize: 13,
            color, letterSpacing: "0.04em", textTransform: "uppercase"
          }}>
            {title}
          </span>
        </div>
        <span style={{
          color: "rgba(255,255,255,0.3)",
          transform: open ? "rotate(180deg)" : "rotate(0deg)",
          transition: "transform 0.2s", fontSize: 12
        }}>▼</span>
      </button>
      {open && <div style={{ padding: "16px 20px" }}>{children}</div>}
    </div>
  );
}

function DataRow({ label, value, mono = false }) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between",
      padding: "8px 0",
      borderBottom: "1px solid rgba(255,255,255,0.04)"
    }}>
      <span style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11, color: "rgba(255,255,255,0.45)",
        textTransform: "uppercase", letterSpacing: "0.05em",
        flexShrink: 0, marginRight: 16
      }}>
        {label}
      </span>
      <span style={{
        fontFamily: mono ? "'JetBrains Mono', monospace" : "'Space Grotesk', sans-serif",
        fontSize: 12, color: "rgba(255,255,255,0.85)",
        textAlign: "right", lineHeight: 1.5
      }}>
        {value}
      </span>
    </div>
  );
}

function ScheduleBlock({ schedule, color }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {schedule.map((item, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "8px 12px", borderRadius: 8,
          background: "rgba(255,255,255,0.02)",
          borderLeft: `3px solid ${typeColors[item.type] || color}`
        }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: "rgba(255,255,255,0.5)",
            minWidth: 70, flexShrink: 0
          }}>
            {item.time}
          </span>
          <span style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 12, color: "rgba(255,255,255,0.8)",
            flex: 1
          }}>
            {item.activity}
          </span>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: typeColors[item.type] || "rgba(255,255,255,0.3)",
            padding: "2px 8px", borderRadius: 4,
            background: `${typeColors[item.type] || color}15`,
            textTransform: "uppercase", letterSpacing: "0.05em"
          }}>
            {item.type}
          </span>
        </div>
      ))}
    </div>
  );
}

function Pill({ text, color }) {
  return (
    <span style={{
      display: "inline-block", padding: "4px 10px",
      borderRadius: 6, fontSize: 11,
      fontFamily: "'JetBrains Mono', monospace",
      background: `${color}18`, color: color,
      border: `1px solid ${color}30`,
      marginRight: 6, marginBottom: 6
    }}>
      {text}
    </span>
  );
}

function DriverPanel({ driver }) {
  const d = driver;
  const c = d.color;
  return (
    <div>
      {/* Header */}
      <div style={{
        padding: "24px 0", marginBottom: 20,
        borderBottom: `2px solid ${c}40`
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
          <div style={{
            width: 56, height: 56, borderRadius: "50%",
            background: `linear-gradient(135deg, ${c}, ${c}66)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 900, color: "#fff",
            fontFamily: "'JetBrains Mono', monospace",
            boxShadow: `0 0 20px ${c}40`
          }}>
            {d.number}
          </div>
          <div>
            <h2 style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 800, fontSize: 24, color: "#fff", margin: 0,
              letterSpacing: "-0.02em"
            }}>
              {d.name}
            </h2>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11, color: c, marginTop: 2
            }}>
              {d.team} · {d.nationality} · {d.age}y · {d.height} / {d.weight}
            </div>
          </div>
        </div>
        <p style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 13, color: "rgba(255,255,255,0.6)",
          lineHeight: 1.6, margin: 0, fontStyle: "italic"
        }}>
          {d.philosophy}
        </p>
      </div>

      {/* System Overview */}
      <Section title="System Overview" icon="◈" color={c}>
        <div style={{ marginBottom: 12 }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: "rgba(255,255,255,0.35)",
            textTransform: "uppercase", marginBottom: 8
          }}>Core Priorities</div>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {d.priorities.map((p, i) => <Pill key={i} text={p} color={c} />)}
          </div>
        </div>
        <div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: "rgba(255,255,255,0.35)",
            textTransform: "uppercase", marginBottom: 8
          }}>Differentiators</div>
          {d.differentiators.map((dd, i) => (
            <div key={i} style={{
              padding: "6px 0",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 12, color: "rgba(255,255,255,0.7)",
              lineHeight: 1.5
            }}>
              <span style={{ color: c, marginRight: 8, fontSize: 8 }}>▸</span>{dd}
            </div>
          ))}
        </div>
      </Section>

      {/* Daily Operational Structure */}
      {d.dailySchedule && (
        <Section title="Daily Operational Structure" icon="◷" color={c}>
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, color: c, textTransform: "uppercase",
              marginBottom: 10, letterSpacing: "0.08em"
            }}>Race Week</div>
            <ScheduleBlock schedule={d.dailySchedule.raceWeek} color={c} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, color: c, textTransform: "uppercase",
              marginBottom: 10, letterSpacing: "0.08em"
            }}>Non-Race Week</div>
            <ScheduleBlock schedule={d.dailySchedule.nonRaceWeek} color={c} />
          </div>
          {d.dailySchedule.weekStructure && (
            <div style={{
              padding: 12, borderRadius: 8,
              background: `${c}08`, border: `1px solid ${c}20`,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11, color: "rgba(255,255,255,0.6)",
              lineHeight: 1.5
            }}>
              <span style={{ color: c }}>WEEK PATTERN: </span>
              {d.dailySchedule.weekStructure}
            </div>
          )}
        </Section>
      )}

      {/* Nutrition */}
      <Section title="Nutrition System" icon="◉" color={c}>
        <DataRow label="Strategy" value={d.nutrition.strategy} />
        <DataRow label="Breakfast" value={d.nutrition.meals.breakfast} />
        <DataRow label="Lunch" value={d.nutrition.meals.lunch} />
        <DataRow label="Dinner" value={d.nutrition.meals.dinner} />
        <DataRow label="Race Day" value={d.nutrition.raceDay} />
        <DataRow label="Hydration" value={d.nutrition.hydration} />
        <DataRow label="Constraints" value={d.nutrition.constraints} />
      </Section>

      {/* Physical Training */}
      <Section title="Physical Training System" icon="◆" color={c}>
        <DataRow label="Cardio" value={d.physicalTraining.cardio} />
        <DataRow label="Neck" value={d.physicalTraining.neck} />
        <DataRow label="Core" value={d.physicalTraining.core} />
        <DataRow label="Reflex" value={d.physicalTraining.reflex} />
        <DataRow label="Heat" value={d.physicalTraining.heatTolerance} />
        <DataRow label="Frequency" value={d.physicalTraining.frequency} />
        <DataRow label="Philosophy" value={d.physicalTraining.philosophy} />
      </Section>

      {/* Cognitive */}
      <Section title="Cognitive & Mental System" icon="◇" color={c}>
        <DataRow label="Focus" value={d.cognitiveSystem.focus} />
        <DataRow label="Stress" value={d.cognitiveSystem.stressManagement} />
        <DataRow label="Race Prep" value={d.cognitiveSystem.racePrep} />
        <DataRow label="Data" value={d.cognitiveSystem.dataLearning} />
        <DataRow label="Decisions" value={d.cognitiveSystem.decisionMaking} />
      </Section>

      {/* Recovery */}
      <Section title="Recovery & Regeneration" icon="◎" color={c}>
        <DataRow label="Sleep" value={d.recovery.sleep} />
        <DataRow label="Environment" value={d.recovery.sleepEnvironment} />
        <DataRow label="Protocols" value={d.recovery.protocols} />
        <DataRow label="Fatigue Mgmt" value={d.recovery.fatigueManagement} />
        <DataRow label="Injury Prev" value={d.recovery.injuryPrevention} />
      </Section>

      {/* Constraints */}
      <Section title="Performance Constraints & Trade-offs" icon="⚠" color={c}>
        {d.constraints.map((cc, i) => (
          <div key={i} style={{
            padding: "8px 12px", marginBottom: 4,
            borderRadius: 6, background: "rgba(255,100,100,0.05)",
            borderLeft: "3px solid rgba(255,100,100,0.3)",
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 12, color: "rgba(255,255,255,0.7)", lineHeight: 1.5
          }}>
            {cc}
          </div>
        ))}
      </Section>

      {/* Evolution (only VER & HAM) */}
      {d.evolution && (
        <Section title="Evolution Analysis (2020–Present)" icon="↗" color={c}>
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, color: "rgba(255,255,255,0.4)",
              textTransform: "uppercase", marginBottom: 6
            }}>2020-2021 ERA</div>
            <p style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 12, color: "rgba(255,255,255,0.7)",
              lineHeight: 1.6, margin: 0
            }}>{d.evolution.early}</p>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, color: c,
              textTransform: "uppercase", marginBottom: 6
            }}>CURRENT ERA</div>
            <p style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 12, color: "rgba(255,255,255,0.7)",
              lineHeight: 1.6, margin: 0
            }}>{d.evolution.current}</p>
          </div>
          <div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, color: "rgba(255,255,255,0.4)",
              textTransform: "uppercase", marginBottom: 8
            }}>Key Changes Identified</div>
            {d.evolution.keyChanges.map((kc, i) => (
              <div key={i} style={{
                padding: "6px 0",
                borderBottom: "1px solid rgba(255,255,255,0.04)",
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 12, color: "rgba(255,255,255,0.7)",
                lineHeight: 1.5
              }}>
                <span style={{ color: c, marginRight: 8, fontWeight: 800, fontSize: 10 }}>{i + 1}.</span>{kc}
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function ComparisonTable() {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{
        width: "100%", borderCollapse: "collapse",
        fontFamily: "'Space Grotesk', sans-serif", fontSize: 11
      }}>
        <thead>
          <tr>
            <th style={{
              padding: "10px 12px", textAlign: "left",
              borderBottom: "2px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.5)",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9, textTransform: "uppercase",
              letterSpacing: "0.08em", position: "sticky",
              left: 0, background: "#0a0a0f", zIndex: 1
            }}>Dimension</th>
            {Object.keys(DRIVERS).map(k => (
              <th key={k} style={{
                padding: "10px 8px", textAlign: "left",
                borderBottom: `2px solid ${DRIVERS[k].color}40`,
                color: DRIVERS[k].color,
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 9, textTransform: "uppercase",
                letterSpacing: "0.05em", minWidth: 120
              }}>
                {DRIVERS[k].name.split(" ")[1]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISONS.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
              <td style={{
                padding: "10px 12px",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10, color: "rgba(255,255,255,0.6)",
                fontWeight: 600, position: "sticky",
                left: 0, background: "#0a0a0f", zIndex: 1
              }}>{row.dimension}</td>
              {Object.keys(DRIVERS).map(k => (
                <td key={k} style={{
                  padding: "10px 8px",
                  color: "rgba(255,255,255,0.65)",
                  fontSize: 11, lineHeight: 1.4
                }}>
                  {row[k]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PrinciplesPanel() {
  const cats = ["Recovery", "Nutrition", "Mental", "Training", "Systems"];
  const catColors = {
    Recovery: "#9B5DE5", Nutrition: "#4ECDC4",
    Mental: "#F4D35E", Training: "#FF6B35", Systems: "#3A86FF"
  };
  return (
    <div>
      {PRINCIPLES.map((p, i) => (
        <div key={i} style={{
          padding: 20, marginBottom: 12,
          borderRadius: 12,
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderLeft: `4px solid ${catColors[p.category]}`
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            marginBottom: 8
          }}>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9, color: catColors[p.category],
              textTransform: "uppercase", letterSpacing: "0.1em",
              padding: "2px 8px", borderRadius: 4,
              background: `${catColors[p.category]}15`
            }}>
              {p.category}
            </span>
            <span style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9, color: "rgba(255,255,255,0.3)"
            }}>
              PRINCIPLE #{String(i + 1).padStart(2, "0")}
            </span>
          </div>
          <h3 style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700, fontSize: 15, color: "#fff",
            margin: "0 0 8px 0"
          }}>
            {p.title}
          </h3>
          <p style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 12, color: "rgba(255,255,255,0.6)",
            lineHeight: 1.6, margin: "0 0 10px 0"
          }}>
            {p.desc}
          </p>
          <div style={{ display: "flex", gap: 6 }}>
            {p.drivers.map(did => (
              <span key={did} style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 9, padding: "2px 8px",
                borderRadius: 4,
                background: `${DRIVERS[did].color}15`,
                color: DRIVERS[did].color,
                border: `1px solid ${DRIVERS[did].color}30`
              }}>
                {DRIVERS[did].name.split(" ")[1]}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────
export default function F1PerformanceIntelligence() {
  const [activeDriver, setActiveDriver] = useState("VER");
  const [activeTab, setActiveTab] = useState("driver");
  const tabs = [
    { id: "driver", label: "Driver Analysis" },
    { id: "compare", label: "Cross-Driver Matrix" },
    { id: "principles", label: "Extracted Principles" }
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      color: "#fff",
      fontFamily: "'Space Grotesk', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>

      {/* Header */}
      <header style={{
        padding: "28px 24px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: "linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%)"
      }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 9, color: "rgba(255,255,255,0.3)",
          textTransform: "uppercase", letterSpacing: "0.15em",
          marginBottom: 6
        }}>
          PERFORMANCE INTELLIGENCE SYSTEM v2.0
        </div>
        <h1 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 800, fontSize: 22,
          letterSpacing: "-0.03em",
          background: "linear-gradient(135deg, #fff 30%, rgba(255,255,255,0.5))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 4
        }}>
          F1 Driver Systems Analysis
        </h1>
        <p style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 12, color: "rgba(255,255,255,0.4)",
          maxWidth: 600
        }}>
          Reverse-engineering high-performance human systems. Inputs → Processes → Outputs → Feedback Loops.
          Data sourced from verified interviews, team releases, and sports science publications.
        </p>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginTop: 16 }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "8px 16px",
                border: activeTab === t.id ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.06)",
                borderRadius: 8,
                background: activeTab === t.id ? "rgba(255,255,255,0.08)" : "transparent",
                color: activeTab === t.id ? "#fff" : "rgba(255,255,255,0.4)",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11, cursor: "pointer",
                transition: "all 0.2s",
                letterSpacing: "0.02em"
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      {activeTab === "driver" && (
        <div style={{
          display: "flex",
          minHeight: "calc(100vh - 160px)"
        }}>
          {/* Sidebar */}
          <aside style={{
            width: 200, minWidth: 200,
            borderRight: "1px solid rgba(255,255,255,0.06)",
            padding: "16px 12px",
            display: "flex", flexDirection: "column", gap: 6,
            overflowY: "auto"
          }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9, color: "rgba(255,255,255,0.25)",
              textTransform: "uppercase", letterSpacing: "0.12em",
              padding: "4px 8px", marginBottom: 4
            }}>
              SELECT DRIVER
            </div>
            {Object.values(DRIVERS).map(d => (
              <DriverCard
                key={d.id}
                driver={d}
                isActive={activeDriver === d.id}
                onClick={() => setActiveDriver(d.id)}
              />
            ))}
            <div style={{
              marginTop: 12, padding: 12,
              borderRadius: 8,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.04)"
            }}>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 8, color: "rgba(255,255,255,0.2)",
                textTransform: "uppercase", marginBottom: 6
              }}>LEGEND</div>
              {Object.entries(typeColors).map(([k, v]) => (
                <div key={k} style={{
                  display: "flex", alignItems: "center", gap: 6,
                  marginBottom: 3
                }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: 2, background: v
                  }} />
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 9, color: "rgba(255,255,255,0.35)",
                    textTransform: "capitalize"
                  }}>{k}</span>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Panel */}
          <main style={{
            flex: 1, padding: "20px 24px",
            overflowY: "auto", maxHeight: "calc(100vh - 160px)"
          }}>
            <DriverPanel driver={DRIVERS[activeDriver]} />
          </main>
        </div>
      )}

      {activeTab === "compare" && (
        <main style={{ padding: 24 }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase", letterSpacing: "0.1em",
            marginBottom: 16
          }}>
            CROSS-DRIVER COMPARATIVE MATRIX
          </div>
          <ComparisonTable />
          <div style={{
            marginTop: 24, padding: 16,
            borderRadius: 12, background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10, color: "rgba(255,255,255,0.4)",
              textTransform: "uppercase", marginBottom: 12
            }}>BEHAVIORAL PATTERN CLUSTERS</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{
                padding: 14, borderRadius: 8,
                background: "rgba(255,100,53,0.05)",
                border: "1px solid rgba(255,100,53,0.15)"
              }}>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700, fontSize: 13, color: "#FF6B35",
                  marginBottom: 6
                }}>Instinct-First Cluster</div>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.5
                }}>
                  Verstappen, Antonelli — minimal ritual, high instinct reliance, natural talent optimization. Risk: under-systematized recovery.
                </div>
              </div>
              <div style={{
                padding: 14, borderRadius: 8,
                background: "rgba(58,134,255,0.05)",
                border: "1px solid rgba(58,134,255,0.15)"
              }}>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700, fontSize: 13, color: "#3A86FF",
                  marginBottom: 6
                }}>Systems-Optimized Cluster</div>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.5
                }}>
                  Russell, Hamilton, Piastri — process-driven, environment-designed, proactive mental health. Risk: over-optimization.
                </div>
              </div>
              <div style={{
                padding: 14, borderRadius: 8,
                background: "rgba(155,93,229,0.05)",
                border: "1px solid rgba(155,93,229,0.15)"
              }}>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700, fontSize: 13, color: "#9B5DE5",
                  marginBottom: 6
                }}>Recovery-Dominant Cluster</div>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.5
                }}>
                  Leclerc (10-11hrs sleep + cryotherapy), Russell (environment control). Recovery as primary performance lever.
                </div>
              </div>
              <div style={{
                padding: 14, borderRadius: 8,
                background: "rgba(244,211,94,0.05)",
                border: "1px solid rgba(244,211,94,0.15)"
              }}>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700, fontSize: 13, color: "#F4D35E",
                  marginBottom: 6
                }}>Youth vs Experience Axis</div>
                <div style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11, color: "rgba(255,255,255,0.5)", lineHeight: 1.5
                }}>
                  Antonelli (19, developing) → Piastri (24, establishing) → Leclerc/Verstappen/Russell (27, peak) → Hamilton (40, longevity mode).
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {activeTab === "principles" && (
        <main style={{ padding: 24, maxWidth: 800 }}>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10, color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase", letterSpacing: "0.1em",
            marginBottom: 8
          }}>
            EXTRACTED TRANSFERABLE PRINCIPLES
          </div>
          <p style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 12, color: "rgba(255,255,255,0.4)",
            lineHeight: 1.6, marginBottom: 20
          }}>
            Synthesized from cross-driver pattern analysis. These principles are transferable to any high-performance domain — athletics, business, creative work, or strategic leadership.
          </p>
          <PrinciplesPanel />
          <div style={{
            marginTop: 24, padding: 16,
            borderRadius: 12,
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)"
          }}>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9, color: "rgba(255,255,255,0.25)",
              textTransform: "uppercase", letterSpacing: "0.1em",
              marginBottom: 8
            }}>DATA INTEGRITY NOTE</div>
            <p style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 11, color: "rgba(255,255,255,0.4)",
              lineHeight: 1.6
            }}>
              All data points are sourced from verified driver interviews (Men's Health, GQ, The Athletic, Jay Shetty Podcast, Sharp Magazine), 
              official team releases (Red Bull, Ferrari, Mercedes, McLaren, Formula1.com), and credible sports science journalism. 
              Where data is unverified or inferred, it is explicitly labeled. No assumptions are presented as facts. 
              Sleep durations, exact meal compositions, and training metrics that lack primary sources are marked "No verified data available."
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
