/** Climate content data for the transformed homepage and hub pages.
 * Every fact below was verified against its named source before it was
 * written here. No invented statistics. Images are files already on the
 * site, all licensed (NASA public domain, CC, or AstolixGen's own). */

export interface ClimateSlide {
  title: string;
  text: string;
  fact: string;
  source: string;
  image: string;
  imageAlt: string;
  imageCredit: string;
  href: string;
  cta: string;
}

export const climateSlides: ClimateSlide[] = [
  {
    title: "Our Changing Climate",
    text: "Temperatures are rising and weather patterns are shifting. Understanding the change is the first step to living with it.",
    fact: "January–September 2026 averaged 1.47 °C above the 1850–1900 baseline — among the four warmest years on record.",
    source: "WMO, State of the Climate Update 2026 (9 Nov 2026)",
    image: "/blog/2026-climate-warning-wordie-glacier.jpg",
    imageAlt: "Wordie Glacier, Antarctica, photographed from the air",
    imageCredit: "Photo: NASA / Michael Studinger (public domain)",
    href: "/climate/science",
    cta: "Learn climate science",
  },
  {
    title: "Ocean Pollution",
    text: "Oil, plastic and waste reach the sea from ships, rivers and coasts. Satellites help us see what the eye cannot.",
    fact: "Satellite systems flag possible oil slicks — every detection stays labelled “potential” until an official source confirms it.",
    source: "SkyTruth Cerulean; AstolixGen BlueGuard AI",
    image: "/blog/why-satellite-maps-often-show-potential-oil-slicks-german-bight.jpg",
    imageAlt: "Satellite view of potential oil slicks in the German Bight",
    imageCredit: "Image: AstolixGen — satellite monitoring explainer",
    href: "/marine-pollution",
    cta: "Read the marine pollution guide",
  },
  {
    title: "Extreme Weather",
    text: "Heatwaves, wildfires, floods and storms are becoming more frequent and more intense — and they hit coastal and poor communities first.",
    fact: "EU wildfires burned about 680,000 hectares by late September 2026 — roughly twice the 2006–2025 average.",
    source: "European Forest Fire Information Service (EFFIS), via Zero Carbon Analytics",
    image: "/blog/2026-climate-warning-wildfire-smoke.jpg",
    imageAlt: "Wildfire smoke seen from satellite",
    imageCredit: "Photo: NASA MODIS (public domain)",
    href: "/climate/adaptation",
    cta: "See how communities adapt",
  },
  {
    title: "Biodiversity Under Pressure",
    text: "Warming seas, habitat loss and pollution are squeezing wildlife on land and in the ocean — including the reefs that feed and protect coasts.",
    fact: "84% of the world’s reef area was exposed to bleaching-level heat stress in the fourth global bleaching event, January 2023 to mid-2025.",
    source: "NOAA Coral Reef Watch",
    image: "/blog/2026-climate-warning-coral-bleaching.jpg",
    imageAlt: "Bleached coral on a reef",
    imageCredit: "Photo: Caitlin Seaview Survey",
    href: "/climate/land",
    cta: "Explore land and biodiversity",
  },
  {
    title: "Water Security",
    text: "Too much water in one season, too little in the next. Floods and scarcity are two sides of the same climate problem.",
    fact: "Pakistan’s 2025 monsoon floods killed 910 people and affected over 5 million, 26 June – 6 September 2025.",
    source: "WHO EMRO / NDMA, September 2025",
    image: "/blog/2026-climate-warning-flood-satellite.jpg",
    imageAlt: "Satellite view of flooding in Pakistan, August 2022",
    imageCredit: "Photo: NASA MODIS (public domain)",
    href: "/climate/water",
    cta: "Explore water and freshwater",
  },
  {
    title: "Technology for Climate Action",
    text: "AI, satellites, sensors and open data turn raw observations into warnings, maps and decisions — for anyone, not just experts.",
    fact: "Google Flood Hub gives river-flood forecasts up to 7 days ahead, in 80 countries.",
    source: "Google Flood Hub",
    image: "/blog/watching-the-sea-marine-pollution-monitoring.jpg",
    imageAlt: "Satellite monitoring of the sea",
    imageCredit: "Image: AstolixGen — marine monitoring",
    href: "/blueguard",
    cta: "Discover BlueGuard AI",
  },
];

