/* =========================================================
   VICE SIX — wallpaper catalogue
   Add a new wallpaper by dropping a JPG in assets/wallpapers/,
   (optionally) a WebP thumbnail in assets/thumbs/, and adding
   an entry below. `orientation` is "portrait", "landscape" or
   "square". Tags power the filters.
   ========================================================= */

window.VICE_SIX_WALLPAPERS = [
  {
    id: "the-crew",
    title: "The Whole Crew",
    file: "assets/wallpapers/the-crew.jpg",
    thumb: "assets/thumbs/the-crew.webp",
    width: 736,
    height: 1308,
    orientation: "portrait",
    kb: 247,
    tags: ["characters", "city", "neon"],
    accent: "#ff2d95",
    description: "The whole cast stacked under a neon sunset — helicopters, palms, and a city that knows their names."
  },
  {
    id: "ocean-drive",
    title: "Ocean Drive",
    file: "assets/wallpapers/ocean-drive.jpg",
    thumb: "assets/thumbs/ocean-drive.webp",
    width: 736,
    height: 1308,
    orientation: "portrait",
    kb: 154,
    tags: ["sunset", "city", "cars"],
    accent: "#ff6db5",
    description: "Palm shade, pink clouds, and a boulevard that never quite dries. Cruise it top-down."
  },
  {
    id: "city-overlook",
    title: "City Overlook",
    file: "assets/wallpapers/city-overlook.jpg",
    thumb: "assets/thumbs/city-overlook.webp",
    width: 736,
    height: 414,
    orientation: "landscape",
    kb: 130,
    tags: ["sunset", "city", "characters", "cars"],
    accent: "#ff7a3d",
    description: "A front-row seat to the skyline, halfway between trouble and the sunset."
  },
  {
    id: "golden-coast",
    title: "Golden Coast",
    file: "assets/wallpapers/golden-coast.jpg",
    thumb: "assets/thumbs/golden-coast.webp",
    width: 736,
    height: 1104,
    orientation: "portrait",
    kb: 242,
    tags: ["sunset", "city"],
    accent: "#ff9a4d",
    description: "Sunset over the bay, a helicopter overhead, and every tower on the skyline catching the last light."
  },
  {
    id: "sunset-riders",
    title: "Sunset Riders",
    file: "assets/wallpapers/sunset-riders.jpg",
    thumb: "assets/thumbs/sunset-riders.webp",
    width: 736,
    height: 736,
    orientation: "square",
    kb: 90,
    tags: ["sunset", "cars", "characters"],
    accent: "#ff8a5c",
    description: "Two outlaws, a silver muscle car, and the last of the daylight. Peak Leonida postcard energy."
  },
  {
    id: "vice-hotel",
    title: "Vice Hotel",
    file: "assets/wallpapers/vice-hotel.jpg",
    thumb: "assets/thumbs/vice-hotel.webp",
    width: 736,
    height: 1308,
    orientation: "portrait",
    kb: 197,
    tags: ["neon", "cars", "city"],
    accent: "#ff2d8d",
    description: "Neon on the wet asphalt, a warm V8 at idle, and a vacancy sign with your name on it."
  },
  {
    id: "ocean-view",
    title: "Ocean View",
    file: "assets/wallpapers/ocean-view.jpg",
    thumb: "assets/thumbs/ocean-view.webp",
    width: 736,
    height: 1308,
    orientation: "portrait",
    kb: 140,
    tags: ["neon", "cars", "city"],
    accent: "#b44cff",
    description: "The Ferris wheel is spinning, the boulevard is glowing, and the VICE6 is parked exactly where it shouldn't be."
  },
  {
    id: "palm-static",
    title: "Palm Static",
    file: "assets/wallpapers/palm-static.jpg",
    thumb: "assets/thumbs/palm-static.webp",
    width: 735,
    height: 413,
    orientation: "landscape",
    kb: 41,
    tags: ["minimal", "sunset"],
    accent: "#c084fc",
    description: "Less noise, more glow. The logo, the palms, and that endless gradient sky."
  }
];
