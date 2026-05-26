// cases.js - Procedural Mystery Case Generator
// Generates unique crime scenarios, suspects, clues, and dialogue trees.

const CASE_THEMES = [
  {
    type: "Theft",
    crimeName: "The Theft of the Golden Scarab",
    location: "The Grand Library of Ravenwood Manor",
    victim: "Lord Harrison Ravenwood",
    stolenItem: "Golden Scarab of Ramses II",
    crimeDesc: "The display case in the library was smashed between 10:00 PM and 10:30 PM. The priceless Golden Scarab is missing. A rainstorm outside left footprints in the hallways, and the mansion's main power grid was briefly shut down.",
    evidenceTypes: [
      {
        name: "Broken Grandfather Clock",
        detail: "The clock inside the library was knocked over during a struggle, its hands frozen at exactly 10:15 PM.",
        contradictionType: "timeline"
      },
      {
        name: "Muddy Footprint",
        detail: "A clear shoe impression left in the hallway outside the library. It is size 9 and shows traces of red garden clay.",
        contradictionType: "physical"
      },
      {
        name: "Shred of Green Tweed",
        detail: "A small piece of rough green tweed wool fabric snagged on the sharp edge of the shattered display glass.",
        contradictionType: "material"
      }
    ]
  },
  {
    type: "Murder",
    crimeName: "The Poisoning of Dr. Sterling",
    location: "The Private Laboratory at Sterling Pharma",
    victim: "Dr. Alistair Sterling",
    stolenItem: "Quantum Mutagen Formula",
    crimeDesc: "Dr. Sterling was found slumped over his desk at 11:30 PM, poisoned by cyanide slipped into his tea. The digital safe containing his research was accessed. Logs show someone entered using a keycard at 11:00 PM.",
    evidenceTypes: [
      {
        name: "Cyanide Vial",
        detail: "A small brown chemical bottle found in the laboratory waste bin, with traces of a lavender scent.",
        contradictionType: "material"
      },
      {
        name: "Access Log Sheet",
        detail: "A printed sheet showing that Keycard #4 (belonging to the lab assistant) was swiped at 11:00 PM, though the assistant claims they lost it hours ago.",
        contradictionType: "timeline"
      },
      {
        name: "Victim's Final Memo",
        detail: "A half-written journal entry on the desk reads: 'My guest arrived at 11:00 PM. They smell strongly of mint tobacco...'",
        contradictionType: "physical"
      }
    ]
  },
  {
    type: "Sabotage",
    crimeName: "The Sabotage of the Solar Engine",
    location: "The Control Deck of the Helios Array",
    victim: "Director Celeste Vance",
    stolenItem: "Prototype Solar Core",
    crimeDesc: "The solar array's cooling lines were severed at approximately 8:45 PM, causing a core meltdown threat. A security override terminal was breached. The cooling valves were closed manually, requiring heavy mechanical tools.",
    evidenceTypes: [
      {
        name: "Grease-Stained Rag",
        detail: "A cleaning cloth found near the severed coolant pipe, stained with high-grade synthetic grease and smelling of cheap cherry cologne.",
        contradictionType: "material"
      },
      {
        name: "Security Console Log",
        detail: "The terminal recorded an access login at 8:40 PM. The user entered 'OVERRIDE_VANCE', a master code known only to senior engineers.",
        contradictionType: "timeline"
      },
      {
        name: "Dropped Pocket Watch",
        detail: "An old silver pocket watch found wedged behind the coolant cylinder, with the initials 'J.M.' engraved on the back.",
        contradictionType: "physical"
      }
    ]
  }
];

