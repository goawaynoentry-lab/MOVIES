// Film shelf for the cinema site.
// Facts (title, year, director, country, language, runtime, genre) are short factual metadata.
// Notes and poster art are authored for this project; no real film posters are used or hotlinked.
// No ratings, awards, or revenue figures are stored here — none were verified.

window.FILMS = [
  {
    slug: "seven-samurai",
    title: "Seven Samurai",
    year: 1954,
    director: "Akira Kurosawa",
    country: "Japan",
    language: "Japanese",
    runtime: 207,
    genres: ["Action", "Adventure", "Drama"],
    moods: ["epic", "kinetic"],
    note:
      "A poor village hires seven wandering swordsmen to defend it from bandits. Kurosawa spends the first hour letting you live in the village before the rain, mud, and chaos arrive — the template almost every ensemble action film still borrows from.",
    art: { deep: "#10130f", accent: "#cfd3c4", glow: "#e8a33d", motif: "rain" }
  },
  {
    slug: "2001-a-space-odyssey",
    title: "2001: A Space Odyssey",
    year: 1968,
    director: "Stanley Kubrick",
    country: "UK / USA",
    language: "English",
    runtime: 149,
    genres: ["Sci-Fi", "Adventure"],
    moods: ["cosmic", "dreamlike"],
    note:
      "From bone to spacecraft to something past comprehension, told almost without dialogue. Kubrick builds awe out of patience, symmetry, and silence — then hands the last twenty minutes over to you to interpret.",
    art: { deep: "#05070d", accent: "#e9e4d8", glow: "#d94f3d", motif: "monolith" }
  },
  {
    slug: "in-the-mood-for-love",
    title: "In the Mood for Love",
    year: 2000,
    director: "Wong Kar-wai",
    country: "Hong Kong",
    language: "Cantonese / Shanghainese",
    runtime: 98,
    genres: ["Romance", "Drama"],
    moods: ["romantic", "melancholy"],
    note:
      "Two neighbours in 1960s Hong Kong discover their spouses are having an affair, and circle each other without ever quite landing. Wong Kar-wai films longing as texture — corridors, cigarette smoke, rain, and a score that never resolves.",
    art: { deep: "#24100f", accent: "#b8322c", glow: "#d9a441", motif: "doorway" }
  },
  {
    slug: "parasite",
    title: "Parasite",
    year: 2019,
    director: "Bong Joon-ho",
    country: "South Korea",
    language: "Korean",
    runtime: 132,
    genres: ["Thriller", "Drama", "Comedy"],
    moods: ["tense", "playful"],
    note:
      "A struggling family talks its way into the household of a wealthy one, one job at a time. Bong's control is total: the film keeps reclassifying itself, from comedy to heist to something much colder, and the house was designed to carry the whole argument.",
    art: { deep: "#0e1310", accent: "#7fa05b", glow: "#d9b26a", motif: "stairs" }
  },
  {
    slug: "spirited-away",
    title: "Spirited Away",
    year: 2001,
    director: "Hayao Miyazaki",
    country: "Japan",
    language: "Japanese",
    runtime: 125,
    genres: ["Animation", "Fantasy", "Adventure"],
    moods: ["wondrous", "warm"],
    note:
      "A frightened girl is stranded in a world of spirits and must work in a bathhouse to free her parents. Miyazaki never explains more than he has to, and the film is braver for it — loneliness, greed, and kindness all rendered with the same patience.",
    art: { deep: "#1b1016", accent: "#e0533f", glow: "#f0c04a", motif: "lanterns" }
  },
  {
    slug: "the-godfather",
    title: "The Godfather",
    year: 1972,
    director: "Francis Ford Coppola",
    country: "USA",
    language: "English",
    runtime: 175,
    genres: ["Crime", "Drama"],
    moods: ["epic", "tense"],
    note:
      "A family business passes from a father to the son least equipped to refuse it. Coppola shoots power as light: rooms go dark at the edges, and every warm meal has a threat sitting just outside the frame.",
    art: { deep: "#0b0805", accent: "#c9a24a", glow: "#7a5a2e", motif: "doorlight" }
  },
  {
    slug: "blade-runner",
    title: "Blade Runner",
    year: 1982,
    director: "Ridley Scott",
    country: "USA",
    language: "English",
    runtime: 117,
    genres: ["Sci-Fi", "Mystery"],
    moods: ["melancholy", "dreamlike"],
    note:
      "A cop who retires runaway androids keeps finding the line between them and himself harder to hold. The plot is a detective story; the film is really about memory and how little of it can be trusted, drowned in rain and neon.",
    art: { deep: "#060d13", accent: "#2fb6c9", glow: "#e0479a", motif: "neon" }
  },
  {
    slug: "city-of-god",
    title: "City of God",
    year: 2002,
    director: "Fernando Meirelles",
    country: "Brazil",
    language: "Portuguese",
    runtime: 130,
    genres: ["Crime", "Drama"],
    moods: ["kinetic", "harrowing"],
    note:
      "Two boys grow up in the same Rio housing estate and take opposite roads: one to a camera, one to a gun. Meirelles tells twenty years out of order, at a pace that mirrors how fast a place can turn dangerous.",
    art: { deep: "#1c1108", accent: "#e08a2e", glow: "#6fa5c7", motif: "rooftops" }
  },
  {
    slug: "the-grand-budapest-hotel",
    title: "The Grand Budapest Hotel",
    year: 2014,
    director: "Wes Anderson",
    country: "USA / Germany",
    language: "English",
    runtime: 99,
    genres: ["Comedy", "Drama"],
    moods: ["playful", "warm"],
    note:
      "A fussy concierge and his lobby boy race across a Europe on the edge of collapse, framed like a gingerbread confection with a war at the door. Anderson's symmetry is the joke and then, quietly, the grief.",
    art: { deep: "#7d3550", accent: "#f0b8c4", glow: "#2e8f8a", motif: "facade" }
  },
  {
    slug: "come-and-see",
    title: "Come and See",
    year: 1985,
    director: "Elem Klimov",
    country: "Soviet Union",
    language: "Russian",
    runtime: 142,
    genres: ["War", "Drama"],
    moods: ["harrowing", "quiet"],
    note:
      "A boy joins the partisans in occupied Belarus in 1943 and walks straight into atrocities. Klimov films it almost as a nightmare documentary, and the war's cost is written on one actor's face as he visibly ages.",
    art: { deep: "#14150f", accent: "#c3bda6", glow: "#c85a2a", motif: "forest" }
  },
  {
    slug: "alien",
    title: "Alien",
    year: 1979,
    director: "Ridley Scott",
    country: "UK / USA",
    language: "English",
    runtime: 117,
    genres: ["Horror", "Sci-Fi"],
    moods: ["tense", "harrowing"],
    note:
      "A tug crew answers a signal and brings something aboard. Scott builds dread out of ordinary industrial detail — steam, chains, dripping corridors — so the ship feels like a workplace right up until it doesn't.",
    art: { deep: "#05070a", accent: "#7fae7a", glow: "#cfd6cf", motif: "egg" }
  },
  {
    slug: "tokyo-story",
    title: "Tokyo Story",
    year: 1953,
    director: "Yasujiro Ozu",
    country: "Japan",
    language: "Japanese",
    runtime: 136,
    genres: ["Drama"],
    moods: ["quiet", "melancholy"],
    note:
      "An older couple travel to Tokyo to see the children who no longer quite have room for them. Ozu's camera never moves and often sits at floor level, which turns a plain family visit into one of the most quietly devastating films ever made.",
    art: { deep: "#1c1a17", accent: "#d8ccb4", glow: "#a9bccf", motif: "room" }
  },
  {
    slug: "mad-max-fury-road",
    title: "Mad Max: Fury Road",
    year: 2015,
    director: "George Miller",
    country: "Australia",
    language: "English",
    runtime: 120,
    genres: ["Action", "Adventure"],
    moods: ["kinetic", "epic"],
    note:
      "A chase across a dead desert, told by a film that never stops moving and barely needs dialogue. Miller stages everything centre-frame and legible, which is why two hours of carnage stays thrilling instead of tiring.",
    art: { deep: "#1a0d05", accent: "#e8622a", glow: "#38c7d6", motif: "chase" }
  },
  {
    slug: "amelie",
    title: "Amelie",
    year: 2001,
    director: "Jean-Pierre Jeunet",
    country: "France",
    language: "French",
    runtime: 122,
    genres: ["Romance", "Comedy"],
    moods: ["warm", "playful"],
    note:
      "A shy Montmartre waitress decides to secretly rearrange the lives of the people around her for the better. Jeunet paints Paris in saturated green and gold, and the film's real subject is the small, ordinary courage of letting someone in.",
    art: { deep: "#12351f", accent: "#e0402a", glow: "#e8c04a", motif: "montmartre" }
  },
  {
    slug: "everything-everywhere-all-at-once",
    title: "Everything Everywhere All at Once",
    year: 2022,
    director: "Daniels",
    country: "USA",
    language: "English / Mandarin",
    runtime: 139,
    genres: ["Sci-Fi", "Comedy", "Drama"],
    moods: ["kinetic", "playful", "warm"],
    note:
      "A laundromat owner in the middle of a tax audit is told she can jump between every version of her life. The film uses maximalism as a delivery system for something almost unbearably small and kind: be nicer to the people in front of you.",
    art: { deep: "#0d0a1a", accent: "#ff4d8d", glow: "#38e0c0", motif: "kaleidoscope" }
  },
  {
    slug: "stalker",
    title: "Stalker",
    year: 1979,
    director: "Andrei Tarkovsky",
    country: "Soviet Union",
    language: "Russian",
    runtime: 162,
    genres: ["Sci-Fi", "Drama"],
    moods: ["quiet", "dreamlike"],
    note:
      "A guide leads two men through the Zone toward a room said to grant wishes. Tarkovsky withholds almost everything — the journey is the point, and the film asks whether you could even name what you truly want.",
    art: { deep: "#191710", accent: "#c2bd8e", glow: "#e3d3a6", motif: "water" }
  },
  {
    slug: "mulholland-drive",
    title: "Mulholland Drive",
    year: 2001,
    director: "David Lynch",
    country: "USA",
    language: "English",
    runtime: 147,
    genres: ["Mystery", "Thriller", "Drama"],
    moods: ["dreamlike", "tense"],
    note:
      "A woman with amnesia and an aspiring actress try to piece together who she is, in a Los Angeles that keeps sliding out from under them. Lynch films the dream and then the waking, and lets you do the terrible arithmetic yourself.",
    art: { deep: "#0a0e1c", accent: "#5f7ee0", glow: "#d9333f", motif: "road" }
  },
  {
    slug: "rear-window",
    title: "Rear Window",
    year: 1954,
    director: "Alfred Hitchcock",
    country: "USA",
    language: "English",
    runtime: 112,
    genres: ["Mystery", "Thriller"],
    moods: ["tense", "quiet"],
    note:
      "A photographer stuck in his apartment with a broken leg starts watching the neighbours, and becomes convinced one of them has done something. Hitchcock builds the whole film out of windows, so you're complicit in every look.",
    art: { deep: "#0c1210", accent: "#d9b44a", glow: "#2f6b57", motif: "window" }
  }
];
