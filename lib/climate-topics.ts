/** Climate topic pages — data for /climate/[topic].
 * Every statistic below was verified against its named source before it
 * was written here. Explanatory prose is definitional (how things work),
 * not statistical. No invented figures, papers, DOIs or datasets. */

export interface TopicFact {
  text: string;
  source: string;
  url?: string;
}

export interface TopicSection {
  heading: string;
  body: string[];
}

export interface ClimateTopic {
  slug: string;
  title: string;
  eyebrow: string;
  image?: string;
  imageCredit?: string;
  intro: string[];
  sections: TopicSection[];
  facts: TopicFact[];
  sources: { label: string; url?: string }[];
  related: { href: string; label: string }[];
}

export const climateTopics: ClimateTopic[] = [
  {
    slug: "science",
    image: "/images/batch-a/science.jpg",
    imageCredit: "Photo: NASA / Apollo 17 crew (Public domain)",
    title: "Climate Science",
    eyebrow: "Explore Climate & Environment · Climate Science",
    intro: [
      "Climate change means long-term shifts in the Earth's weather patterns — mainly warming driven by human activity. It is different from weather: weather is what happens today, climate is the pattern over decades.",
      "Scientists measure the change with thermometers, satellites, ice cores and ocean sensors, and they test their understanding with models that reproduce the past before they project the future.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "The planet is warming. Greenhouse gases — mainly carbon dioxide from burning coal, oil and gas — trap heat in the atmosphere. The more of them, the warmer the world gets.",
          "Warming does not just mean hotter days. It shifts rainfall, melts ice, warms the oceans, raises sea levels and loads the dice toward more extreme weather.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Burning fossil fuels for energy, transport and industry releases carbon dioxide. Cutting forests removes the trees that would absorb it. Farming, waste and some industries add methane and other gases.",
          "These gases let sunlight in but trap heat on its way out — the greenhouse effect. Without any greenhouse effect the Earth would be frozen; too much of it, and the planet overheats.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Everyone, but not equally. Coastal communities face rising seas. Farmers face shifting rains. Cities face heatwaves. Poor countries that emitted least often suffer most.",
          "Nature is affected too: coral reefs bleach, glaciers retreat, forests burn, and species lose the habitats they evolved for.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Cut emissions: replace coal, oil and gas with solar, wind and other clean energy; use energy more efficiently; stop deforestation; change how we farm, travel and build.",
          "Adapt at the same time: heat plans, flood defences, drought-ready farming and early-warning systems protect people while emissions fall.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellites measure temperature, ice, sea level and pollution from space. Climate models run on supercomputers — and newer AI weather models use about 1,000 times less energy per forecast than the physics models they learn from.",
          "Sensors, open data and AI turn those measurements into warnings and maps that anyone can use.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can learn the evidence, run small analyses on open climate data, and build tools that explain it plainly. Communities can plant trees, cut waste, save water and prepare for heat and floods.",
          "Organisations can measure their emissions, publish them honestly, and set real reduction plans instead of slogans.",
        ],
      },
    ],
    facts: [
      { text: "2024 was the warmest year in the 175-year record, at 1.55 °C above the 1850–1900 average.", source: "WMO, State of the Global Climate 2024 (19 Mar 2025)", url: "https://public.wmo.int/files/state-of-global-climate-2024" },
      { text: "January–September 2026 averaged 1.47 °C above the 1850–1900 baseline — among the four warmest years on record.", source: "WMO, State of the Climate Update 2026 (9 Nov 2026)", url: "https://reliefweb.int/report/world/state-climate-2026-gives-new-meaning-phrase-charts" },
      { text: "Carbon dioxide reached 423.9 ppm in 2024 — 152% of the pre-industrial level of 278 ppm.", source: "WMO, State of the Global Climate 2024", url: "https://public.wmo.int/files/state-of-global-climate-2024" },
      { text: "2015–2026 are the twelve warmest years on record.", source: "WMO, State of the Climate Update 2026", url: "https://reliefweb.int/report/world/state-climate-2026-gives-new-meaning-phrase-charts" },
      { text: "A strong El Niño has been strengthening since August 2026 and is nearly certain to last through at least February 2027; WMO expects it to be the strongest on record by December.", source: "WMO, State of the Climate Update 2026", url: "https://reliefweb.int/report/world/state-climate-2026-gives-new-meaning-phrase-charts" },
    ],
    sources: [
      { label: "WMO — State of the Global Climate 2024", url: "https://public.wmo.int/files/state-of-global-climate-2024" },
      { label: "WMO — State of the Climate Update 2026 (via ReliefWeb)", url: "https://reliefweb.int/report/world/state-climate-2026-gives-new-meaning-phrase-charts" },
      { label: "ECMWF — AIFS weather model (operational 25 Feb 2025)" },
    ],
    related: [
      { href: "/climate/oceans", label: "Oceans & Marine Environment" },
      { href: "/climate/energy", label: "Energy & Sustainability" },
      { href: "/blog/2026-climate-warning-ocean-heat-rising-seas-adaptation", label: "2026 Climate Warning — our global overview" },
    ],
  },
  {
    slug: "oceans",
    image: "/images/batch-a/oceans.jpg",
    imageCredit: "Photo: Dr. Ondřej Havelka (CC BY-SA 4.0)",
    title: "Oceans & Marine Environment",
    eyebrow: "Explore Climate & Environment · Oceans & Marine",
    intro: [
      "The ocean covers most of the planet, feeds hundreds of millions of people, and absorbs most of the extra heat from climate change. When the ocean suffers, coasts suffer with it.",
      "This page explains marine pollution, oil spills, warming seas, coral reefs, biodiversity, coastal erosion and sea-level rise — and what monitoring and action can do.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "The sea is warming, rising and filling with pollution. Oil spills and slicks, plastic waste, sewage and chemicals damage marine life and the fishing families who depend on it.",
          "Warmer water bleaches coral reefs, shifts fish away from traditional grounds, and feeds stronger storms. Higher seas erode coasts and flood low-lying land.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "The ocean absorbs about 90% of the extra heat trapped by greenhouse gases, so it warms steadily. Melting glaciers and ice sheets add water, raising sea level.",
          "Pollution arrives from ships, rivers, drains and coasts: oil from shipping and spills, plastic from land, and chemicals from industry and farms.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Coastal communities first: fishers, port cities like Karachi, and low-lying island nations. Coral reefs support a quarter of marine life and protect coasts from waves.",
          "Marine animals — turtles, birds, fish — are harmed by oil and plastic. People are harmed through lost catches, polluted beaches and damaged livelihoods.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Stop pollution at the source: better ship rules and enforcement, waste collection before it reaches rivers, and sewage treatment.",
          "Protect and restore: marine protected areas, mangrove and reef restoration, and coastal defences that work with nature instead of against it.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellites spot possible oil slicks from space — systems like SkyTruth Cerulean flag them, and every detection stays labelled “potential” until an official source confirms it.",
          "AIS ship tracking, open ocean data, and AI-assisted reporting help authorities and communities see what is happening and respond faster.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can study satellite data, map coastal risks, and build reporting tools. Communities can report pollution, join beach clean-ups and protect mangroves.",
          "Organisations can publish monitoring openly, share data with researchers, and fund the shore receivers and sensors that close coverage gaps — like the Pakistan coast, where no free AIS receiver currently covers the sea.",
        ],
      },
    ],
    facts: [
      { text: "The upper 2,000 metres of ocean gained about 23 zettajoules of heat in 2025 — the ninth consecutive annual record.", source: "Cheng et al., Advances in Atmospheric Sciences (Jan 2026)", url: "https://gizmodo.com/the-worlds-oceans-soaked-up-record-breaking-heat-for-the-9th-straight-year-2000708348" },
      { text: "Oceans absorb about 90% of the extra heat trapped by greenhouse gases.", source: "WMO, State of the Global Climate 2024", url: "https://public.wmo.int/files/state-of-global-climate-2024" },
      { text: "Global mean sea level rose 4.7 mm per year over 2015–2024, and reached record highs in June, July and August 2026.", source: "WMO", url: "https://reliefweb.int/report/world/state-climate-2026-gives-new-meaning-phrase-charts" },
      { text: "84% of the world’s reef area was exposed to bleaching-level heat stress in the fourth global bleaching event, January 2023 to mid-2025.", source: "NOAA Coral Reef Watch", url: "https://www.olweather.com/news/coral-bleaching-84-percent-reefs/" },
    ],
    sources: [
      { label: "WMO — State of the Global Climate 2024", url: "https://public.wmo.int/files/state-of-global-climate-2024" },
      { label: "WMO — State of the Climate Update 2026 (via ReliefWeb)", url: "https://reliefweb.int/report/world/state-climate-2026-gives-new-meaning-phrase-charts" },
      { label: "Cheng et al. — Ocean heat content 2025, Advances in Atmospheric Sciences" },
      { label: "NOAA Coral Reef Watch — Fourth global coral bleaching event" },
      { label: "SkyTruth Cerulean — satellite oil-slick detection" },
    ],
    related: [
      { href: "/marine-pollution", label: "Marine Pollution Guide" },
      { href: "/blueguard", label: "BlueGuard AI" },
      { href: "/blog/why-satellite-maps-often-show-potential-oil-slicks-german-bight", label: "Why satellite maps show potential oil slicks" },
    ],
  },
  {
    slug: "land",
    image: "/images/batch-a/land.jpg",
    imageCredit: "Photo: Vyacheslav Argenberg (CC BY 4.0)",
    title: "Land, Forests & Biodiversity",
    eyebrow: "Explore Climate & Environment · Land, Forests & Biodiversity",
    intro: [
      "Forests store carbon, hold soil, shelter wildlife and cool the land. When forests fall, the climate warms faster and nature loses ground it cannot get back quickly.",
      "This page covers deforestation, desertification, soil degradation, wildlife conservation, ecosystem restoration and sustainable agriculture.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Forests are cleared for farming, timber, mining and cities. Each cleared hectare releases stored carbon and removes a living carbon store.",
          "Grasslands turn to desert where soil is overused. Wildlife loses habitat, and species decline — on land and in the rivers and coasts forests protect.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Demand for food, wood and land drives clearing. Weak enforcement lets illegal logging continue. Drought and fire — worsened by warming — finish what clearing starts.",
          "Poor soil management exhausts farmland, pushing farmers to clear more. It is a cycle: degradation drives expansion, expansion drives degradation.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Forest communities, farmers and indigenous people lose livelihoods and homes. Downstream, cities face floods and silted rivers when hillsides lose their trees.",
          "Wildlife loses food and shelter. The whole planet loses a carbon sink it cannot rebuild in a season.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Protect what stands: enforcement, protected areas, and paying communities to keep forests alive. Restore what was lost: native planting, farmer-managed regrowth and mangrove restoration on coasts.",
          "Farm smarter: agroforestry, cover crops and soil care that raise yields without clearing more land.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellites watch forests in near-real time — clearing, fire and regrowth can be mapped from space, and alerts can reach rangers quickly.",
          "Drones, open forest data and AI mapping help communities prove what is happening on their own land.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can map forest change with free satellite data, study restoration, and test which native species survive where. Communities can plant and protect — Karachi’s Clifton area alone has seen around 700,000 Miyawaki trees planted.",
          "Organisations can fund restoration, buy only verified timber, and publish what they plant and what survives.",
        ],
      },
    ],
    facts: [
      { text: "More than 20 million hectares have been restored under the Great Green Wall initiative, including 5 million hectares of farmer-regenerated land in Niger.", source: "UN Deputy Secretary-General Amina Mohammed, UNCCD meeting, Aug 2026" },
      { text: "The Great Green Wall’s 2030 goals: 100 million hectares restored, 250 million tonnes of carbon stored, 10 million jobs.", source: "UNCCD / Great Green Wall" },
      { text: "Increasing tree canopy by 10% cools a city by about 0.8 °C; by 30%, about 1.5 °C.", source: "Multi-city analysis, via Dawn (20 Jul 2026)", url: "https://www.dawn.com/news/2016974" },
      { text: "Cool roofs cut indoor temperatures by up to 5 °C, and Ahmedabad’s Heat Action Plan saves about 1,100 lives a year (2018 evaluation).", source: "Peer-reviewed evaluation, 2018" },
    ],
    sources: [
      { label: "UNCCD — Great Green Wall progress (Aug 2026)" },
      { label: "Dawn — Urban tree canopy and cooling (20 Jul 2026)", url: "https://www.dawn.com/news/2016974" },
      { label: "Ahmedabad Heat Action Plan — 2018 peer-reviewed evaluation" },
    ],
    related: [
      { href: "/climate/adaptation", label: "Climate Adaptation & Resilience" },
      { href: "/climate/science", label: "Climate Science" },
      { href: "/blog/2026-climate-warning-ocean-heat-rising-seas-adaptation", label: "2026 Climate Warning — our global overview" },
    ],
  },
];