const SUSPECT_POOL = [
  {
    name: "Julian Mercer",
    occupation: "The Antiquarian",
    trait: "Nervous and overly defensive. Constantly adjusts his spectacles and fidgets with his cuffs.",
    shoes: 9,
    scent: "mint tobacco",
    fabric: "green tweed",
    colorPref: "green",
    initialGreeting: "Me? Involved in this madness? I am a simple scholar, detective! I came here only to inspect the manuscripts. Please, make this quick.",
    motiveTemplate: "They were in severe debt due to failed artifact acquisitions and desperately needed the money/formula."
  },
  {
    name: "Eleanor Vance",
    occupation: "The Botanist",
    trait: "Cool, composed, and slightly condescending. She speaks slowly, measuring every word.",
    shoes: 7,
    scent: "lavender",
    fabric: "purple silk",
    colorPref: "purple",
    initialGreeting: "Good evening, Detective. A tragic occurrence, indeed. I assure you my interests lie strictly in scientific advancement, not petty crimes. Ask what you must.",
    motiveTemplate: "The victim had stolen credit for her research and was planning to sell it/dismiss her from the project."
  },
  {
    name: "Captain Reginald Thorne",
    occupation: "The Security Chief",
    trait: "Gruff, practical, and suspicious of civilian authorities. Stands stiffly with crossed arms.",
    shoes: 11,
    scent: "cherry cologne",
    fabric: "blue wool",
    colorPref: "blue",
    initialGreeting: "Detective, my job was to protect this place, and I failed. That doesn't mean you can point fingers at me. Let's get to the bottom of this.",
    motiveTemplate: "He was blackmailed by an external syndicate to look the other way, or face ruin."
  },
  {
    name: "Diana Sterling",
    occupation: "The Estranged Niece",
    trait: "Dramatic, emotional, and wearing expensive but slightly worn jewelry. Speaks with a theatrical flair.",
    shoes: 8,
    scent: "lavender",
    fabric: "red satin",
    colorPref: "red",
    initialGreeting: "Oh, it is simply too dreadful! Uncle Alistair was... difficult, yes, but this? Who could have done such a monstrous thing? I am far too shaken for this.",
    motiveTemplate: "She was cut out of the victim's will recently, unless the victim died before signing the new draft."
  },
  {
    name: "Dr. Marcus Chen",
    occupation: "The Research Partner",
    trait: "Logical, analytical, and seemingly detached. Speaks with clinical precision.",
    shoes: 10,
    scent: "mint tobacco",
    fabric: "grey cashmere",
    colorPref: "grey",
    initialGreeting: "The statistics of this crime are intriguing, detective. Let us proceed systematically. I have nothing to hide, and my time is valuable.",
    motiveTemplate: "He wanted sole credit for their joint invention and was secretly negotiating a buyout with competitors."
  }
];

