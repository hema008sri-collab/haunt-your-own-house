# 👻 Haunt Your Own House

> A cozy-spooky 2D cross-section **Reverse Horror** stealth-puzzle game where you play as a polite, slightly grumpy former homeowner trying to subtly scare a noisy new family out of *your* house—without breaking your furniture, getting caught on camera, or summoning an exorcist.

![Status](https://img.shields.io/badge/status-in%20development-amber)
![Tech](https://img.shields.io/badge/tech-HTML5%20Canvas%20%7C%20JavaScript%20%7C%20Web%20Audio-teal)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## 🎮 Concept & Core Loop

Instead of running from monsters, you *are* the haunting—and subtlety is your greatest weapon. 

* **Objective:** Push every family member's **Nerves Meter** to 100% so they peacefully pack up and move out before **Suspicion** hits 100% (calling in a priest/exorcist).
* **Chain, Don't Spam:** Repeating the same haunt makes the family assume bad wiring or a prank, spiking Suspicion. Chaining *different* scares while a target is alone (e.g., *tipping a sugar jar → radio static → door clicking shut*) multiplies Fear with minimal risk.
* **Diegetic UI:** No cluttered floating health bars. Fear shows up in character body language (nervous glances, breath fog, speed-walking), while Suspicion pulses as a soft purple incense vignette around the screen edges.

---

## ✨ Key Features

### 1. Multi-Tiered Scare Arsenal
* **Psychological Mind-Games:** Uncanny Mirror lag, Shadow Delay, Voice Mimicry in empty rooms, and subtle furniture swaps.
* **Atmospheric & Sensory Haunts:** Wet footprints leading behind chairs, Dead-Air Static followed by inside-wall tapping, Blackout Pulses, and window Frost Creep.
* **High-Risk "Desperation" Haunts:** Ceiling Crawls, tracking portrait eyes, Phone Screen Hijacks, and last-second Doorway Leans.

### 2. Distinct Family Archetypes (AI Behaviors)
* **The Skeptic (Dad):** Fixes fuses and checks odd noises; calls an electrician if lights fail too often.
* **The Believer (Mom):** Reacts strongly to cold drafts and whispers; lights **scented sage/incense** creating temporary blocked safe zones.
* **The Influencer (Teen):** Films hallway vlogs; high risk of catching you on camera if you move in frame.
* **The Toddler / Dog:** Completely fearless—giggles or points straight at where you are hiding, tipping off the adults.

### 3. Four Playable Houses
| House | Difficulty | Signature Mechanics |
| :--- | :---: | :--- |
| **Cozy Suburban Cottage** | Easy | Compact 2-floor layout, grandfather clock, unplugged teakettle, tight room crowds |
| **Minimalist Glass Penthouse** | Medium | Huge line-of-sight, smart home hub whispers, robot vacuum, security cameras |
| **Victorian Cliffside Manor** | Hard | 3 sprawling floors, secret wall passages, tracking oil portraits, self-playing piano |
| **Traditional Courtyard Bungalow** | Expert | Open-air rain-filled courtyard, diagonal sightlines, thunder audio masking, camphor safe zones |

### 4. 7-Day Campaign & Multiple Endings
* Escalates from **Days 1–2** (unpacking & onboarding) to **Day 7** (stormy midnight finale against an Exorcist).
* **3:00 AM Midnight Prep Phase:** Rearrange small objects, spend **Ectoplasm** on upgrades (*Long Reach*, *Silent Drift*, *Poltergeist Combo*), and earn **House Integrity Bonus** stars.
* **3 Endings:** *Peaceful Eviction* (Best), *Viral Sensation* (Comedic), and *Exorcism Fail* (Lose State).

---

## 🕹️ Controls

| Key | Action |
| :--- | :--- |
| `WASD` / `Arrow Keys` | Glide through rooms and pass straight through walls |
| `E` / `Left Click` | Possess or trigger a hauntable object |
| `Space` | Release a Cold Draft / Whisper |
| `Shift` | Hide in shadows or slip into nearby furniture |

---

## 🛠️ Tech Stack

* **Frontend / Rendering:** HTML5 Canvas (2D cutaway dollhouse view, dynamic two-tone lighting & shadow masks)
* **Game Logic:** Vanilla JavaScript (ES6+), finite state machine (`MENU` → `DAY` → `NIGHT` → `EXORCIST_CHASE` → `WIN` / `LOSE`)
* **Audio:** Procedural Web Audio API synthesis (floorboard creaks, rain, whispers, kettle whistle, heartbeat)
* **Styling & Deployment:** CSS3, designed to be lightweight and playable directly via **GitHub Pages**

---

## 🗺️ Roadmap

- [x] Core game design document & risk/reward scare balancing
- [x] 4-house progressive difficulty & AI archetype specifications
- [ ] Single-file HTML5 Canvas prototype (*Cozy Suburban Cottage* — 3 connected rooms)
- [ ] NPC patrol AI with vision-cone raycasting & Fear vs. Suspicion combo tracker
- [ ] Procedural Web Audio API foley & ambient sound engine
- [ ] Midnight 3:00 AM prep phase & Ectoplasm upgrade tree
- [ ] Remaining 3 houses (*Glass Penthouse*, *Victorian Manor*, *Courtyard Bungalow*)
- [ ] GitHub Pages deployment & live playable demo link

---

## 🚀 Getting Started (Local Setup)

1. Clone the repository:
   bash
   git clone [https://github.com/hema008sri-collab/haunt-your-own-house.git](https://github.com/hema008sri-collab/haunt-your-own-house.git)
   
   http://localhost:8080/
   
   haunt-your-own-house-hw9v07py7-team-up22.vercel.app