export const climateTopicsPart2: ClimateTopic[] = [
  {
    slug: "water",
    image: "/images/batch-a/water.jpg",
    imageCredit: "Photo: Basile Morin (CC BY-SA 4.0)",
    title: "Water & Freshwater",
    eyebrow: "Explore Climate & Environment · Water & Freshwater",
    intro: [
      "Water is life — and climate change is rewriting where it falls, how it flows and who gets it. Some places flood; others dry out. Often the same place does both, in different seasons.",
      "This page covers water scarcity, groundwater depletion, river pollution, wastewater treatment, flood management and clean drinking water.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Too much water: heavier monsoons and storms flood homes, farms and cities. Too little: droughts dry wells, rivers and crops.",
          "Pollution makes it worse — sewage, industrial waste and farm chemicals enter rivers and groundwater, so water that exists is not safe to drink.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Warming air holds more moisture, so rain falls harder and less evenly. Glaciers that feed rivers are retreating. Groundwater is pumped faster than rain refills it.",
          "Cities pave over land, so rain runs off instead of soaking in. Waste and sewage go untreated into rivers in many places.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Farmers lose crops to flood and drought. Cities face water shortages and disease after floods. Women and children often walk furthest for water.",
          "Rivers, wetlands and the wildlife in them suffer when flows fall or pollution rises.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Use less, waste less: drip irrigation, fixing leaks, rainwater harvesting, and reusing treated wastewater for farming and industry.",
          "Protect sources: keep sewage and chemicals out of rivers, restore wetlands that store floodwater, and manage groundwater as a shared resource.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellites and flood models forecast floods days ahead — Google Flood Hub covers river floods up to 7 days ahead in 80 countries.",
          "IoT sensors measure water level, flow and quality in real time, so leaks and pollution are found fast instead of months later.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can map flood risk with open data, test water quality, and build low-cost sensors. Communities can harvest rainwater, protect wells and keep drains clear before the monsoon.",
          "Organisations can publish water data openly, fund treatment plants, and plan for both flood and drought — not just one.",
        ],
      },
    ],
    facts: [
      { text: "Pakistan’s 2025 monsoon floods killed 910 people, injured 1,044 and affected over 5 million, 26 June – 6 September 2025.", source: "WHO EMRO / NDMA Situation Report #8 (8 Sep 2025)", url: "https://www.emro.who.int/images/stories/pakistan/Health-Emergency-Situation-Report-Monsoon-Floods-8-September-2025.pdf" },
      { text: "2,207,598 people were evacuated in Punjab during the 2025 monsoon.", source: "WHO EMRO / NDMA (Sep 2025)", url: "https://www.emro.who.int/images/stories/pakistan/Health-Emergency-Situation-Report-Monsoon-Floods-8-September-2025.pdf" },
      { text: "In Khyber Pakhtunkhwa, 504 people died in the 2025 monsoon — 256 in Buner district alone.", source: "NDMA final situation report, via Dawn (24 Nov 2025)", url: "https://www.dawn.com/news/1956944/504-killed-in-2025-monsoon-floods-in-kp-court-informed" },
      { text: "Pakistan’s 2025 monsoon (July–September) rainfall was 23% above average, even though the year’s total rainfall was about 3% below average.", source: "Pakistan Economic Survey 2025–26, via Dawn (12 Jun 2026)", url: "https://www.dawn.com/news/2007224/pakistan-experiences-back-to-back-warmest-years" },
    ],
    sources: [
      { label: "WHO EMRO — Monsoon Floods Situation Report #8 (8 Sep 2025)", url: "https://www.emro.who.int/images/stories/pakistan/Health-Emergency-Situation-Report-Monsoon-Floods-8-September-2025.pdf" },
      { label: "NDMA — Final monsoon situation report (via Dawn, 24 Nov 2025)", url: "https://www.dawn.com/news/1956944/504-killed-in-2025-monsoon-floods-in-kp-court-informed" },
      { label: "Google Flood Hub" },
    ],
    related: [
      { href: "/climate/adaptation", label: "Climate Adaptation & Resilience" },
      { href: "/climate/pakistan", label: "Pakistan & Local Climate Challenges" },
      { href: "/blog/2026-climate-warning-ocean-heat-rising-seas-adaptation", label: "2026 Climate Warning — our global overview" },
    ],
  },
  {
    slug: "energy",
    image: "/images/batch-a/energy.jpg",
    imageCredit: "Photo: Partonez (CC BY-SA 4.0)",
    title: "Energy & Sustainability",
    eyebrow: "Explore Climate & Environment · Energy & Sustainability",
    intro: [
      "Energy is the biggest source of greenhouse gas emissions — and the fastest-changing part of the solution. Solar and wind are now the cheapest new power in much of the world, and they are being built at record speed.",
      "This page covers solar and wind energy, energy efficiency, low-carbon technologies, electric mobility, the circular economy and waste reduction.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Burning coal, oil and gas for electricity, heat, transport and industry is the largest source of emissions. Energy waste — in buildings, factories and grids — makes it worse.",
          "Meanwhile, a throwaway economy turns resources into waste: packaging, electronics and food are used once and discarded.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Fossil fuels are dense, familiar and still subsidised in many countries. Grids, buildings and vehicles were designed around them.",
          "Efficiency is invisible: nobody celebrates the energy not used. And waste is cheap to dump, so recycling and repair lose out.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Everyone breathing polluted air near power plants and traffic. Communities near mines, wells and pipelines. And the climate itself, through every tonne of carbon burned.",
          "Poor households pay most: they spend a larger share of income on energy and suffer most from outages and pollution.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Build clean power: solar, wind, hydro and storage, with grids that can carry them. Use less: insulation, efficient appliances, LED lighting and smart energy management.",
          "Close the loop: repair, reuse and recycle — the circular economy keeps materials in use instead of in landfills.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Cheap solar panels, batteries and smart meters make clean power practical even off-grid. AI forecasts sunshine and wind, balances grids and cuts waste in buildings and factories.",
          "Electric vehicles, efficient motors and heat pumps replace burning fuel with clean electricity.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can audit a building’s energy use, model a rooftop solar system, or build a smart meter. Communities can share solar, fix leaks and run repair cafés.",
          "Organisations can measure energy use, switch to clean power, and report the results honestly.",
        ],
      },
    ],
    facts: [
      { text: "The world added a record 692 GW of renewables in 2025 (+15.5%), taking total renewable capacity to 5,149 GW.", source: "IRENA, Renewable Capacity Statistics 2026 (via WAM, 1 Apr 2026)", url: "https://www.wam.ae/en/article/bzhx524-renewables-account-for-856-global-expansion-2025" },
      { text: "Solar supplied 511 GW of the 2025 additions — most of all new renewable capacity.", source: "IRENA (via WAM)", url: "https://www.wam.ae/en/article/bzhx524-renewables-account-for-856-global-expansion-2025" },
      { text: "China’s wind and solar reached 1,840 GW at end-2025 — passing coal-fired capacity — and the country added 452 GW of renewables in 2025.", source: "IRENA / IEA" },
      { text: "India’s solar capacity reached about 135 GW, with about 50 GW added in 2025; India announced a 900 GW non-fossil goal in September 2026.", source: "IRENA / IEA" },
      { text: "Wind and solar now supply about 17% of global electricity; all renewables about 43%.", source: "IEA" },
    ],
    sources: [
      { label: "IRENA — Renewable Capacity Statistics 2026 (via WAM)", url: "https://www.wam.ae/en/article/bzhx524-renewables-account-for-856-global-expansion-2025" },
      { label: "IEA — Renewables and electricity data" },
    ],
    related: [
      { href: "/climate/science", label: "Climate Science" },
      { href: "/climate/adaptation", label: "Climate Adaptation & Resilience" },
      { href: "/solutions", label: "Ideas That Can Become Solutions" },
    ],
  },
  {
    slug: "adaptation",
    image: "/images/batch-a/adaptation.jpg",
    imageCredit: "Photo: Kingshuk Mondal (CC BY 4.0)",
    title: "Climate Adaptation & Resilience",
    eyebrow: "Explore Climate & Environment · Adaptation & Resilience",
    intro: [
      "Some warming is already locked in, so cutting emissions is only half the job. Adaptation means living with the change that is already here — heat, floods, storms and shifting seasons — and protecting the people most at risk.",
      "This page covers heatwave preparedness, flood-resilient communities, coastal protection, climate-resilient agriculture, disaster risk reduction and community preparedness.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Heatwaves kill silently, floods destroy in hours, and droughts empty reservoirs over months. The people with the least — the poor, the elderly, outdoor workers — are hit hardest.",
          "Adaptation is underfunded: the money available for adapting is far smaller than what developing countries need.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Warming loads the dice: hotter air, heavier rain, higher seas. Cities make heat worse with concrete and traffic. Coasts are crowded because ports, fishing and trade drew people there.",
          "When warnings, drainage, shade and cool spaces are missing, a hot week or a heavy rain becomes a disaster.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "City dwellers in heat islands, farmers facing failed rains, coastal families facing erosion and storm surge, and island nations facing rising seas.",
          "Hospitals, schools, power grids and water systems all strain under heat and flood.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Heat plans: early warnings, cool roofs, shade, trees and public cooling spaces. Flood plans: drainage, wetlands, raised homes and evacuation routes.",
          "Resilient farming: drought-tolerant seed, drip irrigation and soil care. Coastal protection: mangroves, dunes and set-back zones that absorb storm energy.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Forecasts and early warnings save lives: flood models predict river floods up to 7 days ahead, and AI weather models run on a fraction of the energy of older models.",
          "Heat maps show the hottest streets. Sensors watch water levels, and open data lets anyone check the risk where they live.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can map heat and flood risk in their own neighbourhood with free data, and test which cool-roof or shade ideas actually work. Communities can plant trees, clear drains before the monsoon, and check on elderly neighbours in a heatwave.",
          "Organisations can publish risk maps, fund adaptation, and plan buildings and supply chains for the climate of 2050, not 1950.",
        ],
      },
    ],
    facts: [
      { text: "Developing countries need $255–328 billion a year for adaptation (central estimate about $305 billion a year by 2035); international public adaptation finance in 2024 was $28.2–31.7 billion.", source: "UNEP, Adaptation Gap Report 2026 (4 Nov 2026)", url: "http://www.unep.org/en/news-and-stories/press-release/world-heads-overshoot-15degc-adaptation-too-slow" },
      { text: "Even tripling adaptation finance by 2035 would reach only $85–120 billion a year — 20–29% of needs. The least developed countries and small island states alone need about $50 billion a year.", source: "UNEP, Adaptation Gap Report 2026", url: "http://www.unep.org/en/news-and-stories/press-release/world-heads-overshoot-15degc-adaptation-too-slow" },
      { text: "55% of 2024 adaptation finance arrived as loans, not grants.", source: "UNEP, Adaptation Gap Report 2026", url: "http://www.unep.org/en/news-and-stories/press-release/world-heads-overshoot-15degc-adaptation-too-slow" },
      { text: "Ahmedabad’s Heat Action Plan — South Asia’s first, running since 2013 — saves about 1,100 lives a year; cool roofs cut indoor temperatures by up to 5 °C.", source: "Peer-reviewed evaluation, 2018" },
      { text: "Tuvalu’s Falepili Union gives 280 climate visas a year to Australia; 8,750 people — about 82% of the population — registered for the first ballot.", source: "Falepili Union (signed Nov 2023, in force 2024)" },
    ],
    sources: [
      { label: "UNEP — Adaptation Gap Report 2026 (press release)", url: "http://www.unep.org/en/news-and-stories/press-release/world-heads-overshoot-15degc-adaptation-too-slow" },
      { label: "Ahmedabad Heat Action Plan — 2018 peer-reviewed evaluation" },
      { label: "Falepili Union — Australia–Tuvalu (2023–2024)" },
      { label: "Google Flood Hub" },
    ],
    related: [
      { href: "/climate/water", label: "Water & Freshwater" },
      { href: "/climate/pakistan", label: "Pakistan & Local Climate Challenges" },
      { href: "/blog/2026-climate-warning-ocean-heat-rising-seas-adaptation", label: "2026 Climate Warning — our global overview" },
    ],
  },
  {
    slug: "pakistan",
    image: "/images/batch-a/pakistan.jpg",
    imageCredit: "Photo: Umer07 (CC BY-SA 3.0)",
    title: "Pakistan & Local Climate Challenges",
    eyebrow: "Explore Climate & Environment · Pakistan",
    intro: [
      "Pakistan emits less than 1% of the world’s greenhouse gases — yet it is among the countries hit hardest by climate change. Heatwaves, monsoon floods, water scarcity and coastal pollution are already everyday realities.",
      "This page gathers the verified facts about Pakistan’s climate challenges, and shows how local students, universities, researchers and communities can work on practical solutions. AstolixGen has not solved these problems — nobody has, yet.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Heat: back-to-back warmest years, with cities feeling far hotter than thermometers show. Floods: monsoon rains that kill hundreds and displace millions. Water: glaciers retreating, groundwater falling, rivers polluted.",
          "Karachi’s coast faces its own pressures — marine pollution, untreated sewage, and a hot, humid city that keeps growing.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Global warming drives the extremes, but local factors sharpen them: concrete cities trap heat, drains clog with waste, rivers carry sewage, and groundwater is pumped without limits.",
          "Pakistan’s geography concentrates the risk — Himalayan glaciers, the Indus river system, a long coastline and a monsoon that is becoming more erratic.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Farmers in Punjab and Sindh, mountain communities in Gilgit-Baltistan and Khyber Pakhtunkhwa, fishing families on the Sindh coast, and city dwellers in Karachi, Lahore and Jacobabad.",
          "The 2025 monsoon showed the pattern: Khyber Pakhtunkhwa suffered the most deaths, Punjab the most evacuations, and every province was touched.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Heat: shade, trees, cool roofs and heat warnings — Ahmedabad’s plan shows what a city heat plan can save. Floods: drainage, early warnings, wetlands and evacuation planning.",
          "Water: rainwater harvesting, fixing leaks, treating wastewater, and managing groundwater. Coast: waste collection before it reaches the sea, sewage treatment and mangrove protection.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellite flood forecasts, heat maps, low-cost water sensors and open data — the same tools AstolixGen explores with BlueGuard AI for the sea.",
          "Students can build these tools locally: map Karachi’s hottest streets, test water quality, or track monsoon drainage with free satellite data.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students: pick one local problem, measure it, and publish the evidence. Universities: share data and supervise student research. Communities: plant trees, clear drains, save water and check on neighbours in heatwaves.",
          "Organisations: fund treatment and drainage, publish pollution data, and support the student research that turns awareness into evidence.",
        ],
      },
    ],
    facts: [
      { text: "2024 was Pakistan’s hottest year in 65 years; 2025 was the second-warmest. The 2025 national mean was 23.9 °C, +1.09 °C above the 22.8 °C average.", source: "Pakistan Economic Survey 2025–26, via Dawn (12 Jun 2026)", url: "https://www.dawn.com/news/2007224/pakistan-experiences-back-to-back-warmest-years" },
      { text: "Pakistan contributes less than 1% of global emissions (0.4% historically), yet faces some of the worst impacts.", source: "Dawn (12 Jun 2026)", url: "https://www.dawn.com/news/2007224/pakistan-experiences-back-to-back-warmest-years" },
      { text: "Pakistan’s mean temperature has risen about 0.5 °C over 50 years, with projections of +3 to +5 °C by the end of the century.", source: "Pakistan Economic Survey 2025–26, via Dawn", url: "https://www.dawn.com/news/2007224/pakistan-experiences-back-to-back-warmest-years" },
      { text: "Karachi’s feels-like temperature peaked at 54 °C in the 2025 heatwave; Jacobabad reached 49.5 °C and Dadu 49 °C.", source: "Dunya News / Pakistan Meteorological Department", url: "https://dunyanews.tv/en/Pakistan/956556-karachi-feels-like-54-degrees-as-heatwave-intensifies-across-sindh" },
      { text: "The 2015 Karachi heatwave killed more than 1,200 people; heatwave frequency has risen fivefold in three decades.", source: "Express Tribune (25 May 2025)", url: "https://tribune.com.pk/story/2547633/the-scorching-new-normal-in-pakistan?amp=1" },
      { text: "Karachi is among Asian megacities projected to heat a further 2–7 °C from the urban heat island effect.", source: "UN ESCAP, Asia-Pacific Disaster Report 2025 (via Arab News Pakistan)" },
    ],
    sources: [
      { label: "Dawn — Pakistan experiences back-to-back warmest years (12 Jun 2026)", url: "https://www.dawn.com/news/2007224/pakistan-experiences-back-to-back-warmest-years" },
      { label: "WHO EMRO — Monsoon Floods Situation Report #8 (8 Sep 2025)", url: "https://www.emro.who.int/images/stories/pakistan/Health-Emergency-Situation-Report-Monsoon-Floods-8-September-2025.pdf" },
      { label: "Dunya News — Karachi feels-like 54 degrees (PMD)", url: "https://dunyanews.tv/en/Pakistan/956556-karachi-feels-like-54-degrees-as-heatwave-intensifies-across-sindh" },
      { label: "Express Tribune — The scorching new normal (25 May 2025)", url: "https://tribune.com.pk/story/2547633/the-scorching-new-normal-in-pakistan?amp=1" },
      { label: "UN ESCAP — Asia-Pacific Disaster Report 2025" },
    ],
    related: [
      { href: "/climate/water", label: "Water & Freshwater" },
      { href: "/climate/adaptation", label: "Climate Adaptation & Resilience" },
      { href: "/marine-pollution", label: "Marine Pollution Guide" },
    ],
  },
  {
    slug: "global-warming",
    title: "Global Warming",
    eyebrow: "Explore Climate & Environment · Global Warming",
    intro: [
      "Global warming is the long-term rise in the Earth's average surface temperature. It is the warming part of climate change: as the planet warms, weather patterns, seas, ice and ecosystems shift with it.",
      "This page explains what global warming is, why it happens, who it affects, and what can slow it down — in plain language, without invented numbers.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "The planet is heating up because human activity has increased the amount of heat-trapping gases in the atmosphere. A warmer planet means hotter heatwaves, warmer oceans, melting ice, rising seas and changing rainfall.",
          "Global warming is measured over decades, not from a single hot day. One cold week does not disprove it, and one hot week does not prove it — the long-term trend is what matters.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Burning coal, oil and gas for energy, transport and industry releases carbon dioxide. Cutting down forests removes trees that absorb carbon dioxide, and farming, waste and some industries add methane and other heat-trapping gases.",
          "These gases let sunlight reach the Earth but slow the heat escaping back to space, so the surface and lower atmosphere warm.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Everyone, but not equally. Coastal communities face rising seas and stronger storm surges, farmers face shifting rains and droughts, and cities face dangerous heat. People with the least money and protection usually suffer first and most.",
          "Wildlife is affected too: habitats move or shrink, coral reefs bleach in warm water, and species that cannot move or adapt decline.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "The main solution is to cut emissions: generate electricity from clean sources such as solar and wind, use energy efficiently, make transport cleaner, protect and restore forests, and reduce waste.",
          "At the same time, communities adapt: heat action plans, flood defences, drought-ready farming and early-warning systems reduce harm while emissions fall.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellites, weather stations, ocean sensors and ice measurements track warming directly, so progress can be checked against evidence rather than claims.",
          "Clean-energy technology, better batteries, efficient buildings and open climate data all help turn intentions into measurable cuts.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can learn how temperature records are built, explore open climate data, and explain the evidence plainly to others. Communities can plant and protect trees, save energy and water, and prepare for heat and floods.",
          "Organisations can measure their emissions honestly, publish them, and follow a real reduction plan.",
        ],
      },
    ],
    facts: [
      { text: "Global warming refers to the long-term increase in the Earth's average surface temperature, driven mainly by human-caused greenhouse gas emissions.", source: "IPCC", url: "https://www.ipcc.ch/" },
      { text: "Warming oceans, melting ice and rising sea levels are among the observed consequences of a warming climate.", source: "IPCC", url: "https://www.ipcc.ch/" },
      { text: "Reducing greenhouse gas emissions and adapting to impacts are the two complementary responses to climate change.", source: "UNEP", url: "https://www.unep.org/" },
    ],
    sources: [
      { label: "IPCC — Intergovernmental Panel on Climate Change", url: "https://www.ipcc.ch/" },
      { label: "UNEP — UN Environment Programme", url: "https://www.unep.org/" },
    ],
    related: [
      { href: "/climate/greenhouse-gases", label: "Greenhouse Gas Emissions" },
      { href: "/climate/science", label: "Climate Science" },
      { href: "/climate/adaptation", label: "Adaptation & Resilience" },
    ],
  },
  {
    slug: "greenhouse-gases",
    title: "Greenhouse Gas Emissions",
    eyebrow: "Explore Climate & Environment · Greenhouse Gases",
    intro: [
      "Greenhouse gases are gases in the atmosphere that trap heat. Carbon dioxide, methane and nitrous oxide are the best known. Without any of them the Earth would be far colder; with too many, added too fast, the planet overheats.",
      "This page explains where these emissions come from and how they can be cut.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Human activity is adding greenhouse gases to the atmosphere faster than nature can remove them. The extra gases strengthen the greenhouse effect and warm the planet.",
          "Different gases stay in the atmosphere for different lengths of time and trap different amounts of heat, so cutting each of them matters in its own way.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Carbon dioxide comes mainly from burning coal, oil and gas, and from cutting down forests. Methane comes from livestock, rice farming, leaking oil and gas equipment, and rotting waste. Nitrous oxide comes largely from fertilisers and some industrial processes.",
          "Everyday activities — heating, driving, flying, manufacturing, farming and throwing food away — all connect back to one of these sources.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Emissions anywhere warm the climate everywhere, so no country can solve this alone — and the places that emitted least are often hit hardest by floods, droughts and heat.",
          "Some greenhouse gases also harm health directly or form air pollution, so cutting them cleans the air as well as slowing warming.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Replace fossil fuels with clean energy, use energy efficiently, electrify transport where possible, protect forests, farm in ways that release less methane and nitrous oxide, and stop wasting food.",
          "Fixing methane leaks from oil, gas and waste sites is one of the fastest ways to slow warming, because methane is powerful but short-lived compared with carbon dioxide.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Satellites and ground sensors can now detect large methane leaks and track carbon dioxide, making emissions harder to hide and easier to verify.",
          "Solar panels, wind turbines, batteries, heat pumps and efficient motors cut emissions at the source rather than cleaning up afterwards.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can audit where emissions come from in a school or home — energy, transport, food, waste — and test simple reductions. Communities can save energy, share transport and cut food waste.",
          "Organisations can count their emissions honestly, publish the count, and set dated reduction targets they report against.",
        ],
      },
    ],
    facts: [
      { text: "Carbon dioxide, methane and nitrous oxide are greenhouse gases that trap heat in the atmosphere; human activity has increased their concentrations.", source: "IPCC", url: "https://www.ipcc.ch/" },
      { text: "Burning fossil fuels and land-use change such as deforestation are the main human sources of carbon dioxide emissions.", source: "IPCC", url: "https://www.ipcc.ch/" },
      { text: "Cutting methane emissions is a recognised way to slow near-term warming while carbon dioxide cuts take effect.", source: "UNEP", url: "https://www.unep.org/" },
    ],
    sources: [
      { label: "IPCC — Intergovernmental Panel on Climate Change", url: "https://www.ipcc.ch/" },
      { label: "UNEP — UN Environment Programme", url: "https://www.unep.org/" },
    ],
    related: [
      { href: "/climate/global-warming", label: "Global Warming" },
      { href: "/climate/energy", label: "Energy & Sustainability" },
      { href: "/climate/science", label: "Climate Science" },
    ],
  },
  {
    slug: "air-pollution",
    title: "Air Pollution",
    eyebrow: "Explore Climate & Environment · Air Pollution",
    intro: [
      "Air pollution is the presence of harmful substances in the air we breathe — smoke, dust, fine particles and gases from vehicles, industry, burning and dust storms. It harms health, and heatwaves can make bad air worse.",
      "This page explains where air pollution comes from, who it affects, and what cleans the air.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Dirty air irritates lungs and hearts. Fine particles are especially dangerous because they are small enough to enter deep into the body, and children, older people and people with asthma or heart disease are at greatest risk.",
          "Air pollution is not only a city problem: smoke from cooking fires, crop burning and wildfires affects villages and towns too, indoors and outdoors.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Vehicles, factories, power plants, construction dust, waste burning, crop-residue burning and household fires all release particles and gases. Weather matters too: still, cold air can trap pollution near the ground, while heat and sunlight help form ozone.",
          "Some air pollutants are also greenhouse gases or form them, which is why clean-air and climate action often go together.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "People living near busy roads, industry or burning sites breathe the worst air, and they are often the people with the least power to move or complain. Outdoor workers, traffic police, street vendors and children walking to school are exposed for long hours.",
          "Pollution also settles on crops, soil and water, and soot on snow and ice can speed melting.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "Cleaner vehicles and public transport, clean household energy instead of smoky fires, controlling industrial emissions, stopping open waste burning, and managing construction dust all cut pollution at the source.",
          "Trees and green spaces help a little and cool streets, but they cannot substitute for cutting emissions — planting is support, not a solution on its own.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Air-quality monitors — official stations and smaller community sensors — show where and when air is worst, so action can be targeted and checked.",
          "Electric vehicles, clean cookstoves, filters and scrubbers on industrial stacks, and satellite observations of smoke and dust all help reduce or reveal pollution.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can track local air-quality readings, map pollution sources near their school, and present the evidence to local authorities. Communities can stop open burning, keep waste collected, and protect existing trees.",
          "Organisations can measure and publish their emissions, maintain vehicles and equipment, and switch to cleaner energy where they can.",
        ],
      },
    ],
    facts: [
      { text: "Air pollution is a major environmental risk to health, and fine particulate matter can penetrate deep into the lungs and bloodstream.", source: "WHO", url: "https://www.who.int/" },
      { text: "Household air pollution from smoky cooking and heating fuels is a recognised health risk, especially for women and children who spend more time near the fire.", source: "WHO", url: "https://www.who.int/" },
      { text: "Many air pollutants and greenhouse gases come from the same sources, so cutting one often cuts the other.", source: "UNEP", url: "https://www.unep.org/" },
    ],
    sources: [
      { label: "WHO — World Health Organization", url: "https://www.who.int/" },
      { label: "UNEP — UN Environment Programme", url: "https://www.unep.org/" },
    ],
    related: [
      { href: "/climate/pakistan", label: "Pakistan & Local Challenges" },
      { href: "/climate/energy", label: "Energy & Sustainability" },
      { href: "/solutions", label: "Solutions & Innovation" },
    ],
  },
  {
    slug: "waste-management",
    title: "Waste Management",
    eyebrow: "Explore Climate & Environment · Waste Management",
    intro: [
      "Waste management is how we handle what we throw away — collecting it, sorting it, reusing and recycling what we can, and disposing of the rest safely. Done badly, waste ends up in rivers, seas, streets and open dumps; done well, much of it gets a second life.",
      "This page explains why waste is a climate and health problem, and what better systems look like.",
    ],
    sections: [
      {
        heading: "What is the problem?",
        body: [
          "Uncollected waste blocks drains and worsens flooding, pollutes rivers and seas, and harms the animals that eat or get tangled in it. Open dumping and burning release smoke and toxic substances into air, soil and water.",
          "Rotting organic waste in dumps and landfills also releases methane, a powerful greenhouse gas, so waste is a climate problem as well as a cleanliness problem.",
        ],
      },
      {
        heading: "Why does it happen?",
        body: [
          "Waste grows when products are designed to be thrown away, packaging is excessive, and collection and recycling systems cannot keep up. Where collection is missing or irregular, dumping and burning fill the gap.",
          "Mixed waste is hard to recycle: food-soiled plastic, broken glass and chemicals contaminate materials that could otherwise be recovered.",
        ],
      },
      {
        heading: "Who and what is affected?",
        body: [
          "Communities near dumps and along polluted rivers bear the smell, smoke, disease risk and flooding. Waste pickers who sort recyclables by hand do essential work, often without protection or fair pay.",
          "Marine life is affected far from the source: plastic thrown away inland can travel down rivers to the sea and break into smaller pieces over time.",
        ],
      },
      {
        heading: "What solutions are available?",
        body: [
          "The order matters: reduce waste first, then reuse, then recycle, and only then dispose of what is left. Separating organic waste for composting, and recyclables for recovery, keeps most material out of dumps.",
          "Regular collection, safe disposal sites, and stopping open burning protect health while recycling and composting systems grow.",
        ],
      },
      {
        heading: "What technologies can help?",
        body: [
          "Sorting facilities, composting and biogas plants turn separated waste into materials, soil improver and energy. Capturing methane from landfill sites stops it reaching the atmosphere.",
          "Simple tracking — weighing collected waste, mapping dumping hotspots, publishing collection schedules — helps cities manage waste with evidence instead of guesswork.",
        ],
      },
      {
        heading: "What can students, communities and organisations do?",
        body: [
          "Students can audit school waste, set up separation bins, and compost food scraps. Communities can keep drains and streets clear, refuse unnecessary single-use plastic, and report dumping hotspots.",
          "Organisations can cut packaging, separate their waste streams, and buy recycled materials so recycling has a market.",
        ],
      },
    ],
    facts: [
      { text: "Organic waste decomposing in landfills and open dumps produces methane, a potent greenhouse gas.", source: "UNEP", url: "https://www.unep.org/" },
      { text: "Poorly managed waste pollutes air, soil and water and is a source of marine litter, including plastic reaching rivers and seas.", source: "UNEP", url: "https://www.unep.org/" },
      { text: "Reducing waste, reusing materials and recycling — in that order — is the recognised hierarchy for managing waste sustainably.", source: "UNEP", url: "https://www.unep.org/" },
    ],
    sources: [
      { label: "UNEP — UN Environment Programme", url: "https://www.unep.org/" },
      { label: "WHO — World Health Organization", url: "https://www.who.int/" },
    ],
    related: [
      { href: "/marine-pollution", label: "Marine Pollution Guide" },
      { href: "/climate/energy", label: "Energy & Sustainability" },
      { href: "/solutions", label: "Solutions & Innovation" },
    ],
  },
];

export const allClimateTopics: ClimateTopic[] = [...climateTopics, ...climateTopicsPart2];

export function getClimateTopic(slug: string): ClimateTopic | undefined {
  return allClimateTopics.find((t) => t.slug === slug);
}