// Helper to get random item from array
function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Helper to shuffle array
function shuffle(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function generateCase() {
  // 1. Select a case theme
  const theme = getRandom(CASE_THEMES);
  
  // 2. Select a type of evidence/contradiction
  const evidenceData = getRandom(theme.evidenceTypes);
  
  // 3. Select 3 suspects from the pool
  const suspectsPool = shuffle(SUSPECT_POOL).slice(0, 3);
  
  // 4. Assign guilt
  const guiltyIndex = Math.floor(Math.random() * 3);
  const guiltySuspect = suspectsPool[guiltyIndex];
  
  // Assign isGuilty attribute
  suspectsPool.forEach((s, idx) => {
    s.isGuilty = (idx === guiltyIndex);
    s.id = `suspect_${idx}`;
  });
  
  // Construct the evidence detail based on the selected suspects
  let evidenceName = evidenceData.name;
  let evidenceDescription = evidenceData.detail;
  let caseSolution = "";
  
  // Set up specific contradictions based on the chosen contradiction type
  if (evidenceData.contradictionType === "timeline") {
    // Timeline discrepancy
    // Evidence specifies a time (e.g. 10:15 PM or 11:00 PM or 8:40 PM)
    let crimeTime = "";
    let wrongTime = "";
    if (theme.type === "Theft") {
      crimeTime = "10:15 PM";
      wrongTime = "9:30 PM";
    } else if (theme.type === "Murder") {
      crimeTime = "11:00 PM";
      wrongTime = "11:45 PM";
    } else {
      crimeTime = "8:40 PM";
      wrongTime = "9:30 PM";
    }
    
    // Set statements
    suspectsPool.forEach(s => {
      if (s.isGuilty) {
        s.alibi = `I retired to my private quarters early and was fast asleep by ${crimeTime}. I didn't see or hear a thing. I did not leave my room.`;
        s.clues = {
          whereabouts: `I was asleep in my room by ${crimeTime}. No one saw me, but I value my sleep.`,
          relationship: `We had a professional relationship. Nothing more. I respect their work.`,
          evidence: `The ${evidenceName}? I know nothing about it. As I said, I was asleep when it happened. I didn't hear a peep from that direction.`,
          others: `I suspect the others are plotting to frame me. Watch them closely.`
        };
      } else {
        s.alibi = `I was reading in the main hall at that time. I actually saw the hallway clock when it occurred, and I noticed someone walking toward the crime scene.`;
        s.clues = {
          whereabouts: `I was in the main hall. In fact, I saw ${guiltySuspect.name} walking quickly down the corridor toward the ${theme.location} around ${crimeTime}. They looked very hurried.`,
          relationship: `We were colleagues. I had no reason to wish them harm.`,
          evidence: `The ${evidenceName} seems highly relevant. It clearly shows the event occurred around ${crimeTime}.`,
          others: `I saw ${guiltySuspect.name} moving suspiciously near the ${theme.location} at the exact time the incident occurred.`
        };
      }
    });

    // Make innocent witness alibis collaborate
    const innocents = suspectsPool.filter(s => !s.isGuilty);
    innocents[0].clues.whereabouts = `I was in the parlor. ${innocents[1].name} was there with me, we were playing chess. You can ask them to verify.`;
    innocents[1].clues.whereabouts = `Indeed, I was playing chess in the parlor with ${innocents[0].name}. We started around 9:30 and didn't finish until 11:00.`;
    
    // Add additional clue about seeing the culprit
    innocents[0].clues.others = `I stepped out of the chess game for a moment at ${crimeTime} to get water, and I saw ${guiltySuspect.name} whispering to someone near the crime scene corridor. They definitely weren't asleep!`;

    caseSolution = `The culprit, ${guiltySuspect.name}, claimed they were fast asleep in their quarters by ${crimeTime}. However, ${innocents[0].name} testified that they saw ${guiltySuspect.name} near the corridor of the ${theme.location} at that exact time. This directly contradicts ${guiltySuspect.name}'s alibi, revealing them as the liar.`;

  } else if (evidenceData.contradictionType === "physical") {
    // Physical evidence contradiction (e.g. shoe size, initials, specific scent)
    if (theme.type === "Theft") {
      // Footprint
      evidenceDescription = `A clear shoe impression left in the wet clay outside the library window. Forensic assessment determines it is a size ${guiltySuspect.shoes} shoe.`;
      
      suspectsPool.forEach(s => {
        if (s.isGuilty) {
          s.alibi = `I was cataloging items in the display cabinet all evening. My shoes are size 11, so that footprint couldn't possibly be mine.`; // Lie
          s.clues = {
            whereabouts: `I was alone in the catalog room. No one was there to see me.`,
            relationship: `Our relations were cordial. They paid me well.`,
            evidence: `A size ${guiltySuspect.shoes} footprint? That is tiny/large. I wear size 11, so it is impossible.`,
            others: `I suggest you look at the others. Some of them have been whispering behind my back.`
          };
        } else {
          s.alibi = `I was resting in my chambers. I wear size ${s.shoes} shoes, but I didn't go near the muddy path outside.`;
          s.clues = {
            whereabouts: `I was in my guest room. I was writing letters.`,
            relationship: `We were friends, but we had our disagreements.`,
            evidence: `The size ${guiltySuspect.shoes} footprint? Interesting. I happen to know that ${guiltySuspect.name} wears size ${guiltySuspect.shoes} shoes. They bought a pair of Italian leather Oxfords in that size just last week.`,
            others: `I don't like pointing fingers, but ${guiltySuspect.name} was outside near the gardens earlier in the evening.`
          };
        }
      });
      
      const innocents = suspectsPool.filter(s => !s.isGuilty);
      caseSolution = `The footprint found at the crime scene was size ${guiltySuspect.shoes}. ${guiltySuspect.name} claimed they wear size 11 shoes to deflect suspicion, but ${innocents[0].name} pointed out that ${guiltySuspect.name} actually wears size ${guiltySuspect.shoes} and recently bought leather Oxfords in that exact size.`;

    } else if (theme.type === "Murder") {
      // Scent (Mint tobacco / lavender / cherry cologne)
      evidenceDescription = `A linen pocket square dropped by the victim's desk, saturated with the distinct scent of ${guiltySuspect.scent}.`;
      
      suspectsPool.forEach(s => {
        if (s.isGuilty) {
          s.alibi = `I was in my workshop all night. I don't smoke or wear heavy scents. Scented handkerchiefs are incredibly tacky.`; // Lie
          s.clues = {
            whereabouts: `I was working late on some blueprints. Alone, as usual.`,
            relationship: `We were partners, but they were taking too much credit.`,
            evidence: `The smell of ${guiltySuspect.scent}? Ugh, I can't stand it. I never use anything scented. It must belong to someone else.`,
            others: `I think the Botanist was plotting something. She always has chemicals on her.`
          };
        } else {
          s.alibi = `I was strolling in the conservatory. I have no reason to hide my habits.`;
          s.clues = {
            whereabouts: `I was in the conservatory smelling the winter roses.`,
            relationship: `We had a stable working arrangement.`,
            evidence: `A handkerchief smelling of ${guiltySuspect.scent}? That's extremely specific. I specifically remember ${guiltySuspect.name} using a bottle of ${guiltySuspect.scent} perfume/tobacco earlier today. The scent was overpowering.`,
            others: `I noticed ${guiltySuspect.name} was acting very nervous and kept dabbing their forehead with a handkerchief that had that exact scent.`
          };
        }
      });

      const innocents = suspectsPool.filter(s => !s.isGuilty);
      caseSolution = `The dropped handkerchief smelled of ${guiltySuspect.scent}. The culprit, ${guiltySuspect.name}, denied using any scented items, but ${innocents[0].name} testified that ${guiltySuspect.name} was using a bottle of ${guiltySuspect.scent} perfume/tobacco earlier that day, revealing their lie.`;

    } else {
      // Pocket watch initials
      // Initials of guilty suspect (e.g. J.M. for Julian Mercer)
      const initials = guiltySuspect.name.split(" ").map(w => w[0]).join(".");
      evidenceDescription = `A fine silver pocket watch found wedged behind the coolant cylinder, with the initials '${initials}' engraved on the back. It stopped working during the incident.`;
      
      suspectsPool.forEach(s => {
        if (s.isGuilty) {
          s.alibi = `I was in the observation dome. I don't own a silver pocket watch. Mine is made of brass and is currently in my room.`; // Lie
          s.clues = {
            whereabouts: `I was looking at the stars in the observation dome.`,
            relationship: `We worked together, but we had our differences.`,
            evidence: `The silver watch with '${initials}'? A total coincidence. I don't own such a watch. I lost my brass watch last week, but I've never owned a silver one.`,
            others: `I think the security chief is trying to set me up. He has access to all lockers.`
          };
        } else {
          s.alibi = `I was monitoring the dynamos.`;
          s.clues = {
            whereabouts: `I was at my station on the lower decks.`,
            relationship: `I respected them.`,
            evidence: `That silver pocket watch with '${initials}'? That belongs to ${guiltySuspect.name}. I saw them checking the time on it just before dinner. They were bragging about how it was a family heirloom.`,
            others: `I saw ${guiltySuspect.name} looking very anxious near the cooling lines earlier.`
          };
        }
      });

      const innocents = suspectsPool.filter(s => !s.isGuilty);
      caseSolution = `The pocket watch engraved with '${initials}' was found at the crime scene. ${guiltySuspect.name} claimed they never owned a silver pocket watch, but ${innocents[0].name} confirmed they saw ${guiltySuspect.name} checking that exact heirloom watch right before dinner.`;
    }

  } else {
    // Material contradiction (e.g., green tweed / purple silk / blue wool fabric)
    evidenceDescription = `A thread of ${guiltySuspect.fabric} fabric snagged on the sharp edge of the broken lock.`;
    
    suspectsPool.forEach(s => {
      if (s.isGuilty) {
        s.alibi = `I was playing billiards alone. I didn't go near the vault. Besides, I'm wearing blue wool today, not ${guiltySuspect.fabric}.`; // Lie
        s.clues = {
          whereabouts: `I was at the billiards table. Alone.`,
          relationship: `We were competitors. Business is business.`,
          evidence: `A thread of ${guiltySuspect.fabric}? I don't even own clothes made of that fabric. I only wear wool and cotton.`,
          others: `The niece was crying earlier. She seemed very dramatic. Check her clothes.`
        };
      } else {
        s.alibi = `I was dining in the parlor.`;
        s.clues = {
          whereabouts: `I was having dinner.`,
          relationship: `We were close friends.`,
          evidence: `A thread of ${guiltySuspect.fabric}? Wait, ${guiltySuspect.name} was wearing a jacket made of ${guiltySuspect.fabric} when they arrived! I complimented them on it. But now they are wearing something else. They must have changed clothes during the storm.`,
          others: `${guiltySuspect.name} seemed to change their clothes halfway through the evening, claiming they spilled wine. Very suspicious.`
        };
      }
    });

    const innocents = suspectsPool.filter(s => !s.isGuilty);
    caseSolution = `A thread of ${guiltySuspect.fabric} was caught in the broken lock. ${guiltySuspect.name} claimed they don't own any clothing made of ${guiltySuspect.fabric}, but ${innocents[0].name} pointed out that ${guiltySuspect.name} was wearing a ${guiltySuspect.fabric} jacket when they arrived and mysteriously changed clothes later, claiming a wine spill.`;
  }

  // 5. Build Suspect Dossier details & Interrogation questions
  const suspects = suspectsPool.map(s => {
    return {
      id: s.id,
      name: s.name,
      occupation: s.occupation,
      trait: s.trait,
      isGuilty: s.isGuilty,
      initialGreeting: s.initialGreeting,
      motive: s.motiveTemplate.replace("They", s.name),
      // Interrogation questions mapping
      questions: {
        whereabouts: {
          q: "Where were you at the time of the incident?",
          a: s.clues.whereabouts
        },
        relationship: {
          q: "What was your relationship with the victim?",
          a: s.clues.relationship
        },
        evidence: {
          q: `What can you tell me about the ${evidenceName}?`,
          a: s.clues.evidence
        },
        others: {
          q: "Do you have any suspicions about the others?",
          a: s.clues.others
        }
      }
    };
  });

  return {
    crimeName: theme.crimeName,
    location: theme.location,
    victim: theme.victim,
    stolenItem: theme.stolenItem,
    description: theme.crimeDesc,
    evidence: {
      name: evidenceName,
      description: evidenceDescription
    },
    suspects: suspects,
    solution: caseSolution,
    guiltyId: guiltySuspect.id
  };
}

// Export for browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { generateCase };
} else {
  window.generateCase = generateCase;
}
