/* Element data for Periodic Quest.
   Raw rows: [atomic number, symbol, name, atomic mass]
   Category, period, group and state are derived below. */
(function () {
  const RAW = [
    [1,"H","Hydrogen",1.008],[2,"He","Helium",4.003],[3,"Li","Lithium",6.94],[4,"Be","Beryllium",9.012],
    [5,"B","Boron",10.81],[6,"C","Carbon",12.011],[7,"N","Nitrogen",14.007],[8,"O","Oxygen",15.999],
    [9,"F","Fluorine",18.998],[10,"Ne","Neon",20.18],[11,"Na","Sodium",22.99],[12,"Mg","Magnesium",24.305],
    [13,"Al","Aluminium",26.982],[14,"Si","Silicon",28.085],[15,"P","Phosphorus",30.974],[16,"S","Sulfur",32.06],
    [17,"Cl","Chlorine",35.45],[18,"Ar","Argon",39.948],[19,"K","Potassium",39.098],[20,"Ca","Calcium",40.078],
    [21,"Sc","Scandium",44.956],[22,"Ti","Titanium",47.867],[23,"V","Vanadium",50.942],[24,"Cr","Chromium",51.996],
    [25,"Mn","Manganese",54.938],[26,"Fe","Iron",55.845],[27,"Co","Cobalt",58.933],[28,"Ni","Nickel",58.693],
    [29,"Cu","Copper",63.546],[30,"Zn","Zinc",65.38],[31,"Ga","Gallium",69.723],[32,"Ge","Germanium",72.63],
    [33,"As","Arsenic",74.922],[34,"Se","Selenium",78.971],[35,"Br","Bromine",79.904],[36,"Kr","Krypton",83.798],
    [37,"Rb","Rubidium",85.468],[38,"Sr","Strontium",87.62],[39,"Y","Yttrium",88.906],[40,"Zr","Zirconium",91.224],
    [41,"Nb","Niobium",92.906],[42,"Mo","Molybdenum",95.95],[43,"Tc","Technetium",98],[44,"Ru","Ruthenium",101.07],
    [45,"Rh","Rhodium",102.906],[46,"Pd","Palladium",106.42],[47,"Ag","Silver",107.868],[48,"Cd","Cadmium",112.414],
    [49,"In","Indium",114.818],[50,"Sn","Tin",118.71],[51,"Sb","Antimony",121.76],[52,"Te","Tellurium",127.6],
    [53,"I","Iodine",126.904],[54,"Xe","Xenon",131.293],[55,"Cs","Caesium",132.905],[56,"Ba","Barium",137.327],
    [57,"La","Lanthanum",138.905],[58,"Ce","Cerium",140.116],[59,"Pr","Praseodymium",140.908],[60,"Nd","Neodymium",144.242],
    [61,"Pm","Promethium",145],[62,"Sm","Samarium",150.36],[63,"Eu","Europium",151.964],[64,"Gd","Gadolinium",157.25],
    [65,"Tb","Terbium",158.925],[66,"Dy","Dysprosium",162.5],[67,"Ho","Holmium",164.93],[68,"Er","Erbium",167.259],
    [69,"Tm","Thulium",168.934],[70,"Yb","Ytterbium",173.045],[71,"Lu","Lutetium",174.967],[72,"Hf","Hafnium",178.486],
    [73,"Ta","Tantalum",180.948],[74,"W","Tungsten",183.84],[75,"Re","Rhenium",186.207],[76,"Os","Osmium",190.23],
    [77,"Ir","Iridium",192.217],[78,"Pt","Platinum",195.084],[79,"Au","Gold",196.967],[80,"Hg","Mercury",200.592],
    [81,"Tl","Thallium",204.38],[82,"Pb","Lead",207.2],[83,"Bi","Bismuth",208.98],[84,"Po","Polonium",209],
    [85,"At","Astatine",210],[86,"Rn","Radon",222],[87,"Fr","Francium",223],[88,"Ra","Radium",226],
    [89,"Ac","Actinium",227],[90,"Th","Thorium",232.038],[91,"Pa","Protactinium",231.036],[92,"U","Uranium",238.029],
    [93,"Np","Neptunium",237],[94,"Pu","Plutonium",244],[95,"Am","Americium",243],[96,"Cm","Curium",247],
    [97,"Bk","Berkelium",247],[98,"Cf","Californium",251],[99,"Es","Einsteinium",252],[100,"Fm","Fermium",257],
    [101,"Md","Mendelevium",258],[102,"No","Nobelium",259],[103,"Lr","Lawrencium",266],[104,"Rf","Rutherfordium",267],
    [105,"Db","Dubnium",268],[106,"Sg","Seaborgium",269],[107,"Bh","Bohrium",270],[108,"Hs","Hassium",277],
    [109,"Mt","Meitnerium",278],[110,"Ds","Darmstadtium",281],[111,"Rg","Roentgenium",282],[112,"Cn","Copernicium",285],
    [113,"Nh","Nihonium",286],[114,"Fl","Flerovium",289],[115,"Mc","Moscovium",290],[116,"Lv","Livermorium",293],
    [117,"Ts","Tennessine",294],[118,"Og","Oganesson",294]
  ];

  const CATEGORIES = {
    "alkali":      { label: "Alkali metal",        color: "#ff6b6b", blurb: "Soft, shiny, super reactive metals in Group 1. They explode in water!" },
    "alkaline":    { label: "Alkaline earth metal", color: "#ffa94d", blurb: "Group 2 metals. Harder than alkali metals and still quite reactive." },
    "transition":  { label: "Transition metal",    color: "#ffd43b", blurb: "The strong, shiny metals in the middle: iron, copper, gold and friends." },
    "post":        { label: "Post-transition metal", color: "#74c0fc", blurb: "Softer metals sitting right of the transition block." },
    "metalloid":   { label: "Metalloid",           color: "#63e6be", blurb: "Part metal, part non-metal. Silicon in your phone is one." },
    "nonmetal":    { label: "Reactive non-metal",  color: "#69db7c", blurb: "The building blocks of life: hydrogen, carbon, nitrogen, oxygen and more." },
    "halogen":     { label: "Halogen",             color: "#38d9a9", blurb: "Group 17. Very reactive non-metals that form salts with metals." },
    "noble":       { label: "Noble gas",           color: "#b197fc", blurb: "Group 18. Calm, colourless gases that almost never react." },
    "lanthanide":  { label: "Lanthanide",          color: "#f783ac", blurb: "Rare-earth metals used in magnets, screens and lasers." },
    "actinide":    { label: "Actinide",            color: "#e599f7", blurb: "Heavy radioactive metals, including uranium and plutonium." }
  };

  const set = (s) => new Set(s.split(" ").map(Number));
  const NONMETAL = set("1 6 7 8 15 16 34");
  const NOBLE = set("2 10 18 36 54 86 118");
  const ALKALI = set("3 11 19 37 55 87");
  const ALKALINE = set("4 12 20 38 56 88");
  const METALLOID = set("5 14 32 33 51 52");
  const HALOGEN = set("9 17 35 53 85 117");
  const POST = set("13 31 49 50 81 82 83 84 113 114 115 116");
  const GAS = set("1 2 7 8 9 10 17 18 36 54 86");
  const LIQUID = set("35 80");

  function categoryOf(z) {
    if (NONMETAL.has(z)) return "nonmetal";
    if (NOBLE.has(z)) return "noble";
    if (ALKALI.has(z)) return "alkali";
    if (ALKALINE.has(z)) return "alkaline";
    if (METALLOID.has(z)) return "metalloid";
    if (HALOGEN.has(z)) return "halogen";
    if (POST.has(z)) return "post";
    if (z >= 57 && z <= 71) return "lanthanide";
    if (z >= 89 && z <= 103) return "actinide";
    return "transition";
  }

  function periodOf(z) {
    if (z <= 2) return 1;
    if (z <= 10) return 2;
    if (z <= 18) return 3;
    if (z <= 36) return 4;
    if (z <= 54) return 5;
    if (z <= 86) return 6;
    return 7;
  }

  // Returns { row, col } on the 10-row, 18-column display grid.
  // Rows 9 and 10 hold the lanthanides and actinides (f-block), shown below the main table.
  function positionOf(z) {
    if (z >= 57 && z <= 71) return { row: 9, col: 3 + (z - 57), group: null };
    if (z >= 89 && z <= 103) return { row: 10, col: 3 + (z - 89), group: null };
    const period = periodOf(z);
    let group;
    if (z === 1) group = 1;
    else if (z === 2) group = 18;
    else if (period === 2) group = z - 2 <= 2 ? z - 2 : z + 8;      // 3,4 -> 1,2 ; 5..10 -> 13..18
    else if (period === 3) group = z - 10 <= 2 ? z - 10 : z;        // 11,12 -> 1,2 ; 13..18 -> 13..18
    else if (period === 4) group = z - 18;
    else if (period === 5) group = z - 36;
    else if (period === 6) group = z <= 56 ? z - 54 : z - 68;       // 55,56 -> 1,2 ; 72..86 -> 4..18
    else group = z <= 88 ? z - 86 : z - 100;                        // 87,88 -> 1,2 ; 104..118 -> 4..18
    return { row: period, col: group, group };
  }

  // Short, kid-friendly facts for popular elements.
  const FACTS = {
    1: "The most abundant element in the universe. Stars like our Sun run on it.",
    2: "Lighter than air, which is why balloons filled with it float and your voice goes squeaky.",
    3: "Powers the rechargeable batteries in phones and electric cars.",
    5: "Used in the glass of laboratory equipment that does not crack in the heat.",
    6: "The backbone of all living things. Diamonds and pencil lead are both made of it!",
    7: "Makes up about 78% of the air you breathe.",
    8: "You need it to breathe. About 21% of the air is made of it.",
    9: "Added to toothpaste to protect your teeth from cavities.",
    10: "Glows red-orange in the bright signs you see outside shops.",
    11: "Combines with chlorine to make table salt.",
    12: "Burns with a dazzling white flame, so it is used in fireworks and flares.",
    13: "Light, strong and recyclable. Soft drink cans and aeroplanes use it.",
    14: "The key material in computer chips. Ordinary sand is mostly an oxide of it.",
    15: "Found in matchsticks and in the DNA of every living thing.",
    16: "Smells like rotten eggs in some compounds. Volcanoes are rich in it.",
    17: "Used to keep swimming pools and drinking water clean.",
    18: "An inert gas used inside old-style light bulbs.",
    19: "Bananas are famous for containing it. Your nerves and muscles need it.",
    20: "Builds your bones and teeth. Also found in chalk and milk.",
    22: "As strong as steel but much lighter. Used in aircraft and joint replacements.",
    24: "Gives stainless steel its shine and rubies their red colour.",
    26: "The core of steel, the most used metal in the world. Your blood needs it too.",
    28: "Used in many coins. Magnets stick to it.",
    29: "An excellent conductor of electricity, used in wires. Turns green when it ages.",
    30: "Used to galvanise iron so it does not rust.",
    33: "A famous poison from old detective stories.",
    35: "One of only two elements that are liquid at room temperature.",
    36: "A noble gas used in some camera flashes and lasers.",
    47: "The best electrical conductor of all metals. Used in jewellery and mirrors.",
    50: "Food cans are really steel cans coated with a thin layer of this soft metal.",
    53: "Your thyroid gland needs it. Added to table salt in many countries.",
    54: "Used in powerful car headlights and ion thrusters for spacecraft.",
    74: "Has the highest melting point of any metal, so it is used in bulb filaments.",
    78: "Rarer than gold. Used in jewellery and in catalytic converters.",
    79: "Never rusts or tarnishes. Valued for jewellery for thousands of years.",
    80: "A shiny liquid metal. It is toxic, so thermometers now use other liquids.",
    82: "A heavy, soft metal. It was once used in pipes and paint, but it is poisonous.",
    86: "A radioactive noble gas that can seep out of the ground.",
    88: "Discovered by Marie and Pierre Curie. It glows in the dark.",
    92: "Fuel for nuclear power stations.",
    94: "A man-made fuel used in nuclear reactors and spacecraft batteries.",
    118: "The heaviest element known. Only a handful of atoms have ever been made."
  };

  const ELEMENTS = RAW.map(([z, symbol, name, mass]) => {
    const pos = positionOf(z);
    return {
      z, symbol, name, mass,
      category: categoryOf(z),
      period: periodOf(z),
      group: pos.group,
      row: pos.row,
      col: pos.col,
      state: GAS.has(z) ? "gas" : LIQUID.has(z) ? "liquid" : z >= 104 ? "unknown" : "solid",
      natural: !(z === 43 || z === 61 || z >= 93),
      fact: FACTS[z] || null
    };
  });

  window.PQ_DATA = { ELEMENTS, CATEGORIES };
})();
