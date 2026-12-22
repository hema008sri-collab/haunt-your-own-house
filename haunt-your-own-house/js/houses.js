// 4 Playable Houses with 2D Cutaway Room Grids, Furniture & Signature Objects
window.HOUSES = [
  {
    id: 'cottage',
    name: 'Cozy Suburban Cottage',
    difficulty: 'Easy',
    diffClass: 'diff-easy',
    description: 'Warm amber lamps, floral wallpaper, 2 compact floors. Crowded rooms—separate family members before chaining haunts.',
    theme: {
      skyTop: '#131b2e',
      skyBot: '#212f4a',
      wallOuter: '#3d332d',
      wallInner: '#56473e',
      floorWood: '#6b4c35',
      warmTint: 'rgba(255, 198, 110, 0.24)',
      coldTint: 'rgba(110, 185, 255, 0.26)',
      hasRain: false,
      hasThunder: false
    },
    bounds: { x: 140, y: 150, w: 1000, h: 480 },
    floors: [
      { level: 1, y: 150, h: 240 }, // Upper floor
      { level: 0, y: 390, h: 240 }  // Ground floor
    ],
    rooms: [
      { id: 'bedroom', name: 'Master Bedroom', floor: 1, x: 140, y: 150, w: 340, h: 240, wallpaper: '#4a3d49' },
      { id: 'hall_up', name: 'Upstairs Hallway', floor: 1, x: 480, y: 150, w: 320, h: 240, wallpaper: '#443c38' },
      { id: 'teen_room', name: 'Teen Bedroom', floor: 1, x: 800, y: 150, w: 340, h: 240, wallpaper: '#364454' },
      { id: 'kitchen', name: 'Kitchen', floor: 0, x: 140, y: 390, w: 330, h: 240, wallpaper: '#4e4838' },
      { id: 'living', name: 'Living Room', floor: 0, x: 470, y: 390, w: 430, h: 240, wallpaper: '#4d3a34' },
      { id: 'porch', name: 'Front Porch', floor: 0, x: 900, y: 390, w: 240, h: 240, wallpaper: '#263447', isOutdoor: true }
    ],
    stairs: [
      { x: 560, y1: 390, y2: 630, topY: 310, botY: 550 }
    ],
    objects: [
      { id: 'clock', name: 'Grandfather Clock', room: 'living', x: 640, y: 545, w: 38, h: 80, haunt: 'dead_air', icon: '🕰️', hideSpot: true },
      { id: 'kettle', name: 'Unplugged Teakettle', room: 'kitchen', x: 265, y: 555, w: 32, h: 30, haunt: 'voice_mimicry', icon: '🫖', hideSpot: false },
      { id: 'chimes', name: 'Porch Wind Chimes', room: 'porch', x: 1020, y: 445, w: 28, h: 48, haunt: 'frost_creep', icon: '🎐', hideSpot: false },
      { id: 'mirror_hall', name: 'Hallway Mirror', room: 'hall_up', x: 620, y: 270, w: 42, h: 66, haunt: 'uncanny_mirror', icon: '🪞', hideSpot: false },
      { id: 'sugar_jar', name: 'Sugar Jar', room: 'kitchen', x: 355, y: 555, w: 24, h: 26, haunt: 'wet_footprints', icon: '🫙', hideSpot: false },
      { id: 'radio', name: 'Vintage Radio', room: 'living', x: 770, y: 560, w: 36, h: 28, haunt: 'dead_air', icon: '📻', hideSpot: false },
      { id: 'wardrobe', name: 'Oak Wardrobe', room: 'bedroom', x: 210, y: 295, w: 56, h: 90, haunt: 'doorway_lean', icon: '🚪', hideSpot: true, highRisk: true },
      { id: 'lamp_up', name: 'Hallway Lamp', room: 'hall_up', x: 520, y: 285, w: 30, h: 55, haunt: 'shadow_delay', icon: '🛋️', hideSpot: false },
      { id: 'teen_mirror', name: 'Vanity Mirror', room: 'teen_room', x: 960, y: 285, w: 40, h: 60, haunt: 'phone_hijack', icon: '📱', hideSpot: false, highRisk: true },
      { id: 'dining_chairs', name: 'Dining Chairs', room: 'kitchen', x: 410, y: 575, w: 46, h: 44, haunt: 'wrong_room', icon: '🪑', hideSpot: true },
      { id: 'bed_master', name: 'Four-Poster Bed', room: 'bedroom', x: 360, y: 335, w: 92, h: 50, haunt: 'ceiling_crawl', icon: '🛏️', hideSpot: true, highRisk: true }
    ],
    windows: [
      { room: 'bedroom', x: 290, y: 205, w: 54, h: 64 },
      { room: 'teen_room', x: 880, y: 205, w: 54, h: 64 },
      { room: 'living', x: 540, y: 445, w: 68, h: 66 }
    ]
  },

  {
    id: 'penthouse',
    name: 'Minimalist Glass Penthouse',
    difficulty: 'Medium',
    diffClass: 'diff-medium',
    description: 'Sleek concrete, skyline glass, cold blue LEDs. Huge sightlines and smart security cameras—trigger power surges for blind spots.',
    theme: {
      skyTop: '#0b1526',
      skyBot: '#1b2c47',
      wallOuter: '#27303d',
      wallInner: '#364150',
      floorWood: '#465261',
      warmTint: 'rgba(170, 215, 255, 0.18)',
      coldTint: 'rgba(90, 210, 255, 0.28)',
      hasRain: false,
      hasThunder: false,
      hasCameras: true
    },
    bounds: { x: 120, y: 145, w: 1040, h: 490 },
    floors: [
      { level: 1, y: 145, h: 245 },
      { level: 0, y: 390, h: 245 }
    ],
    rooms: [
      { id: 'studio', name: 'Glass Studio', floor: 1, x: 120, y: 145, w: 360, h: 245, wallpaper: '#283240' },
      { id: 'gallery', name: 'Skyline Gallery', floor: 1, x: 480, y: 145, w: 360, h: 245, wallpaper: '#2d3746' },
      { id: 'master_suite', name: 'Master Suite', floor: 1, x: 840, y: 145, w: 320, h: 245, wallpaper: '#25303d' },
      { id: 'smart_kitchen', name: 'Smart Kitchen', floor: 0, x: 120, y: 390, w: 360, h: 245, wallpaper: '#303b4a' },
      { id: 'atrium', name: 'Atrium Lounge', floor: 0, x: 480, y: 390, w: 420, h: 245, wallpaper: '#2a3442' },
      { id: 'balcony', name: 'Skyline Terrace', floor: 0, x: 900, y: 390, w: 260, h: 245, wallpaper: '#1b2638', isOutdoor: true }
    ],
    stairs: [
      { x: 640, y1: 390, y2: 635, topY: 310, botY: 555 }
    ],
    cameras: [
      { id: 'cam1', room: 'gallery', x: 510, y: 175, dir: 1, range: 230 },
      { id: 'cam2', room: 'atrium', x: 865, y: 420, dir: -1, range: 240 }
    ],
    objects: [
      { id: 'smart_hub', name: 'Smart Home Hub', room: 'atrium', x: 690, y: 560, w: 32, h: 30, haunt: 'voice_mimicry', icon: '🔊', hideSpot: false },
      { id: 'robot_vac', name: 'Robot Vacuum', room: 'smart_kitchen', x: 260, y: 605, w: 38, h: 22, haunt: 'wet_footprints', icon: '🤖', hideSpot: false },
      { id: 'auto_blinds', name: 'Automatic Blinds', room: 'studio', x: 240, y: 205, w: 80, h: 64, haunt: 'blackout_pulse', icon: '🪟', hideSpot: false },
      { id: 'breaker', name: 'Smart Breaker (Surge)', room: 'smart_kitchen', x: 160, y: 510, w: 34, h: 48, haunt: 'blackout_pulse', icon: '⚡', hideSpot: false, disablesCameras: true },
      { id: 'glass_mirror', name: 'Frameless Mirror', room: 'gallery', x: 740, y: 265, w: 48, h: 72, haunt: 'uncanny_mirror', icon: '🪞', hideSpot: false },
      { id: 'sofa_mod', name: 'Modular Sofa', room: 'atrium', x: 540, y: 575, w: 96, h: 48, haunt: 'wrong_room', icon: '🛋️', hideSpot: true },
      { id: 'led_strip', name: 'Hallway LED Strip', room: 'gallery', x: 570, y: 260, w: 40, h: 55, haunt: 'shadow_delay', icon: '💡', hideSpot: false },
      { id: 'ring_light', name: 'Vlog Ring Light', room: 'studio', x: 380, y: 295, w: 36, h: 64, haunt: 'phone_hijack', icon: '📱', hideSpot: false, highRisk: true },
      { id: 'bed_mod', name: 'Platform Bed', room: 'master_suite', x: 960, y: 335, w: 96, h: 48, haunt: 'ceiling_crawl', icon: '🛏️', hideSpot: true, highRisk: true },
      { id: 'terrace_glass', name: 'Terrace Glass', room: 'balcony', x: 1020, y: 500, w: 54, h: 76, haunt: 'frost_creep', icon: '❄️', hideSpot: false }
    ],
    windows: [
      { room: 'studio', x: 240, y: 195, w: 110, h: 90 },
      { room: 'gallery', x: 600, y: 195, w: 110, h: 90 },
      { room: 'atrium', x: 560, y: 440, w: 120, h: 95 }
    ]
  },

  {
    id: 'manor',
    name: 'Victorian Cliffside Manor',
    difficulty: 'Hard',
    diffClass: 'diff-hard',
    description: '3 sprawling floors, attic & basement, velvet curtains, secret behind-the-wall passages. Vast patrols and Exorcist threats.',
    theme: {
      skyTop: '#0d0c1a',
      skyBot: '#1f1933',
      wallOuter: '#33222b',
      wallInner: '#472d39',
      floorWood: '#4f3529',
      warmTint: 'rgba(255, 175, 100, 0.22)',
      coldTint: 'rgba(115, 165, 255, 0.28)',
      hasRain: true,
      hasThunder: false
    },
    bounds: { x: 110, y: 95, w: 1060, h: 570 },
    floors: [
      { level: 2, y: 95, h: 190 },  // Attic / Upper
      { level: 1, y: 285, h: 190 }, // Main Floor
      { level: 0, y: 475, h: 190 }  // Basement / Cellar
    ],
    rooms: [
      { id: 'attic', name: 'Dusty Attic', floor: 2, x: 110, y: 95, w: 520, h: 190, wallpaper: '#362c38' },
      { id: 'nursery', name: 'East Wing Study', floor: 2, x: 630, y: 95, w: 540, h: 190, wallpaper: '#3e2934' },
      { id: 'parlor', name: 'Grand Parlor', floor: 1, x: 110, y: 285, w: 420, h: 190, wallpaper: '#4b2a34' },
      { id: 'foyer', name: 'Manor Foyer', floor: 1, x: 530, y: 285, w: 340, h: 190, wallpaper: '#442b29' },
      { id: 'dining', name: 'Dining Hall', floor: 1, x: 870, y: 285, w: 300, h: 190, wallpaper: '#3d282f' },
      { id: 'cellar', name: 'Wine Cellar', floor: 0, x: 110, y: 475, w: 530, h: 190, wallpaper: '#2b242c' },
      { id: 'boiler', name: 'Furnace & Crypt', floor: 0, x: 640, y: 475, w: 530, h: 190, wallpaper: '#24232c' }
    ],
    stairs: [
      { x: 680, y1: 285, y2: 475, topY: 215, botY: 405 },
      { x: 420, y1: 475, y2: 665, topY: 405, botY: 595 }
    ],
    objects: [
      { id: 'portrait', name: 'Tracking Oil Portrait', room: 'foyer', x: 690, y: 365, w: 44, h: 64, haunt: 'portrait_turn', icon: '🖼️', hideSpot: false, highRisk: true },
      { id: 'piano', name: 'Self-Playing Piano', room: 'parlor', x: 240, y: 405, w: 72, h: 60, haunt: 'dead_air', icon: '🎹', hideSpot: true },
      { id: 'dumbwaiter', name: 'Rattling Dumbwaiter', room: 'dining', x: 1030, y: 385, w: 42, h: 72, haunt: 'voice_mimicry', icon: '🛎️', hideSpot: true },
      { id: 'doll', name: 'Porcelain Doll', room: 'attic', x: 310, y: 230, w: 28, h: 38, haunt: 'portrait_turn', icon: '🪆', hideSpot: false, highRisk: true },
      { id: 'mirror_manor', name: 'Gilded Mirror', room: 'nursery', x: 880, y: 190, w: 44, h: 68, haunt: 'uncanny_mirror', icon: '🪞', hideSpot: false },
      { id: 'chandelier', name: 'Crystal Chandelier', room: 'foyer', x: 610, y: 325, w: 48, h: 42, haunt: 'blackout_pulse', icon: '🕯️', hideSpot: false },
      { id: 'furnace', name: 'Cast-Iron Furnace', room: 'boiler', x: 890, y: 580, w: 68, h: 75, haunt: 'frost_creep', icon: '🔥', hideSpot: true },
      { id: 'wine_rack', name: 'Oak Wine Rack', room: 'cellar', x: 260, y: 585, w: 66, h: 70, haunt: 'wet_footprints', icon: '🍷', hideSpot: true },
      { id: 'dining_set', name: 'Velvet Dining Chairs', room: 'dining', x: 940, y: 415, w: 54, h: 48, haunt: 'wrong_room', icon: '🪑', hideSpot: false },
      { id: 'attic_bed', name: 'Canopy Daybed', room: 'nursery', x: 730, y: 230, w: 86, h: 46, haunt: 'ceiling_crawl', icon: '🛏️', hideSpot: true, highRisk: true }
    ],
    windows: [
      { room: 'attic', x: 190, y: 145, w: 54, h: 62 },
      { room: 'parlor', x: 170, y: 335, w: 60, h: 72 },
      { room: 'dining', x: 1080, y: 335, w: 54, h: 72 }
    ]
  },

  {
    id: 'bungalow',
    name: 'Traditional Courtyard Bungalow',
    difficulty: 'Expert',
    diffClass: 'diff-expert',
    description: 'Terracotta tiles, carved wooden pillars, open-air rain-filled courtyard. Diagonal sightlines & camphor incense, masked by thunder.',
    theme: {
      skyTop: '#0d1522',
      skyBot: '#182b3a',
      wallOuter: '#4a3123',
      wallInner: '#61412e',
      floorWood: '#7a4b32',
      warmTint: 'rgba(255, 188, 92, 0.24)',
      coldTint: 'rgba(95, 195, 220, 0.28)',
      hasRain: true,
      hasThunder: true
    },
    bounds: { x: 120, y: 145, w: 1040, h: 490 },
    floors: [
      { level: 1, y: 145, h: 245 },
      { level: 0, y: 390, h: 245 }
    ],
    rooms: [
      { id: 'west_veranda', name: 'West Veranda', floor: 1, x: 120, y: 145, w: 340, h: 245, wallpaper: '#523828' },
      { id: 'upper_gallery', name: 'Carved Gallery', floor: 1, x: 460, y: 145, w: 360, h: 245, wallpaper: '#4b3326' },
      { id: 'east_quarters', name: 'East Quarters', floor: 1, x: 820, y: 145, w: 340, h: 245, wallpaper: '#573b2b' },
      { id: 'kitchen_clay', name: 'Clay Hearth Kitchen', floor: 0, x: 120, y: 390, w: 330, h: 245, wallpaper: '#593b2a' },
      { id: 'courtyard', name: 'Rainy Central Courtyard', floor: 0, x: 450, y: 390, w: 380, h: 245, wallpaper: '#1b2c38', isOutdoor: true },
      { id: 'prayer_hall', name: 'Lantern Hall', floor: 0, x: 830, y: 390, w: 330, h: 245, wallpaper: '#4a3125' }
    ],
    stairs: [
      { x: 380, y1: 390, y2: 635, topY: 310, botY: 555 },
      { x: 880, y1: 390, y2: 635, topY: 310, botY: 555 }
    ],
    objects: [
      { id: 'swing', name: 'Courtyard Swing', room: 'courtyard', x: 610, y: 520, w: 68, h: 86, haunt: 'wrong_room', icon: '🪑', hideSpot: true },
      { id: 'brass_bells', name: 'Hanging Brass Bells', room: 'upper_gallery', x: 640, y: 205, w: 42, h: 46, haunt: 'voice_mimicry', icon: '🔔', hideSpot: false },
      { id: 'ceiling_fan', name: 'Strobing Ceiling Fan', room: 'prayer_hall', x: 990, y: 425, w: 64, h: 32, haunt: 'shadow_delay', icon: '🌀', hideSpot: false },
      { id: 'brass_kettle', name: 'Brass Chai Kettle', room: 'kitchen_clay', x: 245, y: 555, w: 32, h: 32, haunt: 'dead_air', icon: '🫖', hideSpot: false },
      { id: 'carved_mirror', name: 'Teakwood Mirror', room: 'east_quarters', x: 980, y: 270, w: 42, h: 66, haunt: 'uncanny_mirror', icon: '🪞', hideSpot: false },
      { id: 'rain_tiles', name: 'Terracotta Walk', room: 'courtyard', x: 520, y: 605, w: 50, h: 22, haunt: 'wet_footprints', icon: '👣', hideSpot: false },
      { id: 'lantern_pillar', name: 'Brass Lantern Pillar', room: 'west_veranda', x: 240, y: 265, w: 36, h: 72, haunt: 'blackout_pulse', icon: '🏮', hideSpot: true },
      { id: 'charpai', name: 'Woven Daybed', room: 'east_quarters', x: 870, y: 335, w: 88, h: 46, haunt: 'ceiling_crawl', icon: '🛏️', hideSpot: true, highRisk: true },
      { id: 'phone_tripod', name: 'Courtyard Vlog Tripod', room: 'courtyard', x: 740, y: 555, w: 32, h: 64, haunt: 'phone_hijack', icon: '📱', hideSpot: false, highRisk: true },
      { id: 'door_carved', name: 'Carved Archway', room: 'prayer_hall', x: 855, y: 530, w: 44, h: 86, haunt: 'doorway_lean', icon: '🚪', hideSpot: true, highRisk: true }
    ],
    windows: [
      { room: 'west_veranda', x: 170, y: 205, w: 54, h: 64 },
      { room: 'east_quarters', x: 1050, y: 205, w: 54, h: 64 },
      { room: 'prayer_hall', x: 1040, y: 455, w: 58, h: 68 }
    ]
  }
];