export interface ChallengeCard {
  title: string;
  desc: string;
  href: string;
}

export const climateChallenges: ChallengeCard[] = [
  { title: "Global warming", desc: "The planet is heating — and the last decade holds the warmest years on record.", href: "/climate/global-warming" },
  { title: "Greenhouse gas emissions", desc: "Carbon dioxide and other gases trap heat. Where they come from, and how to cut them.", href: "/climate/greenhouse-gases" },
  { title: "Ocean pollution", desc: "Oil, plastic and waste damage the sea that feeds and protects coastal people.", href: "/marine-pollution" },
  { title: "Deforestation", desc: "Forests store carbon and shelter wildlife. Losing them speeds warming.", href: "/climate/land" },
  { title: "Biodiversity loss", desc: "Species and habitats are disappearing — on land and under water.", href: "/climate/land" },
  { title: "Air pollution", desc: "Smoke, dust and fumes harm health — and heatwaves make bad air worse.", href: "/climate/air-pollution" },
  { title: "Water scarcity", desc: "Freshwater is unevenly shared, and demand keeps growing.", href: "/climate/water" },
  { title: "Waste management", desc: "What we throw away ends up in rivers, seas and landfills — or gets a second life.", href: "/climate/waste-management" },
  { title: "Extreme weather", desc: "Floods, heatwaves, droughts and storms — and how communities prepare.", href: "/climate/adaptation" },
  { title: "Coastal vulnerability", desc: "Rising seas, erosion and storms threaten the places where millions live.", href: "/climate/oceans" },
];

export interface HubCategory {
  title: string;
  desc: string;
  href: string;
  image?: string;
  imageCredit?: string;
}

export const hubCategories: HubCategory[] = [
  { title: "Climate Science", desc: "What climate change is, why it happens, and how scientists know.", href: "/climate/science", image: "/images/batch-a/science.jpg", imageCredit: "Photo: NASA / Apollo 17 crew (Public domain)" },
  { title: "Oceans & Marine Environment", desc: "Marine pollution, oil spills, warming seas, coral reefs and coasts.", href: "/climate/oceans", image: "/images/batch-a/oceans.jpg", imageCredit: "Photo: Dr. Ondřej Havelka (CC BY-SA 4.0)" },
  { title: "Land, Forests & Biodiversity", desc: "Deforestation, soil, wildlife and restoring ecosystems.", href: "/climate/land", image: "/images/batch-a/land.jpg", imageCredit: "Photo: Vyacheslav Argenberg (CC BY 4.0)" },
  { title: "Water & Freshwater", desc: "Scarcity, groundwater, river pollution, floods and drinking water.", href: "/climate/water", image: "/images/batch-a/water.jpg", imageCredit: "Photo: Basile Morin (CC BY-SA 4.0)" },
  { title: "Energy & Sustainability", desc: "Solar and wind, efficiency, low-carbon tech and the circular economy.", href: "/climate/energy", image: "/images/batch-a/energy.jpg", imageCredit: "Photo: Partonez (CC BY-SA 4.0)" },
  { title: "Climate Adaptation & Resilience", desc: "Heatwaves, flood-ready communities, coastal protection and preparedness.", href: "/climate/adaptation", image: "/images/batch-a/adaptation.jpg", imageCredit: "Photo: Kingshuk Mondal (CC BY 4.0)" },
];

export const MIT_NOTE =
  "AstolixGen’s climate innovation work is being developed as part of our application to the MIT Climate & Energy Prize 2026–27 — a student entrepreneurship competition for climate solutions. Our focus areas: water resources and ocean conservation, climate services and software, climate adaptation, and environmental monitoring.";
