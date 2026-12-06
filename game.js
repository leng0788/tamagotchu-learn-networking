/* ============================================================================
 * NetPet Adventure — Raise, Learn & Evolve!
 * Complete Vanilla JavaScript Game Engine (zero external runtime dependencies)
 * ============================================================================ */

(function () {
  'use strict';

  const SAVE_KEY = 'netpet_adventure_save_v1';
  const LECTURER_KEY = 'netpet_adventure_lecturer_v1';

  const QData = window.NetPetQuestions;
  const CATEGORIES = QData.CATEGORIES;
  const SubnetGen = QData.SubnettingGenerator;

  // ==========================================================================
  // 1. GAME CATALOGS: SPECIES, EVOLUTION, ENVIRONMENTS, EMOTIONS, SHOP, QUESTS
  // ==========================================================================
  const STAGE_NAMES = ['Egg', 'Baby', 'Juvenile', 'Adult', 'Legendary'];

  const SPECIES = {
    voltix: {
      id: 'voltix',
      name: 'Voltix',
      element: 'Electric',
      eggImg: 'assets/images/egg-voltix.svg',
      forms: ['Electric Egg', 'Voltix', 'Sparkfox', 'Voltaflare', 'Voltaic Kitsune'],
      colors: { main: '#FFB703', light: '#FFE680', dark: '#C86D00', accent: '#00E5FF', cheek: '#FF5E7E', stroke: '#4A2400' },
      personality: 'energetic',
      introLine: '"Zzzip! Hi Trainer! My circuits are buzzing to learn networking with you!"'
    },
    aquabub: {
      id: 'aquabub',
      name: 'Aquabub',
      element: 'Water',
      eggImg: 'assets/images/egg-aquabub.svg',
      forms: ['Water Egg', 'Aquabub', 'Tidewing', 'Cerudrake', 'Abyssal Leviathan'],
      colors: { main: '#29B6F6', light: '#B3E5FC', dark: '#0277BD', accent: '#7FFFD4', cheek: '#FF8A80', stroke: '#013A63' },
      personality: 'calm',
      introLine: '"Bloop-bloop! Nice to meet you! Let\'s ride the data streams together!"'
    },
    florabbit: {
      id: 'florabbit',
      name: 'Florabbit',
      element: 'Nature',
      eggImg: 'assets/images/egg-florabbit.svg',
      forms: ['Nature Egg', 'Florabbit', 'Petalhop', 'Verdantail', 'Sylvan Monarch'],
      colors: { main: '#66BB6A', light: '#DCEDC8', dark: '#2E7D32', accent: '#FF80AB', cheek: '#FF8A80', stroke: '#144019' },
      personality: 'gentle',
      introLine: '"Hop-hop! Hello new friend! Let\'s grow our knowledge tree side by side!"'
    }
  };

  // Evolution thresholds for stages 1->2, 2->3, 3->4 (Egg 0->1 happens in intro)
  const EVO_REQS = {
    1: { xp: 180, correct: 6, masteryTopics: 1, affection: 45, careAvg: 55 },
    2: { xp: 520, correct: 16, masteryTopics: 3, affection: 65, careAvg: 62 },
    3: { xp: 1100, correct: 32, masteryTopics: 5, affection: 80, careAvg: 70 }
  };

  const STAT_DEFS = [
    { key: 'hunger', label: 'Hunger', color: 'linear-gradient(90deg,#FB923C,#F59E0B)', icon: 'food' },
    { key: 'hygiene', label: 'Hygiene', color: 'linear-gradient(90deg,#38BDF8,#0EA5E9)', icon: 'drop' },
    { key: 'happiness', label: 'Happiness', color: 'linear-gradient(90deg,#FDE047,#F59E0B)', icon: 'smile' },
    { key: 'energy', label: 'Energy', color: 'linear-gradient(90deg,#A78BFA,#7C3AED)', icon: 'bolt' },
    { key: 'health', label: 'Health', color: 'linear-gradient(90deg,#34D399,#10B981)', icon: 'heart-plus' },
    { key: 'affection', label: 'Affection', color: 'linear-gradient(90deg,#FB7185,#EC4899)', icon: 'heart' },
    { key: 'fitness', label: 'Fitness', color: 'linear-gradient(90deg,#2DD4BF,#0D9488)', icon: 'run' }
  ];

  const ENVIRONMENTS = [
    { id: 'bedroom', name: 'Pet Bedroom', short: 'Bedroom', props: [
      { id: 'lamp', label: 'Toggle Lamp', x: 17, y: 46 },
      { id: 'bed', label: 'Fluff Pillow', x: 82, y: 66 },
      { id: 'poster', label: 'OSI Poster', x: 80, y: 34 }
    ]},
    { id: 'kitchen', name: 'Kitchen & Dining', short: 'Kitchen', props: [
      { id: 'bowl', label: 'Check Bowl', x: 20, y: 74 },
      { id: 'fridge', label: 'Snack Fridge', x: 78, y: 46 }
    ]},
    { id: 'bathroom', name: 'Bubble Bathroom', short: 'Bathroom', props: [
      { id: 'duck', label: 'Squeak Duck', x: 20, y: 72 },
      { id: 'bubbles', label: 'Pop Bubbles', x: 78, y: 52 }
    ]},
    { id: 'garden', name: 'Outdoor Garden', short: 'Garden', props: [
      { id: 'flowers', label: 'Smell Flowers', x: 16, y: 72 },
      { id: 'butterfly', label: 'Chase Butterfly', x: 76, y: 34 }
    ]},
    { id: 'park', name: 'Adventure Park', short: 'Adv. Park', props: [
      { id: 'sign', label: 'Trail Sign', x: 16, y: 56 },
      { id: 'pond', label: 'Wishing Pond', x: 76, y: 72 }
    ]},
    { id: 'playground', name: 'Star Playground', short: 'Playground', props: [
      { id: 'slide', label: 'Rainbow Slide', x: 16, y: 58 },
      { id: 'ball', label: 'Bounce Ball', x: 76, y: 72 }
    ]},
    { id: 'evolution', name: 'Evolution Chamber', short: 'Evolution', props: [
      { id: 'crystal', label: 'Touch Crystal', x: 18, y: 56 },
      { id: 'pedestal', label: 'Check Evolution', x: 72, y: 64 }
    ]},
    { id: 'lab', name: 'Networking Training Lab', short: 'Training Lab', props: [
      { id: 'rack', label: 'Blink Servers', x: 16, y: 52 },
      { id: 'terminal', label: 'Open Lab Drill', x: 72, y: 52 }
    ]}
  ];

  const EMOTIONS = {
    happy: { label: 'Happy', anim: '', lines: ['I love hanging out with you!', 'Every packet we learn makes me stronger!'] },
    excited: { label: 'Excited', anim: 'anim-excited', lines: ['Woohoo! That answer was lightning fast!', 'Let\'s keep our streak soaring!'] },
    hungry: { label: 'Hungry', anim: '', lines: ['I\'m hungry! Can you feed me?', 'My tummy is rumbling like a busy router!'] },
    sad: { label: 'Sad', anim: 'anim-sad', lines: ['I\'m feeling a little down... can we spend time together?', 'Oh no, don\'t worry—we\'ll get the next one!'] },
    angry: { label: 'Angry', anim: 'anim-angry', lines: ['Hmph! I\'ve been waiting ages for a wash or snack!', 'My packets are dropping from grumpiness!'] },
    lonely: { label: 'Lonely', anim: 'anim-sad', lines: ['I missed you! Come say hi and pet me!', 'It\'s much more fun when you\'re here!'] },
    sleepy: { label: 'Sleepy', anim: 'anim-sleepy', lines: ['*Yawn* I\'m tired. I need some sleep...', 'My battery is running low—bedtime please?'] },
    sick: { label: 'Sick', anim: 'anim-sick', lines: ['I\'m not feeling well. Can you help heal me?', 'Achoo! My firewall needs a health boost!'] },
    bored: { label: 'Bored', anim: '', lines: ['I\'m bored! Let\'s play a mini-game together!', 'Can we go outside for a walk or play?'] },
    affectionate: { label: 'Affectionate', anim: 'anim-happy-jump', lines: ['You\'re the best Network Trainer ever!', 'Sending you a 100% reliable TCP hug!'] },
    proud: { label: 'Proud', anim: 'anim-happy-jump', lines: ['Look how smart we\'re becoming!', 'I\'m so proud of our networking mastery!'] },
    curious: { label: 'Curious', anim: '', lines: ['Ooh! I wonder how routers pick the best path?', 'Did you know IPv6 has 128 bits? Let\'s train!'] }
  };

  const TITLES = [
    { name: 'Network Beginner', check: () => true },
    { name: 'Packet Explorer', check: s => s.learning.totalCorrect >= 5 },
    { name: 'OSI Apprentice', check: s => getCategoryMastery(s, 'osi') >= 50 && (s.learning.byCategory.osi?.correct || 0) >= 3 },
    { name: 'Subnetting Specialist', check: s => getCategoryMastery(s, 'ipv4') >= 60 && (s.learning.byCategory.ipv4?.correct || 0) >= 4 },
    { name: 'ACL Defender', check: s => getCategoryMastery(s, 'acl') >= 60 && (s.learning.byCategory.acl?.correct || 0) >= 3 },
    { name: 'Server Master', check: s => getCategoryMastery(s, 'servers') >= 60 && (s.learning.byCategory.servers?.correct || 0) >= 3 },
    { name: 'Network Engineer', check: s => s.learning.totalCorrect >= 25 && s.level >= 5 },
    { name: 'Legendary Network Guardian', check: s => s.pet.stage >= 4 || (s.learning.totalCorrect >= 45 && s.adventure.cleared.length >= 5) }
  ];

  const ACHIEVEMENTS = [
    { id: 'hatch', name: 'First Hatch', desc: 'Hatch your very first NetPet companion.', badge: 'assets/images/favicon.svg', check: () => true },
    { id: 'first_q', name: 'Packet Spark', desc: 'Answer your first networking question correctly.', badge: 'assets/images/badge-osi.svg', check: s => s.learning.totalCorrect >= 1 },
    { id: 'streak_5', name: '5-Streak Flow', desc: 'Reach a 5 correct-answer streak.', badge: 'assets/images/badge-osi.svg', check: s => s.learning.bestStreak >= 5 },
    { id: 'streak_10', name: 'Unstoppable Link', desc: 'Reach a 10 correct-answer streak.', badge: 'assets/images/badge-legend.svg', check: s => s.learning.bestStreak >= 10 },
    { id: 'correct_15', name: 'Packet Explorer', desc: 'Answer 15 networking questions correctly.', badge: 'assets/images/badge-osi.svg', check: s => s.learning.totalCorrect >= 15 },
    { id: 'correct_40', name: 'Network Engineer', desc: 'Answer 40 networking questions correctly.', badge: 'assets/images/badge-legend.svg', check: s => s.learning.totalCorrect >= 40 },
    { id: 'osi_ace', name: 'OSI Apprentice', desc: 'Answer 4+ OSI Model questions with 60%+ accuracy.', badge: 'assets/images/badge-osi.svg', check: s => (s.learning.byCategory.osi?.correct || 0) >= 4 && getCategoryMastery(s, 'osi') >= 60 },
    { id: 'subnet_wiz', name: 'Subnetting Specialist', desc: 'Answer 4+ IPv4 Subnetting questions correctly.', badge: 'assets/images/badge-subnet.svg', check: s => (s.learning.byCategory.ipv4?.correct || 0) >= 4 },
    { id: 'acl_guard', name: 'ACL Defender', desc: 'Answer 3+ ACL questions correctly.', badge: 'assets/images/badge-acl.svg', check: s => (s.learning.byCategory.acl?.correct || 0) >= 3 },
    { id: 'evo_1', name: 'First Evolution', desc: 'Evolve your NetPet into its Juvenile form.', badge: 'assets/images/badge-legend.svg', check: s => s.pet.stage >= 2 },
    { id: 'evo_legend', name: 'Legendary Form', desc: 'Reach your NetPet\'s Legendary Evolution!', badge: 'assets/images/badge-legend.svg', check: s => s.pet.stage >= 4 },
    { id: 'adv_1', name: 'Realm Explorer', desc: 'Clear your first Adventure Mode region boss.', badge: 'assets/images/badge-acl.svg', check: s => s.adventure.cleared.length >= 1 },
    { id: 'adv_all', name: 'NetRealm Champion', desc: 'Complete all 7 Adventure Mode regions!', badge: 'assets/images/badge-legend.svg', check: s => s.adventure.cleared.length >= 7 },
    { id: 'shopper', name: 'Style Icon', desc: 'Purchase 3 items from the Virtual Shop.', badge: 'assets/images/icon-coin.svg', check: s => s.inventory.ownedItems.length >= 3 },
    { id: 'bond_high', name: 'Best Friends', desc: 'Reach 90+ Affection with your NetPet.', badge: 'assets/images/favicon.svg', check: s => s.pet.stats.affection >= 90 },
    { id: 'gamer', name: 'Arcade Star', desc: 'Play 3 mini-games with your NetPet.', badge: 'assets/images/icon-coin.svg', check: s => (s.statsMeta.miniGamesPlayed || 0) >= 3 }
  ];

  const SHOP_ITEMS = [
    // Food (consumable; basic kibble is always FREE)
    { id: 'food_kibble', cat: 'food', name: 'Academy Kibble', price: 0, free: true, hunger: 26, happy: 6, health: 4, desc: 'Nutritious everyday pellets. Always free for caring trainers!' },
    { id: 'food_berries', cat: 'food', name: 'Volt-Mint Berries', price: 25, hunger: 36, happy: 14, energy: 8, desc: 'Zesty elemental berries bursting with flavor.' },
    { id: 'food_sushi', cat: 'food', name: 'Aqua Pearl Sushi', price: 40, hunger: 45, happy: 18, health: 10, desc: 'Refreshing sea-crystal sushi roll.' },
    { id: 'food_cake', cat: 'food', name: 'Packet Party Cake', price: 65, hunger: 55, happy: 28, affection: 12, desc: 'Festive layered cake that boosts affection!' },
    { id: 'food_elixir', cat: 'food', name: 'Golden Vitality Soup', price: 80, hunger: 50, health: 32, energy: 25, desc: 'Restores energy, warmth, and radiant health.' },
    // Toys
    { id: 'toy_ball', cat: 'toy', name: 'Spark Bounce Ball', price: 45, happy: 18, fitness: 14, desc: 'Adds +10 bonus happiness whenever you play!' },
    { id: 'toy_cube', cat: 'toy', name: 'Holo Subnet Cube', price: 75, happy: 22, affection: 10, desc: 'Glowing puzzle toy that boosts XP by +5% during play.' },
    { id: 'toy_frisbee', cat: 'toy', name: 'Packet Frisbee', price: 90, fitness: 24, happy: 20, desc: 'Makes outdoor walks extra rewarding!' },
    // Hats & Accessories (worn visibly on SVG pet!)
    { id: 'acc_wizard', cat: 'accessory', slot: 'hat', name: 'Network Wizard Hat', price: 90, desc: 'Starry indigo wizard hat worn by your pet.' },
    { id: 'acc_crown', cat: 'accessory', slot: 'hat', name: 'Blossom Crown', price: 85, desc: 'Woven glowing flower crown.' },
    { id: 'acc_detective', cat: 'accessory', slot: 'hat', name: 'Packet Detective Cap', price: 95, desc: 'Classic checkered cap for troubleshooting pros.' },
    { id: 'acc_visor', cat: 'accessory', slot: 'eyes', name: 'Cyber Holo Visor', price: 110, desc: 'Sleek translucent cyan cyber visor.' },
    { id: 'acc_scarf', cat: 'accessory', slot: 'neck', name: 'Crimson Cozy Scarf', price: 70, desc: 'Warm fluttering adventure scarf.' },
    { id: 'acc_cape', cat: 'accessory', slot: 'neck', name: 'Royal Guardian Cape', price: 140, desc: 'Heroic golden-trimmed cape!' },
    // Room Decor & Furniture (rendered live in bedroom/rooms!)
    { id: 'dec_lights', cat: 'decor', name: 'Starlight Fairy Lights', price: 65, desc: 'Warm twinkling string lights across the top of the room.' },
    { id: 'dec_plush', cat: 'decor', name: 'Plush Server Rack', price: 85, desc: 'Adorable blinking mini server plushie in the corner.' },
    { id: 'dec_bonsai', cat: 'decor', name: 'Glowing Crystal Bonsai', price: 95, desc: 'Luminous nature tree bringing calm vibes.' },
    { id: 'dec_rug', cat: 'decor', name: 'Starry Cloud Rug', price: 70, desc: 'Soft woven floor rug underneath your pet.' },
    // Special Themes / Backgrounds
    { id: 'bg_aurora', cat: 'theme', name: 'Aurora Borealis Sky', price: 120, desc: 'Adds shimmering northern lights ribbons to the sky!' },
    { id: 'bg_sakura', cat: 'theme', name: 'Floating Sakura Petals', price: 110, desc: 'Soft drifting blossom glow across your world.' },
    { id: 'bg_cyber', cat: 'theme', name: 'Neon Packet Grid', price: 130, desc: 'Subtle luminous digital skyline shimmer.' }
  ];

  const ADVENTURE_REGIONS = [
    { id: 'osi_tower', name: 'OSI Tower', category: 'osi', boss: 'Layer Guardian', bossColor: '#6366F1', rewardName: 'OSI Starlight Crest', rewardCoins: 90, rewardXp: 120, desc: 'Ascend all 7 crystalline floors by mastering OSI layers, PDUs, and encapsulation.' },
    { id: 'subnet_forest', name: 'Subnetting Forest', category: 'ipv4', boss: 'Mask Sprite', bossColor: '#10B981', rewardName: 'CIDR Leaf Charm', rewardCoins: 110, rewardXp: 140, desc: 'Navigate branching CIDR paths and solve dynamic IPv4 subnetting riddles.' },
    { id: 'tcpip_city', name: 'TCP/IP City', category: 'tcpip', boss: 'Handshake Sentinel', bossColor: '#8B5CF6', rewardName: 'Port Key Medallion', rewardCoins: 115, rewardXp: 145, desc: 'Cross the bustling port bridges of TCP, UDP, and three-way handshakes.' },
    { id: 'server_island', name: 'Server Island', category: 'servers', boss: 'Port Keeper', bossColor: '#F59E0B', rewardName: 'Cloud Beacon Gem', rewardCoins: 125, rewardXp: 155, desc: 'Keep DHCP, DNS, HTTP, Mail, and AAA services humming across the harbour.' },
    { id: 'vlan_village', name: 'VLAN Village', category: 'switching', boss: 'Trunk Titan', bossColor: '#F97316', rewardName: '802.1Q Ribbon', rewardCoins: 135, rewardXp: 165, desc: 'Unite segmented villages with 802.1Q trunks, STP, ARP, and dynamic routes.' },
    { id: 'acl_fortress', name: 'ACL Fortress', category: 'acl', boss: 'Filter Warden', bossColor: '#EC4899', rewardName: 'Permit Shield Badge', rewardCoins: 150, rewardXp: 180, desc: 'Master wildcard masks, implicit denies, and Cisco IOS traffic filtering.' },
    { id: 'cyber_castle', name: 'Cybersecurity Castle', category: 'security', extraCat: 'troubleshooting', boss: 'Cipher Dragon', bossColor: '#F43F5E', rewardName: 'Legendary Guardian Crown', rewardCoins: 220, rewardXp: 260, desc: 'Defend the grand citadel using firewalls, VPNs, port security, and diagnostics!' }
  ];

  // ==========================================================================
  // 2. WEB AUDIO API PROCEDURAL SOUND & MUSIC ENGINE
  // ==========================================================================
  const AudioEngine = {
    ctx: null,
    bgmTimer: null,
    bgmStep: 0,
    musicEnabled: true,
    sfxEnabled: true,
    musicVol: 0.25,
    sfxVol: 0.55,

    ensureCtx() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    playTone(freq, duration, type = 'sine', vol = 0.25, delay = 0, slideTo = null) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      const peak = Math.max(0.001, vol * this.sfxVol);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },

    play(name) {
      if (!this.sfxEnabled) return;
      switch (name) {
        case 'click':
          this.playTone(540, 0.06, 'triangle', 0.2, 0, 680);
          break;
        case 'correct':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playTone(f, 0.16, 'triangle', 0.34, i * 0.075));
          break;
        case 'wrong':
          this.playTone(320, 0.14, 'sine', 0.28, 0, 270);
          this.playTone(255, 0.22, 'sine', 0.26, 0.13, 220);
          break;
        case 'eat':
          [380, 500, 360, 540].forEach((f, i) => this.playTone(f, 0.07, 'triangle', 0.28, i * 0.08));
          break;
        case 'shower':
          [620, 780, 960, 1180, 880, 1320].forEach((f, i) => this.playTone(f, 0.08, 'sine', 0.22, i * 0.055, f * 1.15));
          break;
        case 'happy':
          this.playTone(620, 0.13, 'sine', 0.3, 0, 960);
          this.playTone(760, 0.16, 'sine', 0.3, 0.14, 1180);
          break;
        case 'sad':
          this.playTone(440, 0.22, 'sine', 0.24, 0, 320);
          break;
        case 'angry':
          this.playTone(220, 0.12, 'sawtooth', 0.18, 0, 180);
          this.playTone(190, 0.15, 'sawtooth', 0.18, 0.12, 150);
          break;
        case 'sleep':
          [523.25, 440, 392, 329.63].forEach((f, i) => this.playTone(f, 0.26, 'sine', 0.18, i * 0.18));
          break;
        case 'heal':
          [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => this.playTone(f, 0.18, 'sine', 0.26, i * 0.07));
          break;
        case 'eggCrack':
          this.playTone(280, 0.06, 'square', 0.22, 0, 180);
          this.playTone(680, 0.09, 'triangle', 0.25, 0.07, 940);
          break;
        case 'evolution':
          [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playTone(f, 0.18, 'triangle', 0.32, i * 0.1));
          [523.25, 659.25, 783.99, 1046.5].forEach(f => this.playTone(f, 0.85, 'sine', 0.24, 0.72));
          break;
        case 'achievement':
          [587.33, 739.99, 880, 1174.66].forEach((f, i) => this.playTone(f, 0.22, 'triangle', 0.32, i * 0.08));
          break;
        case 'bossHit':
          this.playTone(420, 0.12, 'triangle', 0.3, 0, 880);
          this.playTone(880, 0.18, 'sine', 0.28, 0.1, 1320);
          break;
      }
    },

    startBgm() {
      if (this.bgmTimer || !this.musicEnabled) return;
      const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33];
      const bass = [261.63, 261.63, 293.66, 293.66, 261.63, 261.63, 196.0, 196.0];
      this.bgmTimer = setInterval(() => {
        if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
        const note = melody[this.bgmStep % melody.length];
        const b = bass[Math.floor(this.bgmStep / 2) % bass.length];
        const now = this.ctx.currentTime;
        const playBgNote = (freq, dur, type, mult) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          const peak = Math.max(0.0005, this.musicVol * mult);
          g.gain.setValueAtTime(0.0005, now);
          g.gain.linearRampToValueAtTime(peak, now + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0004, now + dur);
          osc.connect(g);
          g.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + dur + 0.03);
        };
        playBgNote(note, 0.42, 'sine', 0.16);
        if (this.bgmStep % 2 === 0) playBgNote(b, 0.85, 'triangle', 0.11);
        this.bgmStep++;
      }, 460);
    },

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  };

  // ==========================================================================
  // 3. ORIGINAL ANIMATED SVG PET RENDERER (3 SPECIES x 5 STAGES x 12 EMOTIONS)
  // ==========================================================================
  const PetRenderer = {
    renderFace(emotion, cx, cy, strokeColor, cheekColor) {
      let eyes = '';
      let brows = '';
      let mouth = '';
      let extra = '';
      const lx = cx - 22, rx = cx + 22;

      if (emotion === 'sleepy') {
        eyes = `
          <path d="M${lx - 10} ${cy} Q${lx} ${cy + 8} ${lx + 10} ${cy}" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M${rx - 10} ${cy} Q${rx} ${cy + 8} ${rx + 10} ${cy}" fill="none" stroke="${strokeColor}" stroke-width="3.5" stroke-linecap="round"/>`;
        mouth = `<ellipse cx="${cx}" cy="${cy + 16}" rx="5" ry="6" fill="#FF8A80" stroke="${strokeColor}" stroke-width="2"/>`;
        extra = `<text x="${cx + 42}" y="${cy - 26}" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#A78BFA">Zzz</text>`;
      } else if (emotion === 'excited' || emotion === 'proud') {
        eyes = `
          <g><ellipse cx="${lx}" cy="${cy}" rx="10.5" ry="12.5" fill="#1E1B4B"/><circle cx="${lx - 3}" cy="${cy - 4}" r="4" fill="#FFF"/><circle cx="${lx + 3}" cy="${cy + 3}" r="2" fill="#FDE047"/></g>
          <g><ellipse cx="${rx}" cy="${cy}" rx="10.5" ry="12.5" fill="#1E1B4B"/><circle cx="${rx - 3}" cy="${cy - 4}" r="4" fill="#FFF"/><circle cx="${rx + 3}" cy="${cy + 3}" r="2" fill="#FDE047"/></g>`;
        mouth = `<path d="M${cx - 11} ${cy + 12} Q${cx} ${cy + 27} ${cx + 11} ${cy + 12} Z" fill="#FF5E7E" stroke="${strokeColor}" stroke-width="2.2"/>`;
        if (emotion === 'excited') {
          extra = `<polygon points="${cx - 56},${cy - 22} ${cx - 53},${cy - 14} ${cx - 45},${cy - 12} ${cx - 53},${cy - 9} ${cx - 56},${cy - 2} ${cx - 59},${cy - 9} ${cx - 67},${cy - 12} ${cx - 59},${cy - 14}" fill="#FDE047"/>`;
        }
      } else if (emotion === 'affectionate') {
        eyes = `
          <path d="M${lx - 9} ${cy + 3} Q${lx} ${cy - 9} ${lx + 9} ${cy + 3}" fill="none" stroke="${strokeColor}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M${rx - 9} ${cy + 3} Q${rx} ${cy - 9} ${rx + 9} ${cy + 3}" fill="none" stroke="${strokeColor}" stroke-width="3.6" stroke-linecap="round"/>`;
        mouth = `<path d="M${cx - 9} ${cy + 13} Q${cx - 4} ${cy + 19} ${cx} ${cy + 14} Q${cx + 4} ${cy + 19} ${cx + 9} ${cy + 13}" fill="none" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
        extra = `<path d="M${cx + 46} ${cy - 28} c-4-6-12-2-12 4 c0 6 12 13 12 13 s12-7 12-13 c0-6-8-10-12-4z" fill="#FF5E7E" opacity="0.9"/>`;
      } else if (emotion === 'sad' || emotion === 'lonely') {
        eyes = `
          <ellipse cx="${lx}" cy="${cy + 2}" rx="9.5" ry="11" fill="#1E1B4B"/><circle cx="${lx - 2}" cy="${cy - 2}" r="3.5" fill="#FFF"/>
          <ellipse cx="${rx}" cy="${cy + 2}" rx="9.5" ry="11" fill="#1E1B4B"/><circle cx="${rx - 2}" cy="${cy - 2}" r="3.5" fill="#FFF"/>
          <path d="M${lx + 4} ${cy + 13} Q${lx + 6} ${cy + 20} ${lx + 2} ${cy + 20} Q${lx - 1} ${cy + 20} ${lx + 4} ${cy + 13} Z" fill="#38BDF8"/>`;
        brows = `
          <path d="M${lx - 10} ${cy - 12} L${lx + 8} ${cy - 17}" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M${rx + 10} ${cy - 12} L${rx - 8} ${cy - 17}" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
        mouth = `<path d="M${cx - 8} ${cy + 18} Q${cx} ${cy + 12} ${cx + 8} ${cy + 18}" fill="none" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
      } else if (emotion === 'angry') {
        eyes = `
          <ellipse cx="${lx}" cy="${cy + 2}" rx="9" ry="10" fill="#1E1B4B"/><circle cx="${lx - 2}" cy="${cy - 1}" r="3" fill="#FFF"/>
          <ellipse cx="${rx}" cy="${cy + 2}" rx="9" ry="10" fill="#1E1B4B"/><circle cx="${rx - 2}" cy="${cy - 1}" r="3" fill="#FFF"/>`;
        brows = `
          <path d="M${lx - 10} ${cy - 16} L${lx + 10} ${cy - 8}" stroke="${strokeColor}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M${rx + 10} ${cy - 16} L${rx - 10} ${cy - 8}" stroke="${strokeColor}" stroke-width="3.6" stroke-linecap="round"/>`;
        mouth = `<path d="M${cx - 9} ${cy + 18} L${cx - 3} ${cy + 14} L${cx + 3} ${cy + 18} L${cx + 9} ${cy + 14}" fill="none" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
      } else if (emotion === 'sick') {
        eyes = `
          <path d="M${lx - 7} ${cy - 6} L${lx + 7} ${cy + 6} M${lx + 7} ${cy - 6} L${lx - 7} ${cy + 6}" stroke="${strokeColor}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M${rx - 7} ${cy - 6} L${rx + 7} ${cy + 6} M${rx + 7} ${cy - 6} L${rx - 7} ${cy + 6}" stroke="${strokeColor}" stroke-width="3.2" stroke-linecap="round"/>`;
        mouth = `<path d="M${cx - 10} ${cy + 16} Q${cx - 4} ${cy + 12} ${cx} ${cy + 16} T${cx + 10} ${cy + 16}" fill="none" stroke="${strokeColor}" stroke-width="2.6" stroke-linecap="round"/>`;
        extra = `<rect x="${cx + 10}" y="${cy + 12}" width="26" height="6" rx="3" transform="rotate(18 ${cx + 10} ${cy + 12})" fill="#FFF" stroke="#94A3B8" stroke-width="1.5"/>
                 <circle cx="${cx + 34}" cy="${cy + 20}" r="4" fill="#F43F5E"/>`;
      } else if (emotion === 'hungry') {
        eyes = `
          <ellipse cx="${lx}" cy="${cy}" rx="10" ry="12" fill="#1E1B4B"/><circle cx="${lx - 3}" cy="${cy - 4}" r="3.8" fill="#FFF"/>
          <ellipse cx="${rx}" cy="${cy}" rx="10" ry="12" fill="#1E1B4B"/><circle cx="${rx - 3}" cy="${cy - 4}" r="3.8" fill="#FFF"/>`;
        mouth = `<ellipse cx="${cx}" cy="${cy + 16}" rx="9" ry="7" fill="#FF6B81" stroke="${strokeColor}" stroke-width="2.2"/>`;
        extra = `<path d="M${cx + 10} ${cy + 21} Q${cx + 14} ${cy + 30} ${cx + 9} ${cy + 30} Q${cx + 6} ${cy + 28} ${cx + 10} ${cy + 21} Z" fill="#38BDF8"/>`;
      } else if (emotion === 'bored') {
        eyes = `
          <ellipse cx="${lx}" cy="${cy + 2}" rx="9.5" ry="9" fill="#1E1B4B"/><circle cx="${lx - 2}" cy="${cy}" r="3" fill="#FFF"/>
          <rect x="${lx - 11}" y="${cy - 9}" width="22" height="9" fill="rgba(255,255,255,0.65)"/>
          <line x1="${lx - 11}" y1="${cy}" x2="${lx + 11}" y2="${cy}" stroke="${strokeColor}" stroke-width="2.8"/>
          <ellipse cx="${rx}" cy="${cy + 2}" rx="9.5" ry="9" fill="#1E1B4B"/><circle cx="${rx - 2}" cy="${cy}" r="3" fill="#FFF"/>
          <rect x="${rx - 11}" y="${cy - 9}" width="22" height="9" fill="rgba(255,255,255,0.65)"/>
          <line x1="${rx - 11}" y1="${cy}" x2="${rx + 11}" y2="${cy}" stroke="${strokeColor}" stroke-width="2.8"/>`;
        mouth = `<line x1="${cx - 8}" y1="${cy + 16}" x2="${cx + 8}" y2="${cy + 16}" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
      } else if (emotion === 'curious') {
        eyes = `
          <ellipse cx="${lx}" cy="${cy}" rx="11" ry="13" fill="#1E1B4B"/><circle cx="${lx - 3}" cy="${cy - 4}" r="4.2" fill="#FFF"/><circle cx="${lx + 3}" cy="${cy + 4}" r="1.8" fill="#FFF"/>
          <ellipse cx="${rx}" cy="${cy}" rx="9.5" ry="11.5" fill="#1E1B4B"/><circle cx="${rx - 3}" cy="${cy - 4}" r="3.6" fill="#FFF"/>`;
        mouth = `<circle cx="${cx}" cy="${cy + 16}" r="4.5" fill="#FF8A80" stroke="${strokeColor}" stroke-width="2"/>`;
        extra = `<text x="${cx + 44}" y="${cy - 22}" font-family="Fredoka,sans-serif" font-weight="800" font-size="22" fill="#F59E0B">?</text>`;
      } else {
        // Happy default with blinking eyelids
        eyes = `
          <g>
            <ellipse cx="${lx}" cy="${cy}" rx="10" ry="12.5" fill="#1E1B4B"/>
            <circle cx="${lx - 3}" cy="${cy - 4}" r="4" fill="#FFFFFF"/>
            <circle cx="${lx + 3}" cy="${cy + 3.5}" r="2" fill="#FFFFFF" opacity="0.85"/>
            <rect class="pet-eye-lid" x="${lx - 11}" y="${cy - 13}" width="22" height="26" rx="10" fill="${strokeColor}" opacity="0.25"/>
          </g>
          <g>
            <ellipse cx="${rx}" cy="${cy}" rx="10" ry="12.5" fill="#1E1B4B"/>
            <circle cx="${rx - 3}" cy="${cy - 4}" r="4" fill="#FFFFFF"/>
            <circle cx="${rx + 3}" cy="${cy + 3.5}" r="2" fill="#FFFFFF" opacity="0.85"/>
            <rect class="pet-eye-lid" x="${rx - 11}" y="${cy - 13}" width="22" height="26" rx="10" fill="${strokeColor}" opacity="0.25"/>
          </g>`;
        mouth = `<path d="M${cx - 9} ${cy + 12} Q${cx - 4} ${cy + 18} ${cx} ${cy + 13} Q${cx + 4} ${cy + 18} ${cx + 9} ${cy + 12}" fill="none" stroke="${strokeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
      }

      const cheeks = `
        <ellipse cx="${lx - 13}" cy="${cy + 11}" rx="7.5" ry="4.5" fill="${cheekColor}" opacity="0.58"/>
        <ellipse cx="${rx + 13}" cy="${cy + 11}" rx="7.5" ry="4.5" fill="${cheekColor}" opacity="0.58"/>`;
      const nose = `<polygon points="${cx - 3.5},${cy + 6} ${cx + 3.5},${cy + 6} ${cx},${cy + 10}" fill="${strokeColor}"/>`;

      return `${cheeks}${eyes}${brows}${nose}${mouth}${extra}`;
    },

    renderAccessories(equipped, headY, neckY) {
      if (!equipped) return '';
      let out = '';
      if (equipped.neck === 'acc_cape') {
        out += `<path d="M84 ${neckY} Q62 ${neckY + 42} 54 ${neckY + 72} Q120 ${neckY + 86} 186 ${neckY + 72} Q178 ${neckY + 42} 156 ${neckY} Z" fill="#DC2626" stroke="#FBBF24" stroke-width="3.5" opacity="0.92"/>`;
      }
      if (equipped.neck === 'acc_scarf') {
        out += `<path d="M86 ${neckY} Q120 ${neckY + 14} 154 ${neckY} L150 ${neckY + 14} Q120 ${neckY + 26} 90 ${neckY + 14} Z" fill="#F43F5E" stroke="#881337" stroke-width="2.2"/>
                <path d="M138 ${neckY + 10} L152 ${neckY + 34} L136 ${neckY + 36} L128 ${neckY + 14} Z" fill="#FB7185" stroke="#881337" stroke-width="2"/>`;
      }
      if (equipped.eyes === 'acc_visor') {
        out += `<rect x="82" y="${headY + 15}" width="76" height="22" rx="11" fill="rgba(56,189,248,0.48)" stroke="#0284C7" stroke-width="3"/>
                <line x1="92" y1="${headY + 22}" x2="118" y2="${headY + 22}" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>`;
      }
      if (equipped.hat === 'acc_wizard') {
        out += `<g transform="translate(0,${headY - 46})">
          <ellipse cx="120" cy="40" rx="44" ry="11" fill="#4338CA" stroke="#1E1B4B" stroke-width="2.5"/>
          <path d="M88 38 L116 -10 L152 38 Z" fill="#4F46E5" stroke="#1E1B4B" stroke-width="2.5"/>
          <path d="M96 31 Q120 38 144 31" fill="none" stroke="#FBBF24" stroke-width="5"/>
          <polygon points="118,8 121,15 128,15 122,20 125,27 118,22 111,27 114,20 108,15 115,15" fill="#FDE047"/>
        </g>`;
      } else if (equipped.hat === 'acc_crown') {
        out += `<g transform="translate(0,${headY - 22})">
          <path d="M84 18 Q120 8 156 18" fill="none" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>
          <circle cx="96" cy="14" r="8" fill="#FB7185" stroke="#9F1239" stroke-width="1.8"/><circle cx="96" cy="14" r="3" fill="#FDE047"/>
          <circle cx="120" cy="10" r="9.5" fill="#FDE047" stroke="#B45309" stroke-width="1.8"/><circle cx="120" cy="10" r="3.5" fill="#FFF"/>
          <circle cx="144" cy="14" r="8" fill="#C084FC" stroke="#6B21A8" stroke-width="1.8"/><circle cx="144" cy="14" r="3" fill="#FDE047"/>
        </g>`;
      } else if (equipped.hat === 'acc_detective') {
        out += `<g transform="translate(0,${headY - 32})">
          <path d="M82 28 C86 2, 154 2, 158 28 Z" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>
          <path d="M74 28 Q120 36 166 28 Q120 22 74 28 Z" fill="#92400E" stroke="#451A03" stroke-width="2"/>
          <circle cx="120" cy="6" r="5" fill="#78350F"/>
        </g>`;
      }
      return out;
    },

    renderSvg(speciesId, stage = 1, emotion = 'happy', equipped = {}) {
      const sp = SPECIES[speciesId] || SPECIES.voltix;
      const c = sp.colors;
      const uid = `${speciesId}_${stage}_${Math.floor(Math.random() * 9999)}`;

      // Stage 0: Egg
      if (stage === 0) {
        return `<img src="${sp.eggImg}" alt="${sp.name} Egg" style="width:85%;height:85%;object-fit:contain;">`;
      }

      // Aura for Adult (3) and Legendary (4)
      let aura = '';
      if (stage >= 3) {
        aura = `<circle cx="120" cy="132" r="${stage === 4 ? 96 : 78}" fill="url(#aura_${uid})" opacity="${stage === 4 ? 0.75 : 0.45}"/>`;
      }
      if (stage === 4) {
        aura += `<circle cx="120" cy="128" r="84" fill="none" stroke="${c.accent}" stroke-width="3" stroke-dasharray="10 8" opacity="0.75"/>
                 <polygon points="120,14 126,28 140,30 128,39 131,52 120,44 109,52 112,39 100,30 114,28" fill="#FDE047" opacity="0.9"/>`;
      }

      let backLayer = '';
      let bodyLayer = '';
      let earsLayer = '';
      let frontExtras = '';
      let faceY = 112;
      let headY = 82;
      let neckY = 142;

      if (speciesId === 'voltix') {
        // ELECTRIC FOX — distinctly different silhouettes for Baby (1), Juvenile (2), Adult (3), Legendary (4)
        if (stage === 1) {
          // Baby: round chibi fox cub, stubby lightning tail, big tufted ears
          backLayer = `<g class="pet-tail"><path d="M150 158 L178 140 L170 154 L196 136 L178 168 L184 156 L154 174 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3" stroke-linejoin="round"/></g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M78 96 L56 48 L102 74 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2" stroke-linejoin="round"/><path d="M77 88 L64 60 L92 75 Z" fill="#FFF3B0"/></g>
            <g class="pet-ear-right"><path d="M162 96 L184 48 L138 74 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2" stroke-linejoin="round"/><path d="M163 88 L176 60 L148 75 Z" fill="#FFF3B0"/></g>`;
          bodyLayer = `
            <ellipse cx="120" cy="166" rx="44" ry="34" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <ellipse cx="120" cy="172" rx="25" ry="20" fill="#FFF9DB"/>
            <ellipse cx="96" cy="194" rx="13" ry="9" fill="${c.main}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="144" cy="194" rx="13" ry="9" fill="${c.main}" stroke="${c.stroke}" stroke-width="3"/>
            <circle cx="120" cy="112" r="48" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M110 70 L120 56 L130 70" fill="${c.light}" stroke="${c.stroke}" stroke-width="2.5"/>`;
          faceY = 112; headY = 82; neckY = 148;
        } else if (stage === 2) {
          // Juvenile: Sparkfox — sleeker agile fox, fluffy electric collar ruff, bigger jagged tail
          backLayer = `<g class="pet-tail"><path d="M148 166 L192 132 L180 156 L216 122 L196 170 L204 156 L156 184 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3" stroke-linejoin="round"/></g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M80 92 L46 34 L104 68 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2" stroke-linejoin="round"/><path d="M76 84 L58 48 L94 70 Z" fill="#00E5FF"/></g>
            <g class="pet-ear-right"><path d="M160 92 L194 34 L136 68 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2" stroke-linejoin="round"/><path d="M164 84 L182 48 L146 70 Z" fill="#00E5FF"/></g>`;
          bodyLayer = `
            <path d="M82 146 C74 186, 94 202, 120 202 C146 202, 166 186, 158 146 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M82 144 L96 160 L108 148 L120 165 L132 148 L144 160 L158 144 Z" fill="#FFF9DB" stroke="${c.stroke}" stroke-width="2.6" stroke-linejoin="round"/>
            <ellipse cx="95" cy="198" rx="14" ry="9" fill="${c.dark}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="145" cy="198" rx="14" ry="9" fill="${c.dark}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="120" cy="108" rx="49" ry="44" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M108 66 L120 48 L132 66 Z" fill="#00E5FF" stroke="${c.stroke}" stroke-width="2.4"/>`;
          faceY = 108; headY = 78; neckY = 144;
        } else if (stage === 3) {
          // Adult: Voltaflare — majestic twin-tailed plasma fox with glowing shoulder crest & mane
          backLayer = `<g class="pet-tail">
            <path d="M148 164 L204 114 L188 144 L224 116 L194 170 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M92 164 L36 118 L52 146 L20 124 L48 172 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3" stroke-linejoin="round"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M80 90 L38 24 L106 66 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/><path d="M74 82 L50 38 L94 68 Z" fill="#00E5FF"/></g>
            <g class="pet-ear-right"><path d="M160 90 L202 24 L134 66 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/><path d="M166 82 L190 38 L146 68 Z" fill="#00E5FF"/></g>`;
          bodyLayer = `
            <path d="M76 144 C66 190, 92 206, 120 206 C148 206, 174 190, 164 144 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M72 138 L92 166 L108 146 L120 174 L132 146 L148 166 L168 138 L152 132 L120 144 L88 132 Z" fill="#FFF9DB" stroke="${c.stroke}" stroke-width="2.6" stroke-linejoin="round"/>
            <ellipse cx="94" cy="202" rx="15" ry="9" fill="${c.dark}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="146" cy="202" rx="15" ry="9" fill="${c.dark}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="120" cy="106" rx="48" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <polygon points="120,44 130,66 120,76 110,66" fill="#00E5FF" stroke="${c.stroke}" stroke-width="2.4"/>`;
          faceY = 106; headY = 76; neckY = 142;
        } else {
          // Stage 4 Legendary: Voltaic Kitsune — radiant 3-tail electric spirit fox with floating plasma gems & golden halo!
          backLayer = `<g class="pet-tail">
            <path d="M148 164 L216 96 L194 140 L228 120 L194 176 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/>
            <path d="M92 164 L24 96 L46 140 L12 120 L46 176 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/>
            <path d="M120 156 L154 62 L134 118 L120 44 L106 118 L86 62 Z" fill="#FFF59D" stroke="${c.stroke}" stroke-width="2.6" opacity="0.9"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M80 90 L34 22 L106 64 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/><path d="M74 82 L48 36 L94 66 Z" fill="#00E5FF"/></g>
            <g class="pet-ear-right"><path d="M160 90 L206 22 L134 64 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/><path d="M166 82 L192 36 L146 66 Z" fill="#00E5FF"/></g>`;
          bodyLayer = `
            <path d="M74 144 C64 192, 92 208, 120 208 C148 208, 176 192, 166 144 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M68 136 L90 172 L106 146 L120 180 L134 146 L150 172 L172 136 L150 128 L120 144 L90 128 Z" fill="#FFFDE7" stroke="#00E5FF" stroke-width="3"/>
            <ellipse cx="120" cy="106" rx="49" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <polygon points="120,38 134,62 120,76 106,62" fill="#00E5FF" stroke="#FFF" stroke-width="2.5"/>`;
          frontExtras = `<circle cx="48" cy="84" r="7" fill="#00E5FF" stroke="#FFF" stroke-width="2"/><circle cx="192" cy="84" r="7" fill="#00E5FF" stroke="#FFF" stroke-width="2"/>`;
          faceY = 106; headY = 76; neckY = 142;
        }
      } else if (speciesId === 'aquabub') {
        // WATER DRAGON — Baby (1), Juvenile (2), Adult (3), Legendary (4)
        if (stage === 1) {
          backLayer = `<g class="pet-tail"><path d="M150 166 Q188 164 194 136 Q180 146 172 138 Q174 156 150 178 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/></g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M74 102 Q48 86 58 68 Q76 76 86 90 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="2.8"/></g>
            <g class="pet-ear-right"><path d="M166 102 Q192 86 182 68 Q164 76 154 90 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="2.8"/></g>`;
          bodyLayer = `
            <ellipse cx="120" cy="164" rx="45" ry="36" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <ellipse cx="120" cy="170" rx="28" ry="23" fill="#E0F7FA"/>
            <ellipse cx="95" cy="195" rx="13" ry="9" fill="${c.main}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="145" cy="195" rx="13" ry="9" fill="${c.main}" stroke="${c.stroke}" stroke-width="3"/>
            <circle cx="120" cy="112" r="48" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <circle cx="120" cy="64" r="10" fill="#E0F7FA" stroke="${c.stroke}" stroke-width="2.4"/>`;
          faceY = 112; headY = 82; neckY = 148;
        } else if (stage === 2) {
          // Juvenile: Tidewing — aquatic fin wings & bubble crest
          backLayer = `<g class="pet-tail">
            <path d="M78 148 C34 114, 24 146, 52 174 L84 166 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/>
            <path d="M162 148 C206 114, 216 146, 188 174 L156 166 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/>
            <path d="M148 174 Q194 176 206 144 Q188 152 180 142 Q178 166 150 186 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M76 96 L42 60 L92 78 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/></g>
            <g class="pet-ear-right"><path d="M164 96 L198 60 L148 78 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/></g>`;
          bodyLayer = `
            <path d="M80 146 C72 188, 92 202, 120 202 C148 202, 168 188, 160 146 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M96 152 Q120 144 144 152 L140 194 Q120 202 100 194 Z" fill="#E0F7FA"/>
            <ellipse cx="120" cy="108" rx="49" ry="44" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M104 68 L120 44 L136 68 Z" fill="#7FFFD4" stroke="${c.stroke}" stroke-width="2.6"/>`;
          faceY = 108; headY = 78; neckY = 144;
        } else if (stage === 3) {
          // Adult: Cerudrake — grand sea dragon wings, coral horns, crystal pearl
          backLayer = `<g class="pet-tail">
            <path d="M82 142 C24 88, 14 146, 48 184 L86 166 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/>
            <path d="M158 142 C216 88, 226 146, 192 184 L154 166 Z" fill="url(#acc_${uid})" stroke="${c.stroke}" stroke-width="3"/>
            <path d="M150 176 Q204 182 216 138 Q194 152 182 138 Q182 168 148 190 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M84 82 C62 42, 46 36, 40 48 C56 62, 68 78, 78 92 Z" fill="#E0F7FA" stroke="${c.stroke}" stroke-width="3"/></g>
            <g class="pet-ear-right"><path d="M156 82 C178 42, 194 36, 200 48 C184 62, 172 78, 162 92 Z" fill="#E0F7FA" stroke="${c.stroke}" stroke-width="3"/></g>`;
          bodyLayer = `
            <path d="M76 144 C68 192, 94 206, 120 206 C146 206, 172 192, 164 144 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M94 148 Q120 138 146 148 L142 198 Q120 206 98 198 Z" fill="#E0F7FA"/>
            <circle cx="120" cy="158" r="10" fill="#7FFFD4" stroke="${c.stroke}" stroke-width="2.4"/>
            <ellipse cx="120" cy="106" rx="48" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>`;
          faceY = 106; headY = 76; neckY = 142;
        } else {
          // Stage 4 Legendary: Abyssal Leviathan — crystalline aqua wings, tidal crown, floating pearl orbs
          backLayer = `<g class="pet-tail">
            <path d="M80 138 C16 68, 8 148, 46 190 L88 168 Z" fill="url(#acc_${uid})" stroke="#FFF" stroke-width="3"/>
            <path d="M160 138 C224 68, 232 148, 194 190 L152 168 Z" fill="url(#acc_${uid})" stroke="#FFF" stroke-width="3"/>
            <path d="M150 176 Q210 186 224 134 Q198 148 184 132 Q184 170 148 192 Z" fill="url(#body_${uid})" stroke="#7FFFD4" stroke-width="3"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M84 80 L44 26 L72 60 L54 78 Z" fill="#7FFFD4" stroke="${c.stroke}" stroke-width="2.8"/></g>
            <g class="pet-ear-right"><path d="M156 80 L196 26 L168 60 L186 78 Z" fill="#7FFFD4" stroke="${c.stroke}" stroke-width="2.8"/></g>`;
          bodyLayer = `
            <path d="M74 144 C64 192, 92 208, 120 208 C148 208, 176 192, 166 144 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M92 148 Q120 136 148 148 L142 200 Q120 208 98 200 Z" fill="#E0F7FA"/>
            <polygon points="120,148 132,162 120,176 108,162" fill="#38BDF8" stroke="#FFF" stroke-width="2.5"/>
            <ellipse cx="120" cy="106" rx="49" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M94 68 L106 46 L120 62 L134 46 L146 68 Z" fill="#FDE047" stroke="${c.stroke}" stroke-width="2.5"/>`;
          frontExtras = `<circle cx="46" cy="90" r="8" fill="#E0F7FA" stroke="#38BDF8" stroke-width="2.5"/><circle cx="194" cy="90" r="8" fill="#E0F7FA" stroke="#38BDF8" stroke-width="2.5"/>`;
          faceY = 106; headY = 76; neckY = 142;
        }
      } else {
        // FLORABBIT (NATURE RABBIT) — Baby (1), Juvenile (2), Adult (3), Legendary (4)
        if (stage === 1) {
          backLayer = `<g class="pet-tail"><circle cx="164" cy="172" r="17" fill="#FFF9DB" stroke="${c.stroke}" stroke-width="3"/><circle cx="168" cy="166" r="7" fill="#FF80AB"/></g>`;
          earsLayer = `
            <g class="pet-ear-left"><ellipse cx="90" cy="54" rx="14" ry="34" transform="rotate(-14 90 54)" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><ellipse cx="90" cy="56" rx="7" ry="22" transform="rotate(-14 90 56)" fill="#F8BBD0"/></g>
            <g class="pet-ear-right"><ellipse cx="150" cy="54" rx="14" ry="34" transform="rotate(14 150 54)" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><ellipse cx="150" cy="56" rx="7" ry="22" transform="rotate(14 150 56)" fill="#F8BBD0"/></g>`;
          bodyLayer = `
            <ellipse cx="120" cy="166" rx="44" ry="34" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <ellipse cx="120" cy="172" rx="26" ry="21" fill="#F1F8E9"/>
            <ellipse cx="96" cy="195" rx="14" ry="9" fill="${c.main}" stroke="${c.stroke}" stroke-width="3"/>
            <ellipse cx="144" cy="195" rx="14" ry="9" fill="${c.main}" stroke="${c.stroke}" stroke-width="3"/>
            <circle cx="120" cy="112" r="47" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <circle cx="120" cy="68" r="9" fill="#FF80AB" stroke="${c.stroke}" stroke-width="2"/><circle cx="120" cy="68" r="3.5" fill="#FDE047"/>`;
          faceY = 112; headY = 82; neckY = 148;
        } else if (stage === 2) {
          // Juvenile: Petalhop — leafy collar cape, taller blossom ears
          backLayer = `<g class="pet-tail"><circle cx="168" cy="170" r="20" fill="#F1F8E9" stroke="${c.stroke}" stroke-width="3"/><circle cx="172" cy="162" r="9" fill="#FF80AB"/></g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M88 86 C64 42, 68 18, 92 22 C108 32, 106 64, 100 84 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><path d="M88 74 C76 46, 78 32, 90 34 C98 42, 96 60, 94 74 Z" fill="#FF80AB"/></g>
            <g class="pet-ear-right"><path d="M152 86 C176 42, 172 18, 148 22 C132 32, 134 64, 140 84 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><path d="M152 74 C164 46, 162 32, 150 34 C142 42, 144 60, 146 74 Z" fill="#FF80AB"/></g>`;
          bodyLayer = `
            <path d="M82 146 C74 188, 94 202, 120 202 C146 202, 166 188, 158 146 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M74 146 Q96 170 120 156 Q144 170 166 146 Q142 138 120 144 Q98 138 74 146 Z" fill="#43A047" stroke="${c.stroke}" stroke-width="2.6"/>
            <ellipse cx="120" cy="108" rx="48" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <circle cx="120" cy="66" r="10" fill="#FF80AB" stroke="${c.stroke}" stroke-width="2.2"/><circle cx="120" cy="66" r="4" fill="#FDE047"/>`;
          faceY = 108; headY = 78; neckY = 144;
        } else if (stage === 3) {
          // Adult: Verdantail — blooming rose tail, emerald leaf shawl, twin blossom crest
          backLayer = `<g class="pet-tail">
            <path d="M154 166 C192 142, 212 164, 190 192 C170 198, 154 184, 154 166 Z" fill="#43A047" stroke="${c.stroke}" stroke-width="3"/>
            <circle cx="186" cy="166" r="14" fill="#FF80AB" stroke="${c.stroke}" stroke-width="2.4"/><circle cx="186" cy="166" r="6" fill="#FDE047"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M86 84 C52 38, 56 12, 86 18 C108 30, 106 64, 98 84 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><path d="M84 70 C66 40, 70 24, 84 28 C96 36, 94 58, 92 70 Z" fill="#FF80AB"/></g>
            <g class="pet-ear-right"><path d="M154 84 C188 38, 184 12, 154 18 C132 30, 134 64, 142 84 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><path d="M156 70 C174 40, 170 24, 156 28 C144 36, 146 58, 148 70 Z" fill="#FF80AB"/></g>`;
          bodyLayer = `
            <path d="M76 144 C68 192, 94 206, 120 206 C146 206, 172 192, 164 144 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M68 142 Q96 178 120 156 Q144 178 172 142 L154 134 L120 144 L86 134 Z" fill="#2E7D32" stroke="${c.stroke}" stroke-width="2.6"/>
            <circle cx="120" cy="156" r="9" fill="#FF80AB" stroke="#FFF" stroke-width="2"/>
            <ellipse cx="120" cy="106" rx="48" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>`;
          faceY = 106; headY = 76; neckY = 142;
        } else {
          // Stage 4 Legendary: Sylvan Monarch — blooming aurora antlers, floating petals, radiant emerald cape
          backLayer = `<g class="pet-tail">
            <path d="M76 144 C26 112, 22 172, 62 194 L90 172 Z" fill="#43A047" stroke="#A5D6A7" stroke-width="3"/>
            <path d="M164 144 C214 112, 218 172, 178 194 L150 172 Z" fill="#43A047" stroke="#A5D6A7" stroke-width="3"/>
            <circle cx="188" cy="162" r="15" fill="#FF80AB" stroke="#FFF" stroke-width="2.5"/><circle cx="52" cy="162" r="15" fill="#FF80AB" stroke="#FFF" stroke-width="2.5"/>
          </g>`;
          earsLayer = `
            <g class="pet-ear-left"><path d="M84 82 C46 32, 54 8, 86 18 C108 30, 106 62, 98 82 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><path d="M82 68 C62 36, 68 20, 84 26 Z" fill="#FF80AB"/></g>
            <g class="pet-ear-right"><path d="M156 82 C194 32, 186 8, 154 18 C132 30, 134 62, 142 82 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3"/><path d="M158 68 C178 36, 172 20, 156 26 Z" fill="#FF80AB"/></g>`;
          bodyLayer = `
            <path d="M74 144 C64 192, 92 208, 120 208 C148 208, 176 192, 166 144 Z" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M66 140 Q94 180 120 158 Q146 180 174 140 L152 132 L120 144 L88 132 Z" fill="#1B5E20" stroke="#FDE047" stroke-width="2.8"/>
            <ellipse cx="120" cy="106" rx="49" ry="43" fill="url(#body_${uid})" stroke="${c.stroke}" stroke-width="3.2"/>
            <path d="M98 66 L108 42 L120 60 L132 42 L142 66 Z" fill="#FF80AB" stroke="#FFF" stroke-width="2.4"/>`;
          frontExtras = `<circle cx="48" cy="84" r="7" fill="#FF80AB" stroke="#FFF" stroke-width="2"/><circle cx="192" cy="84" r="7" fill="#FDE047" stroke="#FFF" stroke-width="2"/>`;
          faceY = 106; headY = 76; neckY = 142;
        }
      }

      const faceSvg = this.renderFace(emotion, 120, faceY, c.stroke, c.cheek);
      const accSvg = this.renderAccessories(equipped, headY, neckY);

      return `<svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${sp.name} (${STAGE_NAMES[stage]})">
        <defs>
          <radialGradient id="body_${uid}" cx="38%" cy="30%" r="72%">
            <stop offset="0%" stop-color="${c.light}"/>
            <stop offset="55%" stop-color="${c.main}"/>
            <stop offset="100%" stop-color="${c.dark}"/>
          </radialGradient>
          <linearGradient id="acc_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="45%" stop-color="${c.accent}"/>
            <stop offset="100%" stop-color="${c.main}"/>
          </linearGradient>
          <radialGradient id="aura_${uid}" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${c.accent}" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="${c.accent}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${aura}
        <g class="pet-body-group">
          ${backLayer}
          ${earsLayer}
          ${bodyLayer}
          ${faceSvg}
          ${accSvg}
          ${frontExtras}
        </g>
      </svg>`;
    }
  };

  // ==========================================================================
  // 3B. REAL-TIME 3D VOLUMETRIC PET ENGINE (MANUAL 360° ROTATION + LIGHTING)
  // ==========================================================================
  const Pet3DEngine = {
    canvas: null,
    ctx: null,
    rafId: null,
    yaw: 0.24,
    pitch: 0.12,
    targetYaw: null,
    targetPitch: null,
    velYaw: 0,
    velPitch: 0,
    autoSpin: false,
    dragging: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
    actionMode: 'idle', // idle | eating | walk
    t: 0,

    hexToRgb(hex) {
      const h = (hex || '#ffffff').replace('#', '');
      const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
      const n = parseInt(full, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },

    shade(hex, factor) {
      const [r, g, b] = this.hexToRgb(hex);
      const c = v => Math.max(0, Math.min(255, Math.round(v * factor)));
      return `rgb(${c(r)},${c(g)},${c(b)})`;
    },

    mixColor(hex1, hex2, amt) {
      const a = this.hexToRgb(hex1), b = this.hexToRgb(hex2);
      const m = i => Math.round(a[i] + (b[i] - a[i]) * amt);
      return `rgb(${m(0)},${m(1)},${m(2)})`;
    },

    rot(x, y, z, yaw, pitch) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      return { x: x1, y: y2, z: z2 };
    },

    project(p, cx, cy, focal, camZ) {
      const scale = focal / Math.max(80, camZ - p.z);
      return { sx: cx + p.x * scale, sy: cy - p.y * scale, s: scale, z: p.z };
    },

    init(onTapCuddle) {
      const canvas = document.getElementById('pet-3d-canvas');
      const wrap = document.getElementById('pet-wrapper');
      if (!canvas || !wrap) return;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');

      const onDown = e => {
        if (e.button !== undefined && e.button !== 0) return;
        this.dragging = true;
        this.autoSpin = false;
        this.targetYaw = null;
        this.targetPitch = null;
        this.velYaw = 0;
        this.velPitch = 0;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.dragDist = 0;
        wrap.classList.add('dragging-3d');
        const autoBtn = document.getElementById('btn-3d-auto');
        if (autoBtn) autoBtn.classList.remove('active');
        if (wrap.setPointerCapture && e.pointerId !== undefined) {
          try { wrap.setPointerCapture(e.pointerId); } catch (_) {}
        }
      };

      const onMove = e => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.dragDist += Math.hypot(dx, dy);
        this.yaw += dx * 0.0135;
        this.pitch = Math.max(-0.52, Math.min(0.68, this.pitch + dy * 0.0105));
        this.velYaw = dx * 0.0135;
        this.velPitch = dy * 0.008;
      };

      const onUp = () => {
        if (!this.dragging) return;
        this.dragging = false;
        wrap.classList.remove('dragging-3d');
        if (this.dragDist < 7 && typeof onTapCuddle === 'function') {
          onTapCuddle();
        }
      };

      wrap.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);

      wrap.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); this.rotateBy(-0.55); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); this.rotateBy(0.55); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); this.pitch = Math.max(-0.52, this.pitch - 0.16); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); this.pitch = Math.min(0.68, this.pitch + 0.16); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (onTapCuddle) onTapCuddle(); }
      });

      const leftBtn = document.getElementById('btn-3d-left');
      const rightBtn = document.getElementById('btn-3d-right');
      const autoBtn = document.getElementById('btn-3d-auto');
      const resetBtn = document.getElementById('btn-3d-reset');

      if (leftBtn) leftBtn.onclick = e => { e.stopPropagation(); AudioEngine.play('click'); this.rotateBy(-Math.PI / 4); };
      if (rightBtn) rightBtn.onclick = e => { e.stopPropagation(); AudioEngine.play('click'); this.rotateBy(Math.PI / 4); };
      if (autoBtn) {
        autoBtn.onclick = e => {
          e.stopPropagation();
          AudioEngine.play('click');
          this.autoSpin = !this.autoSpin;
          this.targetYaw = null;
          autoBtn.classList.toggle('active', this.autoSpin);
        };
      }
      if (resetBtn) {
        resetBtn.onclick = e => {
          e.stopPropagation();
          AudioEngine.play('click');
          this.autoSpin = false;
          if (autoBtn) autoBtn.classList.remove('active');
          this.targetYaw = 0.24;
          this.targetPitch = 0.12;
          this.velYaw = 0;
          this.velPitch = 0;
        };
      }

      this.start();
    },

    rotateBy(deltaYaw) {
      this.autoSpin = false;
      const autoBtn = document.getElementById('btn-3d-auto');
      if (autoBtn) autoBtn.classList.remove('active');
      const base = this.targetYaw !== null ? this.targetYaw : this.yaw;
      this.targetYaw = base + deltaYaw;
    },

    setActionMode(mode) {
      this.actionMode = mode || 'idle';
    },

    start() {
      if (this.rafId) return;
      const tick = () => {
        this.rafId = requestAnimationFrame(tick);
        if (!state || document.getElementById('game-app').classList.contains('hidden')) return;
        const reduced = document.body.classList.contains('reduced-motion');
        if (!reduced) this.t += 0.032;

        if (!this.dragging) {
          if (this.targetYaw !== null) {
            const diff = this.targetYaw - this.yaw;
            this.yaw += diff * 0.16;
            if (Math.abs(diff) < 0.004) { this.yaw = this.targetYaw; this.targetYaw = null; }
          } else if (this.autoSpin && !reduced) {
            this.yaw += 0.018;
          } else {
            this.yaw += this.velYaw;
            this.velYaw *= 0.92;
            if (Math.abs(this.velYaw) < 0.0005) this.velYaw = 0;
          }
          if (this.targetPitch !== null) {
            const dp = this.targetPitch - this.pitch;
            this.pitch += dp * 0.16;
            if (Math.abs(dp) < 0.004) { this.pitch = this.targetPitch; this.targetPitch = null; }
          } else {
            this.pitch = Math.max(-0.52, Math.min(0.68, this.pitch + this.velPitch));
            this.velPitch *= 0.88;
            if (Math.abs(this.velPitch) < 0.0005) this.velPitch = 0;
          }
        }

        // Normalize yaw gently when not tweening to a target
        if (this.targetYaw === null && (this.yaw > Math.PI * 4 || this.yaw < -Math.PI * 4)) {
          this.yaw = this.yaw % (Math.PI * 2);
        }

        this.renderFrame();
      };
      this.rafId = requestAnimationFrame(tick);
    },

    renderFrame() {
      const ctx = this.ctx;
      const canvas = this.canvas;
      if (!ctx || !canvas || !state) return;

      const W = canvas.width, H = canvas.height;
      const cx = W * 0.5, cy = H * 0.55;
      const focal = 640, camZ = 410;
      ctx.clearRect(0, 0, W, H);

      const sp = SPECIES[state.pet.species] || SPECIES.voltix;
      const c = sp.colors;
      const stage = state.pet.stage || 1;
      const emo = state.pet.emotion || 'happy';
      const eq = state.inventory.equipped || {};
      const t = this.t;
      const reduced = document.body.classList.contains('reduced-motion');

      // Dynamic motion offsets based on emotion & active care animation
      let bobY = reduced ? 0 : Math.sin(t * 2.1) * 4.5;
      let shakeX = 0;
      let headNod = 0;
      let walkSwing = 0;
      const breathe = reduced ? 1 : 1 + Math.sin(t * 2.1) * 0.025;
      const tailWag = reduced ? 0 : Math.sin(t * 3.8) * 14;
      const wingFlap = reduced ? 0 : Math.sin(t * 4.4) * 11;
      const blinkCycle = (t * 0.42) % 3.6;
      const isBlinking = !reduced && blinkCycle > 3.45;

      if (this.actionMode === 'eating') {
        bobY = Math.abs(Math.sin(t * 8)) * 7;
        headNod = Math.sin(t * 10) * 6;
      } else if (this.actionMode === 'walk') {
        bobY = Math.abs(Math.sin(t * 6.5)) * 14;
        walkSwing = Math.sin(t * 6.5) * 13;
      } else if (emo === 'excited' || emo === 'affectionate' || emo === 'proud') {
        bobY = reduced ? 0 : Math.abs(Math.sin(t * 4.6)) * 18;
      } else if (emo === 'sleepy') {
        bobY = reduced ? -4 : -5 + Math.sin(t * 1.1) * 2.5;
      } else if (emo === 'sad' || emo === 'lonely' || emo === 'sick') {
        bobY = -6;
      } else if (emo === 'angry') {
        shakeX = reduced ? 0 : Math.sin(t * 18) * 4;
      }

      const yaw = this.yaw;
      const pitch = this.pitch;
      const drawList = [];

      const addEllipsoid = (x, y, z, rx, ry, rz, baseCol, lightCol, strokeCol, opts = {}) => {
        const p = this.rot(x + shakeX, y + bobY, z, yaw, pitch);
        const proj = this.project(p, cx, cy, focal, camZ);
        // Project rotated semi-axes to get true 3D foreshortening
        const ax = this.rot(rx, 0, 0, yaw, pitch);
        const ay = this.rot(0, ry, 0, yaw, pitch);
        const az = this.rot(0, 0, rz, yaw, pitch);
        const prx = Math.hypot(ax.x, ay.x, az.x) * proj.s;
        const pry = Math.hypot(ax.y, ay.y, az.y) * proj.s;
        drawList.push({
          z: p.z + (opts.zBias || 0),
          draw: () => {
            ctx.save();
            ctx.translate(proj.sx, proj.sy);
            if (opts.tilt) ctx.rotate(opts.tilt);
            const g = ctx.createRadialGradient(-prx * 0.34, -pry * 0.36, Math.min(prx, pry) * 0.08, 0, 0, Math.max(prx, pry) * 1.12);
            g.addColorStop(0, lightCol || this.mixColor(baseCol, '#FFFFFF', 0.55));
            g.addColorStop(0.55, baseCol);
            g.addColorStop(1, opts.darkCol || this.shade(baseCol, 0.68));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.ellipse(0, 0, Math.max(1.5, prx), Math.max(1.5, pry), 0, 0, Math.PI * 2);
            ctx.fill();
            if (strokeCol) {
              ctx.strokeStyle = strokeCol;
              ctx.lineWidth = (opts.strokeW || 3) * (proj.s * 0.85);
              ctx.stroke();
            }
            if (opts.gloss) {
              ctx.fillStyle = 'rgba(255,255,255,0.42)';
              ctx.beginPath();
              ctx.ellipse(-prx * 0.3, -pry * 0.34, prx * 0.28, pry * 0.16, -0.45, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        });
      };

      const addPoly = (pts3d, baseCol, strokeCol, opts = {}) => {
        const rPts = pts3d.map(pt => this.rot(pt[0] + shakeX, pt[1] + bobY, pt[2], yaw, pitch));
        const pPts = rPts.map(rp => this.project(rp, cx, cy, focal, camZ));
        const avgZ = rPts.reduce((a, b) => a + b.z, 0) / rPts.length;
        // Compute 3D face normal for directional studio shading
        const v1 = { x: rPts[1].x - rPts[0].x, y: rPts[1].y - rPts[0].y, z: rPts[1].z - rPts[0].z };
        const v2 = { x: rPts[2].x - rPts[0].x, y: rPts[2].y - rPts[0].y, z: rPts[2].z - rPts[0].z };
        let nx = v1.y * v2.z - v1.z * v2.y;
        let ny = v1.z * v2.x - v1.x * v2.z;
        let nz = v1.x * v2.y - v1.y * v2.x;
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;
        // Double-sided lighting (always face camera for ribbons/wings/ears)
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const ndl = Math.max(0, nx * -0.42 + ny * 0.72 + nz * 0.56);
        const lit = 0.72 + ndl * 0.42;

        drawList.push({
          z: avgZ + (opts.zBias || 0),
          draw: () => {
            ctx.save();
            ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;
            ctx.beginPath();
            ctx.moveTo(pPts[0].sx, pPts[0].sy);
            for (let i = 1; i < pPts.length; i++) ctx.lineTo(pPts[i].sx, pPts[i].sy);
            ctx.closePath();
            ctx.fillStyle = opts.unlit ? baseCol : this.shade(baseCol, lit);
            ctx.fill();
            if (strokeCol) {
              ctx.strokeStyle = strokeCol;
              ctx.lineWidth = (opts.strokeW || 2.8) * (pPts[0].s * 0.8);
              ctx.lineJoin = 'round';
              ctx.stroke();
            }
            ctx.restore();
          }
        });
      };

      const addRing3D = (cx0, cy0, cz0, radius, segs, col, lineW = 4.5, tiltX = 0.2) => {
        for (let i = 0; i < segs; i++) {
          const a1 = (i / segs) * Math.PI * 2;
          const a2 = ((i + 1) / segs) * Math.PI * 2;
          const p1 = this.rot(cx0 + Math.cos(a1) * radius + shakeX, cy0 + Math.sin(a1) * radius * tiltX + bobY, cz0 + Math.sin(a1) * radius, yaw, pitch);
          const p2 = this.rot(cx0 + Math.cos(a2) * radius + shakeX, cy0 + Math.sin(a2) * radius * tiltX + bobY, cz0 + Math.sin(a2) * radius, yaw, pitch);
          const pr1 = this.project(p1, cx, cy, focal, camZ);
          const pr2 = this.project(p2, cx, cy, focal, camZ);
          drawList.push({
            z: (p1.z + p2.z) * 0.5,
            draw: () => {
              ctx.save();
              ctx.strokeStyle = col;
              ctx.lineWidth = lineW * pr1.s;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(pr1.sx, pr1.sy);
              ctx.lineTo(pr2.sx, pr2.sy);
              ctx.stroke();
              ctx.restore();
            }
          });
        }
      };

      // 1. Soft 3D Ground Shadow (drawn first underneath everything)
      const shadowScale = Math.max(0.65, 1 - Math.max(0, bobY) * 0.015);
      ctx.save();
      const sg = ctx.createRadialGradient(cx, cy + 148, 12, cx, cy + 148, 134 * shadowScale);
      sg.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
      sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 148, 134 * shadowScale, 32 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Stage proportions (distinct silhouettes across Baby -> Juvenile -> Adult -> Legendary)
      const bodyRx = stage === 1 ? 45 : stage === 2 ? 43 : stage === 3 ? 46 : 48;
      const bodyRy = (stage === 1 ? 39 : stage === 2 ? 46 : stage === 3 ? 50 : 52) * breathe;
      const bodyRz = stage === 1 ? 43 : 42;
      const bodyY = stage === 1 ? -32 : -36;
      const headR = stage === 1 ? 49 : stage === 2 ? 46 : 45;
      const headY = (stage === 1 ? 38 : stage === 2 ? 46 : 52) - headNod * 0.4;
      const bellyCol = state.pet.species === 'aquabub' ? '#E0F7FA' : state.pet.species === 'florabbit' ? '#F1F8E9' : '#FFF9DB';

      // 2. Legendary / Adult 3D Elemental Aura Halo & Orbiting Crystals
      if (stage >= 3) {
        addRing3D(0, bodyY + 18, 0, stage === 4 ? 92 : 76, 28, stage === 4 ? 'rgba(253,224,71,0.58)' : 'rgba(56,189,248,0.34)', stage === 4 ? 5 : 3.5, 0.14);
      }
      if (stage === 4) {
        addRing3D(0, headY + 58, -14, 34, 20, '#FDE047', 5, 0.28);
        for (let k = 0; k < 3; k++) {
          const ang = t * 1.4 + (k * Math.PI * 2) / 3;
          addEllipsoid(Math.cos(ang) * 86, headY + Math.sin(t * 2 + k) * 14, Math.sin(ang) * 86, 8.5, 8.5, 8.5, c.accent, '#FFFFFF', '#FFFFFF', { strokeW: 1.6, gloss: true });
        }
      }

      // 3. Core 3D Torso, Belly & 4 Paws
      addEllipsoid(0, bodyY, 0, bodyRx, bodyRy, bodyRz, c.main, c.light, c.stroke, { darkCol: c.dark, gloss: true });
      addEllipsoid(0, bodyY - 2, bodyRz * 0.52, bodyRx * 0.58, bodyRy * 0.64, bodyRz * 0.54, bellyCol, '#FFFFFF', null, { zBias: 1 });

      // 4 Paws (front & back pairs give full 3D depth when rotated sideways/back!)
      const footY = bodyY - bodyRy + 8;
      const pawCol = stage >= 2 && state.pet.species === 'voltix' ? c.dark : c.main;
      addEllipsoid(-24, footY + Math.max(0, walkSwing * 0.35), 22 + walkSwing * 0.5, 14, 11, 17, pawCol, c.light, c.stroke, { darkCol: c.dark });
      addEllipsoid(24, footY + Math.max(0, -walkSwing * 0.35), 22 - walkSwing * 0.5, 14, 11, 17, pawCol, c.light, c.stroke, { darkCol: c.dark });
      addEllipsoid(-22, footY + Math.max(0, -walkSwing * 0.3), -20 - walkSwing * 0.4, 13, 10, 15, c.dark, c.main, c.stroke, { darkCol: c.dark });
      addEllipsoid(22, footY + Math.max(0, walkSwing * 0.3), -20 + walkSwing * 0.4, 13, 10, 15, c.dark, c.main, c.stroke, { darkCol: c.dark });

      // Little 3D Arms / Front Flippers
      addEllipsoid(-bodyRx + 4, bodyY + 10, 16, 11, 16, 12, c.main, c.light, c.stroke, { darkCol: c.dark });
      addEllipsoid(bodyRx - 4, bodyY + 10, 16, 11, 16, 12, c.main, c.light, c.stroke, { darkCol: c.dark });

      // 4. 3D Head & Rounded Snout
      addEllipsoid(0, headY, 4, headR, headR * 0.92, headR * 0.94, c.main, c.light, c.stroke, { darkCol: c.dark, gloss: true });
      addEllipsoid(0, headY - 12, headR * 0.72, 18, 12, 16, c.light, '#FFFFFF', null, { zBias: 1 });

      // 5. Species-Specific & Evolution-Stage-Specific 3D Ears, Tails, Wings, Horns & Crests!
      if (state.pet.species === 'voltix') {
        // Pointed 3D Fox Ears
        const earH = stage === 1 ? 50 : stage === 2 ? 62 : 68;
        const innerEar = stage >= 2 ? '#00E5FF' : '#FFF3B0';
        const earTw = reduced ? 0 : Math.sin(t * 2.4) * 3;
        [-1, 1].forEach(side => {
          const ex = side * 26;
          addPoly([[ex - side * 12, headY + 22, 10], [ex + side * 14, headY + 18, -14], [ex + side * (24 + earTw), headY + earH, -4]], c.main, c.stroke);
          addPoly([[ex - side * 12, headY + 22, 10], [ex + side * 14, headY + 18, 12], [ex + side * (24 + earTw), headY + earH, -4]], c.light, c.stroke);
          addPoly([[ex - side * 5, headY + 24, 12], [ex + side * 9, headY + 22, 12], [ex + side * (18 + earTw), headY + earH - 12, 2]], innerEar, null, { zBias: 2 });
        });
        // Forehead Electric Crest
        addPoly([[-9, headY + 34, 24], [9, headY + 34, 24], [0, headY + (stage >= 3 ? 62 : 52), 18]], stage >= 2 ? '#00E5FF' : c.light, c.stroke);

        // Fluffy Electric Collar Ruff (Stage 2+)
        if (stage >= 2) {
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            addEllipsoid(Math.cos(a) * 34, bodyY + bodyRy - 8, Math.sin(a) * 34, 15, 13, 15, '#FFF9DB', '#FFFFFF', c.stroke, { strokeW: 2 });
          }
        }

        // 3D Lightning Bolt Tail(s) extending out the BACK (-Z)
        const tailCount = stage === 4 ? 3 : stage === 3 ? 2 : 1;
        const tailAngles = tailCount === 1 ? [0] : tailCount === 2 ? [-0.45, 0.45] : [-0.65, 0, 0.65];
        tailAngles.forEach((ta, idx) => {
          const tx = Math.sin(ta) * 58 + tailWag * (idx === 1 ? 0.6 : 1);
          const tz = -bodyRz - 16 - Math.cos(ta) * 44;
          const tailCol = idx === 1 && stage === 4 ? '#FFF59D' : c.accent;
          addPoly([
            [Math.sin(ta) * 14, bodyY - 8, -bodyRz + 6],
            [tx * 0.45 - 8, bodyY + 14, tz * 0.55],
            [tx * 0.72 + 12, bodyY + 10, tz * 0.75],
            [tx, bodyY + 48 + stage * 5, tz],
            [tx * 0.68 - 10, bodyY + 28, tz * 0.78],
            [tx * 0.35 + 8, bodyY + 26, tz * 0.52]
          ], tailCol, c.stroke, { strokeW: 2.6 });
        });
      } else if (state.pet.species === 'aquabub') {
        // Swept 3D Fin Ears / Coral Horns
        [-1, 1].forEach(side => {
          if (stage >= 3) {
            // Swept Pearl Dragon Horns
            addPoly([[side * 22, headY + 24, 6], [side * 34, headY + 20, -10], [side * 56, headY + 62, -26]], stage === 4 ? '#7FFFD4' : '#E0F7FA', c.stroke);
          } else {
            addPoly([[side * 34, headY + 6, 8], [side * 34, headY + 22, -12], [side * 66, headY + 28, -14]], c.accent, c.stroke);
          }
        });
        // Head Pearl / Crest / Tidal Crown
        if (stage === 1) {
          addEllipsoid(0, headY + 46, 8, 12, 12, 12, '#E0F7FA', '#FFFFFF', c.stroke, { gloss: true });
        } else if (stage === 2) {
          addPoly([[-8, headY + 36, 12], [8, headY + 36, 12], [0, headY + 64, -8]], '#7FFFD4', c.stroke);
        } else if (stage === 4) {
          // 3D Golden Tidal Crown
          addPoly([[-22, headY + 36, 18], [-11, headY + 62, 16], [0, headY + 46, 20], [11, headY + 62, 16], [22, headY + 36, 18]], '#FDE047', c.stroke);
        }
        // Chest Gem (Stage 3+)
        if (stage >= 3) {
          addEllipsoid(0, bodyY + 12, bodyRz + 2, 10, 12, 7, '#7FFFD4', '#FFFFFF', c.stroke, { gloss: true, zBias: 4 });
        }
        // Dorsal Spine Fins along Back (-Z) — super cool when rotated!
        for (let d = 0; d < 3; d++) {
          addEllipsoid(0, bodyY + 18 - d * 18, -bodyRz - 4, 5, 9, 10, '#7FFFD4', '#FFFFFF', c.stroke, { strokeW: 1.8 });
        }
        // Curved 3D Aquatic Dragon Tail + Fin
        addEllipsoid(tailWag * 0.35, bodyY - 14, -bodyRz - 18, 17, 15, 22, c.main, c.light, c.stroke, { darkCol: c.dark });
        addEllipsoid(tailWag * 0.75, bodyY - 8, -bodyRz - 42, 13, 12, 18, c.main, c.light, c.stroke, { darkCol: c.dark });
        addPoly([
          [tailWag * 0.85, bodyY - 6, -bodyRz - 52],
          [tailWag * 1.15 - 20, bodyY + 26, -bodyRz - 76],
          [tailWag * 1.05, bodyY + 8, -bodyRz - 66],
          [tailWag * 1.15 + 20, bodyY + 26, -bodyRz - 76]
        ], c.accent, c.stroke);

        // Flapping 3D Dragon Wings (Stage 2+)
        if (stage >= 2) {
          const wSpan = stage === 4 ? 105 : stage === 3 ? 92 : 76;
          [-1, 1].forEach(side => {
            addPoly([
              [side * 24, bodyY + 18, -20],
              [side * wSpan, bodyY + 52 + wingFlap, -52],
              [side * (wSpan - 14), bodyY + 6 + wingFlap * 0.5, -46],
              [side * 26, bodyY - 12, -24]
            ], c.accent, stage === 4 ? '#FFFFFF' : c.stroke, { alpha: 0.88 });
          });
        }
      } else {
        // FLORABBIT — Tall 3D Bunny Petal Ears
        const earLen = stage >= 2 ? 36 : 30;
        const earTw = reduced ? 0 : Math.sin(t * 2.2) * 3;
        [-1, 1].forEach(side => {
          addEllipsoid(side * (24 + earTw * 0.3), headY + 52, -4, 13, earLen, 11, c.main, c.light, c.stroke, { darkCol: c.dark, tilt: side * 0.22 });
          addEllipsoid(side * (24 + earTw * 0.3), headY + 50, 3, 6.5, earLen * 0.68, 6, '#FF80AB', '#FCE7F3', null, { tilt: side * 0.22, zBias: 2 });
        });
        // Blooming 3D Flower on Head
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          addEllipsoid(Math.cos(a) * 10, headY + 44, 12 + Math.sin(a) * 10, 7, 5, 7, '#FF80AB', '#FCE7F3', c.stroke, { strokeW: 1.5 });
        }
        addEllipsoid(0, headY + 46, 12, 5.5, 5.5, 5.5, '#FDE047', '#FFFFFF', null, { zBias: 3 });

        // Emerald Leaf Collar wrapping 360° around neck (Stage 2+)
        if (stage >= 2) {
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            addEllipsoid(Math.cos(a) * 36, bodyY + bodyRy - 10, Math.sin(a) * 36, 15, 9, 15, stage >= 3 ? '#2E7D32' : '#43A047', '#81C784', c.stroke, { strokeW: 1.8 });
          }
        }
        // Fluffy 3D Cotton Blossom Tail on the Back (-Z)
        addEllipsoid(tailWag * 0.35, bodyY - 12, -bodyRz - 14, 19, 18, 19, '#FFF9DB', '#FFFFFF', c.stroke, { gloss: true });
        addEllipsoid(tailWag * 0.45, bodyY - 6, -bodyRz - 28, 10, 10, 10, '#FF80AB', '#FCE7F3', c.stroke, { strokeW: 1.8 });

        // Stage 4 Sylvan Monarch Leaf Wings
        if (stage === 4) {
          [-1, 1].forEach(side => {
            addPoly([
              [side * 22, bodyY + 14, -22],
              [side * 96, bodyY + 44 + wingFlap, -54],
              [side * 78, bodyY - 12 + wingFlap * 0.4, -44],
              [side * 24, bodyY - 18, -24]
            ], '#43A047', '#FDE047', { alpha: 0.92 });
          });
        }
      }

      // 6. 3D Wearable Shop Accessories (true 3D wrap around head & neck!)
      if (eq.neck === 'acc_cape') {
        addPoly([
          [-32, bodyY + bodyRy - 6, -12],
          [32, bodyY + bodyRy - 6, -12],
          [56, bodyY - bodyRy - 8, -56 + tailWag * 0.25],
          [0, bodyY - bodyRy - 16, -64 + tailWag * 0.3],
          [-56, bodyY - bodyRy - 8, -56 - tailWag * 0.25]
        ], '#DC2626', '#FBBF24', { strokeW: 3.5 });
      }
      if (eq.neck === 'acc_scarf') {
        addRing3D(0, bodyY + bodyRy - 4, 2, 34, 18, '#F43F5E', 10, 0.16);
        addPoly([[18, bodyY + bodyRy - 6, -24], [32, bodyY + bodyRy - 10, -28], [38 + tailWag * 0.4, bodyY - 18, -46], [20 + tailWag * 0.3, bodyY - 20, -40]], '#FB7185', '#881337');
      }
      if (eq.hat === 'acc_wizard') {
        addRing3D(0, headY + 38, 4, 46, 20, '#4338CA', 10, 0.14);
        addRing3D(0, headY + 44, 4, 30, 16, '#FBBF24', 5, 0.14);
        for (let s = 0; s < 6; s++) {
          const a1 = (s / 6) * Math.PI * 2, a2 = ((s + 1) / 6) * Math.PI * 2;
          addPoly([
            [Math.cos(a1) * 32, headY + 40, 4 + Math.sin(a1) * 32],
            [Math.cos(a2) * 32, headY + 40, 4 + Math.sin(a2) * 32],
            [4, headY + 102, -4]
          ], '#4F46E5', '#1E1B4B', { strokeW: 1.8 });
        }
      } else if (eq.hat === 'acc_crown') {
        addRing3D(0, headY + 38, 4, 36, 18, '#16A34A', 5, 0.15);
        const fCols = ['#FB7185', '#FDE047', '#C084FC', '#38BDF8', '#FB923C', '#F472B6'];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          addEllipsoid(Math.cos(a) * 36, headY + 42, 4 + Math.sin(a) * 36, 9, 8, 9, fCols[i], '#FFFFFF', '#475569', { strokeW: 1.5 });
        }
      } else if (eq.hat === 'acc_detective') {
        addEllipsoid(0, headY + 40, 4, 38, 22, 38, '#D97706', '#FBBF24', '#78350F', { darkCol: '#92400E' });
        addEllipsoid(0, headY + 30, 34, 34, 6, 18, '#92400E', '#B45309', '#451A03');
      }
      if (eq.eyes === 'acc_visor') {
        addPoly([
          [-34, headY + 14, headR * 0.88],
          [34, headY + 14, headR * 0.88],
          [32, headY - 6, headR * 0.92],
          [-32, headY - 6, headR * 0.92]
        ], '#38BDF8', '#0284C7', { alpha: 0.56, zBias: 10, unlit: true });
      }

      // 7. 3D Dirt Smudges on the 3D Surface (when Hygiene < 55)
      if (state.pet.stats.hygiene < 55) {
        const dirtPts = [
          [-26, bodyY + 6, bodyRz * 0.82],
          [24, bodyY - 8, bodyRz * 0.78],
          [0, bodyY + 4, -bodyRz * 0.86],
          [-30, headY - 6, headR * 0.74],
          [28, bodyY + 10, -bodyRz * 0.72]
        ];
        const cnt = state.pet.stats.hygiene < 30 ? 5 : 3;
        dirtPts.slice(0, cnt).forEach(dp => {
          addEllipsoid(dp[0], dp[1], dp[2], 10, 8, 6, '#784A22', '#925E30', null, { zBias: 6 });
        });
      }

      // 8. 3D Surface-Mounted Facial Features (Eyes, Cheeks, Nose, Mouth, Emotion FX)
      // Automatically foreshorten as the head turns and hide naturally when viewing from behind!
      const headFrontNorm = this.rot(0, 0, 1, yaw, pitch);
      const faceVisible = headFrontNorm.z > -0.15;
      if (faceVisible) {
        const eyeBaseZ = 4 + headR * 0.86;
        // Rosy 3D Cheek Pouches
        [-1, 1].forEach(side => {
          const cp = this.rot(side * 28 + shakeX, headY - 11 + bobY, eyeBaseZ - 6, yaw, pitch);
          const cn = this.rot(side * 0.55, -0.15, 0.82, yaw, pitch);
          if (cn.z > 0.05) {
            const cpr = this.project(cp, cx, cy, focal, camZ);
            drawList.push({
              z: cp.z + 5,
              draw: () => {
                ctx.save();
                ctx.fillStyle = c.cheek;
                ctx.globalAlpha = 0.55 * Math.min(1, cn.z * 1.4);
                ctx.beginPath();
                ctx.ellipse(cpr.sx, cpr.sy, 9.5 * cpr.s * Math.max(0.35, cn.z), 5.8 * cpr.s, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            });
          }
        });

        // 3D Glossy Eyes (left & right with individual normal foreshortening!)
        [-1, 1].forEach(side => {
          const ep = this.rot(side * 18 + shakeX, headY + 4 + bobY, eyeBaseZ, yaw, pitch);
          const en = this.rot(side * 0.36, 0.08, 0.93, yaw, pitch);
          if (en.z > 0.05) {
            const epr = this.project(ep, cx, cy, focal, camZ);
            const fX = Math.max(0.28, en.z);
            drawList.push({
              z: ep.z + 7,
              draw: () => {
                ctx.save();
                ctx.translate(epr.sx, epr.sy);
                const s = epr.s;
                ctx.strokeStyle = c.stroke;
                ctx.lineWidth = 3.4 * s;
                ctx.lineCap = 'round';

                if (emo === 'sleepy' || isBlinking) {
                  ctx.beginPath();
                  ctx.arc(0, -1 * s, 9 * s * fX, 0.15 * Math.PI, 0.85 * Math.PI);
                  ctx.stroke();
                } else if (emo === 'affectionate') {
                  ctx.beginPath();
                  ctx.arc(0, 3 * s, 9 * s * fX, 1.15 * Math.PI, 1.85 * Math.PI);
                  ctx.stroke();
                } else if (emo === 'sick') {
                  ctx.beginPath();
                  ctx.moveTo(-6 * s * fX, -6 * s); ctx.lineTo(6 * s * fX, 6 * s);
                  ctx.moveTo(6 * s * fX, -6 * s); ctx.lineTo(-6 * s * fX, 6 * s);
                  ctx.stroke();
                } else {
                  const rx = (emo === 'curious' && side === -1 ? 10.5 : 9.2) * s * fX;
                  const ry = (emo === 'bored' ? 8 : 11.4) * s;
                  ctx.fillStyle = '#1E1B4B';
                  ctx.beginPath();
                  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
                  ctx.fill();
                  // Dual glossy specular sparkles
                  ctx.fillStyle = '#FFFFFF';
                  ctx.beginPath();
                  ctx.ellipse(-2.8 * s * fX, -3.6 * s, 3.6 * s * fX, 3.8 * s, 0, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = (emo === 'excited' || emo === 'proud') ? '#FDE047' : '#FFFFFF';
                  ctx.beginPath();
                  ctx.arc(2.5 * s * fX, 3.6 * s, 2 * s, 0, Math.PI * 2);
                  ctx.fill();
                  if (emo === 'bored') {
                    ctx.fillStyle = c.main;
                    ctx.fillRect(-rx - 1, -ry - 1, rx * 2 + 2, ry * 0.9);
                    ctx.beginPath(); ctx.moveTo(-rx, -1); ctx.lineTo(rx, -1); ctx.stroke();
                  }
                  if (emo === 'angry') {
                    ctx.beginPath();
                    ctx.moveTo(-10 * side * s * fX, -15 * s);
                    ctx.lineTo(9 * side * s * fX, -9 * s);
                    ctx.stroke();
                  }
                  if (emo === 'sad' || emo === 'lonely') {
                    ctx.beginPath();
                    ctx.moveTo(-9 * side * s * fX, -11 * s);
                    ctx.lineTo(8 * side * s * fX, -16 * s);
                    ctx.stroke();
                    if (side === -1) {
                      ctx.fillStyle = '#38BDF8';
                      ctx.beginPath();
                      ctx.arc(4 * s * fX, 15 * s, 3.5 * s, 0, Math.PI * 2);
                      ctx.fill();
                    }
                  }
                }
                ctx.restore();
              }
            });
          }
        });

        // Cute 3D Nose & Expressive Mouth
        const np = this.rot(shakeX, headY - 7 + bobY, eyeBaseZ + 8, yaw, pitch);
        const mp = this.rot(shakeX, headY - 16 + bobY, eyeBaseZ + 4, yaw, pitch);
        if (headFrontNorm.z > 0.12) {
          const npr = this.project(np, cx, cy, focal, camZ);
          const mpr = this.project(mp, cx, cy, focal, camZ);
          const mf = Math.max(0.35, headFrontNorm.z);
          drawList.push({
            z: np.z + 8,
            draw: () => {
              ctx.save();
              ctx.fillStyle = c.stroke;
              ctx.beginPath();
              ctx.ellipse(npr.sx, npr.sy, 4.5 * npr.s * mf, 3.2 * npr.s, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.translate(mpr.sx, mpr.sy);
              const s = mpr.s;
              ctx.strokeStyle = c.stroke;
              ctx.lineWidth = 2.8 * s;
              ctx.lineCap = 'round';
              if (emo === 'excited' || emo === 'proud' || this.actionMode === 'eating') {
                ctx.fillStyle = '#FF5E7E';
                ctx.beginPath();
                ctx.arc(0, -1 * s, 9 * s * mf, 0, Math.PI);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              } else if (emo === 'hungry') {
                ctx.fillStyle = '#FF6B81';
                ctx.beginPath();
                ctx.ellipse(0, 1 * s, 8 * s * mf, 6 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              } else if (emo === 'sad' || emo === 'lonely' || emo === 'sick') {
                ctx.beginPath();
                ctx.arc(0, 7 * s, 7 * s * mf, 1.15 * Math.PI, 1.85 * Math.PI);
                ctx.stroke();
              } else if (emo === 'angry') {
                ctx.beginPath();
                ctx.moveTo(-8 * s * mf, 3 * s); ctx.lineTo(-3 * s * mf, -1 * s);
                ctx.lineTo(3 * s * mf, 3 * s); ctx.lineTo(8 * s * mf, -1 * s);
                ctx.stroke();
              } else if (emo === 'bored') {
                ctx.beginPath();
                ctx.moveTo(-7 * s * mf, 1 * s); ctx.lineTo(7 * s * mf, 1 * s);
                ctx.stroke();
              } else if (emo === 'sleepy' || emo === 'curious') {
                ctx.fillStyle = '#FF8A80';
                ctx.beginPath();
                ctx.arc(0, 1 * s, 4.5 * s * mf, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              } else {
                // Classic cute Pokémon cat/creature "w" smile
                ctx.beginPath();
                ctx.arc(-4.5 * s * mf, -1 * s, 4.5 * s * mf, 0.1 * Math.PI, 0.95 * Math.PI);
                ctx.arc(4.5 * s * mf, -1 * s, 4.5 * s * mf, 0.05 * Math.PI, 0.9 * Math.PI);
                ctx.stroke();
              }
              ctx.restore();
            }
          });
        }
      }

      // 9. Floating 3D Emotion Badges (Zzz, Heart, ?, Thermometer)
      if (emo === 'sleepy' || emo === 'affectionate' || emo === 'curious') {
        const fxP = this.rot(50 + shakeX, headY + 38 + bobY + Math.sin(t * 3) * 6, 12, yaw, pitch);
        const fxPr = this.project(fxP, cx, cy, focal, camZ);
        drawList.push({
          z: fxP.z + 20,
          draw: () => {
            ctx.save();
            ctx.font = `800 ${Math.round(22 * fxPr.s)}px Fredoka, sans-serif`;
            ctx.textAlign = 'center';
            ctx.fillStyle = emo === 'sleepy' ? '#A78BFA' : emo === 'affectionate' ? '#EC4899' : '#F59E0B';
            ctx.fillText(emo === 'sleepy' ? 'Zzz' : emo === 'affectionate' ? '\u2665' : '?', fxPr.sx, fxPr.sy);
            ctx.restore();
          }
        });
      }
      if (emo === 'sick') {
        // Cute 3D Thermometer extending out of mouth
        addEllipsoid(16, headY - 16, headR + 12, 13, 3.5, 4, '#FFFFFF', '#FFFFFF', '#94A3B8', { strokeW: 1.5, zBias: 12 });
        addEllipsoid(27, headY - 16, headR + 14, 4.5, 4.5, 4.5, '#F43F5E', '#FDA4AF', null, { zBias: 13 });
      }

      // 10. Painter's Z-Sort (back-to-front) & Render!
      drawList.sort((a, b) => a.z - b.z);
      for (let i = 0; i < drawList.length; i++) {
        drawList[i].draw();
      }
    }
  };

  // ==========================================================================
  // 4. INTERACTIVE ENVIRONMENT & NETWORK DIAGRAM SVG RENDERER
  // ==========================================================================
  const EnvironmentRenderer = {
    getSkyGradient(timeOfDay) {
      if (timeOfDay === 'dawn') return ['#F472B6', '#FDBA74', '#FEF08A'];
      if (timeOfDay === 'sunset') return ['#7C3AED', '#EC4899', '#FB923C'];
      if (timeOfDay === 'night') return ['#0F172A', '#1E1B4B', '#312E81'];
      return ['#38BDF8', '#7DD3FC', '#E0F2FE'];
    },

    render(envId, timeOfDay, decorIds = [], themeId = null, lampOn = true) {
      const [s1, s2, s3] = this.getSkyGradient(timeOfDay);
      const isNight = timeOfDay === 'night';
      const celestial = isNight
        ? `<circle cx="520" cy="68" r="24" fill="#FEF9C3"/><circle cx="530" cy="62" r="20" fill="${s1}"/>
           <circle cx="90" cy="48" r="2.2" fill="#FFF"/><circle cx="180" cy="34" r="2.5" fill="#FDE047"/>
           <circle cx="320" cy="44" r="2" fill="#FFF"/><circle cx="430" cy="30" r="2.6" fill="#FDE047"/>
           <circle cx="600" cy="52" r="2" fill="#FFF"/>`
        : `<circle cx="${timeOfDay === 'sunset' ? 540 : 120}" cy="${timeOfDay === 'sunset' ? 115 : 66}" r="30" fill="#FDE047" opacity="0.95"/>
           <circle cx="${timeOfDay === 'sunset' ? 540 : 120}" cy="${timeOfDay === 'sunset' ? 115 : 66}" r="46" fill="#FDE047" opacity="0.22"/>
           <g fill="#FFFFFF" opacity="0.72">
             <ellipse cx="220" cy="68" rx="44" ry="16"/><ellipse cx="246" cy="62" rx="30" ry="14"/>
             <ellipse cx="470" cy="84" rx="50" ry="17"/><ellipse cx="498" cy="78" rx="28" ry="13"/>
           </g>`;

      let themeFx = '';
      if (themeId === 'bg_aurora') {
        themeFx = `<path d="M0 90 Q180 20 360 80 T680 50 L680 130 Q480 95 340 135 T0 120 Z" fill="#34D399" opacity="0.24"/>
                   <path d="M0 60 Q220 110 420 45 T680 85 L680 120 Q440 75 210 130 T0 95 Z" fill="#A855F7" opacity="0.22"/>`;
      } else if (themeId === 'bg_sakura') {
        themeFx = `<g fill="#FBCFE8" opacity="0.78">
          <ellipse cx="110" cy="110" rx="6" ry="3.5" transform="rotate(25 110 110)"/>
          <ellipse cx="280" cy="70" rx="6" ry="3.5" transform="rotate(-20 280 70)"/>
          <ellipse cx="460" cy="120" rx="6" ry="3.5" transform="rotate(40 460 120)"/>
          <ellipse cx="590" cy="82" rx="6" ry="3.5" transform="rotate(-35 590 82)"/>
        </g>`;
      } else if (themeId === 'bg_cyber') {
        themeFx = `<g stroke="#38BDF8" stroke-width="1" opacity="0.25">
          <line x1="0" y1="310" x2="680" y2="310"/><line x1="0" y1="350" x2="680" y2="350"/>
          <line x1="0" y1="395" x2="680" y2="395"/>
          <line x1="170" y1="290" x2="80" y2="440"/><line x1="340" y1="290" x2="340" y2="440"/><line x1="510" y1="290" x2="600" y2="440"/>
        </g>`;
      }

      let scene = '';
      if (envId === 'bedroom') {
        const wall = isNight ? '#312E81' : '#FEF3C7';
        const floor = isNight ? '#4C1D95' : '#FDE68A';
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="${wall}"/>
          <rect x="-260" y="295" width="1200" height="480" fill="${floor}"/>
          <line x1="-260" y1="295" x2="940" y2="295" stroke="#B45309" stroke-width="4" opacity="0.35"/>
          <!-- Window showing live day/night sky -->
          <rect x="240" y="34" width="200" height="140" rx="14" fill="url(#skyG)" stroke="#92400E" stroke-width="8"/>
          ${celestial}
          <line x1="340" y1="34" x2="340" y2="174" stroke="#92400E" stroke-width="5"/>
          <line x1="240" y1="104" x2="440" y2="104" stroke="#92400E" stroke-width="5"/>
          <!-- OSI Wall Poster -->
          <rect x="478" y="64" width="110" height="118" rx="10" fill="#EEF2FF" stroke="#4F46E5" stroke-width="4"/>
          <text x="533" y="88" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" fill="#3730A3">OSI 7 LAYERS</text>
          <rect x="494" y="96" width="78" height="10" rx="4" fill="#6366F1"/><rect x="494" y="112" width="78" height="10" rx="4" fill="#38BDF8"/>
          <rect x="494" y="128" width="78" height="10" rx="4" fill="#34D399"/><rect x="494" y="144" width="78" height="10" rx="4" fill="#FBBF24"/>
          <!-- Cozy Floor Lamp (clearly visible on both desktop & portrait mobile) -->
          ${lampOn ? '<circle cx="102" cy="196" r="76" fill="#FDE047" opacity="0.28"/>' : ''}
          <ellipse cx="102" cy="306" rx="28" ry="8" fill="#78350F"/>
          <rect x="95" y="212" width="14" height="94" rx="4" fill="#92400E"/>
          <polygon points="64,218 140,218 122,162 82,162" fill="${lampOn ? '#FDE047' : '#94A3B8'}" stroke="#78350F" stroke-width="3.5"/>
          <line x1="118" y1="218" x2="118" y2="236" stroke="#78350F" stroke-width="2"/>
          <circle cx="118" cy="238" r="4" fill="${lampOn ? '#F59E0B' : '#64748B'}"/>
          <!-- Cozy Pet Bed -->
          <ellipse cx="536" cy="340" rx="92" ry="34" fill="#EC4899" stroke="#831843" stroke-width="4"/>
          <ellipse cx="536" cy="334" rx="70" ry="22" fill="#FBCFE8"/>`;
      } else if (envId === 'kitchen') {
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="${isNight ? '#1E293B' : '#FFF7ED'}"/>
          <rect x="-260" y="295" width="1200" height="480" fill="#FED7AA"/>
          <!-- Tile backsplash -->
          <rect x="-260" y="185" width="1200" height="110" fill="#E0F2FE" opacity="0.7"/>
          <rect x="48" y="205" width="380" height="90" rx="8" fill="#FB923C" stroke="#9A3412" stroke-width="4"/>
          <rect x="40" y="196" width="396" height="18" rx="6" fill="#FFFBEB" stroke="#9A3412" stroke-width="3"/>
          <!-- Window -->
          <rect x="170" y="34" width="170" height="122" rx="12" fill="url(#skyG)" stroke="#EA580C" stroke-width="7"/>
          ${celestial}
          <!-- Berry Fridge -->
          <rect x="496" y="96" width="128" height="205" rx="16" fill="#38BDF8" stroke="#0369A1" stroke-width="4"/>
          <line x1="496" y1="184" x2="624" y2="184" stroke="#0369A1" stroke-width="4"/>
          <rect x="512" y="128" width="8" height="36" rx="4" fill="#E0F2FE"/>
          <rect x="512" y="204" width="8" height="52" rx="4" fill="#E0F2FE"/>
          <!-- Pet Food Bowl -->
          <path d="M108 352 L124 324 H196 L212 352 Z" fill="#F43F5E" stroke="#881337" stroke-width="3"/>
          <ellipse cx="160" cy="324" rx="36" ry="9" fill="#FBBF24"/>`;
      } else if (envId === 'bathroom') {
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="${isNight ? '#0F172A' : '#E0F2FE'}"/>
          <rect x="-260" y="295" width="1200" height="480" fill="#7DD3FC"/>
          <!-- Shower & Tub -->
          <rect x="56" y="218" width="220" height="98" rx="28" fill="#FFFFFF" stroke="#0284C7" stroke-width="5"/>
          <path d="M518 295 V92 Q518 68 548 68 H576" fill="none" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
          <ellipse cx="578" cy="78" rx="22" ry="9" fill="#CBD5E1" stroke="#475569" stroke-width="3"/>
          <!-- Floating Bubbles -->
          <g fill="#FFFFFF" fill-opacity="0.55" stroke="#38BDF8" stroke-width="2">
            <circle cx="148" cy="186" r="18"/><circle cx="188" cy="144" r="12"/><circle cx="520" cy="188" r="20"/>
            <circle cx="566" cy="140" r="13"/><circle cx="380" cy="106" r="15"/>
          </g>
          <!-- Rubber Duck -->
          <ellipse cx="136" cy="336" rx="24" ry="16" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/>
          <circle cx="152" cy="320" r="12" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/>
          <polygon points="162,318 174,322 162,326" fill="#F97316"/>`;
      } else if (envId === 'garden') {
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="url(#skyG)"/>
          ${celestial}
          <ellipse cx="160" cy="330" rx="340" ry="120" fill="${isNight ? '#065F46' : '#4ADE80'}"/>
          <ellipse cx="530" cy="340" rx="340" ry="125" fill="${isNight ? '#047857' : '#22C55E'}"/>
          <rect x="-260" y="330" width="1200" height="450" fill="${isNight ? '#064E3B' : '#16A34A'}"/>
          <!-- Trees & Flowers -->
          <rect x="74" y="190" width="24" height="118" fill="#78350F"/>
          <circle cx="86" cy="168" r="54" fill="#15803D"/><circle cx="62" cy="190" r="34" fill="#22C55E"/><circle cx="114" cy="188" r="36" fill="#4ADE80"/>
          <g>
            <circle cx="138" cy="352" r="11" fill="#F472B6"/><circle cx="138" cy="352" r="4" fill="#FDE047"/>
            <circle cx="548" cy="348" r="12" fill="#C084FC"/><circle cx="548" cy="348" r="4.5" fill="#FDE047"/>
            <circle cx="590" cy="366" r="10" fill="#FB7185"/><circle cx="590" cy="366" r="3.5" fill="#FDE047"/>
          </g>
          <!-- Glowing Butterfly -->
          <g transform="translate(520,148)">
            <ellipse cx="-10" cy="-6" rx="12" ry="9" fill="#FDE047"/><ellipse cx="10" cy="-6" rx="12" ry="9" fill="#38BDF8"/>
            <ellipse cx="-8" cy="6" rx="8" ry="6" fill="#F97316"/><ellipse cx="8" cy="6" rx="8" ry="6" fill="#818CF8"/>
          </g>`;
      } else if (envId === 'park') {
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="url(#skyG)"/>
          ${celestial}
          <!-- Distant Mountains -->
          <polygon points="-80,300 160,150 320,300" fill="${isNight ? '#312E81' : '#818CF8'}" opacity="0.6"/>
          <polygon points="240,300 440,128 740,300" fill="${isNight ? '#4338CA' : '#6366F1'}" opacity="0.5"/>
          <rect x="-260" y="290" width="1200" height="480" fill="${isNight ? '#065F46' : '#34D399'}"/>
          <!-- Winding Adventure Trail -->
          <path d="M240 760 Q340 350 310 290 L370 290 Q410 355 460 760 Z" fill="#FDE68A"/>
          <!-- Signpost -->
          <rect x="110" y="218" width="12" height="96" fill="#78350F"/>
          <polygon points="82,226 160,226 172,240 160,254 82,254" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>
          <!-- Wishing Pond -->
          <ellipse cx="545" cy="358" rx="95" ry="34" fill="#38BDF8" stroke="#BAE6FD" stroke-width="4"/>`;
      } else if (envId === 'playground') {
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="url(#skyG)"/>
          ${celestial}
          <rect x="-260" y="290" width="1200" height="480" fill="${isNight ? '#1E3A8A' : '#86EFAC'}"/>
          <!-- Rainbow Slide -->
          <path d="M76 296 L76 176 L112 176 L192 296" fill="none" stroke="#F43F5E" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M112 176 L192 296" stroke="#FDE047" stroke-width="6"/>
          <!-- Swing Frame -->
          <path d="M462 300 L504 166 L598 166 L632 300" fill="none" stroke="#6366F1" stroke-width="9" stroke-linecap="round"/>
          <line x1="532" y1="166" x2="532" y2="256" stroke="#475569" stroke-width="3"/>
          <line x1="572" y1="166" x2="572" y2="256" stroke="#475569" stroke-width="3"/>
          <rect x="524" y="254" width="56" height="10" rx="5" fill="#F59E0B"/>`;
      } else if (envId === 'evolution') {
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="#0F172A"/>
          <circle cx="340" cy="210" r="190" fill="#4C1D95" opacity="0.45"/>
          <circle cx="340" cy="210" r="130" fill="none" stroke="#38BDF8" stroke-width="3" stroke-dasharray="12 10" opacity="0.65"/>
          <circle cx="340" cy="210" r="95" fill="none" stroke="#FDE047" stroke-width="2" stroke-dasharray="6 8" opacity="0.7"/>
          <!-- Energy Crystals -->
          <polygon points="104,310 124,205 152,310" fill="#38BDF8" opacity="0.85"/>
          <polygon points="536,310 562,195 592,310" fill="#EC4899" opacity="0.85"/>
          <!-- Glowing Pedestal -->
          <ellipse cx="340" cy="368" rx="165" ry="38" fill="#312E81" stroke="#38BDF8" stroke-width="4"/>
          <ellipse cx="340" cy="362" rx="125" ry="24" fill="#4F46E5" stroke="#FDE047" stroke-width="3"/>`;
      } else {
        // Networking Training Lab
        scene = `
          <rect x="-260" y="-320" width="1200" height="1080" fill="#0F172A"/>
          <rect x="-260" y="300" width="1200" height="480" fill="#1E293B"/>
          <!-- Server Rack -->
          <rect x="54" y="106" width="122" height="205" rx="12" fill="#334155" stroke="#64748B" stroke-width="4"/>
          <rect x="68" y="126" width="94" height="24" rx="5" fill="#0F172A"/><circle cx="82" cy="138" r="4" fill="#34D399"/><circle cx="96" cy="138" r="4" fill="#38BDF8"/>
          <rect x="68" y="162" width="94" height="24" rx="5" fill="#0F172A"/><circle cx="82" cy="174" r="4" fill="#34D399"/><circle cx="96" cy="174" r="4" fill="#FBBF24"/>
          <rect x="68" y="198" width="94" height="24" rx="5" fill="#0F172A"/><circle cx="82" cy="210" r="4" fill="#38BDF8"/><circle cx="96" cy="210" r="4" fill="#34D399"/>
          <!-- Network Hologram Screen -->
          <rect x="448" y="102" width="182" height="130" rx="14" fill="#0B1120" stroke="#38BDF8" stroke-width="4"/>
          <text x="466" y="132" font-family="JetBrains Mono,monospace" font-size="12" fill="#34D399">&gt; ping 192.168.1.1</text>
          <text x="466" y="156" font-family="JetBrains Mono,monospace" font-size="11" fill="#38BDF8">64 bytes: ttl=64 1ms</text>
          <text x="466" y="180" font-family="JetBrains Mono,monospace" font-size="11" fill="#FBBF24">show ip route [OK]</text>
          <text x="466" y="206" font-family="JetBrains Mono,monospace" font-size="11" fill="#C084FC">OSI Layer 3 Ready_</text>`;
      }

      // Render Equipped Room Decor (shown in indoor rooms)
      let decorSvg = '';
      if (['bedroom', 'kitchen', 'lab'].includes(envId)) {
        if (decorIds.includes('dec_lights')) {
          decorSvg += `<path d="M10 18 Q170 52 340 20 T670 24" fill="none" stroke="#FDE047" stroke-width="2.5"/>
            <g fill="#FDE047"><circle cx="90" cy="34" r="5"/><circle cx="210" cy="36" r="5" fill="#38BDF8"/><circle cx="340" cy="22" r="5" fill="#FB7185"/><circle cx="480" cy="34" r="5" fill="#34D399"/><circle cx="600" cy="28" r="5"/></g>`;
        }
        if (decorIds.includes('dec_rug')) {
          decorSvg += `<ellipse cx="340" cy="378" rx="142" ry="30" fill="#818CF8" opacity="0.72" stroke="#FDE047" stroke-width="3" stroke-dasharray="8 6"/>`;
        }
        if (decorIds.includes('dec_plush')) {
          decorSvg += `<rect x="28" y="302" width="52" height="62" rx="10" fill="#4F46E5" stroke="#FFF" stroke-width="2.5"/><circle cx="44" cy="322" r="4" fill="#34D399"/><circle cx="60" cy="322" r="4" fill="#FDE047"/>`;
        }
        if (decorIds.includes('dec_bonsai')) {
          decorSvg += `<rect x="598" y="330" width="46" height="26" rx="6" fill="#92400E"/><path d="M621 330 Q612 300 624 282" stroke="#78350F" stroke-width="8" fill="none"/><circle cx="622" cy="276" r="24" fill="#34D399"/><circle cx="606" cy="284" r="14" fill="#F472B6"/>`;
        }
      }

      return `<svg viewBox="0 0 680 440" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${s1}"/><stop offset="55%" stop-color="${s2}"/><stop offset="100%" stop-color="${s3}"/>
          </linearGradient>
        </defs>
        ${scene}
        ${themeFx}
        ${decorSvg}
      </svg>`;
    },

    renderQuestionDiagram(diagramId) {
      if (diagramId === 'star_topology') {
        return `<svg viewBox="0 0 500 190" xmlns="http://www.w3.org/2000/svg">
          <line x1="250" y1="95" x2="90" y2="42" stroke="#38BDF8" stroke-width="4"/>
          <line x1="250" y1="95" x2="410" y2="42" stroke="#38BDF8" stroke-width="4"/>
          <line x1="250" y1="95" x2="90" y2="152" stroke="#F43F5E" stroke-width="4" stroke-dasharray="8 6"/>
          <line x1="250" y1="95" x2="410" y2="152" stroke="#38BDF8" stroke-width="4"/>
          <text x="155" y="138" font-family="Fredoka,sans-serif" font-size="13" fill="#E11D48" font-weight="700">X Cable Fault</text>
          <rect x="206" y="72" width="88" height="46" rx="10" fill="#4F46E5"/><text x="250" y="100" text-anchor="middle" fill="#FFF" font-family="Fredoka,sans-serif" font-size="14">Switch S1</text>
          <rect x="52" y="22" width="76" height="36" rx="8" fill="#0EA5E9"/><text x="90" y="45" text-anchor="middle" fill="#FFF" font-family="Nunito,sans-serif" font-weight="800" font-size="13">PC-1</text>
          <rect x="372" y="22" width="76" height="36" rx="8" fill="#0EA5E9"/><text x="410" y="45" text-anchor="middle" fill="#FFF" font-family="Nunito,sans-serif" font-weight="800" font-size="13">PC-2</text>
          <rect x="52" y="134" width="76" height="36" rx="8" fill="#F43F5E"/><text x="90" y="157" text-anchor="middle" fill="#FFF" font-family="Nunito,sans-serif" font-weight="800" font-size="13">PC-3</text>
          <rect x="372" y="134" width="76" height="36" rx="8" fill="#0EA5E9"/><text x="410" y="157" text-anchor="middle" fill="#FFF" font-family="Nunito,sans-serif" font-weight="800" font-size="13">PC-4</text>
        </svg>`;
      }
      if (diagramId === 'osi_encapsulation') {
        return `<svg viewBox="0 0 520 155" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="46" width="90" height="54" rx="10" fill="#0EA5E9"/><text x="61" y="78" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">Host A</text>
          <line x1="106" y1="73" x2="205" y2="73" stroke="#6366F1" stroke-width="4"/>
          <text x="156" y="62" text-anchor="middle" fill="#4338CA" font-size="11" font-weight="800">G0/0 (In)</text>
          <circle cx="255" cy="73" r="36" fill="#4F46E5"/><text x="255" y="78" text-anchor="middle" fill="#FFF" font-weight="800" font-size="14">Router R1</text>
          <line x1="291" y1="73" x2="404" y2="73" stroke="#10B981" stroke-width="4"/>
          <text x="348" y="62" text-anchor="middle" fill="#047857" font-size="11" font-weight="800">G0/1 (Out)</text>
          <rect x="404" y="46" width="96" height="54" rx="10" fill="#10B981"/><text x="452" y="78" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">Server B</text>
          <rect x="108" y="114" width="304" height="28" rx="8" fill="#EEF2FF" stroke="#818CF8"/>
          <text x="260" y="132" text-anchor="middle" fill="#1E1B4B" font-family="JetBrains Mono,monospace" font-size="11">[L2 MAC] | [L3 IP] | [L4 TCP] | [Data] | [FCS]</text>
        </svg>`;
      }
      if (diagramId === 'vlsm_topology') {
        return `<svg viewBox="0 0 520 165" xmlns="http://www.w3.org/2000/svg">
          <text x="260" y="22" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="13" font-weight="700" fill="#1E1B4B">Parent Network: 192.168.10.0/24</text>
          <line x1="150" y1="95" x2="260" y2="95" stroke="#4F46E5" stroke-width="4"/>
          <line x1="260" y1="95" x2="370" y2="95" stroke="#10B981" stroke-width="4"/>
          <rect x="20" y="62" width="144" height="68" rx="12" fill="#EEF2FF" stroke="#4F46E5" stroke-width="3"/>
          <text x="92" y="88" text-anchor="middle" font-weight="800" font-size="13" fill="#312E81">LAN-A (100 Hosts)</text>
          <text x="92" y="112" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="#4338CA">192.168.10.0/25</text>
          <circle cx="260" cy="95" r="28" fill="#4F46E5"/><text x="260" y="100" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">R1</text>
          <rect x="356" y="62" width="144" height="68" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="3"/>
          <text x="428" y="88" text-anchor="middle" font-weight="800" font-size="13" fill="#065F46">LAN-B (50 Hosts)</text>
          <text x="428" y="112" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="12" fill="#D97706">??? / ??</text>
        </svg>`;
      }
      if (diagramId === 'vlan_trunk') {
        return `<svg viewBox="0 0 520 165" xmlns="http://www.w3.org/2000/svg">
          <line x1="95" y1="84" x2="175" y2="84" stroke="#64748B" stroke-width="4"/>
          <line x1="235" y1="84" x2="315" y2="84" stroke="#F97316" stroke-width="6"/>
          <line x1="375" y1="84" x2="435" y2="84" stroke="#64748B" stroke-width="4"/>
          <rect x="22" y="58" width="76" height="52" rx="10" fill="#0EA5E9"/><text x="60" y="80" text-anchor="middle" fill="#FFF" font-weight="800" font-size="12">PC-A</text><text x="60" y="98" text-anchor="middle" fill="#E0F2FE" font-size="10">VLAN 10</text>
          <rect x="165" y="58" width="74" height="52" rx="10" fill="#4F46E5"/><text x="202" y="88" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">SW1</text>
          <text x="275" y="68" text-anchor="middle" fill="#C2410C" font-weight="800" font-size="11">Trunk G0/1</text>
          <rect x="310" y="58" width="74" height="52" rx="10" fill="#4F46E5"/><text x="347" y="88" text-anchor="middle" fill="#FFF" font-weight="800" font-size="13">SW2</text>
          <rect x="424" y="58" width="76" height="52" rx="10" fill="#0EA5E9"/><text x="462" y="80" text-anchor="middle" fill="#FFF" font-weight="800" font-size="12">PC-B</text><text x="462" y="98" text-anchor="middle" fill="#E0F2FE" font-size="10">VLAN 10</text>
        </svg>`;
      }
      // troubleshoot_path
      return `<svg viewBox="0 0 540 165" xmlns="http://www.w3.org/2000/svg">
        <line x1="88" y1="78" x2="185" y2="78" stroke="#10B981" stroke-width="4"/>
        <line x1="235" y1="78" x2="325" y2="78" stroke="#10B981" stroke-width="4"/>
        <line x1="375" y1="78" x2="452" y2="78" stroke="#F43F5E" stroke-width="4" stroke-dasharray="7 5"/>
        <rect x="16" y="52" width="76" height="52" rx="10" fill="#0EA5E9"/><text x="54" y="74" text-anchor="middle" fill="#FFF" font-weight="800" font-size="12">PC-1</text><text x="54" y="92" text-anchor="middle" fill="#E0F2FE" font-size="10">10.1.1.10</text>
        <circle cx="210" cy="78" r="28" fill="#10B981"/><text x="210" y="83" text-anchor="middle" fill="#FFF" font-weight="800" font-size="12">R1 (OK)</text>
        <circle cx="350" cy="78" r="28" fill="#10B981"/><text x="350" y="83" text-anchor="middle" fill="#FFF" font-weight="800" font-size="12">R2 (OK)</text>
        <text x="414" y="64" text-anchor="middle" fill="#E11D48" font-weight="800" font-size="13">* * *</text>
        <rect x="448" y="52" width="76" height="52" rx="10" fill="#F43F5E"/><text x="486" y="74" text-anchor="middle" fill="#FFF" font-weight="800" font-size="12">PC-2</text><text x="486" y="92" text-anchor="middle" fill="#FFE4E6" font-size="10">10.2.2.20</text>
        <text x="270" y="138" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="11" fill="#334155">Hop 1: 10.1.1.1 [OK] -> Hop 2: 10.0.0.2 [OK] -> Hop 3: Timeout</text>
      </svg>`;
    }
  };

  // ==========================================================================
  // 5. CRISP INLINE SVG UI ICONS (NO EMOJI SUBSTITUTES FOR UI/PET)
  // ==========================================================================
  const UI_ICONS = {
    food: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M4 11h16a7 7 0 0 1-16 0z"/><path d="M8 7c0-1.5 1-2.5 1-4M12 7c0-1.5 1-2.5 1-4M16 7c0-1.5 1-2.5 1-4"/><path d="M6 19h12"/></svg>',
    drop: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 3s6 7 6 11a6 6 0 1 1-12 0c0-4 6-11 6-11z"/></svg>',
    smile: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/></svg>',
    'heart-plus': '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 20s-7.5-4.8-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.2-7.5 10-7.5 10z"/></svg>',
    run: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="15" cy="5" r="2"/><path d="M6 19l4-5 3 2 4-5"/><path d="M9 11l3-2 4 2"/></svg>',
    feed: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#EA580C" stroke-width="2.3" stroke-linecap="round"><path d="M3 12h18a8 8 0 0 1-18 0z"/><path d="M7 8c0-2 1-3 1-4M12 8c0-2 1-3 1-4M17 8c0-2 1-3 1-4"/></svg>',
    shower: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0284C7" stroke-width="2.3" stroke-linecap="round"><path d="M12 3s6 7 6 11a6 6 0 1 1-12 0c0-4 6-11 6-11z"/></svg>',
    walk: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#059669" stroke-width="2.3" stroke-linecap="round"><path d="M4 17l5-5 4 3 7-8"/><path d="M16 7h4v4"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#7C3AED" stroke-width="2.3" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M7 12h4M9 10v4"/><circle cx="15.5" cy="11" r="1" fill="#7C3AED"/><circle cx="17.5" cy="13" r="1" fill="#7C3AED"/></svg>',
    sleep: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4F46E5" stroke-width="2.3" stroke-linecap="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7.5 7.5 0 1 0 20 14.5z"/></svg>',
    heal: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#E11D48" stroke-width="2.3" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>',
    shop: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#D97706" stroke-width="2.3" stroke-linejoin="round"><path d="M5 9h14l-1.2 11H6.2L5 9z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>',
    adventure: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#6D28D9" stroke-width="2.3" stroke-linejoin="round"><polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"/></svg>',
    training: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0891B2" stroke-width="2.3" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M7 9l3 2.5L7 14M12 14h4M8 20h8"/></svg>'
  };

  // ==========================================================================
  // 6. GAME STATE, LECTURER CONFIG & PERSISTENCE
  // ==========================================================================
  function defaultLecturerConfig() {
    const enabledCategories = {};
    CATEGORIES.forEach(c => { enabledCategories[c.id] = true; });
    return {
      enabledCategories,
      difficultyMode: 'adaptive', // adaptive | beginner | intermediate | advanced
      requestFrequency: 'normal', // relaxed | normal | frequent
      xpMultiplier: 1,
      coinMultiplier: 1,
      hintsEnabled: true,
      customQuestions: []
    };
  }

  function loadLecturerConfig() {
    try {
      const raw = localStorage.getItem(LECTURER_KEY);
      if (!raw) return defaultLecturerConfig();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultLecturerConfig(), parsed);
    } catch (e) {
      return defaultLecturerConfig();
    }
  }

  function saveLecturerConfig() {
    try {
      localStorage.setItem(LECTURER_KEY, JSON.stringify(lecturerConfig));
    } catch (e) {}
  }

  function createDailyMissions() {
    return [
      { id: 'm_q3', label: 'Answer 3 Networking Qs', target: 3, progress: 0, rewardCoins: 35, rewardXp: 40, claimed: false },
      { id: 'm_care2', label: 'Care for NetPet 2 times', target: 2, progress: 0, rewardCoins: 30, rewardXp: 35, claimed: false },
      { id: 'm_streak3', label: 'Hit a 3-Answer Streak', target: 3, progress: 0, rewardCoins: 45, rewardXp: 50, claimed: false }
    ];
  }

  function createNewGameState(playerName, speciesId, petName) {
    const byCategory = {};
    CATEGORIES.forEach(c => { byCategory[c.id] = { attempted: 0, correct: 0, wrongStreak: 0 }; });
    return {
      version: 1,
      playerName: playerName || 'Trainer',
      level: 1,
      xp: 0,
      totalXp: 0,
      coins: 120,
      playTimeSeconds: 0,
      createdAt: Date.now(),
      lastSavedAt: Date.now(),
      tutorialDone: false,
      currentEnv: 'bedroom',
      timeMode: 'auto', // auto | dawn | day | sunset | night
      timeOverride: 'day',
      lampOn: true,
      pet: {
        species: speciesId || 'voltix',
        name: petName || SPECIES[speciesId || 'voltix'].name,
        stage: 1, // 1=Baby, 2=Juvenile, 3=Adult, 4=Legendary
        emotion: 'happy',
        stats: {
          hunger: 78,
          hygiene: 82,
          happiness: 84,
          energy: 85,
          health: 95,
          affection: 38,
          fitness: 72
        }
      },
      inventory: {
        food: { food_berries: 2 },
        ownedItems: [],
        equipped: { hat: null, eyes: null, neck: null },
        roomDecor: [],
        theme: null
      },
      learning: {
        totalAttempted: 0,
        totalCorrect: 0,
        currentStreak: 0,
        bestStreak: 0,
        adaptiveDifficulty: 'beginner',
        byCategory,
        recentIds: [],
        history: [], // newest first, capped at 120 entries
        wrongBank: [] // unique wrong questions for review
      },
      adventure: {
        cleared: [],
        rewards: []
      },
      daily: {
        lastClaimDate: null,
        dayStreak: 1,
        missionsDate: new Date().toDateString(),
        missions: createDailyMissions()
      },
      achievements: ['hatch'],
      statsMeta: {
        careActions: 0,
        miniGamesPlayed: 0,
        walksTaken: 0
      },
      settings: {
        musicEnabled: true,
        sfxEnabled: true,
        musicVol: 0.25,
        sfxVol: 0.55,
        reducedMotion: false
      }
    };
  }

  let lecturerConfig = loadLecturerConfig();
  let state = null;
  let activeTimerLoop = null;
  let activeMiniGameCleanup = null;
  let tempEmotionUntil = 0;
  let currentRequest = null;

  function clamp(v, lo = 0, hi = 100) {
    return Math.max(lo, Math.min(hi, Math.round(v)));
  }

  function xpNeededForLevel(lvl) {
    return 100 + (lvl - 1) * 45;
  }

  function getCategoryMastery(s, catId) {
    const rec = s.learning.byCategory[catId];
    if (!rec || rec.attempted === 0) return 0;
    return Math.round((rec.correct / rec.attempted) * 100);
  }

  function getMasteredTopicCount(s) {
    return CATEGORIES.filter(c => {
      const r = s.learning.byCategory[c.id];
      return r && r.correct >= 2 && (r.correct / Math.max(1, r.attempted)) >= 0.55;
    }).length;
  }

  function getCurrentTitle(s) {
    let best = TITLES[0].name;
    for (const t of TITLES) {
      if (t.check(s)) best = t.name;
    }
    return best;
  }

  function computeLearningCapability(s) {
    const L = s.learning;
    const attempted = L.totalAttempted || 0;
    const correct = L.totalCorrect || 0;
    const rawAccuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    // Ramp confidence gently across first 8 questions so 1 lucky answer doesn't immediately show Master
    const confidence = Math.min(1, attempted / 8);
    const accuracyScore = Math.round(rawAccuracy * confidence);

    const catStats = CATEGORIES.map(c => {
      const rec = L.byCategory[c.id] || { attempted: 0, correct: 0 };
      const mastery = rec.attempted > 0 ? Math.round((rec.correct / rec.attempted) * 100) : 0;
      return { cat: c, attempted: rec.attempted, correct: rec.correct, mastery };
    });
    const practicedTopics = catStats.filter(x => x.attempted > 0).length;
    const masteredTopics = getMasteredTopicCount(s);
    const avgCatMastery = catStats.reduce((acc, x) => acc + x.mastery, 0) / CATEGORIES.length;
    const breadthScore = Math.round(avgCatMastery * 0.65 + (practicedTopics / CATEGORIES.length) * 35);

    const diffBase = L.adaptiveDifficulty === 'advanced' ? 100 : L.adaptiveDifficulty === 'intermediate' ? 70 : 35;
    const diffScore = attempted > 0 ? Math.round(diffBase * Math.max(0.35, rawAccuracy / 100)) : 0;
    const streakScore = Math.min(100, Math.round((L.bestStreak / 10) * 100));

    const score = attempted === 0
      ? 0
      : clamp(Math.round(accuracyScore * 0.42 + breadthScore * 0.28 + diffScore * 0.15 + streakScore * 0.15));

    let tier = 'Novice', tierKey = 'novice', ringColor = '#0EA5E9', nextTierNote = 'Answer 5+ questions across different topics to reach Developing (25%).';
    if (score >= 85) {
      tier = 'Master'; tierKey = 'master'; ringColor = '#EC4899';
      nextTierNote = 'Outstanding! You have achieved Master-level computer networking capability!';
    } else if (score >= 70) {
      tier = 'Advanced'; tierKey = 'advanced'; ringColor = '#6366F1';
      nextTierNote = `Only ${85 - score} points to Master! Build streaks and sharpen remaining topics.`;
    } else if (score >= 50) {
      tier = 'Proficient'; tierKey = 'proficient'; ringColor = '#F59E0B';
      nextTierNote = `${70 - score} points to Advanced! Practise more categories and tackle Intermediate/Advanced drills.`;
    } else if (score >= 25) {
      tier = 'Developing'; tierKey = 'developing'; ringColor = '#10B981';
      nextTierNote = `${50 - score} points to Proficient! Keep answering accurately across topics to grow your skill.`;
    }

    const attemptedCats = catStats.filter(x => x.attempted > 0);
    const strongest = [...attemptedCats].sort((a, b) => b.mastery - a.mastery || b.correct - a.correct).slice(0, 3);
    const weakest = [...catStats].sort((a, b) => a.mastery - b.mastery || a.attempted - b.attempted).slice(0, 3);

    return {
      score,
      tier,
      tierKey,
      ringColor,
      rawAccuracy,
      accuracyScore,
      breadthScore,
      practicedTopics,
      masteredTopics,
      diffScore,
      diffLabel: (L.adaptiveDifficulty || 'beginner').replace(/^./, ch => ch.toUpperCase()),
      streakScore,
      bestStreak: L.bestStreak,
      strongest,
      weakest,
      nextTierNote
    };
  }

  function openLearningCapabilityModal() {
    const cap = computeLearningCapability(state);
    const body = openModal('Player Learning Capability', `${state.playerName}'s Live Computer Networking Skill Profile`, true);
    const r = 48;
    const circ = 2 * Math.PI * r;
    const offset = circ - (cap.score / 100) * circ;

    body.innerHTML = `
      <div class="cap-hero">
        <div class="cap-gauge-wrap">
          <svg viewBox="0 0 120 120" width="122" height="122" aria-label="Capability Score ${cap.score} percent">
            <circle cx="60" cy="60" r="${r}" fill="none" stroke="#E2E8F0" stroke-width="11"/>
            <circle cx="60" cy="60" r="${r}" fill="none" stroke="${cap.ringColor}" stroke-width="11"
              stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
              transform="rotate(-90 60 60)"/>
          </svg>
          <div class="cap-gauge-center">
            <span class="cap-score-num">${cap.score}%</span>
            <span class="cap-score-sub">Capability</span>
          </div>
        </div>
        <div class="cap-hero-info">
          <span class="cap-tier-pill" style="background:${cap.ringColor};">${cap.tier} Tier</span>
          <h3 style="margin:2px 0;">${escapeHtml(state.playerName)} &mdash; ${escapeHtml(getCurrentTitle(state))}</h3>
          <p class="small-muted" style="font-size:0.86rem;color:#334155;">${escapeHtml(cap.nextTierNote)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;">
            <span class="mini-chip">Adaptive Level: ${cap.diffLabel}</span>
            <span class="mini-chip">Topics Practiced: ${cap.practicedTopics}/${CATEGORIES.length}</span>
            <span class="mini-chip">Best Streak: ${cap.bestStreak}</span>
          </div>
        </div>
      </div>

      <div class="cap-metrics-grid">
        <div class="cap-metric-card">
          <div class="cap-metric-top"><span>Accuracy Precision</span><span>${cap.rawAccuracy}%</span></div>
          <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${cap.rawAccuracy}%;background:#10B981;"></div></div>
          <span class="small-muted">${state.learning.totalCorrect} correct out of ${state.learning.totalAttempted} attempted</span>
        </div>
        <div class="cap-metric-card">
          <div class="cap-metric-top"><span>Topic Breadth &amp; Mastery</span><span>${cap.breadthScore}%</span></div>
          <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${cap.breadthScore}%;background:#38BDF8;"></div></div>
          <span class="small-muted">${cap.masteredTopics} topics mastered &bull; ${cap.practicedTopics}/${CATEGORIES.length} explored</span>
        </div>
        <div class="cap-metric-card">
          <div class="cap-metric-top"><span>Difficulty Readiness</span><span>${cap.diffLabel}</span></div>
          <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${cap.diffScore}%;background:#8B5CF6;"></div></div>
          <span class="small-muted">Auto-scales Beginner &rarr; Intermediate &rarr; Advanced</span>
        </div>
        <div class="cap-metric-card">
          <div class="cap-metric-top"><span>Consistency &amp; Streaks</span><span>${cap.streakScore}%</span></div>
          <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${cap.streakScore}%;background:#F59E0B;"></div></div>
          <span class="small-muted">Current streak: ${state.learning.currentStreak} &bull; Best: ${cap.bestStreak}</span>
        </div>
      </div>

      <div class="cap-split-grid">
        <div class="cap-list-box">
          <strong style="color:#047857;">Strongest Networking Areas</strong>
          ${cap.strongest.length === 0
            ? '<p class="small-muted">Answer networking questions to discover your top strengths!</p>'
            : cap.strongest.map(x => `
              <div class="cap-topic-item">
                <span>${x.cat.name}</span>
                <span class="mini-chip" style="background:#DCFCE7;color:#166534;">${x.mastery}%</span>
              </div>
            `).join('')}
        </div>
        <div class="cap-list-box">
          <strong style="color:#BE123C;">Recommended Growth Areas</strong>
          ${cap.weakest.map(x => `
            <div class="cap-topic-item">
              <span>${x.cat.name} (${x.mastery}%)</span>
              <button type="button" class="game-btn btn-sky btn-sm btn-cap-train" data-cat="${x.cat.id}">Practise</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;">
        <button type="button" id="btn-cap-open-lab" class="game-btn btn-emerald btn-sm">Open Training Lab</button>
        <button type="button" id="btn-cap-open-dash" class="game-btn btn-indigo btn-sm">Full Learning Dashboard</button>
      </div>`;

    body.querySelectorAll('.btn-cap-train').forEach(btn => {
      btn.onclick = () => {
        AudioEngine.play('click');
        openQuestionModal({
          title: 'Capability Booster Practice',
          forcedCategory: btn.dataset.cat,
          unlockLabel: 'Back to Capability Profile',
          onSuccess: () => openLearningCapabilityModal()
        });
      };
    });
    body.querySelector('#btn-cap-open-lab').onclick = () => { AudioEngine.play('click'); openTrainingLabModal(); };
    body.querySelector('#btn-cap-open-dash').onclick = () => { AudioEngine.play('click'); openDashboardModal(); };
  }

  function saveGame() {
    if (!state) return;
    state.lastSavedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function loadSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.pet || !parsed.learning) return null;
      // Ensure forward compatibility for all categories
      CATEGORIES.forEach(c => {
        if (!parsed.learning.byCategory[c.id]) {
          parsed.learning.byCategory[c.id] = { attempted: 0, correct: 0, wrongStreak: 0 };
        }
      });
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function applyOfflineDecay(s) {
    const elapsedMin = Math.max(0, (Date.now() - (s.lastSavedAt || Date.now())) / 60000);
    if (elapsedMin < 2) return null;
    // Reasonable capped decay so students attending class/sleeping aren't harshly punished
    const cappedHours = Math.min(elapsedMin / 60, 12);
    const st = s.pet.stats;
    st.hunger = Math.max(18, Math.round(st.hunger - cappedHours * 3.8));
    st.hygiene = Math.max(22, Math.round(st.hygiene - cappedHours * 2.8));
    st.happiness = Math.max(25, Math.round(st.happiness - cappedHours * 2.5));
    st.energy = Math.min(100, Math.round(st.energy + cappedHours * 3.0)); // resting recovers energy!
    st.fitness = Math.max(28, Math.round(st.fitness - cappedHours * 1.8));
    // Pet NEVER dies; health stays safe
    st.health = Math.max(45, Math.round(st.health - (st.hunger < 25 ? cappedHours * 1.2 : 0)));
    return Math.round(elapsedMin);
  }

  function refreshDailyMissionsIfNeeded() {
    const today = new Date().toDateString();
    if (state.daily.missionsDate !== today) {
      state.daily.missionsDate = today;
      state.daily.missions = createDailyMissions();
    }
  }

  function addMissionProgress(id, amt = 1, setAbsolute = false) {
    if (!state) return;
    refreshDailyMissionsIfNeeded();
    const m = state.daily.missions.find(x => x.id === id);
    if (!m || m.claimed) return;
    m.progress = setAbsolute ? Math.max(m.progress, amt) : m.progress + amt;
    if (m.progress >= m.target && !m.claimed) {
      m.progress = m.target;
      m.claimed = true;
      state.coins += m.rewardCoins;
      grantXp(m.rewardXp, false);
      AudioEngine.play('achievement');
      showToast(`Mission Complete: ${m.label} (+${m.rewardCoins} Coins, +${m.rewardXp} XP!)`, 'gold');
    }
  }

  function grantXp(rawAmount, applyMultiplier = true) {
    const mult = applyMultiplier ? (lecturerConfig.xpMultiplier || 1) : 1;
    const gain = Math.max(1, Math.round(rawAmount * mult));
    state.xp += gain;
    state.totalXp += gain;
    let leveledUp = false;
    while (state.xp >= xpNeededForLevel(state.level)) {
      state.xp -= xpNeededForLevel(state.level);
      state.level++;
      leveledUp = true;
      state.coins += 25;
    }
    if (leveledUp) {
      AudioEngine.play('achievement');
      showToast(`LEVEL UP! You reached Level ${state.level}! (+25 bonus NetCoins)`, 'gold');
      spawnStageParticles('LEVEL UP!', '#FDE047', 6);
    }
    return gain;
  }

  function grantCoins(rawAmount, applyMultiplier = true) {
    const mult = applyMultiplier ? (lecturerConfig.coinMultiplier || 1) : 1;
    const gain = Math.max(1, Math.round(rawAmount * mult));
    state.coins += gain;
    return gain;
  }

  function checkAchievements() {
    if (!state) return;
    for (const a of ACHIEVEMENTS) {
      if (!state.achievements.includes(a.id) && a.check(state)) {
        state.achievements.push(a.id);
        state.coins += 20;
        AudioEngine.play('achievement');
        showToast(`Achievement Unlocked: ${a.name}! (+20 NetCoins)`, 'gold');
      }
    }
  }

  // ==========================================================================
  // 7. EMOTION ENGINE, PROACTIVE REQUESTS & EVOLUTION SYSTEM
  // ==========================================================================
  function computeEvolutionProgress() {
    const stg = state.pet.stage;
    if (stg >= 4) return { pct: 100, ready: false, max: true, details: 'Maximum Legendary Evolution reached!' };
    const req = EVO_REQS[stg];
    const st = state.pet.stats;
    const careAvg = Math.round((st.hunger + st.hygiene + st.happiness + st.energy + st.health + st.fitness) / 6);
    const topicsMastered = getMasteredTopicCount(state);

    const pXp = Math.min(1, state.totalXp / req.xp);
    const pCor = Math.min(1, state.learning.totalCorrect / req.correct);
    const pTop = Math.min(1, topicsMastered / req.masteryTopics);
    const pAff = Math.min(1, st.affection / req.affection);
    const pCare = Math.min(1, careAvg / req.careAvg);
    const pct = Math.round(((pXp + pCor + pTop + pAff + pCare) / 5) * 100);
    const ready = pXp >= 1 && pCor >= 1 && pTop >= 1 && pAff >= 1 && pCare >= 1;

    return {
      pct,
      ready,
      max: false,
      req,
      cur: { xp: state.totalXp, correct: state.learning.totalCorrect, topicsMastered, affection: st.affection, careAvg }
    };
  }

  function evaluatePetRequestAndEmotion(forceRecalc = false) {
    if (!state) return;
    const st = state.pet.stats;

    // Priority queue of pet needs — NEVER overwhelm with multiple simultaneous alerts
    const candidates = [
      { action: 'heal', stat: 'health', val: st.health, urgentAt: 40, needAt: 65, msg: "I'm not feeling well. Can you help heal me?", cta: 'Heal Pet' },
      { action: 'feed', stat: 'hunger', val: st.hunger, urgentAt: 32, needAt: 62, msg: "I'm really hungry! Can you get me something to eat?", cta: 'Feed Pet' },
      { action: 'sleep', stat: 'energy', val: st.energy, urgentAt: 28, needAt: 55, msg: "I'm tired... I really need some cozy sleep!", cta: 'Put to Sleep' },
      { action: 'shower', stat: 'hygiene', val: st.hygiene, urgentAt: 34, needAt: 62, msg: "I'm feeling dirty! Can I have a bubble shower?", cta: 'Give Shower' },
      { action: 'play', stat: 'happiness', val: st.happiness, urgentAt: 35, needAt: 64, msg: "I'm bored! Let's play a fun mini-game together!", cta: 'Play Together' },
      { action: 'walk', stat: 'fitness', val: st.fitness, urgentAt: 35, needAt: 60, msg: "Can we go outside for a refreshing walk?", cta: 'Go for Walk' }
    ];

    // Sort by severity (lowest value relative to threshold first)
    const urgent = candidates.filter(c => c.val <= c.urgentAt).sort((a, b) => a.val - b.val);
    const needed = candidates.filter(c => c.val <= c.needAt).sort((a, b) => a.val - b.val);

    if (urgent.length > 0) {
      currentRequest = Object.assign({ level: 'urgent' }, urgent[0]);
    } else if (needed.length > 0) {
      currentRequest = Object.assign({ level: 'needed' }, needed[0]);
    } else {
      // Proactive friendly learning/bonding invitation
      const evo = computeEvolutionProgress();
      if (evo.ready) {
        currentRequest = { action: 'evolve', level: 'needed', msg: "I'm glowing with network energy! Take me to the Evolution Chamber!", cta: 'Evolve Now!' };
      } else {
        currentRequest = { action: 'training', level: 'normal', msg: "I'm feeling great! Want to train in the Networking Lab or explore Adventure Mode?", cta: 'Open Training Lab' };
      }
    }

    // Update emotion unless a temporary reaction (e.g. excited/proud/affectionate) is active
    if (forceRecalc || Date.now() > tempEmotionUntil) {
      if (st.health < 48) state.pet.emotion = 'sick';
      else if (st.hunger < 38) state.pet.emotion = 'hungry';
      else if (st.energy < 35) state.pet.emotion = 'sleepy';
      else if (st.hygiene < 30 && st.happiness < 45) state.pet.emotion = 'angry';
      else if (st.happiness < 40) state.pet.emotion = 'sad';
      else if (st.affection < 32) state.pet.emotion = 'lonely';
      else if (st.fitness < 46 || st.happiness < 60) state.pet.emotion = 'bored';
      else if (state.learning.currentStreak >= 4) state.pet.emotion = 'proud';
      else if (st.affection >= 82) state.pet.emotion = 'affectionate';
      else if (state.currentEnv === 'lab') state.pet.emotion = 'curious';
      else state.pet.emotion = 'happy';
    }
  }

  function setTemporaryEmotion(emo, durationMs = 5500, customSpeech = null) {
    state.pet.emotion = emo;
    tempEmotionUntil = Date.now() + durationMs;
    renderPetAndSpeech(customSpeech);
    renderLeftPanel();
  }

  function triggerEvolutionCeremony() {
    const evo = computeEvolutionProgress();
    if (!evo.ready || state.pet.stage >= 4) {
      showToast('Keep training and caring for your NetPet to unlock the next evolution!', 'warn');
      return;
    }
    state.currentEnv = 'evolution';
    renderEnvironment();

    const overlay = document.getElementById('evolution-overlay');
    const vis = document.getElementById('evo-stage-visual');
    const head = document.getElementById('evo-headline');
    const sub = document.getElementById('evo-subtext');
    const btn = document.getElementById('btn-evo-continue');

    const oldStage = state.pet.stage;
    const newStage = oldStage + 1;
    const sp = SPECIES[state.pet.species];

    head.textContent = `What?! ${state.pet.name} is evolving!`;
    sub.textContent = `Elemental networking mastery is transforming ${sp.forms[oldStage]}...`;
    btn.classList.add('hidden');
    vis.innerHTML = `<div class="evo-transforming" style="width:230px;height:230px;">${PetRenderer.renderSvg(state.pet.species, oldStage, 'excited', state.inventory.equipped)}</div>`;
    overlay.classList.remove('hidden');
    AudioEngine.play('evolution');

    setTimeout(() => {
      state.pet.stage = newStage;
      state.pet.stats.happiness = 100;
      state.pet.stats.energy = 100;
      state.pet.stats.health = 100;
      state.coins += 100;
      checkAchievements();
      saveGame();

      head.textContent = `Congratulations! ${state.pet.name} evolved into ${sp.forms[newStage]}!`;
      sub.textContent = `Stage: ${STAGE_NAMES[newStage]} Form! Bonus +100 NetCoins and full vitality restored!`;
      vis.innerHTML = `<div style="width:250px;height:250px;animation:popIn 0.6s ease;">${PetRenderer.renderSvg(state.pet.species, newStage, 'proud', state.inventory.equipped)}</div>`;
      btn.classList.remove('hidden');
      renderAll();
    }, 2400);
  }

  // ==========================================================================
  // 8. ADAPTIVE NETWORKING QUESTION ENGINE & MODAL
  // ==========================================================================
  function getAllQuestionsPool() {
    return [...QData.BASE_QUESTIONS, ...(lecturerConfig.customQuestions || [])];
  }

  function getEnabledCategoryIds() {
    const enabled = CATEGORIES.filter(c => lecturerConfig.enabledCategories[c.id] !== false).map(c => c.id);
    return enabled.length ? enabled : CATEGORIES.map(c => c.id);
  }

  function pickAdaptiveQuestion(options = {}) {
    const { forcedCategory = null, forcedDifficulty = null, forceDynamicSubnet = false } = options;

    // Determine difficulty
    let diff = forcedDifficulty;
    if (!diff) {
      if (lecturerConfig.difficultyMode && lecturerConfig.difficultyMode !== 'adaptive') {
        diff = lecturerConfig.difficultyMode;
      } else {
        diff = state.learning.adaptiveDifficulty || 'beginner';
      }
    }

    // Dynamic Subnetting Generator trigger (if forced, or 45% when ipv4 chosen)
    if (forceDynamicSubnet) {
      return SubnetGen.generate(diff);
    }

    const enabledCats = getEnabledCategoryIds();
    let targetCat = forcedCategory;
    if (!targetCat) {
      // Adaptive weakness targeting: 40% chance to reinforce weakest attempted category or wrongStreak topic
      const weakCats = enabledCats.filter(cid => {
        const rec = state.learning.byCategory[cid];
        return rec && (rec.wrongStreak >= 1 || (rec.attempted >= 2 && (rec.correct / rec.attempted) < 0.65));
      });
      if (weakCats.length > 0 && Math.random() < 0.45) {
        targetCat = weakCats[Math.floor(Math.random() * weakCats.length)];
      } else {
        targetCat = enabledCats[Math.floor(Math.random() * enabledCats.length)];
      }
    }

    if (targetCat === 'ipv4' && Math.random() < 0.42) {
      return SubnetGen.generate(diff);
    }

    const all = getAllQuestionsPool();
    const recent = new Set(state.learning.recentIds.slice(-30));

    let pool = all.filter(q => q.category === targetCat && q.difficulty === diff && !recent.has(q.id));
    if (pool.length === 0) pool = all.filter(q => q.category === targetCat && !recent.has(q.id));
    if (pool.length === 0) pool = all.filter(q => enabledCats.includes(q.category) && !recent.has(q.id));
    if (pool.length === 0) pool = all.filter(q => enabledCats.includes(q.category));
    if (pool.length === 0) pool = all;

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    // Deep clone to safely shuffle options without mutating base bank
    const q = JSON.parse(JSON.stringify(chosen));
    if (Array.isArray(q.options) && q.type !== 'tf') {
      q.options = shuffleArray(q.options);
    }
    return q;
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function recordLearningOutcome(q, isCorrect, userAnswer) {
    const L = state.learning;
    L.totalAttempted++;
    if (!L.byCategory[q.category]) {
      L.byCategory[q.category] = { attempted: 0, correct: 0, wrongStreak: 0 };
    }
    const catRec = L.byCategory[q.category];
    catRec.attempted++;

    if (!q.isDynamic) {
      L.recentIds.push(q.id);
      if (L.recentIds.length > 60) L.recentIds.shift();
    }

    let xpAward = 0, coinAward = 0;
    if (isCorrect) {
      L.totalCorrect++;
      catRec.correct++;
      catRec.wrongStreak = 0;
      L.currentStreak++;
      if (L.currentStreak > L.bestStreak) L.bestStreak = L.currentStreak;

      // Adaptive difficulty promotion
      if (L.currentStreak >= 5 && L.adaptiveDifficulty === 'beginner') L.adaptiveDifficulty = 'intermediate';
      else if (L.currentStreak >= 9 && L.adaptiveDifficulty === 'intermediate') L.adaptiveDifficulty = 'advanced';

      const baseXp = q.difficulty === 'advanced' ? 42 : q.difficulty === 'intermediate' ? 32 : 24;
      const streakBonus = Math.min(25, L.currentStreak * 4);
      xpAward = grantXp(baseXp + streakBonus);
      coinAward = grantCoins(14 + Math.min(16, L.currentStreak * 2));
      state.pet.stats.affection = clamp(state.pet.stats.affection + (state.pet.species === 'florabbit' ? 5 : 3));

      // Remove from wrongBank if mastered now
      L.wrongBank = L.wrongBank.filter(w => w.id !== q.id);

      addMissionProgress('m_q3', 1);
      addMissionProgress('m_streak3', L.currentStreak, true);
    } else {
      L.currentStreak = 0;
      catRec.wrongStreak = (catRec.wrongStreak || 0) + 1;
      if (catRec.wrongStreak >= 3 && L.adaptiveDifficulty === 'advanced') L.adaptiveDifficulty = 'intermediate';
      else if (catRec.wrongStreak >= 3 && L.adaptiveDifficulty === 'intermediate') L.adaptiveDifficulty = 'beginner';

      if (!L.wrongBank.some(w => w.id === q.id)) {
        L.wrongBank.unshift({
          id: q.id,
          category: q.category,
          difficulty: q.difficulty,
          question: q.question,
          correctAnswer: Array.isArray(q.answer) ? q.answer.join(' -> ') : (q.pairs ? q.pairs.map(p => `${p.left}=${p.right}`).join(', ') : String(q.answer)),
          yourAnswer: String(userAnswer || ''),
          explanation: q.explanation,
          ts: Date.now()
        });
        if (L.wrongBank.length > 50) L.wrongBank.pop();
      }
    }

    L.history.unshift({
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      correct: isCorrect,
      ts: Date.now()
    });
    if (L.history.length > 120) L.history.pop();

    checkAchievements();
    saveGame();
    renderTopBar();
    renderLeftPanel();
    renderRightPanel();
    return { xpAward, coinAward };
  }

  function openQuestionModal({ title, subtitle, forcedCategory = null, forcedDifficulty = null, forceDynamicSubnet = false, unlockLabel = 'Continue Activity', onSuccess, onWrongOptional = null, isBoss = false, bossBannerHtml = '' }) {
    const q = pickAdaptiveQuestion({ forcedCategory, forcedDifficulty, forceDynamicSubnet });
    const catObj = CATEGORIES.find(c => c.id === q.category) || CATEGORIES[0];
    const allowHints = lecturerConfig.hintsEnabled !== false;

    const modalBody = openModal(title || 'Networking Challenge', subtitle || `Answer correctly to ${unlockLabel.toLowerCase()}!`, false);

    let answered = false;
    let currentOrder = q.type === 'order' ? shuffleArray(q.items) : [];
    // Ensure shuffled order isn't accidentally identical to solution
    if (q.type === 'order' && currentOrder.every((v, i) => v === q.answer[i]) && currentOrder.length > 1) {
      [currentOrder[0], currentOrder[1]] = [currentOrder[1], currentOrder[0]];
    }

    const renderBody = () => {
      modalBody.innerHTML = `
        ${bossBannerHtml}
        <div class="q-meta-bar">
          <div class="q-pills">
            <span class="q-pill" style="background:${catObj.color}22;color:#1E1B4B;border:1.5px solid ${catObj.color};">${catObj.name}</span>
            <span class="q-pill diff-${q.difficulty}">${q.difficulty.toUpperCase()}</span>
            ${q.isDynamic ? '<span class="q-pill dynamic">Dynamic Generator</span>' : `<span class="q-pill">${q.id}</span>`}
          </div>
          <div class="q-tools-row">
            ${allowHints && q.hint ? '<button id="btn-q-hint" class="game-btn btn-gold btn-sm">Hint</button>' : ''}
            ${(q.category === 'ipv4' || q.type === 'subnet') ? '<button id="btn-q-scratch" class="game-btn btn-sky btn-sm">Subnet Scratchpad</button>' : ''}
          </div>
        </div>

        <div id="q-hint-area" class="q-hint-box hidden"><strong>Hint:</strong> ${escapeHtml(q.hint || '')}</div>

        <div id="q-scratchpad-area" class="scratchpad-panel hidden">
          <div class="scratchpad-header">
            <span>Subnetting Scratchpad &amp; Binary Helper</span>
            <button id="btn-close-scratch" class="game-btn btn-slate btn-sm">Hide</button>
          </div>
          <div class="scratch-ref-grid">
            <div class="scratch-chip"><strong>/24</strong><br>.0 (254)</div>
            <div class="scratch-chip"><strong>/25</strong><br>.128 (126)</div>
            <div class="scratch-chip"><strong>/26</strong><br>.192 (62)</div>
            <div class="scratch-chip"><strong>/27</strong><br>.224 (30)</div>
            <div class="scratch-chip"><strong>/28</strong><br>.240 (14)</div>
            <div class="scratch-chip"><strong>/29</strong><br>.248 (6)</div>
            <div class="scratch-chip"><strong>/30</strong><br>.252 (2)</div>
            <div class="scratch-chip"><strong>Bits</strong><br>128 64 32 16 8 4 2 1</div>
          </div>
          <div class="scratch-bin-row">
            <label for="scratch-dec-in" style="font-size:0.8rem;">Octet/IP to Binary:</label>
            <input id="scratch-dec-in" type="text" placeholder="e.g. 192 or 10.1.5.75" style="width:180px;">
            <span id="scratch-bin-out" style="font-family:var(--font-mono);font-size:0.82rem;color:#34D399;"></span>
          </div>
          <textarea class="scratch-notes" placeholder="Write your block size, network, and broadcast scratch calculations here..."></textarea>
        </div>

        <div class="q-prompt-card">${escapeHtml(q.question)}</div>
        ${q.code ? `<pre class="q-cisco-block">${escapeHtml(q.code)}</pre>` : ''}
        ${q.diagram ? `<div class="q-diagram-box">${EnvironmentRenderer.renderQuestionDiagram(q.diagram)}</div>` : ''}

        <div id="q-input-area"></div>
        <div id="q-feedback-area"></div>
      `;

      // Wire hint & scratchpad
      const hintBtn = modalBody.querySelector('#btn-q-hint');
      if (hintBtn) {
        hintBtn.onclick = () => {
          AudioEngine.play('click');
          modalBody.querySelector('#q-hint-area').classList.toggle('hidden');
        };
      }
      const scratchBtn = modalBody.querySelector('#btn-q-scratch');
      const scratchArea = modalBody.querySelector('#q-scratchpad-area');
      if (scratchBtn && scratchArea) {
        scratchBtn.onclick = () => {
          AudioEngine.play('click');
          scratchArea.classList.toggle('hidden');
        };
        modalBody.querySelector('#btn-close-scratch').onclick = () => scratchArea.classList.add('hidden');
        modalBody.querySelector('#scratch-dec-in').addEventListener('input', (e) => {
          const val = e.target.value.trim();
          const out = modalBody.querySelector('#scratch-bin-out');
          if (/^\d{1,3}$/.test(val) && Number(val) <= 255) {
            out.textContent = Number(val).toString(2).padStart(8, '0');
          } else if (/^(\d{1,3}\.){3}\d{1,3}$/.test(val) && val.split('.').every(n => Number(n) <= 255)) {
            out.textContent = SubnetGen.toBinaryOctets(val);
          } else {
            out.textContent = val ? 'Enter 0-255 or IPv4' : '';
          }
        });
      }

      const inputArea = modalBody.querySelector('#q-input-area');

      // Render format-specific interactive input
      if ((q.type === 'subnet' && q.subMode === 'fill') || q.type === 'fill') {
        inputArea.innerHTML = `
          <div class="q-fill-row">
            <input type="text" id="q-fill-answer" class="q-fill-input" placeholder="${escapeHtml(q.placeholder || 'Type your answer...')}" autocomplete="off">
            <button id="btn-submit-fill" class="game-btn btn-gold">Submit Answer</button>
          </div>`;
        const inp = inputArea.querySelector('#q-fill-answer');
        const submitFill = () => {
          if (answered) return;
          const val = inp.value.trim();
          if (!val) { showToast('Please enter an answer first!', 'warn'); return; }
          const accepts = (q.accept || [q.answer]).map(a => String(a).trim().toLowerCase());
          const ok = accepts.includes(val.toLowerCase());
          handleResult(ok, val, q.answer);
        };
        inputArea.querySelector('#btn-submit-fill').onclick = submitFill;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') submitFill(); });
        setTimeout(() => inp.focus(), 80);
      } else if (q.type === 'order') {
        const renderOrderList = () => {
          inputArea.innerHTML = `
            <p class="small-muted" style="margin-bottom:6px;">Drag items or use Up/Down buttons to put them in the exact order:</p>
            <div class="order-list" id="q-order-list">
              ${currentOrder.map((item, idx) => `
                <div class="order-item" draggable="true" data-idx="${idx}">
                  <span><span class="order-idx">${idx + 1}</span> &nbsp;${escapeHtml(item)}</span>
                  <div class="order-controls">
                    <button type="button" class="order-move-btn" data-dir="-1" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>Up</button>
                    <button type="button" class="order-move-btn" data-dir="1" data-idx="${idx}" ${idx === currentOrder.length - 1 ? 'disabled' : ''}>Down</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="margin-top:12px;">
              <button id="btn-submit-order" class="game-btn btn-gold">Check Order</button>
            </div>`;

          // Drag-and-drop handlers
          let dragFrom = null;
          inputArea.querySelectorAll('.order-item').forEach(el => {
            el.addEventListener('dragstart', () => { dragFrom = Number(el.dataset.idx); el.classList.add('dragging'); });
            el.addEventListener('dragend', () => el.classList.remove('dragging'));
            el.addEventListener('dragover', e => e.preventDefault());
            el.addEventListener('drop', e => {
              e.preventDefault();
              const dragTo = Number(el.dataset.idx);
              if (dragFrom !== null && dragFrom !== dragTo) {
                const [moved] = currentOrder.splice(dragFrom, 1);
                currentOrder.splice(dragTo, 0, moved);
                renderOrderList();
              }
            });
          });
          inputArea.querySelectorAll('.order-move-btn').forEach(btn => {
            btn.onclick = () => {
              const i = Number(btn.dataset.idx);
              const dir = Number(btn.dataset.dir);
              const j = i + dir;
              if (j >= 0 && j < currentOrder.length) {
                [currentOrder[i], currentOrder[j]] = [currentOrder[j], currentOrder[i]];
                renderOrderList();
              }
            };
          });
          inputArea.querySelector('#btn-submit-order').onclick = () => {
            if (answered) return;
            const ok = currentOrder.every((v, i) => v === q.answer[i]);
            handleResult(ok, currentOrder.join(' -> '), q.answer.join(' -> '));
          };
        };
        renderOrderList();
      } else if (q.type === 'match') {
        const rightChoices = shuffleArray(q.pairs.map(p => p.right));
        inputArea.innerHTML = `
          <p class="small-muted" style="margin-bottom:8px;">Match every protocol to its correct standard port number:</p>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${q.pairs.map((p, idx) => `
              <div class="match-row">
                <span>${escapeHtml(p.left)}</span>
                <select class="match-select" data-left="${escapeHtml(p.left)}" id="match-sel-${idx}">
                  <option value="">-- Choose Port --</option>
                  ${rightChoices.map(r => `<option value="${escapeHtml(r)}">Port ${escapeHtml(r)}</option>`).join('')}
                </select>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:12px;">
            <button id="btn-submit-match" class="game-btn btn-gold">Check Matches</button>
          </div>`;
        inputArea.querySelector('#btn-submit-match').onclick = () => {
          if (answered) return;
          const selects = Array.from(inputArea.querySelectorAll('.match-select'));
          if (selects.some(s => !s.value)) {
            showToast('Please select a port for every protocol!', 'warn');
            return;
          }
          const ok = q.pairs.every((p, idx) => selects[idx].value === p.right);
          const userStr = q.pairs.map((p, idx) => `${p.left}=${selects[idx].value}`).join(', ');
          const ansStr = q.pairs.map(p => `${p.left}=${p.right}`).join(', ');
          handleResult(ok, userStr, ansStr);
        };
      } else {
        // MCQ / True-False / Scenario / Diagram / Cisco / Subnet MCQ
        const letters = ['A', 'B', 'C', 'D'];
        inputArea.innerHTML = `
          <div class="q-options-grid">
            ${(q.options || []).map((opt, idx) => `
              <button type="button" class="q-opt-btn" data-opt-idx="${idx}">
                <span class="q-opt-letter">${letters[idx] || idx + 1}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `).join('')}
          </div>`;
        inputArea.querySelectorAll('.q-opt-btn').forEach(btn => {
          btn.onclick = () => {
            if (answered) return;
            const chosen = q.options[Number(btn.dataset.optIdx)];
            const ok = chosen === q.answer;
            inputArea.querySelectorAll('.q-opt-btn').forEach((b, bi) => {
              b.disabled = true;
              if (q.options[bi] === q.answer) b.classList.add('correct');
              else if (bi === Number(btn.dataset.optIdx) && !ok) b.classList.add('wrong');
            });
            handleResult(ok, chosen, q.answer);
          };
        });
      }
    };

    const handleResult = (isCorrect, userAnswer, correctLabel) => {
      answered = true;
      const fb = modalBody.querySelector('#q-feedback-area');
      const rewards = recordLearningOutcome(q, isCorrect, userAnswer);

      if (isCorrect) {
        AudioEngine.play('correct');
        setTemporaryEmotion('excited', 5500, `Woohoo! Correct! +${rewards.xpAward} XP & +${rewards.coinAward} NetCoins!`);
        spawnStageParticles(`+${rewards.xpAward} XP`, '#34D399', 4);
        fb.innerHTML = `
          <div class="q-feedback-box success">
            <h4>Awesome! Correct Answer! (+${rewards.xpAward} XP, +${rewards.coinAward} NetCoins)</h4>
            <p class="q-feedback-exp">${escapeHtml(q.explanation)}</p>
            <div class="q-feedback-actions">
              <button id="btn-q-unlock" class="game-btn btn-emerald">${escapeHtml(unlockLabel)}</button>
            </div>
          </div>`;
        fb.querySelector('#btn-q-unlock').onclick = () => {
          AudioEngine.play('click');
          if (!isBoss) closeModal();
          if (typeof onSuccess === 'function') onSuccess(q, rewards);
        };
      } else {
        AudioEngine.play('wrong');
        setTemporaryEmotion('sad', 4000, "Aww, almost! Read the tip and let's try another one together!");
        fb.innerHTML = `
          <div class="q-feedback-box error">
            <h4>Not quite — let's learn from this!</h4>
            <p style="margin:0 0 6px;font-weight:800;">Correct Answer: <span style="color:#065F46;">${escapeHtml(String(correctLabel))}</span></p>
            <p class="q-feedback-exp">${escapeHtml(q.explanation)}</p>
            <div class="q-feedback-actions">
              <button id="btn-q-retry" class="game-btn btn-gold btn-sm">Try This Again</button>
              <button id="btn-q-replace" class="game-btn btn-sky btn-sm">Replacement Question</button>
            </div>
          </div>`;
        fb.querySelector('#btn-q-retry').onclick = () => {
          AudioEngine.play('click');
          answered = false;
          renderBody();
        };
        fb.querySelector('#btn-q-replace').onclick = () => {
          AudioEngine.play('click');
          if (onWrongOptional) {
            onWrongOptional();
          } else {
            openQuestionModal({ title, subtitle, forcedCategory, forcedDifficulty, forceDynamicSubnet, unlockLabel, onSuccess, isBoss, bossBannerHtml });
          }
        };
      }
    };

    renderBody();
  }

  // ==========================================================================
  // 9. CORE PET CARE ACTIVITIES (ALL GATED BY NETWORKING QUESTIONS!)
  // ==========================================================================
  function startCareActivity(action) {
    AudioEngine.play('click');
    if (action === 'feed') {
      openQuestionModal({
        title: 'Feed Your NetPet',
        subtitle: `Answer a networking question to unlock the Kitchen for ${state.pet.name}!`,
        unlockLabel: 'Choose Food & Feed!',
        onSuccess: () => openFoodPickerModal()
      });
    } else if (action === 'shower') {
      openQuestionModal({
        title: 'Bubble Shower Time',
        subtitle: `Answer correctly to unlock the Bathroom shower for ${state.pet.name}!`,
        unlockLabel: 'Start Bubble Shower!',
        onSuccess: () => runInteractiveShower()
      });
    } else if (action === 'walk') {
      openQuestionModal({
        title: 'Outdoor Adventure Walk',
        subtitle: `Answer correctly to take ${state.pet.name} out to the Garden & Park!`,
        unlockLabel: 'Start Outdoor Walk!',
        onSuccess: () => runInteractiveWalk()
      });
    } else if (action === 'play') {
      openQuestionModal({
        title: 'Unlock Playtime Mini-Games',
        subtitle: `Answer correctly to unlock a fun Play session with ${state.pet.name}!`,
        unlockLabel: 'Choose Mini-Game!',
        onSuccess: () => openMiniGameHub()
      });
    } else if (action === 'sleep') {
      openQuestionModal({
        title: 'Cozy Bedtime Rest',
        subtitle: `Answer correctly to tuck ${state.pet.name} in for restorative sleep!`,
        unlockLabel: 'Tuck Pet Into Bed!',
        onSuccess: () => runSleepSequence()
      });
    } else if (action === 'heal') {
      openQuestionModal({
        title: 'NetPet Health Treatment',
        subtitle: `Answer correctly to prepare a soothing recovery potion for ${state.pet.name}!`,
        unlockLabel: 'Heal NetPet!',
        onSuccess: () => runHealSequence()
      });
    }
  }

  // FEEDING: Food picker + kitchen eating animation
  function openFoodPickerModal() {
    const body = openModal('Kitchen Pantry — Choose a Meal!', `Pick what to feed ${state.pet.name}. Academy Kibble is always free!`);
    const foods = SHOP_ITEMS.filter(i => i.cat === 'food');
    body.innerHTML = `
      <div class="cards-grid">
        ${foods.map(f => {
          const qty = f.free ? 'Unlimited' : (state.inventory.food[f.id] || 0);
          const canUse = f.free || qty > 0;
          return `
            <div class="item-card ${canUse ? 'owned' : ''}">
              <div>
                <h4>${escapeHtml(f.name)}</h4>
                <p>${escapeHtml(f.desc)}</p>
                <p style="margin-top:6px;color:#059669;">Hunger +${f.hunger}${f.happy ? `, Happy +${f.happy}` : ''}${f.health ? `, Health +${f.health}` : ''}</p>
              </div>
              <div>
                <div class="small-muted" style="margin-bottom:6px;">Stock: <strong>${qty}</strong></div>
                ${canUse
                  ? `<button class="game-btn btn-emerald btn-sm full-width btn-feed-item" data-id="${f.id}">Serve Meal</button>`
                  : `<button class="game-btn btn-gold btn-sm full-width btn-quick-buy-food" data-id="${f.id}">Buy (${f.price} Coins)</button>`}
              </div>
            </div>`;
        }).join('')}
      </div>`;

    body.querySelectorAll('.btn-feed-item').forEach(btn => {
      btn.onclick = () => {
        const item = SHOP_ITEMS.find(x => x.id === btn.dataset.id);
        if (!item.free) state.inventory.food[item.id] = Math.max(0, (state.inventory.food[item.id] || 1) - 1);
        closeModal();
        performFeedAnimation(item);
      };
    });
    body.querySelectorAll('.btn-quick-buy-food').forEach(btn => {
      btn.onclick = () => {
        const item = SHOP_ITEMS.find(x => x.id === btn.dataset.id);
        if (state.coins < item.price) {
          showToast('Not enough NetCoins — use free Academy Kibble or earn coins by training!', 'warn');
          return;
        }
        state.coins -= item.price;
        state.inventory.food[item.id] = (state.inventory.food[item.id] || 0) + 1;
        AudioEngine.play('achievement');
        saveGame();
        renderTopBar();
        openFoodPickerModal();
      };
    });
  }

  function performFeedAnimation(item) {
    setMobileTab('world');
    state.currentEnv = 'kitchen';
    renderEnvironment();
    Pet3DEngine.setActionMode('eating');
    AudioEngine.play('eat');
    spawnStageParticles('Yum!', '#F97316', 5);
    setTemporaryEmotion('excited', 4000, `Nom nom nom! That ${item.name} is delicious!`);

    const st = state.pet.stats;
    st.hunger = clamp(st.hunger + (item.hunger || 25));
    st.happiness = clamp(st.happiness + (item.happy || 8));
    st.health = clamp(st.health + (item.health || 5));
    st.energy = clamp(st.energy + (item.energy || 4));
    st.affection = clamp(st.affection + (item.affection || 4));
    state.statsMeta.careActions++;
    addMissionProgress('m_care2', 1);
    checkAchievements();
    saveGame();

    setTimeout(() => {
      Pet3DEngine.setActionMode('idle');
      renderAll();
    }, 2400);
  }

  // SHOWERING: Interactive soap/water/bubble scrubbing on stage!
  function runInteractiveShower() {
    setMobileTab('world');
    state.currentEnv = 'bathroom';
    renderEnvironment();
    AudioEngine.play('shower');

    const overlay = document.getElementById('stage-activity-overlay');
    overlay.classList.remove('hidden');
    let remaining = 6;

    const positions = [
      { x: 38, y: 46 }, { x: 54, y: 42 }, { x: 44, y: 58 },
      { x: 58, y: 56 }, { x: 48, y: 70 }, { x: 36, y: 66 }
    ];

    overlay.innerHTML = `
      <div class="activity-banner">
        <h3>Interactive Bubble Shower!</h3>
        <p id="shower-progress-txt">Click or tap all <strong>${remaining}</strong> muddy spots to scrub ${escapeHtml(state.pet.name)} sparkling clean!</p>
      </div>
      <div></div>`;

    positions.forEach((p, idx) => {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'scrub-target';
      spot.style.left = `${p.x}%`;
      spot.style.top = `${p.y}%`;
      spot.textContent = 'Scrub!';
      spot.onclick = () => {
        AudioEngine.play('shower');
        spawnStageParticles('Bubble!', '#38BDF8', 3);
        spot.style.transform = 'scale(1.5)';
        spot.style.opacity = '0';
        spot.disabled = true;
        setTimeout(() => spot.remove(), 180);
        remaining--;
        const txt = document.getElementById('shower-progress-txt');
        if (txt) txt.innerHTML = remaining > 0
          ? `Great scrubbing! <strong>${remaining}</strong> spots left!`
          : 'Sparkling clean!';
        if (remaining <= 0) {
          setTimeout(() => {
            overlay.classList.add('hidden');
            overlay.innerHTML = '';
            const st = state.pet.stats;
            st.hygiene = clamp(st.hygiene + 42);
            st.happiness = clamp(st.happiness + 14);
            st.health = clamp(st.health + 8);
            st.affection = clamp(st.affection + 5);
            state.statsMeta.careActions++;
            addMissionProgress('m_care2', 1);
            setTemporaryEmotion('affectionate', 4500, 'So fresh and sparkly clean! Thank you!');
            AudioEngine.play('happy');
            checkAchievements();
            saveGame();
            renderAll();
          }, 420);
        }
      };
      overlay.appendChild(spot);
    });
  }

  // WALKING: Outdoor adventure park/garden stroll with collectible sparkle orbs!
  function runInteractiveWalk() {
    setMobileTab('world');
    state.currentEnv = Math.random() < 0.5 ? 'garden' : 'park';
    renderEnvironment();
    Pet3DEngine.setActionMode('walk');
    AudioEngine.play('happy');

    const overlay = document.getElementById('stage-activity-overlay');
    overlay.classList.remove('hidden');
    let collected = 0;
    const totalOrbs = 5;

    overlay.innerHTML = `
      <div class="activity-banner">
        <h3>Outdoor Walk with ${escapeHtml(state.pet.name)}!</h3>
        <p id="walk-progress-txt">Tap the glowing Meadow Orbs (<strong>0 / ${totalOrbs}</strong>) while strolling outdoors!</p>
      </div>
      <div></div>`;

    const spawnOrb = () => {
      const orb = document.createElement('button');
      orb.type = 'button';
      orb.className = 'walk-orb';
      orb.title = 'Collect Sparkle Orb';
      orb.style.left = `${14 + Math.random() * 72}%`;
      orb.style.top = `${28 + Math.random() * 48}%`;
      orb.onclick = () => {
        AudioEngine.play('click');
        spawnStageParticles('+5 Coins', '#FDE047', 2);
        orb.remove();
        collected++;
        state.coins += 5;
        const txt = document.getElementById('walk-progress-txt');
        if (txt) txt.innerHTML = `Collected <strong>${collected} / ${totalOrbs}</strong> Meadow Orbs!`;
        if (collected < totalOrbs) {
          spawnOrb();
        } else {
          setTimeout(() => {
            overlay.classList.add('hidden');
            overlay.innerHTML = '';
            Pet3DEngine.setActionMode('idle');
            const hasFrisbee = state.inventory.ownedItems.includes('toy_frisbee');
            const st = state.pet.stats;
            st.fitness = clamp(st.fitness + (hasFrisbee ? 38 : 28));
            st.happiness = clamp(st.happiness + (hasFrisbee ? 24 : 18));
            st.energy = clamp(st.energy - 10);
            st.hunger = clamp(st.hunger - 6);
            st.affection = clamp(st.affection + 6);
            state.statsMeta.careActions++;
            state.statsMeta.walksTaken = (state.statsMeta.walksTaken || 0) + 1;
            addMissionProgress('m_care2', 1);
            setTemporaryEmotion('excited', 4500, 'That walk felt amazing! Look at my fitness boost!');
            AudioEngine.play('achievement');
            checkAchievements();
            saveGame();
            renderAll();
          }, 350);
        }
      };
      overlay.appendChild(orb);
    };
    spawnOrb();
  }

  // SLEEPING: Dimmed bedroom rest animation
  function runSleepSequence() {
    setMobileTab('world');
    state.currentEnv = 'bedroom';
    state.lampOn = false;
    renderEnvironment();
    AudioEngine.play('sleep');
    setTemporaryEmotion('sleepy', 3200, 'Zzz... dreaming about subnet masks and fluffy clouds...');
    spawnStageParticles('Zzz', '#A78BFA', 6);

    const overlay = document.getElementById('stage-activity-overlay');
    overlay.classList.remove('hidden');
    overlay.style.background = 'rgba(15, 23, 42, 0.45)';
    overlay.innerHTML = `
      <div class="activity-banner" style="border-color:#A78BFA;">
        <h3>Sweet Dreams, ${escapeHtml(state.pet.name)}...</h3>
        <p>Restoring Energy &amp; Health in cozy bedroom mode...</p>
      </div><div></div>`;

    setTimeout(() => {
      overlay.classList.add('hidden');
      overlay.style.background = '';
      overlay.innerHTML = '';
      state.lampOn = true;
      const st = state.pet.stats;
      st.energy = clamp(st.energy + 45);
      st.health = clamp(st.health + 12);
      st.happiness = clamp(st.happiness + 10);
      state.statsMeta.careActions++;
      addMissionProgress('m_care2', 1);
      setTemporaryEmotion('happy', 4000, 'Good morning! I feel completely recharged and ready to learn!');
      AudioEngine.play('happy');
      checkAchievements();
      saveGame();
      renderAll();
    }, 2800);
  }

  // HEALING: Soothing recovery aura
  function runHealSequence() {
    setMobileTab('world');
    AudioEngine.play('heal');
    spawnStageParticles('+Health!', '#34D399', 8);
    setTemporaryEmotion('affectionate', 4500, 'Whoa, I feel so much healthier already! Thank you for taking care of me!');
    const st = state.pet.stats;
    st.health = clamp(st.health + 45);
    st.happiness = clamp(st.happiness + 14);
    st.energy = clamp(st.energy + 12);
    st.affection = clamp(st.affection + 8);
    state.statsMeta.careActions++;
    addMissionProgress('m_care2', 1);
    checkAchievements();
    saveGame();
    renderAll();
  }

  // ==========================================================================
  // 10. FIVE PLAYABLE INTERACTIVE MINI-GAMES
  // ==========================================================================
  function finishMiniGame(gameName, score, bonusCoins = 15, bonusXp = 20) {
    if (activeMiniGameCleanup) {
      activeMiniGameCleanup();
      activeMiniGameCleanup = null;
    }
    const hasBall = state.inventory.ownedItems.includes('toy_ball');
    const hasCube = state.inventory.ownedItems.includes('toy_cube');
    const st = state.pet.stats;
    st.happiness = clamp(st.happiness + (hasBall ? 34 : 24));
    st.fitness = clamp(st.fitness + 14);
    st.affection = clamp(st.affection + 8);
    st.energy = clamp(st.energy - 8);
    state.statsMeta.careActions++;
    state.statsMeta.miniGamesPlayed = (state.statsMeta.miniGamesPlayed || 0) + 1;
    addMissionProgress('m_care2', 1);

    const coins = grantCoins(bonusCoins);
    const xp = grantXp(hasCube ? Math.round(bonusXp * 1.1) : bonusXp);
    AudioEngine.play('achievement');
    checkAchievements();
    saveGame();
    renderAll();

    const body = openModal(`${gameName} — Complete!`, `Awesome playtime with ${state.pet.name}!`);
    body.innerHTML = `
      <div style="text-align:center;padding:12px;">
        <div style="width:150px;height:150px;margin:0 auto;">${PetRenderer.renderSvg(state.pet.species, state.pet.stage, 'excited', state.inventory.equipped)}</div>
        <h3>Final Score: ${score}</h3>
        <p style="font-weight:800;color:#059669;">Rewards: +${coins} NetCoins, +${xp} XP, Happiness Boosted!</p>
        <div class="intro-actions">
          <button id="btn-mg-done" class="game-btn btn-emerald">Return to NetPet</button>
        </div>
      </div>`;
    body.querySelector('#btn-mg-done').onclick = () => {
      closeModal();
      setTemporaryEmotion('excited', 4500, 'That mini-game was SO fun! Let\'s play again soon!');
    };
  }

  function openMiniGameHub() {
    state.currentEnv = 'playground';
    renderEnvironment();
    const body = openModal('Star Playground — Choose a Mini-Game!', 'Your networking answer unlocked a fun play session!', true);
    const games = [
      { id: 'stars', name: 'Catch the Falling Stars', desc: 'Move your NetPet left/right to catch shimmering stars and dodge storm clouds!', btn: 'Play Stars' },
      { id: 'memory', name: 'Networking Memory Match', desc: 'Flip cards to pair OSI layers, protocols, and ports in record moves!', btn: 'Play Memory' },
      { id: 'packets', name: 'Collect Network Packets', desc: 'Catch valid green TCP/IP packets and dodge corrupted red malware packets!', btn: 'Play Packets' },
      { id: 'connect', name: 'Connect the Network Devices', desc: 'Wire Switch, Router, Firewall, DNS Server, and Laptop to their correct roles!', btn: 'Play Wiring' },
      { id: 'runner', name: 'Packet Hopper (Avoid Obstacles)', desc: 'Jump over firewall barriers and glitch spikes on the glowing data highway!', btn: 'Play Hopper' }
    ];
    body.innerHTML = `
      <div class="cards-grid">
        ${games.map(g => `
          <div class="item-card">
            <div>
              <h4>${g.name}</h4>
              <p>${g.desc}</p>
            </div>
            <button class="game-btn btn-purple btn-sm full-width btn-launch-mg" data-mg="${g.id}">${g.btn}</button>
          </div>
        `).join('')}
      </div>`;
    body.querySelectorAll('.btn-launch-mg').forEach(btn => {
      btn.onclick = () => {
        AudioEngine.play('click');
        const id = btn.dataset.mg;
        if (id === 'stars') launchCatchCanvasGame('Catch the Falling Stars', 'stars');
        else if (id === 'packets') launchCatchCanvasGame('Collect Network Packets', 'packets');
        else if (id === 'memory') launchMemoryGame();
        else if (id === 'connect') launchDeviceConnectGame();
        else if (id === 'runner') launchObstacleRunnerGame();
      };
    });
  }

  // Mini-Games #1 & #3: Catch Falling Stars / Collect Network Packets (HTML5 Canvas)
  function launchCatchCanvasGame(title, mode) {
    const body = openModal(title, 'Use Left/Right arrows, A/D, or drag/move pointer on the arena!', true);
    body.innerHTML = `
      <div class="minigame-canvas-wrap">
        <div class="minigame-hud">
          <span>Score: <strong id="mg-score">0</strong></span>
          <span>Time Left: <strong id="mg-time">22</strong>s</span>
          <button id="mg-finish-early" class="game-btn btn-slate btn-sm">Finish</button>
        </div>
        <canvas id="mg-canvas" class="minigame-canvas" width="600" height="340"></canvas>
        <div class="mg-touch-controls">
          <button type="button" id="mg-touch-left" class="game-btn btn-sky">Move Left</button>
          <button type="button" id="mg-touch-right" class="game-btn btn-sky">Move Right</button>
        </div>
      </div>`;

    const canvas = body.querySelector('#mg-canvas');
    const ctx = canvas.getContext('2d');
    const spColor = SPECIES[state.pet.species].colors.main;
    const spAccent = SPECIES[state.pet.species].colors.accent;

    let playerX = 300;
    let score = 0;
    let timeLeft = 22;
    const items = [];
    const keys = { left: false, right: false };
    let rafId = null;
    let running = true;
    let spawnCounter = 0;

    const onKeyDown = e => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true; };
    const onKeyUp = e => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false; };
    const onPointer = e => {
      const rect = canvas.getBoundingClientRect();
      playerX = Math.max(32, Math.min(568, ((e.clientX - rect.left) / rect.width) * 600));
    };
    const bindHold = (el, dir) => {
      if (!el) return;
      el.addEventListener('pointerdown', e => { e.preventDefault(); keys[dir] = true; });
      el.addEventListener('pointerup', () => { keys[dir] = false; });
      el.addEventListener('pointerleave', () => { keys[dir] = false; });
      el.addEventListener('pointercancel', () => { keys[dir] = false; });
    };
    bindHold(body.querySelector('#mg-touch-left'), 'left');
    bindHold(body.querySelector('#mg-touch-right'), 'right');
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onPointer);
    canvas.addEventListener('pointerdown', onPointer);

    const timer = setInterval(() => {
      timeLeft--;
      const el = document.getElementById('mg-time');
      if (el) el.textContent = timeLeft;
      if (timeLeft <= 0) {
        endGame();
      }
    }, 1000);

    const cleanup = () => {
      running = false;
      clearInterval(timer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
    activeMiniGameCleanup = cleanup;

    const endGame = () => {
      if (!running) return;
      cleanup();
      finishMiniGame(title, score, Math.min(45, 12 + Math.floor(score / 3)), Math.min(55, 18 + Math.floor(score / 2)));
    };
    body.querySelector('#mg-finish-early').onclick = endGame;

    function loop() {
      if (!running) return;
      if (keys.left) playerX = Math.max(32, playerX - 6.5);
      if (keys.right) playerX = Math.min(568, playerX + 6.5);

      spawnCounter++;
      if (spawnCounter % 26 === 0) {
        const isBad = Math.random() < 0.25;
        items.push({
          x: 28 + Math.random() * 544,
          y: -18,
          vy: 2.6 + Math.random() * 2.3,
          bad: isBad,
          label: isBad ? (mode === 'packets' ? 'BAD' : '!') : (mode === 'packets' ? ['TCP', 'UDP', 'IP', 'DNS'][Math.floor(Math.random() * 4)] : '*')
        });
      }

      // Draw sky/cyber backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, 340);
      grad.addColorStop(0, mode === 'packets' ? '#0F172A' : '#1E1B4B');
      grad.addColorStop(1, mode === 'packets' ? '#1E3A8A' : '#4C1D95');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 600, 340);

      // Update & draw falling items
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;
        ctx.beginPath();
        if (mode === 'packets') {
          ctx.fillStyle = it.bad ? '#F43F5E' : '#10B981';
          ctx.fillRect(it.x - 18, it.y - 12, 36, 24);
          ctx.strokeStyle = '#FFF';
          ctx.lineWidth = 2;
          ctx.strokeRect(it.x - 18, it.y - 12, 36, 24);
          ctx.fillStyle = '#FFF';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(it.label, it.x, it.y + 4);
        } else {
          ctx.fillStyle = it.bad ? '#64748B' : '#FDE047';
          ctx.arc(it.x, it.y, it.bad ? 15 : 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = it.bad ? '#FFF' : '#92400E';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(it.label, it.x, it.y + 5);
        }

        // Collision check with player catcher
        if (it.y >= 274 && it.y <= 322 && Math.abs(it.x - playerX) < 38) {
          if (it.bad) {
            score = Math.max(0, score - 5);
            AudioEngine.play('wrong');
          } else {
            score += 10;
            AudioEngine.play('click');
          }
          const scEl = document.getElementById('mg-score');
          if (scEl) scEl.textContent = score;
          items.splice(i, 1);
        } else if (it.y > 355) {
          items.splice(i, 1);
        }
      }

      // Draw cute pet avatar paddle
      ctx.fillStyle = spColor;
      ctx.beginPath();
      ctx.arc(playerX, 300, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = spAccent;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.arc(playerX - 8, 296, 3.5, 0, Math.PI * 2);
      ctx.arc(playerX + 8, 296, 3.5, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // Mini-Game #2: Networking Memory Matching
  function launchMemoryGame() {
    const pairs = [
      { id: 'http', a: 'HTTP', b: 'Port 80' },
      { id: 'https', a: 'HTTPS', b: 'Port 443' },
      { id: 'ssh', a: 'SSH', b: 'Port 22' },
      { id: 'dns', a: 'DNS', b: 'Port 53' },
      { id: 'l3', a: 'Layer 3', b: 'Router / IP' },
      { id: 'l2', a: 'Layer 2', b: 'Switch / MAC' }
    ];
    let deck = [];
    pairs.forEach(p => {
      deck.push({ key: p.id, text: p.a, flipped: false, matched: false });
      deck.push({ key: p.id, text: p.b, flipped: false, matched: false });
    });
    deck = shuffleArray(deck);
    let flippedIdx = [];
    let moves = 0;
    let matchedCount = 0;

    const body = openModal('Networking Memory Match', 'Pair each protocol or OSI layer with its matching partner!');
    const renderBoard = () => {
      body.innerHTML = `
        <div class="minigame-hud">
          <span>Pairs Found: <strong>${matchedCount} / ${pairs.length}</strong></span>
          <span>Moves: <strong>${moves}</strong></span>
        </div>
        <div class="memory-grid">
          ${deck.map((c, idx) => `
            <button type="button" class="memory-card ${c.flipped ? 'flipped' : ''} ${c.matched ? 'matched' : ''}" data-idx="${idx}" ${c.matched ? 'disabled' : ''}>
              ${c.flipped || c.matched ? escapeHtml(c.text) : '?'}
            </button>
          `).join('')}
        </div>`;

      body.querySelectorAll('.memory-card').forEach(btn => {
        btn.onclick = () => {
          const i = Number(btn.dataset.idx);
          if (deck[i].flipped || deck[i].matched || flippedIdx.length >= 2) return;
          AudioEngine.play('click');
          deck[i].flipped = true;
          flippedIdx.push(i);
          renderBoard();

          if (flippedIdx.length === 2) {
            moves++;
            const [a, b] = flippedIdx;
            if (deck[a].key === deck[b].key) {
              deck[a].matched = deck[b].matched = true;
              matchedCount++;
              flippedIdx = [];
              AudioEngine.play('correct');
              renderBoard();
              if (matchedCount === pairs.length) {
                const score = Math.max(40, 140 - moves * 5);
                setTimeout(() => finishMiniGame('Networking Memory Match', score, 25, 32), 450);
              }
            } else {
              setTimeout(() => {
                deck[a].flipped = deck[b].flipped = false;
                flippedIdx = [];
                renderBoard();
              }, 750);
            }
          }
        };
      });
    };
    renderBoard();
  }

  // Mini-Game #4: Connect the Network Devices Puzzle
  function launchDeviceConnectGame() {
    const tasks = [
      { device: 'Layer 2 Switch', role: 'Forwards frames within a LAN using MAC addresses' },
      { device: 'Router', role: 'Routes IP packets between different subnets' },
      { device: 'DHCP Server', role: 'Automatically leases IP addresses via DORA' },
      { device: 'Firewall', role: 'Inspects and filters traffic at network boundaries' },
      { device: 'DNS Server', role: 'Translates domain names into IP addresses' }
    ];
    const shuffledRoles = shuffleArray(tasks.map(t => t.role));
    const body = openModal('Connect the Network Devices', 'Wire every network device to its exact job in the topology!');
    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:9px;">
        ${tasks.map((t, idx) => `
          <div class="match-row" style="flex-wrap:wrap;">
            <strong style="min-width:130px;color:#4338CA;">${t.device}</strong>
            <select id="dev-wire-${idx}" class="match-select" style="flex:1;min-width:220px;font-family:var(--font-body);">
              <option value="">-- Connect Cable To Role --</option>
              ${shuffledRoles.map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}
            </select>
          </div>
        `).join('')}
      </div>
      <div style="margin-top:12px;">
        <button id="btn-check-wiring" class="game-btn btn-emerald">Test Network Topology!</button>
      </div>`;

    body.querySelector('#btn-check-wiring').onclick = () => {
      let right = 0;
      tasks.forEach((t, idx) => {
        if (body.querySelector(`#dev-wire-${idx}`).value === t.role) right++;
      });
      if (right === tasks.length) {
        AudioEngine.play('correct');
        finishMiniGame('Connect the Network Devices', 100, 28, 35);
      } else {
        AudioEngine.play('wrong');
        showToast(`${right}/${tasks.length} wired correctly — adjust the mismatched cables and test again!`, 'warn');
      }
    };
  }

  // Mini-Game #5: Packet Hopper — Avoid Obstacles (HTML5 Canvas Endless Jumper)
  function launchObstacleRunnerGame() {
    const body = openModal('Packet Hopper — Avoid Obstacles', 'Press SPACE, Up Arrow, or Tap the canvas to jump over Firewall Glitches!', true);
    body.innerHTML = `
      <div class="minigame-canvas-wrap">
        <div class="minigame-hud">
          <span>Distance Score: <strong id="run-score">0</strong></span>
          <span>Time: <strong id="run-time">20</strong>s</span>
          <button id="run-finish" class="game-btn btn-slate btn-sm">Finish</button>
        </div>
        <canvas id="run-canvas" class="minigame-canvas" width="600" height="280"></canvas>
        <div class="mg-touch-controls">
          <button type="button" id="run-touch-jump" class="game-btn btn-gold full-width">Tap to Jump!</button>
        </div>
      </div>`;

    const canvas = body.querySelector('#run-canvas');
    const ctx = canvas.getContext('2d');
    const spColor = SPECIES[state.pet.species].colors.main;
    let y = 216, vy = 0;
    const groundY = 216;
    let score = 0;
    let timeLeft = 20;
    let obstacles = [];
    let tick = 0;
    let running = true;
    let rafId = null;

    const jump = () => {
      if (y >= groundY - 2) {
        vy = -12.5;
        AudioEngine.play('click');
      }
    };
    const onKey = e => { if (e.code === 'Space' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } };
    window.addEventListener('keydown', onKey);
    canvas.addEventListener('pointerdown', jump);
    const jumpBtn = body.querySelector('#run-touch-jump');
    if (jumpBtn) jumpBtn.addEventListener('pointerdown', e => { e.preventDefault(); jump(); });

    const timer = setInterval(() => {
      timeLeft--;
      const el = document.getElementById('run-time');
      if (el) el.textContent = timeLeft;
      if (timeLeft <= 0) endRun();
    }, 1000);

    const cleanup = () => {
      running = false;
      clearInterval(timer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
    };
    activeMiniGameCleanup = cleanup;

    const endRun = () => {
      if (!running) return;
      cleanup();
      finishMiniGame('Packet Hopper', score, Math.min(45, 14 + Math.floor(score / 8)), Math.min(50, 20 + Math.floor(score / 6)));
    };
    body.querySelector('#run-finish').onclick = endRun;

    function loop() {
      if (!running) return;
      tick++;
      if (tick % 8 === 0) {
        score += 2;
        const sc = document.getElementById('run-score');
        if (sc) sc.textContent = score;
      }
      if (tick % 68 === 0) {
        obstacles.push({ x: 620, w: 26, h: 30 + Math.random() * 20 });
      }

      vy += 0.68;
      y = Math.min(groundY, y + vy);

      // Background
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, 600, 280);
      ctx.fillStyle = '#312E81';
      ctx.fillRect(0, 238, 600, 42);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 238);
      ctx.lineTo(600, 238);
      ctx.stroke();

      // Obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= 5.2;
        ctx.fillStyle = '#F43F5E';
        ctx.fillRect(o.x, 238 - o.h, o.w, o.h);
        ctx.strokeStyle = '#FDE047';
        ctx.strokeRect(o.x, 238 - o.h, o.w, o.h);

        // Collision
        if (o.x < 106 && o.x + o.w > 70 && y + 20 > 238 - o.h) {
          AudioEngine.play('wrong');
          score = Math.max(0, score - 8);
          obstacles.splice(i, 1);
        } else if (o.x < -40) {
          obstacles.splice(i, 1);
        }
      }

      // Pet runner
      ctx.fillStyle = spColor;
      ctx.beginPath();
      ctx.arc(88, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.arc(96, y - 4, 3.5, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==========================================================================
  // 11. VIRTUAL SHOP & PET / ROOM CUSTOMISATION
  // ==========================================================================
  function openShopModal(activeTab = 'food') {
    const body = openModal('NetPet Virtual Shop & Customise', `Balance: ${state.coins} NetCoins (Virtual Currency Only — Earn by Learning!)`, true);
    const tabs = [
      { id: 'food', label: 'Food & Treats' },
      { id: 'accessory', label: 'Hats & Costumes' },
      { id: 'decor', label: 'Room Decor' },
      { id: 'toy', label: 'Toys' },
      { id: 'theme', label: 'Sky Themes' }
    ];

    const renderShop = (tab) => {
      const items = SHOP_ITEMS.filter(i => i.cat === tab);
      body.innerHTML = `
        <div class="tab-bar">
          ${tabs.map(t => `<button class="tab-btn ${t.id === tab ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="cards-grid">
          ${items.map(it => {
            const isFood = it.cat === 'food';
            const owned = isFood ? (it.free || (state.inventory.food[it.id] || 0) > 0) : state.inventory.ownedItems.includes(it.id);
            const isEquipped =
              (it.cat === 'accessory' && state.inventory.equipped[it.slot] === it.id) ||
              (it.cat === 'decor' && state.inventory.roomDecor.includes(it.id)) ||
              (it.cat === 'theme' && state.inventory.theme === it.id);

            let actionHtml = '';
            if (isFood) {
              const qty = it.free ? 'Unlimited' : (state.inventory.food[it.id] || 0);
              actionHtml = it.free
                ? `<span class="small-muted">Always Free!</span>`
                : `<div class="small-muted" style="margin-bottom:6px;">Owned: <strong>${qty}</strong></div>
                   <button class="game-btn btn-gold btn-sm full-width btn-buy-item" data-id="${it.id}">Buy (${it.price} Coins)</button>`;
            } else if (!owned) {
              actionHtml = `<button class="game-btn btn-gold btn-sm full-width btn-buy-item" data-id="${it.id}">Buy (${it.price} Coins)</button>`;
            } else if (it.cat === 'toy') {
              actionHtml = `<span class="small-muted" style="color:#059669;">Owned &amp; Active Passive Bonus!</span>`;
            } else {
              actionHtml = `<button class="game-btn ${isEquipped ? 'btn-slate' : 'btn-emerald'} btn-sm full-width btn-equip-item" data-id="${it.id}">
                ${isEquipped ? 'Unequip' : 'Equip Now'}
              </button>`;
            }

            return `
              <div class="item-card ${isEquipped ? 'equipped' : owned ? 'owned' : ''}">
                <div>
                  <h4>${escapeHtml(it.name)}</h4>
                  <p>${escapeHtml(it.desc)}</p>
                </div>
                <div>
                  <div class="item-price-tag" style="margin-bottom:6px;">${it.free ? 'FREE' : `${it.price} NetCoins`}</div>
                  ${actionHtml}
                </div>
              </div>`;
          }).join('')}
        </div>`;

      body.querySelectorAll('.tab-btn').forEach(b => {
        b.onclick = () => { AudioEngine.play('click'); renderShop(b.dataset.tab); };
      });
      body.querySelectorAll('.btn-buy-item').forEach(b => {
        b.onclick = () => {
          const item = SHOP_ITEMS.find(x => x.id === b.dataset.id);
          if (state.coins < item.price) {
            AudioEngine.play('wrong');
            showToast(`Need ${item.price} NetCoins! Answer networking questions to earn more.`, 'warn');
            return;
          }
          state.coins -= item.price;
          if (item.cat === 'food') {
            state.inventory.food[item.id] = (state.inventory.food[item.id] || 0) + 1;
          } else {
            state.inventory.ownedItems.push(item.id);
            if (item.cat === 'accessory') state.inventory.equipped[item.slot] = item.id;
            if (item.cat === 'decor' && !state.inventory.roomDecor.includes(item.id)) state.inventory.roomDecor.push(item.id);
            if (item.cat === 'theme') state.inventory.theme = item.id;
          }
          AudioEngine.play('achievement');
          showToast(`Purchased ${item.name}!`, 'gold');
          checkAchievements();
          saveGame();
          renderAll();
          document.getElementById('modal-subtitle').textContent = `Balance: ${state.coins} NetCoins (Virtual Currency Only — Earn by Learning!)`;
          renderShop(tab);
        };
      });
      body.querySelectorAll('.btn-equip-item').forEach(b => {
        b.onclick = () => {
          const item = SHOP_ITEMS.find(x => x.id === b.dataset.id);
          AudioEngine.play('click');
          if (item.cat === 'accessory') {
            state.inventory.equipped[item.slot] = state.inventory.equipped[item.slot] === item.id ? null : item.id;
          } else if (item.cat === 'decor') {
            const idx = state.inventory.roomDecor.indexOf(item.id);
            if (idx >= 0) state.inventory.roomDecor.splice(idx, 1);
            else state.inventory.roomDecor.push(item.id);
          } else if (item.cat === 'theme') {
            state.inventory.theme = state.inventory.theme === item.id ? null : item.id;
          }
          saveGame();
          renderAll();
          renderShop(tab);
        };
      });
    };
    renderShop(activeTab);
  }

  // ==========================================================================
  // 12. EDUCATIONAL ADVENTURE MODE (7 REGIONS + 5-QUESTION BOSS CHALLENGES)
  // ==========================================================================
  function openAdventureModal() {
    state.currentEnv = 'park';
    renderEnvironment();
    const body = openModal('NetRealm Adventure World Map', `Explore all 7 digital regions and clear each 5-question Elemental Boss Challenge! (${state.adventure.cleared.length}/7 Cleared)`, true);

    body.innerHTML = `
      <div class="adventure-map-grid">
        ${ADVENTURE_REGIONS.map((reg, idx) => {
          const cleared = state.adventure.cleared.includes(reg.id);
          const unlocked = idx === 0 || state.adventure.cleared.includes(ADVENTURE_REGIONS[idx - 1].id);
          return `
            <div class="region-card ${cleared ? 'cleared' : !unlocked ? 'locked' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="q-pill" style="background:${reg.bossColor}22;color:#1E1B4B;">Region ${idx + 1}</span>
                <span class="mini-chip">${cleared ? 'Cleared!' : unlocked ? 'Open' : 'Locked'}</span>
              </div>
              <h4 style="margin:2px 0;">${reg.name}</h4>
              <p class="small-muted">${reg.desc}</p>
              <p style="margin:2px 0;font-size:0.8rem;font-weight:800;color:${reg.bossColor};">Guardian Boss: ${reg.boss} (5 Questions)</p>
              <p style="margin:0;font-size:0.78rem;font-weight:800;color:#B45309;">Reward: ${reg.rewardName} + ${reg.rewardCoins} Coins</p>
              <button class="game-btn ${cleared ? 'btn-emerald' : 'btn-purple'} btn-sm full-width btn-start-boss" data-id="${reg.id}" ${unlocked ? '' : 'disabled'}>
                ${cleared ? 'Replay Boss Challenge' : unlocked ? 'Challenge Guardian!' : 'Clear Previous Region'}
              </button>
            </div>`;
        }).join('')}
      </div>`;

    body.querySelectorAll('.btn-start-boss').forEach(btn => {
      btn.onclick = () => {
        const reg = ADVENTURE_REGIONS.find(r => r.id === btn.dataset.id);
        startBossEncounter(reg, 0);
      };
    });
  }

  function startBossEncounter(region, clearedSteps) {
    const totalSteps = 5;
    if (clearedSteps >= totalSteps) {
      const firstClear = !state.adventure.cleared.includes(region.id);
      if (firstClear) {
        state.adventure.cleared.push(region.id);
        state.adventure.rewards.push(region.rewardName);
      }
      const coins = grantCoins(firstClear ? region.rewardCoins : 45);
      const xp = grantXp(firstClear ? region.rewardXp : 55);
      state.pet.stats.happiness = clamp(state.pet.stats.happiness + 20);
      state.pet.stats.affection = clamp(state.pet.stats.affection + 10);
      AudioEngine.play('evolution');
      checkAchievements();
      saveGame();
      renderAll();

      const body = openModal(`${region.name} Cleared!`, `You harmonized ${region.boss}'s elemental challenge!`);
      body.innerHTML = `
        <div style="text-align:center;padding:10px;">
          <div style="width:165px;height:165px;margin:0 auto;">${PetRenderer.renderSvg(state.pet.species, state.pet.stage, 'proud', state.inventory.equipped)}</div>
          <h3>Victory Over ${region.boss}!</h3>
          <p style="font-weight:800;color:#059669;">Earned: ${region.rewardName}, +${coins} NetCoins, +${xp} XP!</p>
          <div class="intro-actions">
            <button id="btn-back-adv" class="game-btn btn-purple">Back to World Map</button>
            <button id="btn-close-adv" class="game-btn btn-emerald">Return Home</button>
          </div>
        </div>`;
      body.querySelector('#btn-back-adv').onclick = () => openAdventureModal();
      body.querySelector('#btn-close-adv').onclick = () => closeModal();
      return;
    }

    const hpPct = Math.round(((totalSteps - clearedSteps) / totalSteps) * 100);
    const catToAsk = (region.extraCat && clearedSteps >= 3) ? region.extraCat : region.category;
    const forceSub = region.id === 'subnet_forest' && (clearedSteps === 1 || clearedSteps === 3);

    const bossBannerHtml = `
      <div class="boss-arena-banner">
        <div>
          <span class="step-pill">Boss Challenge ${clearedSteps + 1} / ${totalSteps}</span>
          <h3 style="margin:4px 0 2px;">${region.name} — ${region.boss}</h3>
          <span style="font-size:0.82rem;opacity:0.9;">Send an elemental knowledge pulse by answering accurately!</span>
        </div>
        <div>
          <div style="font-size:0.78rem;font-weight:800;margin-bottom:4px;">Guardian Shield: ${hpPct}%</div>
          <div class="boss-hp-bar"><div class="boss-hp-fill" style="width:${hpPct}%"></div></div>
        </div>
      </div>`;

    openQuestionModal({
      title: `Adventure Boss: ${region.boss}`,
      subtitle: `${region.name} — Elemental Networking Duel`,
      forcedCategory: catToAsk,
      forceDynamicSubnet: forceSub,
      unlockLabel: clearedSteps + 1 >= totalSteps ? 'Claim Region Victory!' : 'Launch Elemental Pulse -> Next Question',
      isBoss: true,
      bossBannerHtml,
      onSuccess: () => {
        AudioEngine.play('bossHit');
        startBossEncounter(region, clearedSteps + 1);
      },
      onWrongOptional: () => startBossEncounter(region, clearedSteps)
    });
  }

  // ==========================================================================
  // 13. NETWORKING TRAINING LABORATORY (WEAK TOPICS & SUBNETTING DRILLS)
  // ==========================================================================
  function openTrainingLabModal() {
    state.currentEnv = 'lab';
    renderEnvironment();
    const body = openModal('Networking Training Laboratory', 'Practise weak topics, launch infinite Dynamic Subnetting drills, and earn XP + NetCoins!', true);

    const weakList = CATEGORIES
      .map(c => ({ cat: c, mastery: getCategoryMastery(state, c.id), att: state.learning.byCategory[c.id]?.attempted || 0 }))
      .sort((a, b) => a.mastery - b.mastery);
    const weakest = weakList[0];

    body.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#EEF2FF;padding:12px 14px;border-radius:16px;">
        <div>
          <strong>Recommended Focus:</strong> ${weakest.cat.name} (${weakest.mastery}% mastery)
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="lab-diff-sel" class="match-select" style="font-family:var(--font-body);">
            <option value="">Adaptive (${state.learning.adaptiveDifficulty})</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button id="btn-lab-weak" class="game-btn btn-rose btn-sm">Practise Weakest Topic</button>
          <button id="btn-lab-subnet" class="game-btn btn-emerald btn-sm">Dynamic Subnetting Lab</button>
        </div>
      </div>

      <div class="cards-grid">
        ${CATEGORIES.map(c => {
          const rec = state.learning.byCategory[c.id] || { attempted: 0, correct: 0 };
          const pct = getCategoryMastery(state, c.id);
          return `
            <div class="item-card">
              <div>
                <h4 style="color:${c.color};filter:brightness(0.75);">${c.name}</h4>
                <p>Mastery: <strong>${pct}%</strong> (${rec.correct}/${rec.attempted} correct)</p>
                <div class="mini-progress-track" style="margin-top:6px;">
                  <div class="mini-progress-fill" style="width:${pct}%;background:${c.color};"></div>
                </div>
              </div>
              <button class="game-btn btn-sky btn-sm full-width btn-lab-cat" data-cat="${c.id}">Train Topic</button>
            </div>`;
        }).join('')}
      </div>`;

    const launchLabQ = (catId, dynSubnet = false, selectedDiff = null) => {
      const diffVal = selectedDiff !== null ? selectedDiff : (body.querySelector('#lab-diff-sel')?.value || '');
      openQuestionModal({
        title: dynSubnet ? 'Dynamic IPv4 Subnetting Drill' : 'Networking Training Lab',
        subtitle: 'Earn bonus XP, NetCoins, and topic mastery!',
        forcedCategory: catId,
        forcedDifficulty: diffVal || null,
        forceDynamicSubnet: dynSubnet,
        unlockLabel: 'Next Lab Question',
        isBoss: true,
        onSuccess: () => launchLabQ(catId, dynSubnet, diffVal),
        onWrongOptional: () => launchLabQ(catId, dynSubnet, diffVal)
      });
    };

    body.querySelector('#btn-lab-weak').onclick = () => launchLabQ(weakest.cat.id, false);
    body.querySelector('#btn-lab-subnet').onclick = () => launchLabQ('ipv4', true);
    body.querySelectorAll('.btn-lab-cat').forEach(b => {
      b.onclick = () => launchLabQ(b.dataset.cat, false);
    });
  }

  // ==========================================================================
  // 14. STUDENT LEARNING DASHBOARD & CSV REPORT EXPORT
  // ==========================================================================
  function formatPlayTime(sec) {
    const mins = Math.floor(sec / 60);
    const hrs = Math.floor(mins / 60);
    if (hrs > 0) return `${hrs}h ${mins % 60}m`;
    return `${mins}m ${sec % 60}s`;
  }

  function openDashboardModal(startTab = 'overview') {
    const body = openModal('Student Learning Dashboard', `${state.playerName} — ${getCurrentTitle(state)}`, true);

    const renderDash = (tab) => {
      const L = state.learning;
      const acc = L.totalAttempted > 0 ? Math.round((L.totalCorrect / L.totalAttempted) * 100) : 0;
      const weakSorted = CATEGORIES
        .map(c => ({ c, rec: L.byCategory[c.id] || { attempted: 0, correct: 0 }, pct: getCategoryMastery(state, c.id) }))
        .sort((a, b) => a.pct - b.pct);

      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div class="tab-bar" style="border:none;padding:0;">
            <button class="tab-btn ${tab === 'overview' ? 'active' : ''}" data-tab="overview">Overview &amp; Mastery</button>
            <button class="tab-btn ${tab === 'review' ? 'active' : ''}" data-tab="review">Review Incorrect (${L.wrongBank.length})</button>
            <button class="tab-btn ${tab === 'history' ? 'active' : ''}" data-tab="history">Question History</button>
            <button class="tab-btn ${tab === 'badges' ? 'active' : ''}" data-tab="badges">Badges (${state.achievements.length}/${ACHIEVEMENTS.length})</button>
          </div>
          <button id="btn-export-csv" class="game-btn btn-emerald btn-sm">Export Learning Report (CSV)</button>
        </div>
        <div id="dash-content"></div>`;

      const area = body.querySelector('#dash-content');

      if (tab === 'overview') {
        area.innerHTML = `
          <div class="kpi-grid">
            <div class="kpi-card"><div class="kpi-val">${L.totalAttempted}</div><div class="kpi-lbl">Questions Attempted</div></div>
            <div class="kpi-card"><div class="kpi-val">${L.totalCorrect}</div><div class="kpi-lbl">Total Correct</div></div>
            <div class="kpi-card"><div class="kpi-val">${acc}%</div><div class="kpi-lbl">Overall Accuracy</div></div>
            <div class="kpi-card"><div class="kpi-val">Lv. ${state.level}</div><div class="kpi-lbl">Current Level</div></div>
            <div class="kpi-card"><div class="kpi-val">${L.bestStreak}</div><div class="kpi-lbl">Highest Streak</div></div>
            <div class="kpi-card"><div class="kpi-val">${formatPlayTime(state.playTimeSeconds)}</div><div class="kpi-lbl">Playing Time</div></div>
          </div>

          <div style="margin-top:14px;background:#F8FAFC;border:2px solid #E2E8F0;border-radius:16px;padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong>Topic Mastery Chart</strong>
              <span class="small-muted">Weakest Topic: <strong style="color:#E11D48;">${weakSorted[0].c.name} (${weakSorted[0].pct}%)</strong></span>
            </div>
            <canvas id="dash-mastery-chart" width="840" height="200" style="width:100%;height:auto;display:block;"></canvas>
          </div>

          <div style="display:flex;flex-direction:column;gap:7px;margin-top:12px;">
            ${CATEGORIES.map(c => {
              const rec = L.byCategory[c.id] || { attempted: 0, correct: 0 };
              const pct = getCategoryMastery(state, c.id);
              return `
                <div class="mastery-row">
                  <span>${c.name}</span>
                  <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${pct}%;background:${c.color};"></div></div>
                  <span>${pct}%</span>
                  <button class="game-btn btn-sky btn-sm btn-dash-train" data-cat="${c.id}">Practise (${rec.correct}/${rec.attempted})</button>
                </div>`;
            }).join('')}
          </div>`;

        drawMasteryCanvas(area.querySelector('#dash-mastery-chart'));
        area.querySelectorAll('.btn-dash-train').forEach(b => {
          b.onclick = () => {
            openQuestionModal({
              title: 'Targeted Topic Practice',
              forcedCategory: b.dataset.cat,
              unlockLabel: 'Back to Dashboard',
              onSuccess: () => openDashboardModal('overview')
            });
          };
        });
      } else if (tab === 'review') {
        if (L.wrongBank.length === 0) {
          area.innerHTML = `<p class="small-muted" style="padding:18px;text-align:center;">Amazing! You have no unresolved incorrect questions to review right now.</p>`;
        } else {
          area.innerHTML = `<div style="display:flex;flex-direction:column;gap:10px;">
            ${L.wrongBank.map(w => `
              <div class="review-card">
                <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                  <strong>${escapeHtml(w.id)} &bull; ${escapeHtml((CATEGORIES.find(c => c.id === w.category) || {}).name || w.category)}</strong>
                  <span class="q-pill diff-${w.difficulty}">${w.difficulty}</span>
                </div>
                <p style="margin:4px 0;font-weight:800;">${escapeHtml(w.question)}</p>
                <p style="margin:3px 0;color:#BE123C;">Your Answer: ${escapeHtml(w.yourAnswer)}</p>
                <p style="margin:3px 0;color:#047857;font-weight:800;">Correct Answer: ${escapeHtml(w.correctAnswer)}</p>
                <p style="margin:4px 0 0;white-space:pre-line;"><strong>Explanation:</strong> ${escapeHtml(w.explanation)}</p>
              </div>
            `).join('')}
          </div>`;
        }
      } else if (tab === 'history') {
        if (L.history.length === 0) {
          area.innerHTML = `<p class="small-muted" style="padding:18px;text-align:center;">No questions answered yet. Care for your NetPet to start learning!</p>`;
        } else {
          area.innerHTML = `<div style="display:flex;flex-direction:column;gap:7px;">
            ${L.history.slice(0, 40).map(h => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:${h.correct ? '#ECFDF5' : '#FFF1F2'};border:1.5px solid ${h.correct ? '#34D399' : '#FDA4AF'};font-size:0.84rem;font-weight:700;">
                <span><strong>${escapeHtml(h.id)}</strong> — ${escapeHtml(h.question.slice(0, 95))}${h.question.length > 95 ? '...' : ''}</span>
                <span class="mini-chip" style="background:${h.correct ? '#10B981' : '#F43F5E'};color:#FFF;">${h.correct ? 'Correct' : 'Missed'}</span>
              </div>
            `).join('')}
          </div>`;
        }
      } else {
        area.innerHTML = `<div class="cards-grid">
          ${ACHIEVEMENTS.map(a => {
            const unl = state.achievements.includes(a.id);
            return `
              <div class="item-card ${unl ? 'equipped' : ''}" style="${unl ? '' : 'opacity:0.6;filter:grayscale(0.75);'}">
                <div style="display:flex;align-items:center;gap:10px;">
                  <img src="${a.badge}" alt="" width="40" height="40">
                  <div>
                    <h4>${a.name}</h4>
                    <p>${a.desc}</p>
                  </div>
                </div>
                <span class="mini-chip">${unl ? 'Unlocked!' : 'Locked'}</span>
              </div>`;
          }).join('')}
        </div>`;
      }

      body.querySelectorAll('.tab-btn').forEach(b => {
        b.onclick = () => { AudioEngine.play('click'); renderDash(b.dataset.tab); };
      });
      body.querySelector('#btn-export-csv').onclick = () => exportLearningReportCsv();
    };

    renderDash(startTab);
  }

  function drawMasteryCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const padL = 36, padB = 42, padT = 18;
    const chartH = H - padB - padT;
    const barW = (W - padL - 20) / CATEGORIES.length;

    // Gridlines
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    [0, 50, 100].forEach(val => {
      const y = padT + chartH - (val / 100) * chartH;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - 10, y); ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`${val}%`, padL - 6, y + 4);
    });

    CATEGORIES.forEach((c, idx) => {
      const pct = getCategoryMastery(state, c.id);
      const x = padL + idx * barW + 10;
      const bw = Math.max(22, barW - 20);
      const bh = Math.max(4, (pct / 100) * chartH);
      const y = padT + chartH - bh;
      ctx.fillStyle = c.color;
      ctx.fillRect(x, y, bw, bh);
      ctx.fillStyle = '#1E1B4B';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${pct}%`, x + bw / 2, y - 5);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(c.short.slice(0, 10), x + bw / 2, H - 14);
    });
  }

  function exportLearningReportCsv() {
    const L = state.learning;
    const acc = L.totalAttempted > 0 ? Math.round((L.totalCorrect / L.totalAttempted) * 100) : 0;
    const csvEsc = v => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [
      ['NetPet Adventure — Student Learning Report'],
      ['Student Name', state.playerName],
      ['Pet Name', state.pet.name],
      ['Evolution Stage', STAGE_NAMES[state.pet.stage]],
      ['Title', getCurrentTitle(state)],
      ['Level', state.level],
      ['Total XP', state.totalXp],
      ['Questions Attempted', L.totalAttempted],
      ['Total Correct', L.totalCorrect],
      ['Overall Accuracy (%)', acc],
      ['Highest Streak', L.bestStreak],
      ['Playing Time', formatPlayTime(state.playTimeSeconds)],
      [],
      ['Topic Category', 'Attempted', 'Correct', 'Mastery (%)']
    ];
    CATEGORIES.forEach(c => {
      const r = L.byCategory[c.id] || { attempted: 0, correct: 0 };
      rows.push([c.name, r.attempted, r.correct, getCategoryMastery(state, c.id)]);
    });
    const csvContent = rows.map(r => r.map(csvEsc).join(',')).join('\r\n');
    downloadTextFile(`NetPet_Learning_Report_${state.playerName.replace(/\W+/g, '_')}.csv`, csvContent, 'text/csv');
    showToast('Learning Report CSV downloaded!', 'success');
  }

  // ==========================================================================
  // 15. LECTURER CONFIGURATION PANEL (LOCAL CONFIG, IMPORT/EXPORT, VALIDATOR)
  // ==========================================================================
  function validateQuestionRecord(obj, indexLabel) {
    const errors = [];
    if (!obj || typeof obj !== 'object') return [`${indexLabel}: Not a valid question object.`];
    if (!obj.question || String(obj.question).trim().length < 5) errors.push(`${indexLabel}: Missing or too-short "question" text.`);
    const validCats = CATEGORIES.map(c => c.id);
    if (!validCats.includes(obj.category)) errors.push(`${indexLabel}: Invalid category "${obj.category}". Use one of: ${validCats.join(', ')}.`);
    if (!['beginner', 'intermediate', 'advanced'].includes(obj.difficulty)) errors.push(`${indexLabel}: Difficulty must be beginner, intermediate, or advanced.`);
    const type = obj.type || 'mcq';
    if (!['mcq', 'tf', 'fill', 'scenario', 'cisco', 'subnet'].includes(type)) errors.push(`${indexLabel}: Unsupported import type "${type}".`);
    if (['mcq', 'tf', 'scenario', 'cisco'].includes(type)) {
      if (!Array.isArray(obj.options) || obj.options.length < 2) errors.push(`${indexLabel}: Must include at least 2 answer options.`);
      else if (!obj.options.includes(obj.answer)) errors.push(`${indexLabel}: "answer" must exactly match one of the options.`);
    } else if (!obj.answer || !String(obj.answer).trim()) {
      errors.push(`${indexLabel}: Missing "answer".`);
    }
    if (!obj.explanation || String(obj.explanation).trim().length < 4) errors.push(`${indexLabel}: Missing "explanation".`);
    return errors;
  }

  function parseCsvRows(text) {
    const rows = [];
    let row = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i], next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { field += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else field += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') { row.push(field.trim()); field = ''; }
        else if (ch === '\n' || ch === '\r') {
          if (ch === '\r' && next === '\n') i++;
          row.push(field.trim());
          if (row.some(x => x !== '')) rows.push(row);
          row = []; field = '';
        } else field += ch;
      }
    }
    if (field.length || row.length) {
      row.push(field.trim());
      if (row.some(x => x !== '')) rows.push(row);
    }
    return rows;
  }

  function openLecturerModal() {
    const body = openModal('Lecturer Configuration Panel', 'Local Classroom Settings, Topic Controls & Question Bank Manager (No Login Required)', true);

    const renderLec = () => {
      const totalBank = getAllQuestionsPool().length;
      body.innerHTML = `
        <div style="background:#FEF3C7;border:2px solid #F59E0B;border-radius:14px;padding:10px 14px;font-size:0.84rem;font-weight:700;color:#78350F;">
          Active Question Bank: <strong>${totalBank}</strong> questions (${QData.BASE_QUESTIONS.length} built-in + ${lecturerConfig.customQuestions.length} custom) + Infinite Dynamic Subnetting Generator.
        </div>

        <h3 style="margin:6px 0 4px;">1. Enabled Networking Topics</h3>
        <div class="toggle-grid">
          ${CATEGORIES.map(c => `
            <label class="toggle-chip">
              <input type="checkbox" class="lec-cat-chk" data-cat="${c.id}" ${lecturerConfig.enabledCategories[c.id] !== false ? 'checked' : ''}>
              <span>${c.name}</span>
            </label>
          `).join('')}
        </div>

        <h3 style="margin:8px 0 4px;">2. Difficulty, Pet Requests &amp; Rewards</h3>
        <div class="form-grid">
          <div class="form-field">
            <label for="lec-diff">Question Difficulty Mode</label>
            <select id="lec-diff">
              <option value="adaptive" ${lecturerConfig.difficultyMode === 'adaptive' ? 'selected' : ''}>Adaptive (Auto-scales)</option>
              <option value="beginner" ${lecturerConfig.difficultyMode === 'beginner' ? 'selected' : ''}>Beginner Only</option>
              <option value="intermediate" ${lecturerConfig.difficultyMode === 'intermediate' ? 'selected' : ''}>Intermediate Only</option>
              <option value="advanced" ${lecturerConfig.difficultyMode === 'advanced' ? 'selected' : ''}>Advanced Only</option>
            </select>
          </div>
          <div class="form-field">
            <label for="lec-reqfreq">Pet Request Frequency</label>
            <select id="lec-reqfreq">
              <option value="relaxed" ${lecturerConfig.requestFrequency === 'relaxed' ? 'selected' : ''}>Relaxed (Slower decay)</option>
              <option value="normal" ${lecturerConfig.requestFrequency === 'normal' ? 'selected' : ''}>Normal (Balanced)</option>
              <option value="frequent" ${lecturerConfig.requestFrequency === 'frequent' ? 'selected' : ''}>Frequent (Active classroom drill)</option>
            </select>
          </div>
          <div class="form-field">
            <label for="lec-xp">XP Multiplier (${lecturerConfig.xpMultiplier}x)</label>
            <input type="range" id="lec-xp" min="0.5" max="3" step="0.25" value="${lecturerConfig.xpMultiplier}">
          </div>
          <div class="form-field">
            <label for="lec-coins">NetCoins Multiplier (${lecturerConfig.coinMultiplier}x)</label>
            <input type="range" id="lec-coins" min="0.5" max="3" step="0.25" value="${lecturerConfig.coinMultiplier}">
          </div>
          <label class="toggle-chip full" style="grid-column:1/-1;">
            <input type="checkbox" id="lec-hints" ${lecturerConfig.hintsEnabled !== false ? 'checked' : ''}>
            <span>Enable Student Hints inside Question Modal</span>
          </label>
        </div>

        <h3 style="margin:8px 0 4px;">3. Add Custom Question</h3>
        <div class="form-grid" style="background:#F8FAFC;padding:12px;border-radius:14px;border:2px solid #E2E8F0;">
          <div class="form-field">
            <label for="cq-cat">Category</label>
            <select id="cq-cat">${CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
          </div>
          <div class="form-field">
            <label for="cq-diff">Difficulty</label>
            <select id="cq-diff"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select>
          </div>
          <div class="form-field full">
            <label for="cq-q">Question Prompt</label>
            <input id="cq-q" type="text" placeholder="e.g. Which port does HTTPS use by default?">
          </div>
          <div class="form-field">
            <label for="cq-a">Correct Answer (Option A)</label>
            <input id="cq-a" type="text" placeholder="e.g. 443">
          </div>
          <div class="form-field">
            <label for="cq-b">Distractor B</label>
            <input id="cq-b" type="text" placeholder="e.g. 80">
          </div>
          <div class="form-field">
            <label for="cq-c">Distractor C</label>
            <input id="cq-c" type="text" placeholder="e.g. 22">
          </div>
          <div class="form-field">
            <label for="cq-d">Distractor D</label>
            <input id="cq-d" type="text" placeholder="e.g. 53">
          </div>
          <div class="form-field full">
            <label for="cq-exp">Explanation</label>
            <input id="cq-exp" type="text" placeholder="Explain why the answer is correct...">
          </div>
          <div class="form-field full">
            <button id="btn-add-cq" class="game-btn btn-emerald btn-sm">Add Custom Question to Bank</button>
          </div>
        </div>

        <h3 style="margin:8px 0 4px;">4. Import / Export Question Bank &amp; Stats Reset</h3>
        <div style="display:flex;flex-wrap:wrap;gap:9px;">
          <label class="game-btn btn-sky btn-sm">
            Import JSON / CSV Questions
            <input type="file" id="lec-import-file" accept=".json,.csv" hidden>
          </label>
          <button id="btn-lec-exp-json" class="game-btn btn-indigo btn-sm">Export Question Bank (JSON)</button>
          <button id="btn-lec-exp-csv" class="game-btn btn-purple btn-sm">Export Question Bank (CSV)</button>
          <button id="btn-lec-reset-stats" class="game-btn btn-rose btn-sm">Reset Learning Stats</button>
        </div>
        <div id="lec-import-status" class="small-muted"></div>`;

      // Bind settings controls
      body.querySelectorAll('.lec-cat-chk').forEach(chk => {
        chk.onchange = () => {
          lecturerConfig.enabledCategories[chk.dataset.cat] = chk.checked;
          if (getEnabledCategoryIds().length === 0) {
            chk.checked = true;
            lecturerConfig.enabledCategories[chk.dataset.cat] = true;
            showToast('At least one networking topic must stay enabled!', 'warn');
          }
          saveLecturerConfig();
        };
      });
      body.querySelector('#lec-diff').onchange = e => { lecturerConfig.difficultyMode = e.target.value; saveLecturerConfig(); };
      body.querySelector('#lec-reqfreq').onchange = e => { lecturerConfig.requestFrequency = e.target.value; saveLecturerConfig(); };
      body.querySelector('#lec-xp').oninput = e => { lecturerConfig.xpMultiplier = Number(e.target.value); saveLecturerConfig(); e.target.previousElementSibling.textContent = `XP Multiplier (${lecturerConfig.xpMultiplier}x)`; };
      body.querySelector('#lec-coins').oninput = e => { lecturerConfig.coinMultiplier = Number(e.target.value); saveLecturerConfig(); e.target.previousElementSibling.textContent = `NetCoins Multiplier (${lecturerConfig.coinMultiplier}x)`; };
      body.querySelector('#lec-hints').onchange = e => { lecturerConfig.hintsEnabled = e.target.checked; saveLecturerConfig(); };

      // Add custom question
      body.querySelector('#btn-add-cq').onclick = () => {
        const qText = body.querySelector('#cq-q').value.trim();
        const optA = body.querySelector('#cq-a').value.trim();
        const optB = body.querySelector('#cq-b').value.trim();
        const optC = body.querySelector('#cq-c').value.trim();
        const optD = body.querySelector('#cq-d').value.trim();
        const exp = body.querySelector('#cq-exp').value.trim();
        const opts = [optA, optB, optC, optD].filter(Boolean);
        const newQ = {
          id: `CUSTOM-${Date.now().toString(36).toUpperCase()}`,
          category: body.querySelector('#cq-cat').value,
          difficulty: body.querySelector('#cq-diff').value,
          type: 'mcq',
          question: qText,
          options: opts,
          answer: optA,
          hint: 'Custom lecturer question.',
          explanation: exp
        };
        const errs = validateQuestionRecord(newQ, 'Custom Question');
        if (errs.length) {
          showToast(errs[0], 'warn');
          return;
        }
        lecturerConfig.customQuestions.push(newQ);
        saveLecturerConfig();
        AudioEngine.play('achievement');
        showToast('Custom question added successfully!', 'success');
        renderLec();
      };

      // Import JSON or CSV with full validation
      body.querySelector('#lec-import-file').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const statusEl = body.querySelector('#lec-import-status');
        const reader = new FileReader();
        reader.onload = () => {
          const text = String(reader.result || '');
          let parsedList = [];
          try {
            if (file.name.toLowerCase().endsWith('.json')) {
              const raw = JSON.parse(text);
              if (!Array.isArray(raw)) throw new Error('JSON file must contain an array of question objects.');
              parsedList = raw;
            } else {
              // CSV format: category,difficulty,type,question,optionA|optionB|optionC|optionD,answer,explanation,hint
              const rows = parseCsvRows(text);
              if (rows.length < 2) throw new Error('CSV must include a header row plus at least one question row.');
              for (let r = 1; r < rows.length; r++) {
                const cols = rows[r];
                const opts = (cols[4] || '').split('|').map(x => x.trim()).filter(Boolean);
                parsedList.push({
                  id: `IMP-${Date.now().toString(36)}-${r}`,
                  category: (cols[0] || '').trim(),
                  difficulty: (cols[1] || 'beginner').trim().toLowerCase(),
                  type: (cols[2] || 'mcq').trim().toLowerCase(),
                  question: cols[3] || '',
                  options: opts.length ? opts : undefined,
                  answer: cols[5] || '',
                  explanation: cols[6] || '',
                  hint: cols[7] || ''
                });
              }
            }
          } catch (err) {
            statusEl.innerHTML = `<span style="color:#E11D48;">Import Error: ${escapeHtml(err.message)}</span>`;
            showToast('Import failed — check file format!', 'warn');
            return;
          }

          const allErrors = [];
          const validItems = [];
          parsedList.forEach((item, i) => {
            const errs = validateQuestionRecord(item, `Row #${i + 1}`);
            if (errs.length) allErrors.push(...errs);
            else {
              item.id = item.id || `IMP-${Date.now().toString(36)}-${i}`;
              validItems.push(item);
            }
          });

          if (allErrors.length) {
            statusEl.innerHTML = `<div style="color:#E11D48;background:#FFF1F2;padding:8px;border-radius:10px;border:1.5px solid #FB7185;">
              <strong>Validation Errors (${allErrors.length}):</strong><br>${allErrors.slice(0, 6).map(escapeHtml).join('<br>')}
              ${validItems.length ? `<br><strong style="color:#047857;">Imported ${validItems.length} valid questions.</strong>` : ''}
            </div>`;
          } else {
            statusEl.innerHTML = `<span style="color:#059669;">Successfully validated &amp; imported ${validItems.length} questions!</span>`;
          }

          if (validItems.length > 0) {
            lecturerConfig.customQuestions.push(...validItems);
            saveLecturerConfig();
            AudioEngine.play('achievement');
            showToast(`Imported ${validItems.length} questions!`, 'success');
          }
        };
        reader.readAsText(file);
      };

      // Export JSON
      body.querySelector('#btn-lec-exp-json').onclick = () => {
        downloadTextFile('NetPet_Question_Bank.json', JSON.stringify(getAllQuestionsPool(), null, 2), 'application/json');
        showToast('Exported question bank as JSON!', 'success');
      };

      // Export CSV
      body.querySelector('#btn-lec-exp-csv').onclick = () => {
        const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const header = ['category', 'difficulty', 'type', 'question', 'options', 'answer', 'explanation', 'hint'];
        const lines = [header.join(',')];
        getAllQuestionsPool().forEach(q => {
          const opts = Array.isArray(q.options) ? q.options.join('|') : (q.items ? q.items.join('|') : '');
          const ans = Array.isArray(q.answer) ? q.answer.join('|') : (q.pairs ? q.pairs.map(p => `${p.left}=${p.right}`).join('|') : q.answer);
          lines.push([q.category, q.difficulty, q.type, q.question, opts, ans, q.explanation, q.hint || ''].map(esc).join(','));
        });
        downloadTextFile('NetPet_Question_Bank.csv', lines.join('\r\n'), 'text/csv');
        showToast('Exported question bank as CSV!', 'success');
      };

      // Reset learning statistics
      body.querySelector('#btn-lec-reset-stats').onclick = () => {
        if (!confirm('Reset all student learning statistics, accuracy, and question history? (Your pet and items will be kept.)')) return;
        const fresh = createNewGameState(state.playerName, state.pet.species, state.pet.name);
        state.learning = fresh.learning;
        saveGame();
        renderAll();
        showToast('Learning statistics reset.', 'success');
      };
    };

    renderLec();
  }

  // ==========================================================================
  // 16. SETTINGS, AUDIO, REDUCED MOTION & SAVE FILE MANAGER
  // ==========================================================================
  function openSettingsModal() {
    const body = openModal('Settings & Save Manager', 'Audio, Accessibility, Day/Night Cycle & Save Files');
    body.innerHTML = `
      <div class="form-grid">
        <label class="toggle-chip">
          <input type="checkbox" id="set-music" ${state.settings.musicEnabled ? 'checked' : ''}>
          <span>Background Music</span>
        </label>
        <label class="toggle-chip">
          <input type="checkbox" id="set-sfx" ${state.settings.sfxEnabled ? 'checked' : ''}>
          <span>Sound Effects (SFX)</span>
        </label>
        <div class="form-field">
          <label for="set-mvol">Music Volume</label>
          <input type="range" id="set-mvol" min="0" max="1" step="0.05" value="${state.settings.musicVol}">
        </div>
        <div class="form-field">
          <label for="set-svol">SFX Volume</label>
          <input type="range" id="set-svol" min="0" max="1" step="0.05" value="${state.settings.sfxVol}">
        </div>
        <label class="toggle-chip full" style="grid-column:1/-1;">
          <input type="checkbox" id="set-motion" ${state.settings.reducedMotion ? 'checked' : ''}>
          <span>Reduced Motion Mode (Accessibility)</span>
        </label>
        <div class="form-field full">
          <label for="set-time">Day &amp; Night Cycle</label>
          <select id="set-time">
            <option value="auto" ${state.timeMode === 'auto' ? 'selected' : ''}>Automatic (Follows Clock)</option>
            <option value="dawn" ${state.timeMode === 'dawn' ? 'selected' : ''}>Dawn</option>
            <option value="day" ${state.timeMode === 'day' ? 'selected' : ''}>Bright Day</option>
            <option value="sunset" ${state.timeMode === 'sunset' ? 'selected' : ''}>Golden Sunset</option>
            <option value="night" ${state.timeMode === 'night' ? 'selected' : ''}>Starry Night</option>
          </select>
        </div>
      </div>

      <h3 style="margin:6px 0 4px;">Save Progress &amp; Game Controls</h3>
      <div style="display:flex;flex-wrap:wrap;gap:9px;">
        <button id="btn-set-tut" class="game-btn btn-sky btn-sm">Replay Tutorial</button>
        <button id="btn-set-export" class="game-btn btn-emerald btn-sm">Export Save File (.json)</button>
        <label class="game-btn btn-indigo btn-sm">
          Import Save File (.json)
          <input type="file" id="set-import-save" accept=".json" hidden>
        </label>
        <button id="btn-set-newgame" class="game-btn btn-gold btn-sm">Start New Game</button>
        <button id="btn-set-reset" class="game-btn btn-rose btn-sm">Reset All Data</button>
      </div>`;

    body.querySelector('#set-music').onchange = e => {
      state.settings.musicEnabled = e.target.checked;
      applyAudioSettings();
      saveGame();
    };
    body.querySelector('#set-sfx').onchange = e => {
      state.settings.sfxEnabled = e.target.checked;
      applyAudioSettings();
      saveGame();
    };
    body.querySelector('#set-mvol').oninput = e => {
      state.settings.musicVol = Number(e.target.value);
      AudioEngine.musicVol = state.settings.musicVol;
      saveGame();
    };
    body.querySelector('#set-svol').oninput = e => {
      state.settings.sfxVol = Number(e.target.value);
      AudioEngine.sfxVol = state.settings.sfxVol;
      saveGame();
    };
    body.querySelector('#set-motion').onchange = e => {
      state.settings.reducedMotion = e.target.checked;
      document.body.classList.toggle('reduced-motion', state.settings.reducedMotion);
      saveGame();
    };
    body.querySelector('#set-time').onchange = e => {
      state.timeMode = e.target.value;
      applyTimeOfDay();
      renderEnvironment();
      saveGame();
    };
    body.querySelector('#btn-set-tut').onclick = () => { closeModal(); startInteractiveTutorial(); };
    body.querySelector('#btn-set-export').onclick = () => {
      saveGame();
      downloadTextFile(`NetPet_Save_${state.playerName.replace(/\W+/g, '_')}.json`, JSON.stringify(state, null, 2), 'application/json');
      showToast('Save file exported!', 'success');
    };
    body.querySelector('#set-import-save').onchange = e => handleImportSaveFile(e.target.files[0]);
    body.querySelector('#btn-set-newgame').onclick = () => {
      if (!confirm('Return to the New Adventure screen to hatch a new NetPet? (Export your save first if you want a backup.)')) return;
      closeModal();
      showIntroScreen(true);
    };
    body.querySelector('#btn-set-reset').onclick = () => {
      if (!confirm('Permanently delete your saved NetPet progress and reset the game?')) return;
      localStorage.removeItem(SAVE_KEY);
      state = null;
      closeModal();
      showIntroScreen(false);
      showToast('Game progress reset.', 'warn');
    };
  }

  function handleImportSaveFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !parsed.pet || !parsed.pet.stats || !parsed.learning) {
          throw new Error('Invalid NetPet save file structure.');
        }
        state = parsed;
        saveGame();
        closeModal();
        enterMainGame(false);
        showToast(`Welcome back, ${state.playerName}! Save imported!`, 'success');
      } catch (err) {
        showToast(`Save import error: ${err.message}`, 'warn');
      }
    };
    reader.readAsText(file);
  }

  // ==========================================================================
  // 17. UI RENDERING ENGINE & STAGE INTERACTIONS
  // ==========================================================================
  function getActiveTimeOfDay() {
    if (state && state.timeMode && state.timeMode !== 'auto') return state.timeMode;
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 8) return 'dawn';
    if (hr >= 8 && hr < 17) return 'day';
    if (hr >= 17 && hr < 20) return 'sunset';
    return 'night';
  }

  function applyTimeOfDay() {
    const tod = getActiveTimeOfDay();
    document.body.classList.remove('time-dawn', 'time-day', 'time-sunset', 'time-night');
    document.body.classList.add(`time-${tod}`);
    const lbl = document.getElementById('hud-time-label');
    if (lbl) lbl.textContent = tod.charAt(0).toUpperCase() + tod.slice(1);
  }

  function applyAudioSettings() {
    if (!state) return;
    AudioEngine.musicEnabled = state.settings.musicEnabled;
    AudioEngine.sfxEnabled = state.settings.sfxEnabled;
    AudioEngine.musicVol = state.settings.musicVol;
    AudioEngine.sfxVol = state.settings.sfxVol;
    if (AudioEngine.musicEnabled) AudioEngine.startBgm();
    else AudioEngine.stopBgm();
    const btn = document.getElementById('btn-quick-audio');
    if (btn) btn.textContent = (AudioEngine.sfxEnabled || AudioEngine.musicEnabled) ? 'Sound On' : 'Muted';
  }

  function renderTopBar() {
    document.getElementById('hud-player-name').textContent = state.playerName;
    document.getElementById('hud-title-badge').textContent = getCurrentTitle(state);
    document.getElementById('hud-pet-name').textContent = state.pet.name;
    document.getElementById('hud-streak-pill').textContent = `Streak: ${state.learning.currentStreak}`;
    document.getElementById('hud-level').textContent = state.level;
    const needed = xpNeededForLevel(state.level);
    const pct = Math.min(100, Math.round((state.xp / needed) * 100));
    document.getElementById('hud-xp-fill').style.width = `${pct}%`;
    document.getElementById('hud-xp-text').textContent = `${state.xp} / ${needed} XP`;
    document.getElementById('hud-coins').textContent = state.coins;

    // Live Learning Capability Indicator Button
    const cap = computeLearningCapability(state);
    const capBtn = document.getElementById('btn-learning-capability');
    const capLbl = document.getElementById('hud-capability-label');
    if (capBtn && capLbl) {
      capBtn.className = `game-btn btn-sm capability-btn tier-${cap.tierKey}`;
      capBtn.title = `Learning Capability: ${cap.tier} (${cap.score}%) — Accuracy ${cap.rawAccuracy}%, ${cap.practicedTopics}/${CATEGORIES.length} topics practiced. Click for full breakdown.`;
      capLbl.textContent = `Skill: ${cap.tier} (${cap.score}%)`;
    }
  }

  function renderLeftPanel() {
    const sp = SPECIES[state.pet.species];
    document.getElementById('hud-stage-badge').textContent = `${STAGE_NAMES[state.pet.stage]} (${sp.forms[state.pet.stage]})`;

    const emo = state.pet.emotion || 'happy';
    const emoEl = document.getElementById('hud-emotion-badge');
    emoEl.textContent = (EMOTIONS[emo] || EMOTIONS.happy).label;
    emoEl.className = `emotion-pill emo-${emo}`;

    const evo = computeEvolutionProgress();
    document.getElementById('hud-evo-pct').textContent = evo.max ? 'MAX' : `${evo.pct}%`;
    document.getElementById('hud-evo-fill').style.width = `${evo.pct}%`;
    document.getElementById('btn-evolve-now').classList.toggle('hidden', !evo.ready);

    // 7 Animated Stat Bars
    const statsHost = document.getElementById('stats-list');
    statsHost.innerHTML = STAT_DEFS.map(d => {
      const val = clamp(state.pet.stats[d.key]);
      const low = val <= 35;
      return `
        <div class="stat-row">
          <div class="stat-row-top">
            <span class="stat-label-wrap"><span class="stat-icon">${UI_ICONS[d.icon]}</span> ${d.label}</span>
            <span class="stat-val ${low ? 'low' : ''}">${val}/100</span>
          </div>
          <div class="stat-track">
            <div class="stat-fill ${low ? 'critical' : ''}" style="width:${val}%;background:${d.color};"></div>
          </div>
        </div>`;
    }).join('');

    // 8 Interactive Environments
    const envGrid = document.getElementById('env-switcher-grid');
    envGrid.innerHTML = ENVIRONMENTS.map(ev => `
      <button type="button" class="env-chip-btn ${state.currentEnv === ev.id ? 'active' : ''}" data-env="${ev.id}">
        ${ev.short}
      </button>
    `).join('');
    envGrid.querySelectorAll('.env-chip-btn').forEach(btn => {
      btn.onclick = () => {
        AudioEngine.play('click');
        state.currentEnv = btn.dataset.env;
        setMobileTab('world');
        renderEnvironment();
        renderLeftPanel();
        saveGame();
      };
    });
  }

  function renderEnvironment() {
    const env = ENVIRONMENTS.find(e => e.id === state.currentEnv) || ENVIRONMENTS[0];
    document.getElementById('stage-env-name').textContent = env.name;
    const bondLvl = Math.max(1, Math.floor(state.pet.stats.affection / 20) + 1);
    document.getElementById('stage-bond-badge').textContent = `Bond Lv. ${bondLvl}`;

    document.getElementById('env-scene-svg').innerHTML = EnvironmentRenderer.render(
      env.id,
      getActiveTimeOfDay(),
      state.inventory.roomDecor,
      state.inventory.theme,
      state.lampOn
    );

    // Interactive Environment Props
    const propsLayer = document.getElementById('env-props-layer');
    propsLayer.innerHTML = env.props.map(p => `
      <button type="button" class="env-prop-btn" data-prop="${p.id}" style="left:${p.x}%;top:${p.y}%;">${p.label}</button>
    `).join('');
    propsLayer.querySelectorAll('.env-prop-btn').forEach(btn => {
      btn.onclick = () => handlePropInteraction(btn.dataset.prop);
    });
  }

  function handlePropInteraction(propId) {
    AudioEngine.play('click');
    if (propId === 'lamp') {
      state.lampOn = !state.lampOn;
      renderEnvironment();
      showToast(state.lampOn ? 'Bedroom lamp switched ON!' : 'Bedroom lamp dimmed for cozy vibes!');
    } else if (propId === 'poster') {
      showToast('OSI Tip: Please Do Not Throw Sausage Pizza Away (L1 -> L7)!', 'success');
    } else if (propId === 'pedestal') {
      const evo = computeEvolutionProgress();
      if (evo.ready) triggerEvolutionCeremony();
      else if (evo.max) showToast(`${state.pet.name} has already achieved Legendary Evolution!`, 'gold');
      else showToast(`Evolution ${evo.pct}%: Need ${evo.req.xp} XP, ${evo.req.correct} correct Qs, ${evo.req.masteryTopics} topics mastered & ${evo.req.affection} Affection!`);
    } else if (propId === 'terminal') {
      openTrainingLabModal();
    } else if (propId === 'duck' || propId === 'bubbles') {
      AudioEngine.play('shower');
      spawnStageParticles('Pop!', '#38BDF8', 4);
      setTemporaryEmotion('happy', 3000, 'Hehe! Popping bubbles is so relaxing!');
    } else if (propId === 'butterfly' || propId === 'flowers' || propId === 'ball') {
      AudioEngine.play('happy');
      state.pet.stats.happiness = clamp(state.pet.stats.happiness + 3);
      spawnStageParticles('Sparkle!', '#FDE047', 4);
      setTemporaryEmotion('curious', 3500, 'Ooh! Look at how colorful our world is!');
      renderLeftPanel();
    } else {
      spawnStageParticles('Nice!', '#A78BFA', 3);
      setTemporaryEmotion('curious', 3000, 'That\'s one of my favorite spots in the NetRealm!');
    }
  }

  function renderPetAndSpeech(overrideSpeech = null) {
    // 3D Pet Canvas updates continuously in real time via Pet3DEngine.renderFrame()
    if (Pet3DEngine.ctx) Pet3DEngine.renderFrame();

    // Clear 2D dirt layer (dirt spots now render directly in 3D on the rotating pet!)
    const dirtLayer = document.getElementById('pet-dirt-layer');
    if (dirtLayer) dirtLayer.innerHTML = '';

    // Speech Bubble
    const bubble = document.getElementById('pet-speech-bubble');
    const txt = document.getElementById('pet-speech-text');
    const cta = document.getElementById('pet-speech-cta');
    if (overrideSpeech) {
      bubble.classList.remove('urgent');
      txt.textContent = overrideSpeech;
      cta.classList.add('hidden');
    } else if (currentRequest) {
      bubble.classList.toggle('urgent', currentRequest.level === 'urgent');
      txt.textContent = currentRequest.msg;
      cta.textContent = currentRequest.cta;
      cta.classList.remove('hidden');
      cta.onclick = () => executeRequestAction(currentRequest.action);
    }
  }

  function renderRightPanel() {
    refreshDailyMissionsIfNeeded();

    // Current Request Card
    const card = document.getElementById('current-request-card');
    const pill = document.getElementById('request-urgency-pill');
    const msg = document.getElementById('request-message');
    const btn = document.getElementById('btn-fulfill-request');
    if (currentRequest) {
      card.classList.toggle('urgent', currentRequest.level === 'urgent');
      pill.className = `urgency-pill ${currentRequest.level}`;
      pill.textContent = currentRequest.level === 'urgent' ? 'Urgent!' : currentRequest.level === 'needed' ? 'Needs Care' : 'Ready';
      msg.textContent = currentRequest.msg;
      btn.textContent = currentRequest.cta;
      btn.onclick = () => executeRequestAction(currentRequest.action);
    }

    // Daily Reward
    const today = new Date().toDateString();
    const claimedToday = state.daily.lastClaimDate === today;
    const rewardCoins = 35 + ((state.daily.dayStreak - 1) % 7) * 10;
    document.getElementById('daily-day-pill').textContent = `Day ${state.daily.dayStreak}`;
    const dailyBtn = document.getElementById('btn-claim-daily');
    dailyBtn.disabled = claimedToday;
    dailyBtn.textContent = claimedToday ? 'Claimed Today!' : `Claim Daily Gift (+${rewardCoins} Coins)`;

    // Daily Missions
    const completedMissions = state.daily.missions.filter(m => m.claimed).length;
    document.getElementById('missions-count-pill').textContent = `${completedMissions}/${state.daily.missions.length}`;
    document.getElementById('daily-missions-list').innerHTML = state.daily.missions.map(m => {
      const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
      return `
        <div class="mission-item ${m.claimed ? 'completed' : ''}">
          <div class="mission-top">
            <span>${m.label}</span>
            <span>${m.progress}/${m.target}</span>
          </div>
          <div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>
        </div>`;
    }).join('');

    // Recent Achievements
    document.getElementById('ach-count-pill').textContent = `${state.achievements.length}/${ACHIEVEMENTS.length}`;
    const previewAchs = [...ACHIEVEMENTS].sort((a, b) => Number(state.achievements.includes(b.id)) - Number(state.achievements.includes(a.id))).slice(0, 4);
    document.getElementById('recent-achievements-list').innerHTML = previewAchs.map(a => {
      const unl = state.achievements.includes(a.id);
      return `<div class="ach-mini-chip ${unl ? 'unlocked' : 'locked'}">
        <img src="${a.badge}" alt="" width="22" height="22">
        <span>${a.name}</span>
      </div>`;
    }).join('');

    // Bottom dock urgent badges
    const st = state.pet.stats;
    document.getElementById('alert-feed').classList.toggle('hidden', st.hunger > 40);
    document.getElementById('alert-shower').classList.toggle('hidden', st.hygiene > 40);
    document.getElementById('alert-walk').classList.toggle('hidden', st.fitness > 40);
    document.getElementById('alert-play').classList.toggle('hidden', st.happiness > 40);
    document.getElementById('alert-sleep').classList.toggle('hidden', st.energy > 35);
    document.getElementById('alert-heal').classList.toggle('hidden', st.health > 50);
  }

  function executeRequestAction(action) {
    if (action === 'evolve') triggerEvolutionCeremony();
    else if (action === 'training') openTrainingLabModal();
    else if (action === 'shop') openShopModal();
    else if (action === 'adventure') openAdventureModal();
    else startCareActivity(action);
  }

  function renderAll() {
    if (!state) return;
    evaluatePetRequestAndEmotion();
    applyTimeOfDay();
    renderTopBar();
    renderLeftPanel();
    renderEnvironment();
    renderPetAndSpeech();
    renderRightPanel();
  }

  // ==========================================================================
  // 18. MODAL HELPERS, PARTICLES, TOASTS & INTERACTIVE TUTORIAL
  // ==========================================================================
  function openModal(title, subtitle = '', wide = false) {
    const backdrop = document.getElementById('modal-backdrop');
    const box = document.getElementById('modal-box');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-subtitle').textContent = subtitle;
    box.classList.toggle('wide', wide);
    const body = document.getElementById('modal-body');
    body.innerHTML = '';
    backdrop.classList.remove('hidden');
    return body;
  }

  function closeModal() {
    if (activeMiniGameCleanup) {
      activeMiniGameCleanup();
      activeMiniGameCleanup = null;
    }
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  function showToast(msg, variant = '') {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = `toast-item ${variant}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s';
      setTimeout(() => el.remove(), 320);
    }, 3400);
  }

  function spawnStageParticles(text, color = '#FDE047', count = 4) {
    const host = document.getElementById('stage-particles');
    if (!host) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'floating-particle';
      p.textContent = text;
      p.style.color = color;
      p.style.left = `${34 + Math.random() * 32}%`;
      p.style.top = `${42 + Math.random() * 24}%`;
      p.style.textShadow = '0 2px 6px rgba(15,23,42,0.55)';
      p.style.animationDelay = `${i * 0.08}s`;
      host.appendChild(p);
      setTimeout(() => p.remove(), 1700);
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function downloadTextFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function startInteractiveTutorial() {
    const steps = [
      { title: 'Meet Your New NetPet!', text: `Welcome, ${state.playerName}! Click or tap ${state.pet.name} in the centre stage anytime to cuddle and boost Affection.` },
      { title: 'Watch the 7 Pet Stats', text: 'On the left panel, keep an eye on Hunger, Hygiene, Happiness, Energy, Health, Affection, and Fitness — plus switch between all 8 interactive environments!' },
      { title: 'Learn Networking to Care!', text: 'Every care action (Feed, Shower, Walk, Play, Sleep, Heal) unlocks when you correctly answer a Computer Networking question — earning XP, NetCoins, and streak bonuses!' },
      { title: 'Dynamic Subnetting & Hints', text: 'Got a tricky IPv4 subnetting question? Open the built-in Subnet Scratchpad & Hint button right inside the question window to work step-by-step!' },
      { title: 'Evolve, Shop & Adventure!', text: 'Customize your pet and bedroom in the Virtual Shop, clear all 7 Adventure Mode regions & bosses, and evolve your pet all the way to its Legendary form!' },
      { title: 'Track Mastery & Export Reports', text: 'Open the Learning Dashboard anytime to inspect your topic mastery chart, review missed answers, or export a CSV Learning Report. Have fun!' }
    ];
    let idx = 0;
    const ov = document.getElementById('tutorial-overlay');
    const renderStep = () => {
      document.getElementById('tut-step-badge').textContent = `Tutorial ${idx + 1} / ${steps.length}`;
      document.getElementById('tut-title').textContent = steps[idx].title;
      document.getElementById('tut-text').textContent = steps[idx].text;
      document.getElementById('btn-tut-next').textContent = idx === steps.length - 1 ? 'Start Playing!' : 'Next Tip';
    };
    ov.classList.remove('hidden');
    renderStep();

    document.getElementById('btn-tut-next').onclick = () => {
      AudioEngine.play('click');
      idx++;
      if (idx >= steps.length) {
        ov.classList.add('hidden');
        state.tutorialDone = true;
        saveGame();
      } else {
        renderStep();
      }
    };
    document.getElementById('btn-tut-skip').onclick = () => {
      ov.classList.add('hidden');
      state.tutorialDone = true;
      saveGame();
    };
  }

  // ==========================================================================
  // 19. INTRO SEQUENCE, EGG HATCHING & REALTIME GAME LOOP
  // ==========================================================================
  let introSelectedSpecies = null;
  let introPlayerName = 'Trainer';

  function showIntroStep(stepId) {
    document.querySelectorAll('.intro-step').forEach(s => s.classList.remove('active'));
    document.getElementById(stepId).classList.add('active');
  }

  function showIntroScreen(allowContinue = true) {
    document.getElementById('game-app').classList.add('hidden');
    document.getElementById('intro-screen').classList.remove('hidden');
    showIntroStep('intro-step-welcome');

    const saved = loadSavedGame();
    const contBtn = document.getElementById('btn-continue-game');
    const preview = document.getElementById('intro-save-preview');
    if (allowContinue && saved) {
      contBtn.classList.remove('hidden');
      preview.classList.remove('hidden');
      preview.textContent = `Saved Adventure Found: ${saved.playerName} & ${saved.pet.name} (${STAGE_NAMES[saved.pet.stage]}, Lv. ${saved.level})`;
    } else {
      contBtn.classList.add('hidden');
      preview.classList.add('hidden');
    }
  }

  function runEggHatchSequence(speciesId) {
    showIntroStep('intro-step-hatch');
    const sp = SPECIES[speciesId];
    const eggWrap = document.getElementById('hatch-egg-wrap');
    const revealWrap = document.getElementById('hatch-reveal-wrap');
    const title = document.getElementById('hatch-status-title');
    const hint = document.getElementById('hatch-hint-text');

    revealWrap.classList.add('hidden');
    eggWrap.classList.remove('hidden', 'hatch-flash', 'hatch-shaking');
    eggWrap.innerHTML = `<img src="${sp.eggImg}" alt="${sp.name} Egg">`;
    title.textContent = 'The elemental egg is glowing warmly...';
    hint.textContent = 'Tap the egg to help it hatch — or watch the magic unfold!';

    let hatched = false;
    const finishHatch = () => {
      if (hatched) return;
      hatched = true;
      AudioEngine.play('eggCrack');
      eggWrap.classList.add('hatch-shaking');
      title.textContent = 'Crack! Crack! Elemental light is bursting out!';
      setTimeout(() => {
        eggWrap.classList.add('hatch-flash');
        AudioEngine.play('evolution');
      }, 900);
      setTimeout(() => {
        eggWrap.classList.add('hidden');
        revealWrap.classList.remove('hidden');
        revealWrap.innerHTML = PetRenderer.renderSvg(speciesId, 1, 'excited', {});
        title.textContent = `It's a baby ${sp.name}!`;
        hint.textContent = 'Preparing your new partner...';
      }, 1550);
      setTimeout(() => {
        document.getElementById('petname-title').textContent = `Meet Your Baby ${sp.name}!`;
        document.getElementById('petname-preview').innerHTML = PetRenderer.renderSvg(speciesId, 1, 'happy', {});
        document.getElementById('petname-speech').textContent = sp.introLine;
        const nameInput = document.getElementById('input-pet-name');
        nameInput.value = sp.name;
        showIntroStep('intro-step-petname');
      }, 2800);
    };

    eggWrap.onclick = finishHatch;
    setTimeout(finishHatch, 1600);
  }

  function enterMainGame(isContinue = false) {
    document.getElementById('intro-screen').classList.add('hidden');
    document.getElementById('game-app').classList.remove('hidden');

    if (isContinue) {
      const awayMins = applyOfflineDecay(state);
      if (awayMins && awayMins >= 3) {
        setTemporaryEmotion('lonely', 6000, `Welcome back, ${state.playerName}! I missed you while you were away for ${awayMins} min!`);
      }
    }

    document.body.classList.toggle('reduced-motion', !!state.settings.reducedMotion);
    applyAudioSettings();
    renderAll();
    saveGame();

    if (!state.tutorialDone) {
      setTimeout(() => startInteractiveTutorial(), 450);
    }

    if (activeTimerLoop) clearInterval(activeTimerLoop);
    let tickCount = 0;
    activeTimerLoop = setInterval(() => {
      if (!state) return;
      state.playTimeSeconds++;
      tickCount++;

      // Gradual stat changes every 18s (scaled by Lecturer requestFrequency)
      const intervalSec = lecturerConfig.requestFrequency === 'frequent' ? 12 : lecturerConfig.requestFrequency === 'relaxed' ? 30 : 18;
      if (tickCount % intervalSec === 0) {
        const st = state.pet.stats;
        st.hunger = clamp(st.hunger - 2, 5, 100);
        st.hygiene = clamp(st.hygiene - 1.5, 8, 100);
        st.happiness = clamp(st.happiness - 1.5, 10, 100);
        st.energy = clamp(st.energy - 1.2, 8, 100);
        st.fitness = clamp(st.fitness - 1, 10, 100);
        if (st.hunger < 22 || st.hygiene < 22) {
          st.health = clamp(st.health - 2, 15, 100); // Pet NEVER dies!
        } else if (st.hunger > 65 && st.hygiene > 65 && st.energy > 50) {
          st.health = clamp(st.health + 1, 15, 100);
        }
        evaluatePetRequestAndEmotion();
        renderLeftPanel();
        renderPetAndSpeech();
        renderRightPanel();
        saveGame();
      }
    }, 1000);
  }

  // ==========================================================================
  // 20. EVENT BINDINGS & INITIAL BOOT
  // ==========================================================================
  function setMobileTab(tabName) {
    const grid = document.getElementById('main-grid');
    if (!grid) return;
    grid.classList.remove('mob-show-world', 'mob-show-stats', 'mob-show-quests');
    grid.classList.add(`mob-show-${tabName}`);
    document.querySelectorAll('.mobile-tab-btn').forEach(b => {
      const active = b.dataset.mobTab === tabName;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }

  function initDockIcons() {
    document.querySelectorAll('.dock-icon[data-icon]').forEach(el => {
      const k = el.dataset.icon;
      if (UI_ICONS[k]) el.innerHTML = UI_ICONS[k];
    });
  }

  function bindGlobalEvents() {
    // Intro Navigation
    document.getElementById('btn-continue-game').onclick = () => {
      AudioEngine.ensureCtx();
      AudioEngine.play('happy');
      const saved = loadSavedGame();
      if (saved) {
        state = saved;
        enterMainGame(true);
      }
    };
    document.getElementById('btn-start-new').onclick = () => {
      AudioEngine.ensureCtx();
      AudioEngine.play('click');
      showIntroStep('intro-step-name');
      setTimeout(() => document.getElementById('input-player-name').focus(), 80);
    };
    document.getElementById('intro-import-save').onchange = e => handleImportSaveFile(e.target.files[0]);

    document.getElementById('btn-name-back').onclick = () => showIntroStep('intro-step-welcome');
    document.getElementById('btn-name-next').onclick = () => {
      AudioEngine.play('click');
      introPlayerName = document.getElementById('input-player-name').value.trim() || 'Trainer';
      showIntroStep('intro-step-egg');
    };
    document.getElementById('input-player-name').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('btn-name-next').click();
    });

    document.querySelectorAll('.egg-choice-card').forEach(card => {
      card.onclick = () => {
        AudioEngine.play('click');
        document.querySelectorAll('.egg-choice-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        introSelectedSpecies = card.dataset.species;
        document.getElementById('btn-hatch-egg').disabled = false;
      };
    });
    document.getElementById('btn-egg-back').onclick = () => showIntroStep('intro-step-name');
    document.getElementById('btn-hatch-egg').onclick = () => {
      if (!introSelectedSpecies) return;
      AudioEngine.play('click');
      runEggHatchSequence(introSelectedSpecies);
    };

    document.getElementById('btn-begin-adventure').onclick = () => {
      AudioEngine.play('happy');
      const petName = document.getElementById('input-pet-name').value.trim() || SPECIES[introSelectedSpecies || 'voltix'].name;
      state = createNewGameState(introPlayerName, introSelectedSpecies || 'voltix', petName);
      saveGame();
      enterMainGame(false);
    };
    document.getElementById('input-pet-name').addEventListener('keydown', e => {
      if (e.key === 'Enter') document.getElementById('btn-begin-adventure').click();
    });

    // 3D Interactive Pet: Drag to rotate 360° manually, short tap/click to cuddle!
    const cuddlePet = () => {
      if (!state) return;
      AudioEngine.ensureCtx();
      AudioEngine.play('happy');
      state.pet.stats.affection = clamp(state.pet.stats.affection + 3);
      state.pet.stats.happiness = clamp(state.pet.stats.happiness + 2);
      spawnStageParticles('Love!', '#EC4899', 4);
      const lines = EMOTIONS.affectionate.lines;
      setTemporaryEmotion('affectionate', 3400, lines[Math.floor(Math.random() * lines.length)]);
      checkAchievements();
      saveGame();
    };
    Pet3DEngine.init(cuddlePet);

    // Top bar controls
    document.getElementById('btn-cycle-time').onclick = () => {
      AudioEngine.play('click');
      const order = ['day', 'sunset', 'night', 'dawn'];
      const cur = getActiveTimeOfDay();
      state.timeMode = order[(order.indexOf(cur) + 1) % order.length];
      applyTimeOfDay();
      renderEnvironment();
      saveGame();
    };
    document.getElementById('btn-quick-audio').onclick = () => {
      AudioEngine.ensureCtx();
      const anyOn = state.settings.musicEnabled || state.settings.sfxEnabled;
      state.settings.musicEnabled = !anyOn;
      state.settings.sfxEnabled = !anyOn;
      applyAudioSettings();
      saveGame();
    };
    document.getElementById('btn-learning-capability').onclick = () => { AudioEngine.play('click'); openLearningCapabilityModal(); };
    document.getElementById('btn-open-dashboard').onclick = () => { AudioEngine.play('click'); openDashboardModal(); };
    document.getElementById('btn-open-lecturer').onclick = () => { AudioEngine.play('click'); openLecturerModal(); };
    document.getElementById('btn-open-settings').onclick = () => { AudioEngine.play('click'); openSettingsModal(); };

    // Evolution Chamber button & Overlay Continue
    document.getElementById('btn-evolve-now').onclick = () => triggerEvolutionCeremony();
    document.getElementById('btn-evo-continue').onclick = () => {
      document.getElementById('evolution-overlay').classList.add('hidden');
      setTemporaryEmotion('proud', 5000, 'Look at my brand-new evolution form! Thank you, Trainer!');
    };

    // Daily Gift claim
    document.getElementById('btn-claim-daily').onclick = () => {
      const today = new Date().toDateString();
      if (state.daily.lastClaimDate === today) return;
      const coins = 35 + ((state.daily.dayStreak - 1) % 7) * 10;
      state.daily.lastClaimDate = today;
      state.daily.dayStreak++;
      state.coins += coins;
      grantXp(30, false);
      AudioEngine.play('achievement');
      showToast(`Daily Reward Claimed! +${coins} NetCoins & +30 XP!`, 'gold');
      saveGame();
      renderAll();
    };

    // Mobile section tabs (<= 780px)
    document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
      btn.onclick = () => {
        AudioEngine.play('click');
        setMobileTab(btn.dataset.mobTab);
      };
    });

    // Bottom Navigation Dock
    document.querySelectorAll('.dock-btn').forEach(btn => {
      btn.onclick = () => {
        AudioEngine.ensureCtx();
        const act = btn.dataset.action;
        if (act === 'shop') { AudioEngine.play('click'); openShopModal(); }
        else if (act === 'adventure') { AudioEngine.play('click'); openAdventureModal(); }
        else if (act === 'training') { AudioEngine.play('click'); openTrainingLabModal(); }
        else startCareActivity(act);
      };
    });

    // Modal closing
    document.getElementById('modal-close-btn').onclick = closeModal;
    document.getElementById('modal-backdrop').onclick = e => {
      if (e.target.id === 'modal-backdrop') closeModal();
    };
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !document.getElementById('modal-backdrop').classList.contains('hidden')) {
        closeModal();
      }
    });
  }

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    initDockIcons();
    bindGlobalEvents();
    showIntroScreen(true);
  });
})();
