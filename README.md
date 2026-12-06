# NetPet Adventure — Raise, Learn & Evolve!

**NetPet Adventure** is an interactive, browser-based educational virtual pet game inspired by **Tamagotchi** and **Pokémon**, built specifically for IT and computer networking students. Players hatch, care for, bond with, customise, and evolve an original elemental creature by solving computer networking challenges.

## Key Features

- **3 Original Starter NetPets & 5 Distinct Evolution Stages**:
  - **Voltix** (Electric Fox): Egg → Voltix → Sparkfox → Voltaflare → Voltaic Kitsune
  - **Aquabub** (Water Dragon): Egg → Aquabub → Tidewing → Cerudrake → Abyssal Leviathan
  - **Florabbit** (Nature Rabbit): Egg → Florabbit → Petalhop → Verdantail → Sylvan Monarch
- **Animated SVG Art & 12 Dynamic Emotions**: Blinking eyes, idle breathing, twitching ears, wagging tails, live accessories/hats/capes, and 12 responsive emotional states.
- **8 Interactive Environments & Day/Night Cycle**: Pet Bedroom, Kitchen & Dining, Bubble Bathroom, Outdoor Garden, Adventure Park, Star Playground, Evolution Chamber, and Networking Training Lab with Dawn, Day, Sunset, and Night skies.
- **220+ Curated Networking Questions + Dynamic IPv4 Subnetting Generator**:
  - Covers **10 core categories**: Networking Fundamentals, OSI Model, TCP/IP Model, IPv4 Addressing & Subnetting, IPv6, Access Control Lists (ACL), Network Servers & Services, Switching & Routing, Network Security, and Network Troubleshooting.
  - Supports **9 interactive formats**: Multiple-Choice, True/False, Fill-in-the-Blank, Dynamic Subnetting Calculations (with built-in **Subnetting Scratchpad** & `/31`/`/32` handling), Scenario Troubleshooting, SVG Network Diagram Interpretation, Drag-and-Drop OSI Layer Ordering, Protocol-to-Port Matching, and Cisco IOS CLI Interpretation.
- **5 Playable Mini-Games**: Catch the Falling Stars, Networking Memory Match, Collect Network Packets, Connect the Network Devices, and Packet Hopper (Obstacle Runner).
- **Educational Adventure Mode**: 7 digital realms (*OSI Tower*, *Subnetting Forest*, *TCP/IP City*, *Server Island*, *VLAN Village*, *ACL Fortress*, *Cybersecurity Castle*) with 5-question non-violent elemental Boss Challenges.
- **Virtual Shop & Customisation**: Spend earned NetCoins (virtual currency only) on food, toys, wearable hats/accessories, room decorations, and sky themes. Basic care (Academy Kibble) always remains free.
- **Student Learning Dashboard**: Tracks attempts, accuracy, streak, playing time, Canvas topic mastery chart, weakest topics, achievement badges, incorrect-answer review, and **CSV Learning Report Export**.
- **Local Lecturer Mode**: Enable/disable topics, lock or adapt difficulty, add custom questions, import/export JSON or CSV question banks with schema validation, adjust request frequency/multipliers, and toggle hints.
- **Offline-Safe Persistence**: Auto-saves to `localStorage` with bounded offline stat decay (pets never permanently die), plus JSON Save File Export/Import.

---

## Project Structure

```text
├── index.html          # Main application layout and modals
├── style.css           # Fantasy UI, responsive breakpoints, and animations
├── questions.js        # 220 curated questions + Dynamic IPv4 Subnetting Generator
├── game.js             # Core game engine, SVG renderers, Web Audio, mini-games & UI
├── assets/
│   ├── images/         # Original SVG logos, eggs, coins, and achievement badges
│   └── audio/          # Procedural royalty-free WAV audio files
└── README.md           # Documentation and deployment instructions
```

---

## Running Locally

No backend server, database, build step, or API key is required.

### Option 1: Open Directly in a Browser
1. Download or clone this repository.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, or Safari).

### Option 2: Run with a Local Static Server (Recommended for Development)
Using Python 3:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

---

## Deploying to GitHub Pages

1. Create a new public repository on GitHub (e.g., `netpet-adventure`).
2. Upload or push all project files (`index.html`, `style.css`, `game.js`, `questions.js`, `assets/`, `README.md`) to the `main` branch root.
3. Open your repository on GitHub and go to **Settings → Pages**.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Choose branch `main` and folder `/ (root)`, then click **Save**.
6. Wait 1–2 minutes and visit `https://<your-username>.github.io/<repo-name>/`.

All asset paths are strictly relative, so the site works cleanly on GitHub Pages, Netlify, Vercel, or any static host.

---

## Lecturer Guide: Adding or Importing Questions

1. Click **Lecturer** in the top navigation bar to open the local configuration panel.
2. Add single questions directly via the form, or import a `.json` or `.csv` file.
3. **CSV Format** (header row required):
   ```csv
   category,difficulty,type,question,options,answer,explanation,hint
   osi,beginner,mcq,"Which OSI layer handles routing?","Physical|Data Link|Network|Transport","Network","Layer 3 (Network) handles logical addressing and routing.","Routers work at Layer 3."
   ```
   Valid `category` IDs: `fundamentals`, `osi`, `tcpip`, `ipv4`, `ipv6`, `acl`, `servers`, `switching`, `security`, `troubleshooting`.
4. Lecturers can also edit `questions.js` directly in any code editor.

---

## Accessibility & Browser Support

- Compatible with desktop, tablet, and mobile browsers.
- Includes separate Music and Sound Effects volume/mute toggles plus a **Reduced Motion** accessibility setting in **Settings**.
