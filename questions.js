/* ============================================================================
 * NetPet Adventure - Networking Question Bank & Dynamic Subnetting Engine
 * Over 220 unique, technically verified computer networking questions across
 * 10 categories, multiple interactive formats, and an infinite dynamic IPv4
 * subnetting generator with step-by-step explanations.
 * ============================================================================ */

(function (global) {
  'use strict';

  const NETWORK_CATEGORIES = [
    { id: 'fundamentals', name: 'Networking Fundamentals', short: 'Fundamentals', color: '#38BDF8', icon: 'globe' },
    { id: 'osi', name: 'OSI Model', short: 'OSI Model', color: '#818CF8', icon: 'layers' },
    { id: 'tcpip', name: 'TCP/IP Model', short: 'TCP/IP', color: '#A78BFA', icon: 'exchange' },
    { id: 'ipv4', name: 'IPv4 Addressing & Subnetting', short: 'IPv4 & Subnet', color: '#34D399', icon: 'grid' },
    { id: 'ipv6', name: 'IPv6', short: 'IPv6', color: '#2DD4BF', icon: 'hexagon' },
    { id: 'acl', name: 'Access Control Lists (ACL)', short: 'ACLs', color: '#FB7185', icon: 'shield-list' },
    { id: 'servers', name: 'Network Servers & Services', short: 'Servers', color: '#FBBF24', icon: 'server' },
    { id: 'switching', name: 'Switching & Routing', short: 'Switch & Route', color: '#F97316', icon: 'route' },
    { id: 'security', name: 'Network Security', short: 'Security', color: '#F43F5E', icon: 'lock' },
    { id: 'troubleshooting', name: 'Network Troubleshooting', short: 'Troubleshoot', color: '#C084FC', icon: 'wrench' }
  ];

  // ==========================================================================
  // Dynamic IPv4 Subnetting Question Generator
  // ==========================================================================
  const SubnettingGenerator = {
    ipToInt(ip) {
      const parts = ip.split('.').map(Number);
      return (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
    },

    intToIp(num) {
      return [
        (num >>> 24) & 255,
        (num >>> 16) & 255,
        (num >>> 8) & 255,
        num & 255
      ].join('.');
    },

    cidrToMaskInt(cidr) {
      if (cidr === 0) return 0;
      return ((0xFFFFFFFF << (32 - cidr)) >>> 0);
    },

    cidrToMask(cidr) {
      return this.intToIp(this.cidrToMaskInt(cidr));
    },

    cidrToWildcard(cidr) {
      const maskInt = this.cidrToMaskInt(cidr);
      return this.intToIp((~maskInt) >>> 0);
    },

    toBinaryOctets(ip) {
      return ip.split('.').map(o => Number(o).toString(2).padStart(8, '0')).join('.');
    },

    calculate(ip, cidr) {
      const ipInt = this.ipToInt(ip);
      const maskInt = this.cidrToMaskInt(cidr);
      const wildcardInt = (~maskInt) >>> 0;
      const networkInt = (ipInt & maskInt) >>> 0;
      const broadcastInt = (networkInt | wildcardInt) >>> 0;
      const hostBits = 32 - cidr;
      const totalAddresses = Math.pow(2, hostBits);

      let usableHosts, firstHost, lastHost, specialNote = '';
      if (cidr === 32) {
        usableHosts = 1;
        firstHost = this.intToIp(networkInt);
        lastHost = this.intToIp(networkInt);
        specialNote = '/32 is a single-host route (RFC host prefix) representing exactly 1 IP address.';
      } else if (cidr === 31) {
        usableHosts = 2;
        firstHost = this.intToIp(networkInt);
        lastHost = this.intToIp(broadcastInt);
        specialNote = '/31 is a point-to-point link prefix (RFC 3021) where both addresses are usable hosts with no separate network or broadcast address.';
      } else {
        usableHosts = totalAddresses - 2;
        firstHost = this.intToIp((networkInt + 1) >>> 0);
        lastHost = this.intToIp((broadcastInt - 1) >>> 0);
      }

      return {
        ip,
        cidr,
        mask: this.intToIp(maskInt),
        wildcard: this.intToIp(wildcardInt),
        network: this.intToIp(networkInt),
        broadcast: this.intToIp(broadcastInt),
        firstHost,
        lastHost,
        hostBits,
        totalAddresses,
        usableHosts,
        specialNote
      };
    },

    randomInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    randomIpForCidr(cidr) {
      const pools = [
        () => [192, 168, this.randomInt(1, 250), this.randomInt(1, 254)],
        () => [10, this.randomInt(0, 250), this.randomInt(0, 250), this.randomInt(1, 254)],
        () => [172, this.randomInt(16, 31), this.randomInt(0, 250), this.randomInt(1, 254)],
        () => [203, 0, 113, this.randomInt(1, 254)],
        () => [198, 51, 100, this.randomInt(1, 254)]
      ];
      const pick = cidr >= 24 ? pools[this.randomInt(0, pools.length - 1)]() : pools[this.randomInt(1, 2)]();
      // Avoid picking exact network or broadcast for conventional host questions so student must calculate
      const ipStr = pick.join('.');
      const info = this.calculate(ipStr, cidr);
      if (cidr <= 30 && (ipStr === info.network || ipStr === info.broadcast)) {
        return info.firstHost;
      }
      return ipStr;
    },

    buildStepByStep(info, taskType) {
      const maskOctets = info.mask.split('.').map(Number);
      let interestingIdx = maskOctets.findIndex(o => o !== 255);
      if (interestingIdx === -1) interestingIdx = 3;
      const maskVal = maskOctets[interestingIdx];
      const blockSize = 256 - maskVal;
      const ipOctets = info.ip.split('.').map(Number);
      const interestingIpOctet = ipOctets[interestingIdx];
      const multiple = Math.floor(interestingIpOctet / blockSize) * blockSize;

      const lines = [
        `Given: ${info.ip}/${info.cidr}`,
        `1. Subnet Mask: /${info.cidr} has ${info.cidr} network bits and ${info.hostBits} host bits -> ${info.mask}`,
        `2. Wildcard Mask: 255.255.255.255 - ${info.mask} = ${info.wildcard}`
      ];

      if (info.cidr === 31 || info.cidr === 32) {
        lines.push(`3. Special Prefix Rule: ${info.specialNote}`);
        if (info.cidr === 31) {
          lines.push(`4. Usable Point-to-Point Addresses: ${info.firstHost} and ${info.lastHost} (2 usable hosts).`);
        } else {
          lines.push(`4. Host Route Address: ${info.network} (1 single host address).`);
        }
        return lines.join('\n');
      }

      lines.push(`3. Block Size: Octet #${interestingIdx + 1} has mask value ${maskVal}, so block size = 256 - ${maskVal} = ${blockSize}.`);
      lines.push(`4. Network Address: Largest multiple of ${blockSize} <= ${interestingIpOctet} is ${multiple} -> ${info.network}`);
      lines.push(`5. Broadcast Address: Next subnet starts at ${multiple + blockSize} in octet #${interestingIdx + 1}, subtract 1 -> ${info.broadcast}`);
      lines.push(`6. Usable Host Range: ${info.firstHost} to ${info.lastHost}`);
      lines.push(`7. Usable Hosts: 2^${info.hostBits} - 2 = ${info.totalAddresses} - 2 = ${info.usableHosts}`);

      if (taskType === 'mask') lines.push(`Answer: ${info.mask}`);
      if (taskType === 'wildcard') lines.push(`Answer: ${info.wildcard}`);
      if (taskType === 'network') lines.push(`Answer: ${info.network}`);
      if (taskType === 'broadcast') lines.push(`Answer: ${info.broadcast}`);
      if (taskType === 'firstHost') lines.push(`Answer: ${info.firstHost}`);
      if (taskType === 'lastHost') lines.push(`Answer: ${info.lastHost}`);
      if (taskType === 'usableHosts') lines.push(`Answer: ${info.usableHosts}`);
      return lines.join('\n');
    },

    generate(difficulty = 'intermediate') {
      let cidrPool, tasks;
      if (difficulty === 'beginner') {
        cidrPool = [24, 25, 26, 27, 28, 29, 30, 16, 8];
        tasks = ['network', 'broadcast', 'mask', 'usableHosts', 'firstHost', 'lastHost'];
      } else if (difficulty === 'intermediate') {
        cidrPool = [19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30];
        tasks = ['network', 'broadcast', 'firstHost', 'lastHost', 'mask', 'wildcard', 'usableHosts'];
      } else {
        // Advanced includes classless mid-octet prefixes plus occasional /31 and /32
        cidrPool = [17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32];
        tasks = ['network', 'broadcast', 'firstHost', 'lastHost', 'wildcard', 'usableHosts', 'mask'];
      }

      const cidr = cidrPool[this.randomInt(0, cidrPool.length - 1)];
      let task = tasks[this.randomInt(0, tasks.length - 1)];
      // Handle /31 and /32 cleanly with dedicated accurate prompts
      if (cidr === 31 && (task === 'network' || task === 'broadcast')) {
        task = 'usableHosts';
      }
      if (cidr === 32 && (task === 'broadcast' || task === 'firstHost' || task === 'lastHost')) {
        task = 'usableHosts';
      }

      const ip = this.randomIpForCidr(cidr);
      const info = this.calculate(ip, cidr);
      const id = `DYN-SUB-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`;

      const prompts = {
        network: `Given the IPv4 host address ${ip}/${cidr}, calculate its Network Address.`,
        broadcast: `Given the IPv4 host address ${ip}/${cidr}, calculate its Broadcast Address.`,
        firstHost: `Given the IPv4 address ${ip}/${cidr}, what is the First Usable Host Address in this subnet?`,
        lastHost: `Given the IPv4 address ${ip}/${cidr}, what is the Last Usable Host Address in this subnet?`,
        mask: `Convert the CIDR prefix /${cidr} (used on ${ip}/${cidr}) into a dotted-decimal Subnet Mask.`,
        wildcard: `Calculate the Wildcard Mask (inverse mask) corresponding to ${ip}/${cidr}.`,
        usableHosts: cidr === 31
          ? `According to RFC 3021 for point-to-point links, how many usable host addresses are available in ${ip}/31?`
          : cidr === 32
            ? `How many host addresses does the host route ${ip}/32 represent?`
            : `How many usable host addresses are available in the subnet ${ip}/${cidr}?`
      };

      const answers = {
        network: info.network,
        broadcast: info.broadcast,
        firstHost: info.firstHost,
        lastHost: info.lastHost,
        mask: info.mask,
        wildcard: info.wildcard,
        usableHosts: String(info.usableHosts)
      };

      const hints = {
        network: `Find the subnet mask for /${cidr} (${info.mask}), compute the block size (256 - interesting octet), and round down to the nearest multiple.`,
        broadcast: `The broadcast address is 1 address before the next subnet starts. Subnet mask is ${info.mask}.`,
        firstHost: `First usable host is always Network Address + 1 (for /8 through /30).`,
        lastHost: `Last usable host is always Broadcast Address - 1 (for /8 through /30).`,
        mask: `Count ${cidr} consecutive 1-bits from left to right across four 8-bit octets.`,
        wildcard: `Subtract each octet of the subnet mask (${info.mask}) from 255.`,
        usableHosts: cidr >= 31 ? info.specialNote : `Use the formula 2^(32 - ${cidr}) - 2.`
      };

      const useMcq = difficulty === 'beginner' && Math.random() < 0.55;
      const correctVal = answers[task];
      let options = null;

      if (useMcq) {
        const set = new Set([correctVal]);
        if (task === 'usableHosts') {
          const candidates = [
            String(info.totalAddresses),
            String(Math.max(1, info.usableHosts * 2 + 2)),
            String(Math.max(1, Math.floor(info.usableHosts / 2))),
            String(info.usableHosts + 2),
            String(Math.max(2, info.usableHosts - 2))
          ];
          for (const c of candidates) {
            if (set.size < 4) set.add(c);
          }
        } else if (task === 'mask' || task === 'wildcard') {
          const altCidrs = [cidr - 1, cidr + 1, cidr - 2, cidr + 2].filter(c => c >= 8 && c <= 30);
          for (const ac of altCidrs) {
            if (set.size < 4) set.add(task === 'mask' ? this.cidrToMask(ac) : this.cidrToWildcard(ac));
          }
        } else {
          const baseInt = this.ipToInt(correctVal);
          const offsets = [1, -1, 2, 4, -2, 8];
          for (const off of offsets) {
            if (set.size < 4) {
              const cand = this.intToIp((baseInt + off) >>> 0);
              set.add(cand);
            }
          }
        }
        options = Array.from(set).slice(0, 4);
      }

      return {
        id,
        category: 'ipv4',
        difficulty,
        type: 'subnet',
        subMode: useMcq ? 'mcq' : 'fill',
        question: prompts[task],
        options,
        answer: correctVal,
        placeholder: task === 'usableHosts' ? 'e.g. 62' : 'e.g. 192.168.1.0',
        hint: hints[task],
        explanation: this.buildStepByStep(info, task),
        isDynamic: true,
        subnetInfo: info
      };
    }
  };

  // ==========================================================================
  // Curated Networking Question Bank (220 Unique Questions across 10 Topics)
  // ==========================================================================
  const BASE_QUESTIONS = [
    // ========================================================================
    // 1. NETWORKING FUNDAMENTALS (22 Questions)
    // ========================================================================
    {
      id: 'NET-001', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'Which network type connects devices within a limited geographical area such as a single office building or campus?',
      options: ['LAN (Local Area Network)', 'WAN (Wide Area Network)', 'PAN (Personal Area Network)', 'SAN (Storage Area Network)'],
      answer: 'LAN (Local Area Network)',
      hint: 'Think of the word "Local" for a single site or building.',
      explanation: 'A Local Area Network (LAN) interconnects computers and network devices within a small geographical area like a home, school, or office building with high data transfer rates.'
    },
    {
      id: 'NET-002', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'Bluetooth connecting wireless headphones to a smartphone is a classic example of which network type?',
      options: ['PAN (Personal Area Network)', 'WAN (Wide Area Network)', 'MAN (Metropolitan Area Network)', 'VLAN (Virtual LAN)'],
      answer: 'PAN (Personal Area Network)',
      hint: 'This network operates within a few metres around one person.',
      explanation: 'A Personal Area Network (PAN) connects personal devices like phones, smartwatches, and headphones over very short distances, typically using Bluetooth or NFC.'
    },
    {
      id: 'NET-003', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'Which network device uses MAC addresses to intelligently forward frames only out of the destination port?',
      options: ['Switch', 'Hub', 'Repeater', 'Patch Panel'],
      answer: 'Switch',
      hint: 'Unlike a hub, this Layer 2 device maintains a CAM/MAC address table.',
      explanation: 'A network switch operates at Layer 2 (Data Link) and learns source MAC addresses to build a MAC address table, forwarding unicast frames directly to the intended port.'
    },
    {
      id: 'NET-004', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'What is the primary role of a router in a computer network?',
      options: ['Forward packets between different IP networks', 'Amplify raw electrical signals on a single cable', 'Broadcast frames to every port on a LAN', 'Assign physical MAC addresses to network cards'],
      answer: 'Forward packets between different IP networks',
      hint: 'Routers examine logical IP addresses at Layer 3.',
      explanation: 'A router operates at Layer 3 (Network Layer) and uses its routing table and destination IP addresses to determine the best path between distinct networks.'
    },
    {
      id: 'NET-005', category: 'fundamentals', difficulty: 'beginner', type: 'tf',
      question: 'True or False: A legacy Ethernet hub repeats every incoming signal out of all other ports, placing all connected hosts in a single collision domain.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Hubs are Layer 1 multiport repeaters with no frame filtering.',
      explanation: 'True. Hubs operate at the Physical Layer (Layer 1) and blindly flood electrical signals to all ports except the ingress port, sharing one collision domain and bandwidth.'
    },
    {
      id: 'NET-006', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'How many bits long is a standard Ethernet MAC address?',
      options: ['48 bits', '32 bits', '64 bits', '128 bits'],
      answer: '48 bits',
      hint: 'It is written as 12 hexadecimal digits (6 bytes).',
      explanation: 'An Ethernet MAC address is 48 bits (6 bytes) long, typically displayed as 12 hexadecimal characters such as 00:1A:2B:3C:4D:5E.'
    },
    {
      id: 'NET-007', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'Which physical topology connects every end device directly to a central switch or hub?',
      options: ['Star topology', 'Bus topology', 'Ring topology', 'Full mesh topology'],
      answer: 'Star topology',
      hint: 'Modern Ethernet LANs use this hub-and-spoke layout.',
      explanation: 'In a star topology, each host has a dedicated point-to-point cable to a central device (usually a switch), simplifying fault isolation.'
    },
    {
      id: 'NET-008', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'Which transmission type sends a packet from one source to ALL devices on a local network segment?',
      options: ['Broadcast', 'Unicast', 'Multicast', 'Anycast'],
      answer: 'Broadcast',
      hint: 'Its Layer 2 destination address is FF:FF:FF:FF:FF:FF.',
      explanation: 'Broadcast is a one-to-all communication method targeting every host within the same broadcast domain.'
    },
    {
      id: 'NET-009', category: 'fundamentals', difficulty: 'beginner', type: 'mcq',
      question: 'Which transmission type delivers a single stream of data efficiently to a specific group of subscribed receivers?',
      options: ['Multicast', 'Unicast', 'Broadcast', 'Simplex'],
      answer: 'Multicast',
      hint: 'Used by IPTV, routing updates, and video conferencing.',
      explanation: 'Multicast is one-to-many communication delivered only to hosts that have joined a specific multicast group (such as 224.0.0.0–239.255.255.255 in IPv4).'
    },
    {
      id: 'NET-010', category: 'fundamentals', difficulty: 'beginner', type: 'fill',
      question: 'What three-letter acronym describes a wireless local area network based on IEEE 802.11 standards?',
      answer: 'WLAN',
      accept: ['WLAN', 'W-LAN'],
      placeholder: '4 letters',
      hint: 'It adds "Wireless" in front of LAN.',
      explanation: 'A WLAN (Wireless Local Area Network) uses radio frequencies (IEEE 802.11 / Wi-Fi) to connect devices wirelessly within a local area.'
    },
    {
      id: 'NET-011', category: 'fundamentals', difficulty: 'intermediate', type: 'mcq',
      question: 'What do the first 24 bits (first 6 hex digits) of a standard MAC address identify?',
      options: ['The manufacturer (OUI - Organizationally Unique Identifier)', 'The host subnet mask', 'The assigned VLAN ID', 'The ISP Autonomous System Number'],
      answer: 'The manufacturer (OUI - Organizationally Unique Identifier)',
      hint: 'IEEE assigns this prefix to hardware vendors like Cisco or Intel.',
      explanation: 'The first 24 bits of a MAC address form the OUI (Organizationally Unique Identifier) assigned by IEEE to the NIC vendor; the remaining 24 bits are vendor-assigned.'
    },
    {
      id: 'NET-012', category: 'fundamentals', difficulty: 'intermediate', type: 'mcq',
      question: 'Which topology provides the highest fault tolerance because every node has a direct link to every other node?',
      options: ['Full Mesh', 'Star', 'Bus', 'Ring'],
      answer: 'Full Mesh',
      hint: 'It requires n(n-1)/2 links for n nodes.',
      explanation: 'A full mesh topology connects every device to every other device, offering maximum redundancy at the cost of high cabling complexity.'
    },
    {
      id: 'NET-013', category: 'fundamentals', difficulty: 'intermediate', type: 'diagram',
      diagram: 'star_topology',
      question: 'Inspect the network diagram. All four workstations connect independently to Switch S1. If the cable to PC-3 fails, which devices lose connectivity?',
      options: ['Only PC-3', 'All workstations on S1', 'PC-3 and PC-4 only', 'S1 shuts down completely'],
      answer: 'Only PC-3',
      hint: 'Consider how a star topology isolates individual cable faults.',
      explanation: 'In a star topology, each workstation has its own dedicated link to the switch. A single cable break only affects PC-3 while PC-1, PC-2, and PC-4 continue operating normally.'
    },
    {
      id: 'NET-014', category: 'fundamentals', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the main difference between Half-Duplex and Full-Duplex communication?',
      options: ['Full-duplex sends and receives simultaneously; half-duplex does only one at a time', 'Half-duplex is twice as fast as full-duplex', 'Full-duplex only works over Wi-Fi', 'Half-duplex requires fibre-optic cabling'],
      answer: 'Full-duplex sends and receives simultaneously; half-duplex does only one at a time',
      hint: 'Think walkie-talkie (half) vs telephone call (full).',
      explanation: 'Full-duplex allows simultaneous bidirectional transmission without collisions, whereas half-duplex alternates sending and receiving on a shared medium.'
    },
    {
      id: 'NET-015', category: 'fundamentals', difficulty: 'intermediate', type: 'mcq',
      question: 'How many collision domains exist on a 24-port Ethernet switch where every port connects to one PC in full-duplex mode?',
      options: ['24 collision domains', '1 collision domain', '2 collision domains', '48 collision domains'],
      answer: '24 collision domains',
      hint: 'Each switch port separates collisions.',
      explanation: 'Every port on a switch creates its own collision domain, so a 24-port switch has 24 separate collision domains (and 1 broadcast domain by default).'
    },
    {
      id: 'NET-016', category: 'fundamentals', difficulty: 'intermediate', type: 'tf',
      question: 'True or False: By default, a router blocks Layer 2 broadcast traffic from crossing from one interface to another.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Each router interface defines a separate broadcast domain.',
      explanation: 'True. Routers do not forward local Layer 2/Layer 3 broadcasts across interfaces by default, making every router interface the boundary of a broadcast domain.'
    },
    {
      id: 'NET-017', category: 'fundamentals', difficulty: 'intermediate', type: 'mcq',
      question: 'Which cabling type is completely immune to electromagnetic interference (EMI) and ideal for long-distance backbone links?',
      options: ['Fiber-optic cable', 'Cat5e UTP cable', 'Coaxial RG-59 cable', 'Telephone RJ-11 cable'],
      answer: 'Fiber-optic cable',
      hint: 'It transmits pulses of light rather than electrical voltage.',
      explanation: 'Fiber-optic cabling transmits data using pulses of light through glass or plastic fibres, making it immune to EMI and capable of spanning kilometres.'
    },
    {
      id: 'NET-018', category: 'fundamentals', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the maximum recommended length for a standard twisted-pair Ethernet (Cat5e/Cat6) horizontal cable run?',
      options: ['100 metres', '10 metres', '500 metres', '1,000 metres'],
      answer: '100 metres',
      hint: 'About 328 feet, including patch cords.',
      explanation: 'TIA/EIA standards limit Ethernet over copper twisted-pair (100BASE-TX / 1000BASE-T) to 100 metres to avoid signal attenuation and timing issues.'
    },
    {
      id: 'NET-019', category: 'fundamentals', difficulty: 'advanced', type: 'mcq',
      question: 'How many direct point-to-point links are required to build a full mesh topology interconnecting 6 routers?',
      options: ['15 links', '12 links', '30 links', '6 links'],
      answer: '15 links',
      hint: 'Use the formula n(n - 1) / 2 where n = 6.',
      explanation: 'Using n(n - 1)/2: 6 × 5 / 2 = 15 dedicated links are required to connect 6 routers in a full mesh.'
    },
    {
      id: 'NET-020', category: 'fundamentals', difficulty: 'advanced', type: 'mcq',
      question: 'Why does IEEE 802.11 Wi-Fi use CSMA/CA instead of Ethernet\'s legacy CSMA/CD?',
      options: ['Wireless transceivers cannot reliably detect collisions while transmitting', 'Wi-Fi does not support MAC addresses', 'CSMA/CD only works over fiber optics', 'Wireless frames have no headers'],
      answer: 'Wireless transceivers cannot reliably detect collisions while transmitting',
      hint: 'CA stands for Collision Avoidance (using RTS/CTS and random backoffs).',
      explanation: 'Wireless radios cannot easily listen to the medium while transmitting due to strong local signal overload and the hidden-node problem, so Wi-Fi uses CSMA/CA (Collision Avoidance).'
    },
    {
      id: 'NET-021', category: 'fundamentals', difficulty: 'advanced', type: 'mcq',
      question: 'What distinguishes Throughput from Bandwidth?',
      options: ['Bandwidth is theoretical maximum capacity; throughput is actual measured data transferred over time', 'Throughput is always higher than bandwidth', 'Bandwidth only applies to wireless links', 'They are strictly identical measurements'],
      answer: 'Bandwidth is theoretical maximum capacity; throughput is actual measured data transferred over time',
      hint: 'Congestion, latency, and protocol overhead reduce real-world transfer speed.',
      explanation: 'Bandwidth is the rated maximum bit rate of a link, while throughput is the actual volume of data successfully delivered per second after overhead and congestion.'
    },
    {
      id: 'NET-022', category: 'fundamentals', difficulty: 'advanced', type: 'fill',
      question: 'Enter the hexadecimal Layer 2 broadcast MAC address (format XX:XX:XX:XX:XX:XX).',
      answer: 'FF:FF:FF:FF:FF:FF',
      accept: ['FF:FF:FF:FF:FF:FF', 'FF-FF-FF-FF-FF-FF', 'FFFF.FFFF.FFFF'],
      placeholder: 'XX:XX:XX:XX:XX:XX',
      hint: 'All 48 bits are set to 1.',
      explanation: 'Setting all 48 bits to binary 1 yields FF:FF:FF:FF:FF:FF, which instructs switches to flood the frame out of all ports in that broadcast domain.'
    },

    // ========================================================================
    // 2. OSI MODEL (22 Questions)
    // ========================================================================
    {
      id: 'OSI-001', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'Which OSI layer is responsible for logical addressing (IP) and path determination (routing)?',
      options: ['Network Layer (Layer 3)', 'Physical Layer (Layer 1)', 'Data Link Layer (Layer 2)', 'Transport Layer (Layer 4)'],
      answer: 'Network Layer (Layer 3)',
      hint: 'Routers operate at this layer.',
      explanation: 'The Network Layer (Layer 3) handles logical addressing (IPv4/IPv6) and packet routing across interconnected networks.'
    },
    {
      id: 'OSI-002', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'Which OSI layer defines electrical voltages, light pulses, radio frequencies, cables, and connectors?',
      options: ['Physical Layer (Layer 1)', 'Data Link Layer (Layer 2)', 'Session Layer (Layer 5)', 'Presentation Layer (Layer 6)'],
      answer: 'Physical Layer (Layer 1)',
      hint: 'It is the bottom-most hardware layer dealing in raw bits.',
      explanation: 'The Physical Layer (Layer 1) transmits raw binary bits as electrical, optical, or radio signals over physical media.'
    },
    {
      id: 'OSI-003', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'What is the Protocol Data Unit (PDU) at the Data Link Layer (Layer 2)?',
      options: ['Frame', 'Packet', 'Segment', 'Bit'],
      answer: 'Frame',
      hint: 'Ethernet encapsulates IP packets inside this unit with source/destination MAC addresses.',
      explanation: 'Layer 2 encapsulates packets into Frames containing source/destination MAC addresses and a Frame Check Sequence (FCS) trailer.'
    },
    {
      id: 'OSI-004', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'Which OSI layer provides end-to-end delivery, segmentation, flow control, and port addressing using TCP or UDP?',
      options: ['Transport Layer (Layer 4)', 'Network Layer (Layer 3)', 'Session Layer (Layer 5)', 'Application Layer (Layer 7)'],
      answer: 'Transport Layer (Layer 4)',
      hint: 'Its PDU is a Segment (TCP) or Datagram (UDP).',
      explanation: 'The Transport Layer (Layer 4) segments application data, identifies services via port numbers, and optionally guarantees reliable delivery via TCP.'
    },
    {
      id: 'OSI-005', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'Which OSI layer is closest to the end user and provides network services to software such as web browsers and email clients?',
      options: ['Application Layer (Layer 7)', 'Presentation Layer (Layer 6)', 'Session Layer (Layer 5)', 'Transport Layer (Layer 4)'],
      answer: 'Application Layer (Layer 7)',
      hint: 'HTTP, DNS, SMTP, and FTP operate here.',
      explanation: 'The Application Layer (Layer 7) provides protocols like HTTP, DNS, FTP, and SMTP that enable user applications to communicate over the network.'
    },
    {
      id: 'OSI-006', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'Which OSI layer handles data translation, character encoding (UTF-8/ASCII), compression, and encryption?',
      options: ['Presentation Layer (Layer 6)', 'Session Layer (Layer 5)', 'Application Layer (Layer 7)', 'Data Link Layer (Layer 2)'],
      answer: 'Presentation Layer (Layer 6)',
      hint: 'Think of how data is formatted or "presented" so both systems understand it.',
      explanation: 'The Presentation Layer (Layer 6) formats, compresses, and encrypts/decrypts data so receiving applications can interpret it correctly.'
    },
    {
      id: 'OSI-007', category: 'osi', difficulty: 'beginner', type: 'mcq',
      question: 'Which OSI layer establishes, manages, synchronizes, and terminates dialogues between communicating applications?',
      options: ['Session Layer (Layer 5)', 'Transport Layer (Layer 4)', 'Presentation Layer (Layer 6)', 'Network Layer (Layer 3)'],
      answer: 'Session Layer (Layer 5)',
      hint: 'It keeps separate communication sessions organized and adds checkpoints.',
      explanation: 'The Session Layer (Layer 5) creates, maintains, synchronizes, and gracefully closes communication sessions between host applications.'
    },
    {
      id: 'OSI-008', category: 'osi', difficulty: 'beginner', type: 'order',
      question: 'Arrange the bottom 4 OSI layers in order from Layer 1 (top of list) to Layer 4 (bottom of list).',
      items: ['Physical (Layer 1)', 'Data Link (Layer 2)', 'Network (Layer 3)', 'Transport (Layer 4)'],
      answer: ['Physical (Layer 1)', 'Data Link (Layer 2)', 'Network (Layer 3)', 'Transport (Layer 4)'],
      hint: 'Remember: Please Do Not Throw (Physical, Data Link, Network, Transport).',
      explanation: 'From bottom to top, Layers 1 to 4 are: Physical (1) -> Data Link (2) -> Network (3) -> Transport (4).'
    },
    {
      id: 'OSI-009', category: 'osi', difficulty: 'beginner', type: 'tf',
      question: 'True or False: During encapsulation on a sending host, protocol headers are added as data moves DOWN from Layer 7 to Layer 1.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Sending = top-down wrapping (encapsulation); Receiving = bottom-up unwrapping (decapsulation).',
      explanation: 'True. Encapsulation moves top-down (Layer 7 to Layer 1), wrapping data with Transport, Network, and Data Link headers (and trailer) before transmitting bits.'
    },
    {
      id: 'OSI-010', category: 'osi', difficulty: 'beginner', type: 'fill',
      question: 'What is the name of the PDU (Protocol Data Unit) at OSI Layer 3 (Network Layer)?',
      answer: 'Packet',
      accept: ['Packet', 'Packets', 'IP Packet'],
      placeholder: 'Single word',
      hint: 'Routers forward these Layer 3 units.',
      explanation: 'At the Network Layer (Layer 3), a Transport segment is encapsulated with an IP header to form a Packet.'
    },
    {
      id: 'OSI-011', category: 'osi', difficulty: 'intermediate', type: 'order',
      question: 'Order ALL SEVEN OSI layers from Layer 7 (Application) at the top down to Layer 1 (Physical) at the bottom.',
      items: ['Application (L7)', 'Presentation (L6)', 'Session (L5)', 'Transport (L4)', 'Network (L3)', 'Data Link (L2)', 'Physical (L1)'],
      answer: ['Application (L7)', 'Presentation (L6)', 'Session (L5)', 'Transport (L4)', 'Network (L3)', 'Data Link (L2)', 'Physical (L1)'],
      hint: 'Mnemonic from top to bottom: All People Seem To Need Data Processing.',
      explanation: 'From Layer 7 down to Layer 1: Application, Presentation, Session, Transport, Network, Data Link, Physical.'
    },
    {
      id: 'OSI-012', category: 'osi', difficulty: 'intermediate', type: 'order',
      question: 'Order the OSI Protocol Data Units (PDUs) in the exact encapsulation sequence from Layer 7 down to Layer 1.',
      items: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'],
      answer: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'],
      hint: 'Mnemonic: Don\'t Some People Fear Birthdays? (Data, Segment, Packet, Frame, Bits).',
      explanation: 'Encapsulation converts Application Data -> Transport Segment -> Network Packet -> Data Link Frame -> Physical Bits.'
    },
    {
      id: 'OSI-013', category: 'osi', difficulty: 'intermediate', type: 'mcq',
      question: 'Which two sublayers make up the OSI Data Link Layer (Layer 2)?',
      options: ['LLC (Logical Link Control) and MAC (Media Access Control)', 'TCP and UDP', 'IP and ICMP', 'Physical and Framing'],
      answer: 'LLC (Logical Link Control) and MAC (Media Access Control)',
      hint: 'One interfaces with Layer 3 software; the other handles physical addressing and media access.',
      explanation: 'IEEE divides Layer 2 into LLC (802.2), which communicates with upper-layer network protocols, and MAC, which handles hardware addressing and media access.'
    },
    {
      id: 'OSI-014', category: 'osi', difficulty: 'intermediate', type: 'mcq',
      question: 'Which layer is the ONLY OSI layer that routinely adds both a Header AND a Trailer during encapsulation?',
      options: ['Data Link Layer (Layer 2)', 'Network Layer (Layer 3)', 'Transport Layer (Layer 4)', 'Session Layer (Layer 5)'],
      answer: 'Data Link Layer (Layer 2)',
      hint: 'The trailer holds the FCS (Frame Check Sequence) for error detection.',
      explanation: 'Ethernet at Layer 2 adds a header (MAC addresses & EtherType) and a 4-byte FCS (CRC) trailer to detect corrupted frames.'
    },
    {
      id: 'OSI-015', category: 'osi', difficulty: 'intermediate', type: 'mcq',
      question: 'A technician verifies the Ethernet link light is off and replaces a damaged RJ-45 patch cable. Which OSI layer did they troubleshoot?',
      options: ['Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 3 (Network)', 'Layer 4 (Transport)'],
      answer: 'Layer 1 (Physical)',
      hint: 'Cables, connectors, and link LEDs belong to the bottom layer.',
      explanation: 'Damaged patch cords, unplugged connectors, and dead physical link lights are Physical Layer (Layer 1) issues.'
    },
    {
      id: 'OSI-016', category: 'osi', difficulty: 'intermediate', type: 'mcq',
      question: 'Which OSI troubleshooting approach starts at Layer 3 (e.g., running ping) and moves up or down depending on the result?',
      options: ['Divide-and-Conquer', 'Bottom-Up', 'Top-Down', 'Follow-the-Path'],
      answer: 'Divide-and-Conquer',
      hint: 'You split the 7-layer stack in the middle to quickly eliminate half the layers.',
      explanation: 'Divide-and-Conquer tests a middle layer (typically Layer 3 with ping): if it fails, troubleshoot downward (L1–L3); if it succeeds, troubleshoot upward (L4–L7).'
    },
    {
      id: 'OSI-017', category: 'osi', difficulty: 'intermediate', type: 'diagram',
      diagram: 'osi_encapsulation',
      question: 'Look at the encapsulation diagram. A router receives an Ethernet frame on interface G0/0 and forwards the IP packet out G0/1. Which headers does the router replace?',
      options: ['Only the Layer 2 Frame header & trailer (MAC addresses)', 'Only the Layer 4 TCP port numbers', 'Both source and destination IP addresses', 'Layer 7 HTTP headers'],
      answer: 'Only the Layer 2 Frame header & trailer (MAC addresses)',
      hint: 'Routers decapsulate up to Layer 3 to read the destination IP, then re-encapsulate for the next hop.',
      explanation: 'At each hop, a router strips the incoming Layer 2 frame, inspects the Layer 3 destination IP (decrementing TTL), and wraps the packet in a brand-new Layer 2 frame with the next-hop MAC addresses.'
    },
    {
      id: 'OSI-018', category: 'osi', difficulty: 'intermediate', type: 'mcq',
      question: 'At which OSI layer does ICMP (used by ping and traceroute) operate?',
      options: ['Layer 3 (Network)', 'Layer 2 (Data Link)', 'Layer 4 (Transport)', 'Layer 7 (Application)'],
      answer: 'Layer 3 (Network)',
      hint: 'ICMP messages are encapsulated directly inside IP packets with no TCP/UDP ports.',
      explanation: 'ICMP is an integral Network Layer (Layer 3) diagnostic and error-reporting protocol carried directly inside IP packets.'
    },
    {
      id: 'OSI-019', category: 'osi', difficulty: 'advanced', type: 'mcq',
      question: 'During decapsulation at the receiving host, what happens immediately AFTER the NIC verifies the Ethernet FCS trailer and matches its destination MAC?',
      options: ['The Layer 2 header/trailer are stripped and the packet is passed up to Layer 3 based on the EtherType field', 'The packet is encrypted at Layer 6', 'The TCP 3-way handshake restarts', 'The frame is flooded back onto the LAN'],
      answer: 'The Layer 2 header/trailer are stripped and the packet is passed up to Layer 3 based on the EtherType field',
      hint: 'EtherType 0x0800 indicates IPv4 and 0x86DD indicates IPv6.',
      explanation: 'Once Layer 2 validates the FCS and destination MAC, it removes the Layer 2 framing and uses the EtherType field to pass the payload up to the appropriate Layer 3 protocol (e.g., IPv4 or IPv6).'
    },
    {
      id: 'OSI-020', category: 'osi', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: A user can ping a web server\'s IP address and establish a TCP connection to port 443, but the browser reports an SSL/TLS cipher mismatch error. Which OSI layer is most closely associated with this failure?',
      options: ['Layer 6 (Presentation)', 'Layer 1 (Physical)', 'Layer 2 (Data Link)', 'Layer 3 (Network)'],
      answer: 'Layer 6 (Presentation)',
      hint: 'Encryption, decryption, and cipher negotiation belong to this layer.',
      explanation: 'TLS/SSL encryption formatting and cipher suite negotiation map primarily to the Presentation Layer (Layer 6), since connectivity through Layers 1–4 is already working.'
    },
    {
      id: 'OSI-021', category: 'osi', difficulty: 'advanced', type: 'mcq',
      question: 'How does the Network Layer know whether to deliver an incoming IPv4 payload to TCP, UDP, or ICMP?',
      options: ['By checking the Protocol field in the IPv4 header', 'By reading the MAC OUI field', 'By checking the Ethernet FCS', 'By reading the DNS MX record'],
      answer: 'By checking the Protocol field in the IPv4 header',
      hint: 'Protocol 6 = TCP, 17 = UDP, 1 = ICMP.',
      explanation: 'The 8-bit Protocol field in the IPv4 header (Next Header in IPv6) identifies the encapsulated upper-layer protocol (1=ICMP, 6=TCP, 17=UDP).'
    },
    {
      id: 'OSI-022', category: 'osi', difficulty: 'advanced', type: 'tf',
      question: 'True or False: In the OSI model, peer layers on the sending and receiving hosts communicate logically using the same protocol, while physical data actually travels down and back up the stack.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Layer 4 on Host A writes a header meant specifically for Layer 4 on Host B.',
      explanation: 'True. Same-layer communication is logical (peer-to-peer via matching headers), while actual transmission flows vertically down the sender\'s stack, across the physical wire, and up the receiver\'s stack.'
    },

    // ========================================================================
    // 3. TCP/IP MODEL (22 Questions)
    // ========================================================================
    {
      id: 'TCP-001', category: 'tcpip', difficulty: 'beginner', type: 'mcq',
      question: 'How many layers are in the classic four-layer TCP/IP (DoD) model?',
      options: ['4 layers', '7 layers', '5 layers', '3 layers'],
      answer: '4 layers',
      hint: 'Network Access, Internet, Transport, and Application.',
      explanation: 'The classic TCP/IP model consists of 4 layers: Network Access (Link), Internet, Transport, and Application.'
    },
    {
      id: 'TCP-002', category: 'tcpip', difficulty: 'beginner', type: 'order',
      question: 'Order the four layers of the TCP/IP model from TOP (closest to user) to BOTTOM (hardware/media).',
      items: ['Application', 'Transport', 'Internet', 'Network Access'],
      answer: ['Application', 'Transport', 'Internet', 'Network Access'],
      hint: 'Application sits on top; Network Access combines OSI Layers 1 and 2 at the bottom.',
      explanation: 'From top to bottom, the four TCP/IP layers are: Application, Transport, Internet, and Network Access.'
    },
    {
      id: 'TCP-003', category: 'tcpip', difficulty: 'beginner', type: 'mcq',
      question: 'Which three OSI layers are combined into the single Application Layer of the TCP/IP model?',
      options: ['Application, Presentation, and Session', 'Physical, Data Link, and Network', 'Transport, Session, and Presentation', 'Network, Transport, and Application'],
      answer: 'Application, Presentation, and Session',
      hint: 'The top three layers of the OSI model (Layers 5, 6, and 7).',
      explanation: 'The TCP/IP Application Layer encompasses the functions of OSI Layers 5 (Session), 6 (Presentation), and 7 (Application).'
    },
    {
      id: 'TCP-004', category: 'tcpip', difficulty: 'beginner', type: 'mcq',
      question: 'Which transport protocol is connection-oriented, guarantees reliable ordered delivery, and retransmits lost segments?',
      options: ['TCP (Transmission Control Protocol)', 'UDP (User Datagram Protocol)', 'ICMP', 'ARP'],
      answer: 'TCP (Transmission Control Protocol)',
      hint: 'Used by HTTPS, SSH, and email where every byte must arrive intact.',
      explanation: 'TCP establishes a session via a 3-way handshake, numbers every byte with sequence numbers, acknowledges receipt, and retransmits lost data.'
    },
    {
      id: 'TCP-005', category: 'tcpip', difficulty: 'beginner', type: 'mcq',
      question: 'Why do live voice calls (VoIP) and online fast-paced games prefer UDP over TCP?',
      options: ['UDP has lower overhead and avoids retransmission delays', 'UDP automatically encrypts all traffic', 'UDP guarantees zero packet loss', 'UDP uses a 4-way handshake'],
      answer: 'UDP has lower overhead and avoids retransmission delays',
      hint: 'Delayed retransmitted audio is worse than dropping a tiny outdated slice.',
      explanation: 'UDP is connectionless with an 8-byte header and no retransmission stalls, making it ideal for latency-sensitive real-time streaming like VoIP and gaming.'
    },
    {
      id: 'TCP-006', category: 'tcpip', difficulty: 'beginner', type: 'mcq',
      question: 'What is the exact sequence of control flags exchanged during the TCP Three-Way Handshake?',
      options: ['SYN -> SYN-ACK -> ACK', 'ACK -> SYN -> FIN', 'SYN -> ACK -> RST', 'FIN -> FIN-ACK -> ACK'],
      answer: 'SYN -> SYN-ACK -> ACK',
      hint: 'Client synchronizes, server synchronizes and acknowledges, client acknowledges.',
      explanation: 'A TCP connection opens when the client sends SYN, the server replies with SYN-ACK, and the client confirms with ACK.'
    },
    {
      id: 'TCP-007', category: 'tcpip', difficulty: 'beginner', type: 'fill',
      question: 'Which default TCP port number is used by secure web traffic (HTTPS)?',
      answer: '443',
      accept: ['443', 'TCP 443', 'port 443'],
      placeholder: 'Port number',
      hint: 'Unencrypted HTTP uses 80; encrypted HTTPS uses a 3-digit port starting with 4.',
      explanation: 'HTTPS (HTTP over TLS/SSL) listens on TCP port 443 by default.'
    },
    {
      id: 'TCP-008', category: 'tcpip', difficulty: 'beginner', type: 'match',
      question: 'Match each common application protocol to its default port number.',
      pairs: [
        { left: 'HTTP', right: '80' },
        { left: 'HTTPS', right: '443' },
        { left: 'SSH', right: '22' },
        { left: 'DNS', right: '53' }
      ],
      hint: 'Web is 80/443, Secure Shell is 22, Domain Name System is 53.',
      explanation: 'Standard well-known ports: HTTP = 80, HTTPS = 443, SSH = 22, and DNS = 53.'
    },
    {
      id: 'TCP-009', category: 'tcpip', difficulty: 'beginner', type: 'mcq',
      question: 'Which layer of the TCP/IP model corresponds directly to the OSI Network Layer (Layer 3)?',
      options: ['Internet Layer', 'Transport Layer', 'Network Access Layer', 'Application Layer'],
      answer: 'Internet Layer',
      hint: 'IPv4, IPv6, and ICMP reside at this TCP/IP layer.',
      explanation: 'The TCP/IP Internet Layer handles logical addressing and routing, directly corresponding to OSI Layer 3 (Network Layer).'
    },
    {
      id: 'TCP-010', category: 'tcpip', difficulty: 'beginner', type: 'tf',
      question: 'True or False: Well-known port numbers range from 0 to 1023.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Registered ports are 1024–49151, and Dynamic/Ephemeral ports are 49152–65535.',
      explanation: 'True. IANA assigns ports 0–1023 as Well-Known Ports for standard system services such as HTTP (80), SSH (22), and DNS (53).'
    },
    {
      id: 'TCP-011', category: 'tcpip', difficulty: 'intermediate', type: 'match',
      question: 'Match each networking protocol to its standard port number.',
      pairs: [
        { left: 'Telnet', right: '23' },
        { left: 'SMTP', right: '25' },
        { left: 'POP3', right: '110' },
        { left: 'IMAP', right: '143' }
      ],
      hint: 'Telnet is right next to SSH (22); SMTP sends mail on 25.',
      explanation: 'Telnet uses TCP 23, SMTP uses TCP 25, POP3 retrieves mail on TCP 110, and IMAP synchronizes mail on TCP 143.'
    },
    {
      id: 'TCP-012', category: 'tcpip', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the purpose of the TCP Window Size field?',
      options: ['Flow control: tells the sender how many bytes the receiver can buffer before needing an ACK', 'Sets the maximum number of router hops', 'Specifies the encryption key length', 'Selects the Ethernet VLAN tag'],
      answer: 'Flow control: tells the sender how many bytes the receiver can buffer before needing an ACK',
      hint: 'Prevents a fast sender from overwhelming a slower receiver.',
      explanation: 'TCP sliding window flow control lets the receiver advertise available buffer capacity so the sender adjusts transmission rate dynamically.'
    },
    {
      id: 'TCP-013', category: 'tcpip', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the minimum header size of a standard TCP header versus a UDP header?',
      options: ['TCP is 20 bytes; UDP is 8 bytes', 'TCP is 8 bytes; UDP is 20 bytes', 'Both are 16 bytes', 'TCP is 64 bytes; UDP is 32 bytes'],
      answer: 'TCP is 20 bytes; UDP is 8 bytes',
      hint: 'UDP only contains Source Port, Destination Port, Length, and Checksum (4 × 2 bytes).',
      explanation: 'A UDP header is a lightweight fixed 8 bytes, whereas a TCP header requires at least 20 bytes for sequence numbers, ACKs, flags, and window size.'
    },
    {
      id: 'TCP-014', category: 'tcpip', difficulty: 'intermediate', type: 'mcq',
      question: 'Which combination uniquely identifies a single network socket on a host?',
      options: ['IP address + Transport Port number', 'MAC address + VLAN ID', 'Subnet Mask + Default Gateway', 'Hostname + Domain Suffix'],
      answer: 'IP address + Transport Port number',
      hint: 'Example: 192.168.10.5:443.',
      explanation: 'A socket pairs an IP address with a TCP or UDP port number (e.g., 192.168.10.5:443) to pinpoint a specific process on a specific host.'
    },
    {
      id: 'TCP-015', category: 'tcpip', difficulty: 'intermediate', type: 'mcq',
      question: 'Which port range is reserved for Dynamic / Private (Ephemeral) client source ports by IANA?',
      options: ['49152 – 65535', '0 – 1023', '1024 – 49151', '1 – 255'],
      answer: '49152 – 65535',
      hint: 'They are the highest 16,384 port numbers up to 2^16 - 1.',
      explanation: 'Operating systems dynamically assign temporary source ports from the ephemeral range 49152–65535 for outgoing client sessions.'
    },
    {
      id: 'TCP-016', category: 'tcpip', difficulty: 'intermediate', type: 'mcq',
      question: 'Which TCP flag is used to gracefully request termination of a connection?',
      options: ['FIN', 'SYN', 'URG', 'PSH'],
      answer: 'FIN',
      hint: 'Short for "Finish".',
      explanation: 'The FIN (Finish) flag initiates an orderly four-way teardown when a host has no more data to send. (RST abruptly aborts a connection.)'
    },
    {
      id: 'TCP-017', category: 'tcpip', difficulty: 'intermediate', type: 'mcq',
      question: 'Which protocol uses BOTH TCP and UDP port 53 depending on query size and operation?',
      options: ['DNS', 'HTTP', 'SSH', 'SMTP'],
      answer: 'DNS',
      hint: 'Standard lookups use UDP; zone transfers and large responses (>512B/DNSSEC) use TCP.',
      explanation: 'DNS uses UDP port 53 for fast standard name queries and TCP port 53 for zone transfers and large truncated responses.'
    },
    {
      id: 'TCP-018', category: 'tcpip', difficulty: 'intermediate', type: 'tf',
      question: 'True or False: When a web browser opens three simultaneous tabs to the same HTTPS server, each connection uses destination port 443 but a different client source port.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Multiplexing relies on distinct ephemeral source ports.',
      explanation: 'True. The OS assigns a unique ephemeral source port to each TCP connection so returning responses from server port 443 can be demultiplexed to the right browser tab.'
    },
    {
      id: 'TCP-019', category: 'tcpip', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: In a Wireshark capture, Host A sends TCP Seq=1000 with 200 bytes of payload to Host B. If Host B receives all bytes cleanly, what Acknowledgment (ACK) number does Host B return?',
      options: ['1200', '1000', '1201', '200'],
      answer: '1200',
      hint: 'TCP ACK numbers state the NEXT expected byte (Seq + Payload Length).',
      explanation: 'TCP uses cumulative acknowledgments indicating the next expected byte: 1000 + 200 = 1200.'
    },
    {
      id: 'TCP-020', category: 'tcpip', difficulty: 'advanced', type: 'mcq',
      question: 'What does a TCP RST (Reset) packet indicate when received in response to a SYN packet?',
      options: ['The destination port is closed or no service is listening on it', 'The connection succeeded immediately', 'The packet is being fragmented', 'The window size doubled'],
      answer: 'The destination port is closed or no service is listening on it',
      hint: 'RST immediately refuses or aborts a TCP session.',
      explanation: 'If a host receives a SYN for a port with no listening service (and no firewall silently dropping it), it responds with RST/ACK to immediately reject the connection.'
    },
    {
      id: 'TCP-021', category: 'tcpip', difficulty: 'advanced', type: 'match',
      question: 'Match these advanced administrative and monitoring protocols to their default port numbers.',
      pairs: [
        { left: 'NTP', right: '123' },
        { left: 'SNMP', right: '161' },
        { left: 'LDAP', right: '389' },
        { left: 'RDP', right: '3389' }
      ],
      hint: 'Clock sync is 123, Remote Desktop is 3389.',
      explanation: 'NTP uses UDP 123, SNMP queries use UDP 161 (traps 162), LDAP uses TCP/UDP 389, and Microsoft RDP uses TCP 3389.'
    },
    {
      id: 'TCP-022', category: 'tcpip', difficulty: 'advanced', type: 'mcq',
      question: 'Why is the TCP/IP model considered protocol-specific while the OSI model is a protocol-independent reference model?',
      options: ['TCP/IP was developed around actual Internet protocols (IP, TCP, UDP), whereas OSI was designed as a generic conceptual framework', 'OSI only works on Cisco switches', 'TCP/IP does not support Ethernet', 'OSI cannot describe routing'],
      answer: 'TCP/IP was developed around actual Internet protocols (IP, TCP, UDP), whereas OSI was designed as a generic conceptual framework',
      hint: 'The Internet runs on the TCP/IP suite, while engineers often use OSI layer numbers (L2/L3/L7) to describe concepts.',
      explanation: 'TCP/IP grew directly from DARPA\'s working Internet protocol suite, whereas ISO designed the 7-layer OSI model as a vendor-neutral conceptual reference for any networking architecture.'
    },

    // ========================================================================
    // 4. IPv4 ADDRESSING & SUBNETTING (22 Curated + Dynamic Generator)
    // ========================================================================
    {
      id: 'IP4-001', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'Which of the following IPv4 addresses belongs to an RFC 1918 private address range?',
      options: ['172.20.15.4', '172.32.10.1', '192.169.1.5', '11.0.0.1'],
      answer: '172.20.15.4',
      hint: 'Private ranges: 10.0.0.0/8, 172.16.0.0–172.31.255.255, and 192.168.0.0/16.',
      explanation: '172.20.15.4 falls within 172.16.0.0/12 (172.16.0.0 to 172.31.255.255). 172.32.x.x, 192.169.x.x, and 11.x.x.x are public IPv4 addresses.'
    },
    {
      id: 'IP4-002', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'How many total bits make up an IPv4 address?',
      options: ['32 bits', '48 bits', '64 bits', '128 bits'],
      answer: '32 bits',
      hint: 'Four octets × 8 bits each.',
      explanation: 'An IPv4 address consists of 32 bits divided into four 8-bit octets written in dotted-decimal format (e.g., 192.168.1.10).'
    },
    {
      id: 'IP4-003', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'What is the dotted-decimal subnet mask equivalent to CIDR prefix /24?',
      options: ['255.255.255.0', '255.255.0.0', '255.255.255.128', '255.255.255.192'],
      answer: '255.255.255.0',
      hint: 'Three full octets of 8 ones = 24 bits.',
      explanation: '/24 means 24 network bits (three octets of 11111111 = 255) and 8 host bits (00000000 = 0), producing 255.255.255.0.'
    },
    {
      id: 'IP4-004', category: 'ipv4', difficulty: 'beginner', type: 'fill',
      question: 'How many usable host IP addresses are available in a standard /24 subnet?',
      answer: '254',
      accept: ['254'],
      placeholder: 'Number',
      hint: '2^8 - 2 (subtract network address and broadcast address).',
      explanation: 'A /24 subnet leaves 8 host bits: 2^8 - 2 = 256 - 2 = 254 usable host addresses (.1 through .254).'
    },
    {
      id: 'IP4-005', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'Which IPv4 address range is reserved for APIPA (Automatic Private IP Addressing) when a DHCP server cannot be reached?',
      options: ['169.254.0.0/16', '127.0.0.0/8', '192.168.0.0/16', '224.0.0.0/4'],
      answer: '169.254.0.0/16',
      hint: 'Windows/macOS hosts auto-configure an address starting with 169.254.',
      explanation: '169.254.0.0/16 is the link-local APIPA range assigned automatically by hosts when DHCP discovery fails.'
    },
    {
      id: 'IP4-006', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'What is the purpose of the IPv4 loopback address 127.0.0.1?',
      options: ['Testing the local device\'s TCP/IP stack without sending packets onto the wire', 'Reaching the ISP\'s default gateway', 'Broadcasting to every host on the Internet', 'Assigning addresses via DHCP'],
      answer: 'Testing the local device\'s TCP/IP stack without sending packets onto the wire',
      hint: 'Also known as "localhost".',
      explanation: '127.0.0.1 (within 127.0.0.0/8) loops traffic internally back to the same host to verify local TCP/IP functionality.'
    },
    {
      id: 'IP4-007', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'For the subnet 192.168.10.0/24, what is the Broadcast Address?',
      options: ['192.168.10.255', '192.168.10.0', '192.168.10.254', '192.168.10.1'],
      answer: '192.168.10.255',
      hint: 'All host bits set to 1.',
      explanation: 'Setting all 8 host bits of 192.168.10.0/24 to 1 produces the broadcast address 192.168.10.255.'
    },
    {
      id: 'IP4-008', category: 'ipv4', difficulty: 'beginner', type: 'mcq',
      question: 'If you borrow 2 host bits from a /24 network to make /26 subnets, how many equal subnets do you create?',
      options: ['4 subnets', '2 subnets', '8 subnets', '16 subnets'],
      answer: '4 subnets',
      hint: 'Number of subnets = 2^s where s is borrowed bits.',
      explanation: 'Borrowing 2 bits yields 2^2 = 4 subnets (.0, .64, .128, and .192), each with 62 usable hosts.'
    },
    {
      id: 'IP4-009', category: 'ipv4', difficulty: 'beginner', type: 'tf',
      question: 'True or False: Public IPv4 addresses are globally routable on the Internet, whereas RFC 1918 private addresses require NAT to reach the Internet.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'ISP routers drop private source/destination addresses on the public Internet.',
      explanation: 'True. Private IPv4 addresses (10/8, 172.16/12, 192.168/16) are reused inside private networks and translated to public IPs via NAT/PAT at the edge.'
    },
    {
      id: 'IP4-010', category: 'ipv4', difficulty: 'intermediate', type: 'subnet',
      subMode: 'mcq',
      question: 'What is the Network Address for host 192.168.50.138/26?',
      options: ['192.168.50.128', '192.168.50.0', '192.168.50.64', '192.168.50.192'],
      answer: '192.168.50.128',
      hint: '/26 has mask 255.255.255.192 -> block size = 256 - 192 = 64.',
      explanation: 'Subnets of /26 increment by 64: .0, .64, .128, .192. Since 138 lies between 128 and 191, its network address is 192.168.50.128.'
    },
    {
      id: 'IP4-011', category: 'ipv4', difficulty: 'intermediate', type: 'subnet',
      subMode: 'mcq',
      question: 'What is the Broadcast Address for host 10.1.5.75/27?',
      options: ['10.1.5.95', '10.1.5.63', '10.1.5.127', '10.1.5.94'],
      answer: '10.1.5.95',
      hint: '/27 mask is 255.255.255.224 -> block size = 32 (subnets: 0, 32, 64, 96...).',
      explanation: '75 sits in the 10.1.5.64/27 subnet (next subnet is .96). Subtracting 1 from .96 gives broadcast address 10.1.5.95.'
    },
    {
      id: 'IP4-012', category: 'ipv4', difficulty: 'intermediate', type: 'subnet',
      subMode: 'fill',
      question: 'What is the dotted-decimal Subnet Mask for CIDR /28?',
      answer: '255.255.255.240',
      accept: ['255.255.255.240'],
      placeholder: '255.x.x.x',
      hint: '4 bits in the last octet: 128 + 64 + 32 + 16.',
      explanation: '/28 sets 4 bits in the fourth octet (11110000 = 128+64+32+16 = 240), yielding 255.255.255.240.'
    },
    {
      id: 'IP4-013', category: 'ipv4', difficulty: 'intermediate', type: 'mcq',
      question: 'Which CIDR prefix is most efficient for a point-to-point WAN link needing exactly 2 usable host IP addresses (conventional subnetting)?',
      options: ['/30', '/29', '/28', '/24'],
      answer: '/30',
      hint: '2^2 - 2 = 2 usable hosts.',
      explanation: 'A /30 mask (255.255.255.252) has 2 host bits: 2^2 - 2 = 2 usable addresses, minimizing IPv4 waste on router-to-router links.'
    },
    {
      id: 'IP4-014', category: 'ipv4', difficulty: 'intermediate', type: 'mcq',
      question: 'A department needs a subnet supporting at least 50 hosts. What is the smallest (most efficient) CIDR prefix you should assign using VLSM?',
      options: ['/26 (62 usable hosts)', '/27 (30 usable hosts)', '/25 (126 usable hosts)', '/28 (14 usable hosts)'],
      answer: '/26 (62 usable hosts)',
      hint: 'Find the smallest h where 2^h - 2 >= 50.',
      explanation: 'With 5 host bits (/27), 2^5 - 2 = 30 (too small). With 6 host bits (/26), 2^6 - 2 = 62 usable hosts, which fits 50 hosts with minimal waste.'
    },
    {
      id: 'IP4-015', category: 'ipv4', difficulty: 'intermediate', type: 'subnet',
      subMode: 'mcq',
      question: 'What is the First and Last usable host address in 192.168.4.32/28?',
      options: ['192.168.4.33 to 192.168.4.46', '192.168.4.32 to 192.168.4.47', '192.168.4.33 to 192.168.4.47', '192.168.4.33 to 192.168.4.62'],
      answer: '192.168.4.33 to 192.168.4.46',
      hint: 'Block size for /28 is 16 -> subnet .32 to broadcast .47.',
      explanation: '/28 has block size 16: network is .32, broadcast is .47, so usable hosts run from .33 through .46 (14 hosts).'
    },
    {
      id: 'IP4-016', category: 'ipv4', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the primary advantage of VLSM (Variable Length Subnet Masking) over fixed-length subnetting?',
      options: ['It conserves IPv4 addresses by matching each subnet size to its actual host requirements', 'It eliminates the need for routers', 'It converts IPv4 into IPv6 automatically', 'It doubles link bandwidth'],
      answer: 'It conserves IPv4 addresses by matching each subnet size to its actual host requirements',
      hint: 'Large LANs get larger masks (e.g. /25) while WAN links get /30.',
      explanation: 'VLSM allows subnets of different sizes within the same address space (allocating largest requirements first), drastically reducing wasted IP addresses.'
    },
    {
      id: 'IP4-017', category: 'ipv4', difficulty: 'intermediate', type: 'subnet',
      subMode: 'mcq',
      question: 'What is the Wildcard Mask corresponding to the subnet mask 255.255.255.224 (/27)?',
      options: ['0.0.0.31', '0.0.0.32', '0.0.0.224', '0.0.0.63'],
      answer: '0.0.0.31',
      hint: 'Subtract 255.255.255.224 from 255.255.255.255.',
      explanation: '255 - 255 = 0 for the first three octets, and 255 - 224 = 31 for the fourth octet -> 0.0.0.31.'
    },
    {
      id: 'IP4-018', category: 'ipv4', difficulty: 'advanced', type: 'subnet',
      subMode: 'mcq',
      question: 'Which subnet does the IP address 172.16.37.200/22 belong to?',
      options: ['172.16.36.0/22', '172.16.37.0/22', '172.16.32.0/22', '172.16.40.0/22'],
      answer: '172.16.36.0/22',
      hint: '/22 mask is 255.255.252.0 -> block size in 3rd octet is 256 - 252 = 4.',
      explanation: 'In the third octet, multiples of 4 are 0, 4, ..., 32, 36, 40. Since 37 falls between 36 and 39, the network is 172.16.36.0/22 (broadcast 172.16.39.255).'
    },
    {
      id: 'IP4-019', category: 'ipv4', difficulty: 'advanced', type: 'subnet',
      subMode: 'fill',
      question: 'Calculate the number of usable host addresses in a /22 IPv4 subnet.',
      answer: '1022',
      accept: ['1022', '1,022'],
      placeholder: 'Number',
      hint: '32 - 22 = 10 host bits -> 2^10 - 2.',
      explanation: 'A /22 network has 10 host bits: 2^10 - 2 = 1024 - 2 = 1022 usable host addresses.'
    },
    {
      id: 'IP4-020', category: 'ipv4', difficulty: 'advanced', type: 'diagram',
      diagram: 'vlsm_topology',
      question: 'In the VLSM diagram using 192.168.10.0/24: LAN-A needs 100 hosts (assigned 192.168.10.0/25). LAN-B needs 50 hosts. What is the next available non-overlapping VLSM subnet for LAN-B?',
      options: ['192.168.10.128/26', '192.168.10.64/26', '192.168.10.128/27', '192.168.10.192/26'],
      answer: '192.168.10.128/26',
      hint: 'LAN-A uses .0 through .127, so LAN-B starts at .128 and needs >= 50 hosts (/26 = 62 hosts).',
      explanation: '192.168.10.0/25 occupies .0–.127. The very next free address is .128, and a /26 provides 62 usable hosts (.128–.191), fitting LAN-B cleanly without overlap.'
    },
    {
      id: 'IP4-021', category: 'ipv4', difficulty: 'advanced', type: 'mcq',
      question: 'According to RFC 3021, how does a /31 subnet behave on a modern router point-to-point link?',
      options: ['Both IP addresses are usable host addresses with no network or broadcast address reserved', 'It has 0 usable hosts and can never work', 'It supports 4 usable hosts', 'It is reserved exclusively for multicast'],
      answer: 'Both IP addresses are usable host addresses with no network or broadcast address reserved',
      hint: 'Point-to-point links have only two endpoints, making broadcasts unnecessary.',
      explanation: 'RFC 3021 allows /31 prefixes on point-to-point router links so both addresses are assigned to the two router interfaces, cutting WAN IP consumption in half compared to /30.'
    },
    {
      id: 'IP4-022', category: 'ipv4', difficulty: 'advanced', type: 'mcq',
      question: 'Are 192.168.1.62/26 and 192.168.1.65/26 in the same subnet?',
      options: ['No — .62 is in the .0/26 subnet and .65 is in the .64/26 subnet', 'Yes — both belong to 192.168.1.0/26', 'Yes — both belong to 192.168.1.64/26', 'No — .65 is a broadcast address'],
      answer: 'No — .62 is in the .0/26 subnet and .65 is in the .64/26 subnet',
      hint: 'Check the /26 subnet boundary at .64 (broadcast of first subnet is .63).',
      explanation: 'Subnet 192.168.1.0/26 spans .0–.63 (.62 is the last usable host). Subnet 192.168.1.64/26 spans .64–.127 (.65 is the first usable host). They require a router to communicate.'
    },

    // ========================================================================
    // 5. IPv6 (22 Questions)
    // ========================================================================
    {
      id: 'IP6-001', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'How many bits long is an IPv6 address?',
      options: ['128 bits', '32 bits', '64 bits', '256 bits'],
      answer: '128 bits',
      hint: 'Four times the bit length of IPv4.',
      explanation: 'An IPv6 address is 128 bits long, written as eight 16-bit hexadecimal groups (hextets) separated by colons.'
    },
    {
      id: 'IP6-002', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'Which IPv6 address prefix identifies a Link-Local Unicast address?',
      options: ['fe80::/10', '2000::/3', 'ff00::/8', 'fc00::/7'],
      answer: 'fe80::/10',
      hint: 'Every IPv6-enabled interface automatically creates one starting with FE80.',
      explanation: 'IPv6 Link-Local addresses begin with fe80::/10 and are used strictly for communication on the local network segment (never routed off-link).'
    },
    {
      id: 'IP6-003', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'Which IPv6 address type is globally unique and routable across the public Internet (similar to public IPv4)?',
      options: ['Global Unicast Address (2000::/3)', 'Link-Local Address (fe80::/10)', 'Loopback Address (::1)', 'Multicast Address (ff00::/8)'],
      answer: 'Global Unicast Address (2000::/3)',
      hint: 'Currently assigned addresses typically start with 2 or 3 (e.g., 2001:db8::).',
      explanation: 'Global Unicast Addresses (GUAs) in 2000::/3 are globally unique, Internet-routable IPv6 addresses.'
    },
    {
      id: 'IP6-004', category: 'ipv6', difficulty: 'beginner', type: 'fill',
      question: 'What is the compressed IPv6 Loopback address (the IPv6 equivalent of 127.0.0.1)?',
      answer: '::1',
      accept: ['::1', '::1/128'],
      placeholder: 'e.g. ::x',
      hint: '127 zeros followed by a single 1.',
      explanation: 'The IPv6 loopback address is 0000:0000:0000:0000:0000:0000:0000:0001, compressed to ::1.'
    },
    {
      id: 'IP6-005', category: 'ipv6', difficulty: 'beginner', type: 'tf',
      question: 'True or False: IPv6 completely eliminates broadcast addresses and uses multicast instead.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'IPv6 uses unicast, multicast, and anycast — never broadcast.',
      explanation: 'True. IPv6 has no broadcast address; tasks like router discovery and address resolution use targeted multicast groups (e.g., ff02::1 all-nodes).'
    },
    {
      id: 'IP6-006', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'What is the correct compressed form of 2001:0db8:0000:0000:0000:0000:0000:0001?',
      options: ['2001:db8::1', '2001:db8:0:1', '2001::db8::1', '2001:0db8::0001'],
      answer: '2001:db8::1',
      hint: 'Omit leading zeros in every hextet and replace the contiguous all-zero block with :: once.',
      explanation: 'Dropping leading zeros gives 2001:db8:0:0:0:0:0:1, and collapsing the five consecutive zero hextets with :: produces 2001:db8::1.'
    },
    {
      id: 'IP6-007', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'How many times can the double-colon (::) shorthand appear inside a single valid IPv6 address?',
      options: ['At most once', 'Up to twice', 'As many times as needed', 'Exactly three times'],
      answer: 'At most once',
      hint: 'Using it twice would make it impossible to know how many zero groups belong in each gap.',
      explanation: 'The double-colon (::) may only be used once per IPv6 address; otherwise expanding the address back to 8 hextets would be ambiguous.'
    },
    {
      id: 'IP6-008', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'Which prefix range identifies IPv6 Multicast addresses?',
      options: ['ff00::/8', 'fe80::/10', '2000::/3', 'fd00::/8'],
      answer: 'ff00::/8',
      hint: 'Starts with two F hexadecimal digits.',
      explanation: 'All IPv6 multicast addresses begin with FF (ff00::/8), such as ff02::1 (all nodes) and ff02::2 (all routers).'
    },
    {
      id: 'IP6-009', category: 'ipv6', difficulty: 'beginner', type: 'mcq',
      question: 'Which IPv6 address type is closest in purpose to RFC 1918 private IPv4 addresses for internal local routing?',
      options: ['Unique Local Address (fc00::/7 or fd00::/8)', 'Global Unicast Address (2000::/3)', 'Anycast Address', 'Unspecified Address (::)'],
      answer: 'Unique Local Address (fc00::/7 or fd00::/8)',
      hint: 'Abbreviated ULA — routable inside a private organization, not on the public Internet.',
      explanation: 'Unique Local Addresses (ULAs, fc00::/7, typically fd00::/8) provide private internal IPv6 addressing not routed over the global Internet.'
    },
    {
      id: 'IP6-010', category: 'ipv6', difficulty: 'intermediate', type: 'fill',
      question: 'Write the fully compressed canonical form of: fe80:0000:0000:0000:020c:29ff:fe1a:004b',
      answer: 'fe80::20c:29ff:fe1a:4b',
      accept: ['fe80::20c:29ff:fe1a:4b'],
      placeholder: 'fe80::...',
      hint: 'Compress the three 0000 groups to :: and drop leading zeros from 020c and 004b.',
      explanation: 'Compressing the three consecutive 0000 hextets to :: and removing leading zeros from 020c (->20c) and 004b (->4b) yields fe80::20c:29ff:fe1a:4b.'
    },
    {
      id: 'IP6-011', category: 'ipv6', difficulty: 'intermediate', type: 'mcq',
      question: 'Why is 2001:db8::1::5 an INVALID IPv6 address?',
      options: ['It uses :: twice, creating ambiguity in the number of zero hextets', 'Hexadecimal digit "d" is invalid', 'IPv6 addresses cannot end in 5', 'It is missing a subnet mask'],
      answer: 'It uses :: twice, creating ambiguity in the number of zero hextets',
      hint: 'Count how many double colons are in the string.',
      explanation: 'Using :: more than once makes it impossible to determine how many 0000 hextets belong in the first gap versus the second gap.'
    },
    {
      id: 'IP6-012', category: 'ipv6', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the standard prefix length for almost every IPv6 LAN subnet?',
      options: ['/64', '/32', '/48', '/128'],
      answer: '/64',
      hint: 'Splits the 128-bit address evenly: 64-bit network prefix + 64-bit Interface ID.',
      explanation: 'Standard IPv6 subnets use a /64 prefix so that SLAAC and 64-bit Interface IDs work smoothly across all LANs.'
    },
    {
      id: 'IP6-013', category: 'ipv6', difficulty: 'intermediate', type: 'mcq',
      question: 'Which IPv6 mechanism replaces IPv4\'s ARP to resolve IPv6 addresses to Layer 2 MAC addresses?',
      options: ['NDP (Neighbor Discovery Protocol using ICMPv6)', 'RARP', 'BOOTP', 'IGMP'],
      answer: 'NDP (Neighbor Discovery Protocol using ICMPv6)',
      hint: 'Uses Neighbor Solicitation (NS) and Neighbor Advertisement (NA) messages.',
      explanation: 'IPv6 replaces ARP with Neighbor Discovery Protocol (NDP), which uses ICMPv6 Neighbor Solicitation and Neighbor Advertisement packets.'
    },
    {
      id: 'IP6-014', category: 'ipv6', difficulty: 'intermediate', type: 'mcq',
      question: 'How does SLAAC (Stateless Address Autoconfiguration) allow an IPv6 host to configure its own Global Unicast Address without a DHCPv6 server?',
      options: ['It combines the /64 prefix received in a Router Advertisement (RA) with its own 64-bit Interface ID', 'It broadcasts a DHCP Discover frame', 'It copies another host\'s MAC address as its full IPv6 address', 'It queries a root DNS server'],
      answer: 'It combines the /64 prefix received in a Router Advertisement (RA) with its own 64-bit Interface ID',
      hint: 'Hosts send a Router Solicitation (RS) and receive a Router Advertisement (RA).',
      explanation: 'With SLAAC, routers advertise the local /64 network prefix and default gateway via ICMPv6 RA messages, and hosts generate their own 64-bit Interface ID (random or EUI-64).'
    },
    {
      id: 'IP6-015', category: 'ipv6', difficulty: 'intermediate', type: 'mcq',
      question: 'Which IPv4-to-IPv6 transition technique runs BOTH IPv4 and IPv6 protocol stacks simultaneously on the same devices and links?',
      options: ['Dual-Stack', '6to4 Tunneling', 'NAT64', 'Static ARP'],
      answer: 'Dual-Stack',
      hint: 'Think of two protocol stacks operating side by side.',
      explanation: 'Dual-Stack is the preferred migration strategy where interfaces are configured with both IPv4 and IPv6 addresses simultaneously.'
    },
    {
      id: 'IP6-016', category: 'ipv6', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the fixed size of the basic IPv6 header compared to IPv4\'s variable 20–60 byte header?',
      options: ['Fixed 40 bytes', 'Fixed 20 bytes', 'Fixed 64 bytes', 'Variable 40–128 bytes'],
      answer: 'Fixed 40 bytes',
      hint: 'Simplified fixed header speeds up hardware routing.',
      explanation: 'IPv6 simplifies router processing by using a fixed 40-byte main header (optional features move into extension headers) and removing the header checksum.'
    },
    {
      id: 'IP6-017', category: 'ipv6', difficulty: 'intermediate', type: 'tf',
      question: 'True or False: In IPv6, intermediate routers perform packet fragmentation whenever a packet exceeds the outgoing link MTU.',
      options: ['True', 'False'],
      answer: 'False',
      hint: 'IPv6 uses Path MTU Discovery (PMTUD) by the source host.',
      explanation: 'False. IPv6 routers NEVER fragment packets; instead they send an ICMPv6 "Packet Too Big" message so the source host adjusts packet size via Path MTU Discovery.'
    },
    {
      id: 'IP6-018', category: 'ipv6', difficulty: 'advanced', type: 'mcq',
      question: 'What is the fully expanded form of 2001:db8:0:a::b:1?',
      options: [
        '2001:0db8:0000:000a:0000:0000:000b:0001',
        '2001:0db8:0000:000a:0000:000b:0001:0000',
        '2001:db80:0000:a000:0000:0000:b000:1000',
        '2001:0db8:0000:000a:0000:0000:0000:00b1'
      ],
      answer: '2001:0db8:0000:000a:0000:0000:000b:0001',
      hint: 'There are 6 visible hextets, so :: represents 2 missing 0000 hextets.',
      explanation: '6 explicit hextets leave 8 - 6 = 2 zero hextets for ::, and each group is left-padded with zeros to 4 hex digits.'
    },
    {
      id: 'IP6-019', category: 'ipv6', difficulty: 'advanced', type: 'mcq',
      question: 'When forming a 64-bit Interface ID using EUI-64 from a 48-bit MAC address, which two steps are performed?',
      options: ['Insert FFFE in the middle of the MAC and invert the 7th (U/L) bit', 'Append 0000 to the end of the MAC and reverse all bytes', 'Hash the MAC with SHA-256', 'Replace the OUI with FE80'],
      answer: 'Insert FFFE in the middle of the MAC and invert the 7th (U/L) bit',
      hint: 'Splits the 24-bit OUI and 24-bit NIC ID with 16 bits (FFFE).',
      explanation: 'Modified EUI-64 splits the 48-bit MAC in half, inserts FFFE in the centre to make 64 bits, and flips the 7th bit (Universal/Local bit) of the first byte.'
    },
    {
      id: 'IP6-020', category: 'ipv6', difficulty: 'advanced', type: 'mcq',
      question: 'Which IPv6 multicast address reaches all IPv6 routers on the local link?',
      options: ['ff02::2', 'ff02::1', 'ff02::5', 'fe80::1'],
      answer: 'ff02::2',
      hint: 'ff02::1 is all nodes; routers are #2.',
      explanation: 'Hosts send ICMPv6 Router Solicitation messages to ff02::2 (All-Routers link-local multicast) to request Router Advertisements.'
    },
    {
      id: 'IP6-021', category: 'ipv6', difficulty: 'advanced', type: 'mcq',
      question: 'Which field in the IPv6 header replaces the IPv4 TTL (Time to Live) field to prevent infinite routing loops?',
      options: ['Hop Limit', 'Flow Label', 'Traffic Class', 'Next Header'],
      answer: 'Hop Limit',
      hint: 'Its name literally describes counting router hops.',
      explanation: 'Each router decrements the 8-bit Hop Limit field by 1 and drops the packet (sending ICMPv6 Time Exceeded) if it reaches 0.'
    },
    {
      id: 'IP6-022', category: 'ipv6', difficulty: 'advanced', type: 'mcq',
      question: 'What is the purpose of DAD (Duplicate Address Detection) in IPv6?',
      options: ['Verifies that a newly generated IPv6 address is not already used by another host on the link', 'Detects duplicate DNS records on the Internet', 'Prevents duplicate Ethernet switches in STP', 'Compresses redundant IPv6 zeros'],
      answer: 'Verifies that a newly generated IPv6 address is not already used by another host on the link',
      hint: 'A host sends a Neighbor Solicitation for its own tentative address before activating it.',
      explanation: 'Before assigning an address permanently, a host sends an NDP Neighbor Solicitation to its own tentative address; if no Neighbor Advertisement replies, the address is unique.'
    },

    // ========================================================================
    // 6. ACCESS CONTROL LISTS (ACL) (22 Questions)
    // ========================================================================
    {
      id: 'ACL-001', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'Which packet field does a Standard IPv4 ACL evaluate to permit or deny traffic?',
      options: ['Source IPv4 address only', 'Destination IPv4 address only', 'Source IP, destination IP, protocol, and port', 'Layer 2 MAC address only'],
      answer: 'Source IPv4 address only',
      hint: 'Standard ACLs are the simplest filter type.',
      explanation: 'Standard IPv4 ACLs (numbered 1–99 and 1300–1999) filter packets solely based on the Source IPv4 address.'
    },
    {
      id: 'ACL-002', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'Which numbered range identifies an Extended IPv4 ACL in Cisco IOS?',
      options: ['100–199 (and 2000–2699)', '1–99 (and 1300–1999)', '1–4094', '500–599'],
      answer: '100–199 (and 2000–2699)',
      hint: 'Standard ACLs start at 1; Extended ACLs start at 100.',
      explanation: 'Cisco IOS reserves ACL numbers 100–199 and expanded range 2000–2699 for Extended IPv4 ACLs.'
    },
    {
      id: 'ACL-003', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'What hidden rule automatically exists at the very end of every Cisco ACL?',
      options: ['Implicit deny any', 'Implicit permit any', 'Implicit log all', 'Implicit forward to gateway'],
      answer: 'Implicit deny any',
      hint: 'If a packet matches none of your explicit statements, it is dropped.',
      explanation: 'Every ACL terminates with an invisible "deny any" statement. Therefore, an ACL must contain at least one permit statement or all traffic will be blocked.'
    },
    {
      id: 'ACL-004', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'In what order does a router process statements (ACEs) inside an ACL?',
      options: ['Top-down sequentially, stopping immediately at the first match', 'Bottom-up, stopping at the last match', 'Most specific wildcard first, regardless of line order', 'Randomly per packet'],
      answer: 'Top-down sequentially, stopping immediately at the first match',
      hint: 'First match wins — so specific rules must be placed BEFORE general rules!',
      explanation: 'ACLs evaluate Access Control Entries (ACEs) top-to-bottom. As soon as a packet matches an entry, that permit/deny action executes and remaining lines are ignored.'
    },
    {
      id: 'ACL-005', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'In an ACL wildcard mask, what does a binary 0 bit mean versus a binary 1 bit?',
      options: ['0 means the bit MUST match; 1 means ignore (don\'t care)', '1 means the bit MUST match; 0 means ignore', '0 means deny; 1 means permit', 'Wildcard masks are identical to subnet masks'],
      answer: '0 means the bit MUST match; 1 means ignore (don\'t care)',
      hint: 'Wildcard masks are the bitwise inverse of subnet masks.',
      explanation: 'In wildcard masks, 0 = check/match this bit strictly, and 1 = ignore this bit. Thus 0.0.0.0 matches one exact host and 255.255.255.255 matches any IP.'
    },
    {
      id: 'ACL-006', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'As a Cisco best practice, where should a Standard ACL be placed?',
      options: ['As close to the DESTINATION as possible', 'As close to the SOURCE as possible', 'Only on loopback interfaces', 'Only on the ISP\'s border router'],
      answer: 'As close to the DESTINATION as possible',
      hint: 'Because it only checks source IP, placing it near the source would block that host from reaching ALL other destinations.',
      explanation: 'Standard ACLs only filter by source IP, so placing them closest to the destination prevents accidentally blocking traffic meant for other networks.'
    },
    {
      id: 'ACL-007', category: 'acl', difficulty: 'beginner', type: 'mcq',
      question: 'As a Cisco best practice, where should an Extended ACL be placed?',
      options: ['As close to the SOURCE as possible', 'As close to the DESTINATION as possible', 'Only in the outbound direction on VLAN 1', 'On a Layer 2 switch access port'],
      answer: 'As close to the SOURCE as possible',
      hint: 'Drop unwanted specific traffic early before it wastes network bandwidth.',
      explanation: 'Extended ACLs specify exact source, destination, protocol, and port, so placing them close to the source drops unwanted packets immediately without wasting backbone bandwidth.'
    },
    {
      id: 'ACL-008', category: 'acl', difficulty: 'beginner', type: 'fill',
      question: 'Which Cisco ACL keyword is shorthand for the wildcard mask 0.0.0.0 (matching one exact IP address)?',
      answer: 'host',
      accept: ['host'],
      placeholder: '4-letter keyword',
      hint: 'Example: permit ____ 192.168.1.10',
      explanation: 'The keyword "host" before an IP address (e.g., host 192.168.1.10) is shorthand for 192.168.1.10 0.0.0.0.'
    },
    {
      id: 'ACL-009', category: 'acl', difficulty: 'beginner', type: 'tf',
      question: 'True or False: You can apply only ONE inbound IPv4 ACL and ONE outbound IPv4 ACL per router interface at the same time.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Remember the "Three Ps": One ACL Per protocol, Per direction, Per interface.',
      explanation: 'True. Cisco IOS follows the "Three Ps" rule: at most one ACL per protocol (e.g., IPv4), per direction (in or out), per interface.'
    },
    {
      id: 'ACL-010', category: 'acl', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the difference between applying an ACL inbound ("in") versus outbound ("out") on a router interface?',
      options: ['Inbound filters packets BEFORE routing lookup; outbound filters packets AFTER routing lookup right before leaving the exit interface', 'Inbound filters outgoing packets; outbound filters incoming packets', 'Inbound only works with Standard ACLs', 'There is no functional difference'],
      answer: 'Inbound filters packets BEFORE routing lookup; outbound filters packets AFTER routing lookup right before leaving the exit interface',
      hint: 'Think from the router\'s perspective: entering the interface vs leaving the interface.',
      explanation: 'Inbound ("in") inspects packets as they enter an interface prior to routing. Outbound ("out") inspects packets already routed to that exit interface right before serialization.'
    },
    {
      id: 'ACL-011', category: 'acl', difficulty: 'intermediate', type: 'cisco',
      code: 'access-list 10 deny 192.168.10.5 0.0.0.0\naccess-list 10 permit 192.168.10.0 0.0.0.255\n!\ninterface GigabitEthernet0/1\n ip access-group 10 out',
      question: 'Inspect the Cisco IOS configuration above. What happens to packets sent from 192.168.10.25 exiting GigabitEthernet0/1?',
      options: ['Permitted — matches line 2', 'Denied — matches line 1', 'Denied — hits implicit deny any', 'Permitted — ACL 10 is not applied'],
      answer: 'Permitted — matches line 2',
      hint: 'Check line 1 first (only matches .5), then check line 2 (.0 with wildcard 0.0.0.255).',
      explanation: '192.168.10.25 does not match line 1 (host .5), so evaluation continues to line 2 which permits all hosts in 192.168.10.0/24.'
    },
    {
      id: 'ACL-012', category: 'acl', difficulty: 'intermediate', type: 'cisco',
      code: 'access-list 110 permit tcp 10.1.1.0 0.0.0.255 host 172.16.5.10 eq 443\naccess-list 110 deny ip any any',
      question: 'What traffic does ACL 110 permit?',
      options: ['HTTPS traffic from subnet 10.1.1.0/24 to server 172.16.5.10 only', 'All TCP traffic from any host to 172.16.5.10', 'HTTP (port 80) traffic from 10.1.1.0/24', 'ICMP pings from 10.1.1.0/24 to 172.16.5.10'],
      answer: 'HTTPS traffic from subnet 10.1.1.0/24 to server 172.16.5.10 only',
      hint: 'eq 443 matches TCP destination port 443 (HTTPS).',
      explanation: 'Line 1 permits only TCP port 443 (HTTPS) from source 10.1.1.0/24 to destination host 172.16.5.10; line 2 explicitly denies everything else.'
    },
    {
      id: 'ACL-013', category: 'acl', difficulty: 'intermediate', type: 'mcq',
      question: 'Which wildcard mask matches the entire subnet 192.168.20.0/26 (mask 255.255.255.192)?',
      options: ['0.0.0.63', '0.0.0.192', '0.0.0.31', '0.0.0.255'],
      answer: '0.0.0.63',
      hint: 'Subtract 255.255.255.192 from 255.255.255.255.',
      explanation: '255 - 192 = 63, so wildcard mask 0.0.0.63 matches addresses 192.168.20.0 through 192.168.20.63.'
    },
    {
      id: 'ACL-014', category: 'acl', difficulty: 'intermediate', type: 'mcq',
      question: 'Which Cisco IOS command applies an IPv4 ACL to virtual terminal (SSH/Telnet) lines rather than a physical interface?',
      options: ['access-class 10 in', 'ip access-group 10 in', 'switchport access-list 10', 'vty filter-list 10'],
      answer: 'access-class 10 in',
      hint: 'Physical interfaces use ip access-group; VTY lines use access-____.',
      explanation: 'Under "line vty 0 4", the command "access-class <name|number> in" restricts which source IPs may remotely manage the router via SSH or Telnet.'
    },
    {
      id: 'ACL-015', category: 'acl', difficulty: 'intermediate', type: 'mcq',
      question: 'What is a key administrative advantage of Named ACLs over classic Numbered ACLs?',
      options: ['You can give them descriptive names and easily edit or delete individual sequence-numbered entries', 'Named ACLs run 10× faster in hardware', 'Named ACLs do not have an implicit deny', 'Named ACLs can filter encrypted payloads'],
      answer: 'You can give them descriptive names and easily edit or delete individual sequence-numbered entries',
      hint: 'Think readability and inserting line 15 between 10 and 20.',
      explanation: 'Named ACLs (e.g., "ip access-list extended BLOCK_GUEST_HTTP") provide self-documenting names and allow inserting/removing single lines via sequence numbers.'
    },
    {
      id: 'ACL-016', category: 'acl', difficulty: 'intermediate', type: 'cisco',
      code: 'ip access-list standard BLOCK_HOST\n permit 192.168.1.0 0.0.0.255\n deny host 192.168.1.50',
      question: 'Troubleshooting: An administrator created this ACL to block 192.168.1.50 while allowing the rest of 192.168.1.0/24, yet 192.168.1.50 is STILL allowed! Why?',
      options: ['The general permit rule comes first and matches 192.168.1.50 before the specific deny line is ever reached', 'The keyword "host" is invalid in standard ACLs', 'Standard ACLs cannot deny traffic', 'The wildcard mask should be 255.255.255.0'],
      answer: 'The general permit rule comes first and matches 192.168.1.50 before the specific deny line is ever reached',
      hint: 'Remember top-down first-match ordering!',
      explanation: 'Because 192.168.1.50 matches "permit 192.168.1.0 0.0.0.255" on line 1, the router permits it immediately and never evaluates line 2. The specific "deny host 192.168.1.50" must come first.'
    },
    {
      id: 'ACL-017', category: 'acl', difficulty: 'intermediate', type: 'mcq',
      question: 'Which Cisco IOS command verifies which ACLs are configured AND shows how many packets matched each line?',
      options: ['show access-lists', 'show ip route', 'show mac address-table', 'show vlan brief'],
      answer: 'show access-lists',
      hint: 'Displays match counters like "(42 matches)" next to each ACE.',
      explanation: '"show access-lists" displays every configured ACL with sequence numbers and real-time packet match counters; "show ip interface" confirms where each ACL is applied.'
    },
    {
      id: 'ACL-018', category: 'acl', difficulty: 'advanced', type: 'cisco',
      code: 'ip access-list extended WEB_ONLY\n 10 deny tcp host 10.0.0.50 any eq 80\n 20 deny tcp host 10.0.0.50 any eq 443',
      question: 'An engineer applies WEB_ONLY inbound on GigabitEthernet0/0 to stop 10.0.0.50 from browsing the web. Suddenly NO user on that LAN can access ANY network resource. Why?',
      options: ['There is no "permit ip any any" statement, so the implicit deny at the end drops all other traffic', 'Port 443 uses UDP instead of TCP', 'Extended ACLs cannot be applied inbound', 'Sequence numbers 10 and 20 conflict'],
      answer: 'There is no "permit ip any any" statement, so the implicit deny at the end drops all other traffic',
      hint: 'What happens to packets that do not match lines 10 or 20?',
      explanation: 'An ACL containing only deny statements blocks 100% of traffic because of the implicit deny any at the bottom. Adding "30 permit ip any any" fixes the issue.'
    },
    {
      id: 'ACL-019', category: 'acl', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: You want to match ONLY the four contiguous /24 networks 192.168.16.0/24, 192.168.17.0/24, 192.168.18.0/24, and 192.168.19.0/24 in a single ACL statement. Which address and wildcard pair is correct?',
      options: ['192.168.16.0 0.0.3.255', '192.168.16.0 0.0.4.255', '192.168.16.0 0.0.15.255', '192.168.16.0 0.0.252.255'],
      answer: '192.168.16.0 0.0.3.255',
      hint: '4 networks = block size 4 -> wildcard octet = 4 - 1 = 3.',
      explanation: '16 in binary is 00010000. Wildcard 3 (00000011) ignores the last 2 bits of the 3rd octet, matching 16, 17, 18, and 19 exactly.'
    },
    {
      id: 'ACL-020', category: 'acl', difficulty: 'advanced', type: 'mcq',
      question: 'What does the "established" keyword at the end of an extended TCP ACL entry do?',
      options: ['Permits returning TCP packets that have the ACK or RST flag set (part of an already-initiated session)', 'Blocks all new and existing TCP sessions', 'Forces TLS encryption on the session', 'Matches only UDP traffic'],
      answer: 'Permits returning TCP packets that have the ACK or RST flag set (part of an already-initiated session)',
      hint: 'Used in stateless ACLs to allow return traffic for outbound-initiated TCP connections.',
      explanation: '"permit tcp any any established" matches TCP segments with ACK or RST bits set, letting replies return while blocking unsolicited external SYN connection attempts.'
    },
    {
      id: 'ACL-021', category: 'acl', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: Host 10.10.10.20 (on R1 G0/0) pings 10.20.20.50 (on R1 G0/1). You want to block ONLY pings initiated by 10.10.10.20 while still letting 10.20.20.50 ping 10.10.10.20. Which extended ACL rule applied inbound on G0/0 achieves this?',
      options: ['deny icmp host 10.10.10.20 host 10.20.20.50 echo', 'deny icmp host 10.10.10.20 host 10.20.20.50 echo-reply', 'deny icmp any any', 'deny ip host 10.10.10.20 any'],
      answer: 'deny icmp host 10.10.10.20 host 10.20.20.50 echo',
      hint: 'Outbound ping requests are ICMP "echo"; replies to someone else\'s ping are "echo-reply".',
      explanation: 'Blocking ICMP "echo" (followed by permit ip any any) stops 10.10.10.20 from initiating pings while still allowing its "echo-reply" packets back when 10.20.20.50 pings it.'
    },
    {
      id: 'ACL-022', category: 'acl', difficulty: 'advanced', type: 'tf',
      question: 'True or False: An outbound ACL applied to a router\'s own interface also filters traffic generated locally by that router itself.',
      options: ['True', 'False'],
      answer: 'False',
      hint: 'Cisco IOS outbound interface ACLs only inspect transit (routed) traffic, not router-originated packets.',
      explanation: 'False. By design in Cisco IOS, outbound ACLs on an interface do NOT filter packets originated locally by the router itself (such as router pings or routing updates).'
    },

    // ========================================================================
    // 7. NETWORK SERVERS & SERVICES (22 Questions)
    // ========================================================================
    {
      id: 'SRV-001', category: 'servers', difficulty: 'beginner', type: 'mcq',
      question: 'Which network service automatically assigns IP addresses, subnet masks, default gateways, and DNS servers to client devices?',
      options: ['DHCP (Dynamic Host Configuration Protocol)', 'DNS (Domain Name System)', 'FTP (File Transfer Protocol)', 'SMTP (Simple Mail Transfer Protocol)'],
      answer: 'DHCP (Dynamic Host Configuration Protocol)',
      hint: 'Eliminates manual IP entry on every laptop and phone.',
      explanation: 'DHCP dynamically leases IPv4 configuration parameters (IP, mask, gateway, DNS) to clients when they join a network.'
    },
    {
      id: 'SRV-002', category: 'servers', difficulty: 'beginner', type: 'mcq',
      question: 'What is the primary function of a DNS (Domain Name System) server?',
      options: ['Translate human-readable domain names (e.g., www.example.com) into IP addresses', 'Encrypt website traffic with TLS certificates', 'Assign MAC addresses to Ethernet switches', 'Block malware packets at the perimeter'],
      answer: 'Translate human-readable domain names (e.g., www.example.com) into IP addresses',
      hint: 'Often called the "phonebook of the Internet".',
      explanation: 'DNS resolves domain names into IPv4 (A) and IPv6 (AAAA) addresses so browsers and apps can connect without users memorizing numbers.'
    },
    {
      id: 'SRV-003', category: 'servers', difficulty: 'beginner', type: 'order',
      question: 'Order the four messages of the DHCPv4 lease process (DORA) from step 1 to step 4.',
      items: ['Discover', 'Offer', 'Request', 'Acknowledge'],
      answer: ['Discover', 'Offer', 'Request', 'Acknowledge'],
      hint: 'Spells out the mnemonic D-O-R-A.',
      explanation: 'DHCPv4 follows DORA: Client broadcasts Discover -> Server sends Offer -> Client broadcasts Request -> Server confirms with Acknowledge (ACK).'
    },
    {
      id: 'SRV-004', category: 'servers', difficulty: 'beginner', type: 'mcq',
      question: 'Which protocol is specifically used to SEND outgoing email from a client or between mail servers?',
      options: ['SMTP (Simple Mail Transfer Protocol)', 'POP3', 'IMAP', 'SNMP'],
      answer: 'SMTP (Simple Mail Transfer Protocol)',
      hint: 'Uses TCP port 25 (server-to-server) or 587 (client submission).',
      explanation: 'SMTP pushes/relays outgoing email messages, whereas POP3 and IMAP retrieve incoming email from a mailbox server.'
    },
    {
      id: 'SRV-005', category: 'servers', difficulty: 'beginner', type: 'mcq',
      question: 'Why is SFTP strongly preferred over traditional FTP for transferring sensitive files across the Internet?',
      options: ['SFTP encrypts both authentication credentials and file data over SSH (port 22), while standard FTP sends them in cleartext', 'FTP cannot transfer binary files', 'SFTP uses UDP so it needs no login', 'FTP only works on IPv6'],
      answer: 'SFTP encrypts both authentication credentials and file data over SSH (port 22), while standard FTP sends them in cleartext',
      hint: 'Standard FTP transmits usernames, passwords, and files unencrypted.',
      explanation: 'SFTP (SSH File Transfer Protocol) runs inside an encrypted SSH tunnel on TCP port 22, protecting credentials and data from eavesdropping.'
    },
    {
      id: 'SRV-006', category: 'servers', difficulty: 'beginner', type: 'mcq',
      question: 'What is the key advantage of IMAP over POP3 for users checking email across a phone, tablet, and laptop?',
      options: ['IMAP keeps messages and folder states synchronized on the mail server across all devices', 'POP3 requires a paid license', 'IMAP sends email without needing SMTP', 'POP3 cannot download attachments'],
      answer: 'IMAP keeps messages and folder states synchronized on the mail server across all devices',
      hint: 'POP3 traditionally downloads and removes mail to one local device.',
      explanation: 'IMAP manages mail directly on the server so read status, folders, and sent items stay synchronized across multiple devices.'
    },
    {
      id: 'SRV-007', category: 'servers', difficulty: 'beginner', type: 'mcq',
      question: 'Which HTTP status code means the requested web page was NOT found on the web server?',
      options: ['404 Not Found', '200 OK', '301 Moved Permanently', '500 Internal Server Error'],
      answer: '404 Not Found',
      hint: 'One of the most famous error numbers on the Web.',
      explanation: 'HTTP 404 indicates the client successfully reached the server, but the requested URL resource does not exist.'
    },
    {
      id: 'SRV-008', category: 'servers', difficulty: 'beginner', type: 'match',
      question: 'Match each network server/service to its primary well-known port number.',
      pairs: [
        { left: 'FTP Control', right: '21' },
        { left: 'SFTP / SSH', right: '22' },
        { left: 'DHCP Server', right: '67' },
        { left: 'SMB File Sharing', right: '445' }
      ],
      hint: 'FTP control is 21 (data is 20), DHCP server listens on UDP 67 (client 68).',
      explanation: 'FTP Control = TCP 21, SFTP/SSH = TCP 22, DHCP Server = UDP 67, and SMB/CIFS = TCP 445.'
    },
    {
      id: 'SRV-009', category: 'servers', difficulty: 'beginner', type: 'fill',
      question: 'Which DNS record type maps a hostname directly to an IPv4 address (single capital letter)?',
      answer: 'A',
      accept: ['A', 'A record'],
      placeholder: 'Record type',
      hint: 'IPv6 uses four of this letter (AAAA).',
      explanation: 'An A (Address) record maps a domain name to a 32-bit IPv4 address, whereas an AAAA record maps to a 128-bit IPv6 address.'
    },
    {
      id: 'SRV-010', category: 'servers', difficulty: 'beginner', type: 'tf',
      question: 'True or False: A forward proxy server sits between internal clients and the Internet, forwarding web requests on behalf of clients for caching, filtering, and anonymity.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Clients connect to the proxy, and the proxy fetches the web page for them.',
      explanation: 'True. A forward proxy acts as an intermediary for outbound client requests, providing content filtering, URL logging, and caching.'
    },
    {
      id: 'SRV-011', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'Which DNS record type specifies the mail servers responsible for receiving email for a domain?',
      options: ['MX (Mail Exchanger)', 'CNAME (Canonical Name)', 'PTR (Pointer)', 'TXT (Text)'],
      answer: 'MX (Mail Exchanger)',
      hint: 'Includes a priority value so backup mail servers can take over if the primary is down.',
      explanation: 'MX records tell sending SMTP servers which mail exchanger hostnames accept email for a domain and in what priority order.'
    },
    {
      id: 'SRV-012', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'What does a DNS CNAME (Canonical Name) record do?',
      options: ['Creates an alias that points one domain name to another domain name', 'Maps an IP address back to a hostname', 'Stores the authoritative name server IP', 'Configures a DHCP lease time'],
      answer: 'Creates an alias that points one domain name to another domain name',
      hint: 'Example: www.example.com -> example.com.',
      explanation: 'A CNAME record maps an alias domain name to a canonical (true) domain name so IP changes only need updating on the primary A/AAAA record.'
    },
    {
      id: 'SRV-013', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the purpose of a DNS PTR (Pointer) record?',
      options: ['Reverse DNS lookup: resolves an IP address back to a domain name', 'Points a domain to an IPv6 address', 'Redirects HTTP to HTTPS', 'Verifies SSH host keys'],
      answer: 'Reverse DNS lookup: resolves an IP address back to a domain name',
      hint: 'Opposite of an A record; heavily used for anti-spam verification.',
      explanation: 'PTR records reside in reverse lookup zones (in-addr.arpa / ip6.arpa) to map IP addresses back to hostnames.'
    },
    {
      id: 'SRV-014', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'Because DHCP Discover is a Layer 2/3 broadcast that routers normally block, what Cisco IOS router command relays DHCP requests to a centralized DHCP server on another subnet?',
      options: ['ip helper-address <server-ip>', 'ip dhcp forward-broadcast', 'ip relay-agent enable', 'dhcp snooping trust'],
      answer: 'ip helper-address <server-ip>',
      hint: 'Configured on the router interface facing the DHCP clients.',
      explanation: 'Configuring "ip helper-address <DHCP-Server-IP>" on the client-facing router interface converts DHCP broadcasts into unicast packets directed to the central DHCP server.'
    },
    {
      id: 'SRV-015', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'How does a Reverse Proxy differ from a Forward Proxy?',
      options: ['A reverse proxy sits in front of web servers to handle load balancing, SSL termination, and protection on behalf of the servers', 'A reverse proxy only works for FTP uploads', 'A reverse proxy slows down web servers intentionally', 'They are identical devices'],
      answer: 'A reverse proxy sits in front of web servers to handle load balancing, SSL termination, and protection on behalf of the servers',
      hint: 'Services like Nginx, HAProxy, and Cloudflare act as reverse proxies in front of backend servers.',
      explanation: 'While a forward proxy represents clients going out, a reverse proxy represents backend servers facing incoming clients — providing load balancing, TLS offloading, and DDoS shielding.'
    },
    {
      id: 'SRV-016', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'Which two authentication protocols are widely used for centralized AAA (Authentication, Authorization, Accounting) on enterprise network devices?',
      options: ['RADIUS and TACACS+', 'DHCP and DNS', 'SMTP and POP3', 'ARP and ICMP'],
      answer: 'RADIUS and TACACS+',
      hint: 'One uses UDP (often for Wi-Fi/802.1X); the Cisco-developed one uses TCP and encrypts the entire packet.',
      explanation: 'RADIUS (UDP 1812/1813) and TACACS+ (TCP 49) centralize AAA logins for Wi-Fi users, VPNs, routers, and switches.'
    },
    {
      id: 'SRV-017', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'Which lightweight UDP-based file transfer protocol (port 69) has no built-in authentication and is commonly used on local LANs to back up router configs or boot PXE images?',
      options: ['TFTP (Trivial File Transfer Protocol)', 'SFTP', 'FTPS', 'SCP'],
      answer: 'TFTP (Trivial File Transfer Protocol)',
      hint: 'Starts with "Trivial".',
      explanation: 'TFTP runs over UDP port 69 with minimal code footprint and no login prompt, making it ideal for trusted local LAN boot/firmware transfers.'
    },
    {
      id: 'SRV-018', category: 'servers', difficulty: 'intermediate', type: 'mcq',
      question: 'Which server protocol keeps all network device system clocks synchronized so security logs and Kerberos tickets remain accurate?',
      options: ['NTP (Network Time Protocol)', 'SNMP', 'Syslog', 'NetFlow'],
      answer: 'NTP (Network Time Protocol)',
      hint: 'Uses UDP port 123 and Stratum levels.',
      explanation: 'NTP synchronizes clocks across servers, routers, and workstations via hierarchical Stratum time sources.'
    },
    {
      id: 'SRV-019', category: 'servers', difficulty: 'advanced', type: 'mcq',
      question: 'What is a major difference between RADIUS and TACACS+ for network device administration?',
      options: ['TACACS+ uses TCP, separates Authentication/Authorization/Accounting, and encrypts the entire payload; RADIUS uses UDP and encrypts only the password', 'RADIUS encrypts the entire payload while TACACS+ sends plaintext', 'TACACS+ only supports Wi-Fi clients', 'RADIUS cannot perform accounting'],
      answer: 'TACACS+ uses TCP, separates Authentication/Authorization/Accounting, and encrypts the entire payload; RADIUS uses UDP and encrypts only the password',
      hint: 'TACACS+ allows granular per-command CLI authorization on Cisco routers.',
      explanation: 'TACACS+ (TCP 49) encrypts the full packet body and decouples AAA for fine-grained CLI command authorization, whereas RADIUS (UDP) combines Auth+Authz and encrypts only the password field.'
    },
    {
      id: 'SRV-020', category: 'servers', difficulty: 'advanced', type: 'mcq',
      question: 'At what percentage of its DHCP lease time (Timer T1) does a DHCP client first attempt to renew its lease via unicast directly with the original DHCP server?',
      options: ['50% of the lease duration', '10% of the lease duration', '87.5% of the lease duration', '100% after the lease expires'],
      answer: '50% of the lease duration',
      hint: 'T1 is halfway through the lease; T2 (rebinding broadcast) is at 87.5%.',
      explanation: 'At 50% (T1), the client unicasts a DHCP Request to renew its IP. If unreachable, at 87.5% (T2) it broadcasts a rebind request to any available DHCP server.'
    },
    {
      id: 'SRV-021', category: 'servers', difficulty: 'advanced', type: 'mcq',
      question: 'In DNS resolution, what is the difference between a Recursive query and an Iterative query?',
      options: ['In a recursive query, the DNS server takes responsibility for returning the final answer; in an iterative query, a server returns the best referral it knows (e.g., TLD server)', 'Iterative queries only return IPv6 records', 'Recursive queries bypass caching completely', 'They are identical'],
      answer: 'In a recursive query, the DNS server takes responsibility for returning the final answer; in an iterative query, a server returns the best referral it knows (e.g., TLD server)',
      hint: 'Your PC sends a recursive query to your ISP/local resolver; the resolver then sends iterative queries to Root -> TLD -> Authoritative servers.',
      explanation: 'Stub resolvers ask their DNS resolver recursively ("find me the answer"), and the resolver performs iterative queries down the DNS hierarchy (Root -> TLD -> Authoritative).'
    },
    {
      id: 'SRV-022', category: 'servers', difficulty: 'advanced', type: 'mcq',
      question: 'Why does standard FTP require TWO separate TCP ports (21 and 20 in active mode)?',
      options: ['Port 21 carries control commands (login, directory listing) while port 20 carries the actual file data transfer', 'Port 21 is for uploads and port 20 is for downloads only', 'Port 20 is encrypted and port 21 is unencrypted', 'Port 21 is IPv4 and port 20 is IPv6'],
      answer: 'Port 21 carries control commands (login, directory listing) while port 20 carries the actual file data transfer',
      hint: 'FTP separates its control channel from its data channel.',
      explanation: 'FTP maintains a persistent control connection on TCP port 21 for commands/responses and opens separate data connections (TCP 20 in active mode, or ephemeral ports in passive mode) for files.'
    },

    // ========================================================================
    // 8. SWITCHING & ROUTING (22 Questions)
    // ========================================================================
    {
      id: 'SWR-001', category: 'switching', difficulty: 'beginner', type: 'mcq',
      question: 'What is the primary purpose of creating VLANs (Virtual Local Area Networks) on a switch?',
      options: ['Logically segment a physical switch into multiple separate broadcast domains for security and performance', 'Increase the physical cable length beyond 100 metres', 'Replace the need for IP addresses', 'Disable MAC address learning'],
      answer: 'Logically segment a physical switch into multiple separate broadcast domains for security and performance',
      hint: 'Each VLAN acts like its own independent LAN and subnet.',
      explanation: 'VLANs logically isolate departments (e.g., Finance, Guest, Voice) into separate broadcast domains on the same switch hardware.'
    },
    {
      id: 'SWR-002', category: 'switching', difficulty: 'beginner', type: 'mcq',
      question: 'What is the difference between a switch Access port and a Trunk port?',
      options: ['An access port carries traffic for a single VLAN (usually to an end device); a trunk port carries traffic for multiple VLANs between switches or to a router', 'An access port carries multiple VLANs; a trunk port connects to one PC', 'Trunk ports only operate at 10 Mbps', 'Access ports use 802.1Q tags on every frame'],
      answer: 'An access port carries traffic for a single VLAN (usually to an end device); a trunk port carries traffic for multiple VLANs between switches or to a router',
      hint: 'End devices like PCs connect to Access ports; Switch-to-Switch uplinks are Trunk ports.',
      explanation: 'Access ports belong to a single untagged VLAN for end hosts, whereas trunk ports multiplex multiple VLANs across one link using IEEE 802.1Q tags.'
    },
    {
      id: 'SWR-003', category: 'switching', difficulty: 'beginner', type: 'fill',
      question: 'Which IEEE standard defines VLAN tagging across Ethernet trunk links (e.g. 802.xx)?',
      answer: '802.1Q',
      accept: ['802.1Q', 'IEEE 802.1Q', 'dot1q'],
      placeholder: 'e.g. 802.1x',
      hint: 'Often nicknamed "dot1q".',
      explanation: 'IEEE 802.1Q inserts a 4-byte VLAN tag (including a 12-bit VLAN ID) into Ethernet frames traversing trunk links.'
    },
    {
      id: 'SWR-004', category: 'switching', difficulty: 'beginner', type: 'mcq',
      question: 'How does an Ethernet switch learn which MAC addresses live behind each port?',
      options: ['By inspecting the SOURCE MAC address of every incoming frame', 'By inspecting the DESTINATION IP address of incoming packets', 'By querying a DNS server', 'By reading the DHCP lease file'],
      answer: 'By inspecting the SOURCE MAC address of every incoming frame',
      hint: 'If a frame arrives on port Fa0/3 from MAC AA:BB..., the switch records AA:BB... -> Fa0/3.',
      explanation: 'Switches dynamically build their MAC (CAM) table by recording the source MAC address and ingress port of every received frame.'
    },
    {
      id: 'SWR-005', category: 'switching', difficulty: 'beginner', type: 'mcq',
      question: 'What is the role of ARP (Address Resolution Protocol) in an IPv4 LAN?',
      options: ['Resolves a known IPv4 address into its corresponding Layer 2 MAC address', 'Resolves a domain name into an IPv4 address', 'Computes shortest paths across WAN routers', 'Assigns VLAN IDs to switch ports'],
      answer: 'Resolves a known IPv4 address into its corresponding Layer 2 MAC address',
      hint: 'Broadcasts "Who has 192.168.1.1? Tell 192.168.1.50".',
      explanation: 'ARP broadcasts a Layer 2 request asking for the hardware MAC address belonging to a target local IPv4 address, then caches the unicast ARP reply.'
    },
    {
      id: 'SWR-006', category: 'switching', difficulty: 'beginner', type: 'mcq',
      question: 'What problem does Spanning Tree Protocol (STP) prevent in switched networks with redundant links?',
      options: ['Layer 2 switching loops and broadcast storms', 'IPv4 address exhaustion', 'DNS cache poisoning', 'TCP segment reordering'],
      answer: 'Layer 2 switching loops and broadcast storms',
      hint: 'Redundant switch paths without loop prevention cause broadcasts to circulate forever.',
      explanation: 'STP (IEEE 802.1D / RSTP 802.1w) elects a Root Bridge and logically blocks redundant paths to maintain a loop-free Layer 2 topology while keeping backups ready for failover.'
    },
    {
      id: 'SWR-007', category: 'switching', difficulty: 'beginner', type: 'mcq',
      question: 'What is a Default Route (0.0.0.0/0) used for in an IPv4 routing table?',
      options: ['Gateway of last resort: forwards packets whose destination matches no more-specific route in the table', 'Drops all unknown traffic', 'Forces all traffic to stay inside VLAN 1', 'Blocks Internet access'],
      answer: 'Gateway of last resort: forwards packets whose destination matches no more-specific route in the table',
      hint: 'Commonly points toward your ISP or corporate core router.',
      explanation: 'The quad-zero default route (0.0.0.0 0.0.0.0) matches any destination IP when no more specific route exists, forwarding Internet-bound traffic to the upstream gateway.'
    },
    {
      id: 'SWR-008', category: 'switching', difficulty: 'beginner', type: 'tf',
      question: 'True or False: Hosts in VLAN 10 and VLAN 20 can communicate directly through a pure Layer 2 switch without any Layer 3 routing device.',
      options: ['True', 'False'],
      answer: 'False',
      hint: 'Different VLANs are different broadcast domains / IP subnets.',
      explanation: 'False. Inter-VLAN communication requires a Layer 3 device — either a router (Router-on-a-Stick) or a Layer 3 multilayer switch with SVIs.'
    },
    {
      id: 'SWR-009', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'What happens when a switch receives a unicast frame whose destination MAC address is NOT yet in its MAC address table?',
      options: ['It floods the frame out of all ports in that VLAN EXCEPT the port it arrived on', 'It immediately drops the frame', 'It sends an ICMP Destination Unreachable message', 'It returns the frame back out the receiving port'],
      answer: 'It floods the frame out of all ports in that VLAN EXCEPT the port it arrived on',
      hint: 'This behavior is called "Unknown Unicast Flooding".',
      explanation: 'For unknown unicast frames, the switch floods the frame out every other active port in the same VLAN so the destination can reply and be learned.'
    },
    {
      id: 'SWR-010', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'In a "Router-on-a-Stick" inter-VLAN routing design, how does a single physical router GigabitEthernet interface route traffic for multiple VLANs?',
      options: ['By configuring logical subinterfaces (e.g., G0/0.10, G0/0.20) with 802.1Q encapsulation connected to a switch trunk port', 'By disabling VLANs on the switch', 'By running DHCP on VLAN 1 only', 'By replacing the router with a hub'],
      answer: 'By configuring logical subinterfaces (e.g., G0/0.10, G0/0.20) with 802.1Q encapsulation connected to a switch trunk port',
      hint: 'Each subinterface gets "encapsulation dot1Q <vlan-id>" and serves as that VLAN\'s default gateway.',
      explanation: 'Router-on-a-Stick splits one physical trunked router interface into logical subinterfaces, each tagged for a specific VLAN and acting as its Layer 3 default gateway.'
    },
    {
      id: 'SWR-011', category: 'switching', difficulty: 'intermediate', type: 'cisco',
      code: 'R1(config)# ip route 192.168.50.0 255.255.255.0 10.0.0.2',
      question: 'What does this Cisco IOS command configure on Router R1?',
      options: ['A static route to network 192.168.50.0/24 via next-hop router 10.0.0.2', 'A default route to the Internet', 'An ACL permitting 192.168.50.0/24', 'A DHCP pool for 10.0.0.2'],
      answer: 'A static route to network 192.168.50.0/24 via next-hop router 10.0.0.2',
      hint: 'Syntax: ip route <destination-network> <mask> <next-hop-ip>.',
      explanation: 'This configures a static route instructing R1 to forward any packet destined for 192.168.50.0/24 to next-hop IP 10.0.0.2.'
    },
    {
      id: 'SWR-012', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'How does OSPF (Open Shortest Path First) determine the best path to a remote network?',
      options: ['Link-state routing using Dijkstra\'s SPF algorithm based on link bandwidth cost', 'Hop count only (maximum 15 hops)', 'Random load splitting', 'MAC address priority'],
      answer: 'Link-state routing using Dijkstra\'s SPF algorithm based on link bandwidth cost',
      hint: 'Faster links have lower OSPF cost.',
      explanation: 'OSPF is a link-state IGP that floods LSAs to build an identical topology map (LSDB) and runs Dijkstra\'s SPF algorithm using cumulative bandwidth cost.'
    },
    {
      id: 'SWR-013', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'If a router\'s routing table contains THREE matching entries for destination 10.1.2.55 — 10.0.0.0/8, 10.1.0.0/16, and 10.1.2.0/24 — which route will the router choose?',
      options: ['10.1.2.0/24 (Longest Prefix Match)', '10.0.0.0/8 (Shortest Prefix Match)', 'All three equally', 'Whichever was learned first'],
      answer: '10.1.2.0/24 (Longest Prefix Match)',
      hint: 'Routers always prefer the MOST specific matching subnet mask.',
      explanation: 'Routers always apply the Longest Prefix Match rule: /24 matches 24 bits of 10.1.2.55, making it more specific than /16 or /8.'
    },
    {
      id: 'SWR-014', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the Native VLAN on an IEEE 802.1Q trunk link?',
      options: ['The single VLAN whose frames cross the trunk UNTAGGED', 'A VLAN that blocks all traffic', 'The highest numbered VLAN (4094)', 'A special encrypted VLAN for SSH only'],
      answer: 'The single VLAN whose frames cross the trunk UNTAGGED',
      hint: 'Default is VLAN 1, and both ends of a trunk MUST match native VLANs.',
      explanation: 'Frames belonging to the Native VLAN travel untagged across an 802.1Q trunk. Mismatched native VLANs between switches cause traffic leaks and STP errors.'
    },
    {
      id: 'SWR-015', category: 'switching', difficulty: 'intermediate', type: 'diagram',
      diagram: 'vlan_trunk',
      question: 'In the diagram, PC-A (VLAN 10) on Switch S1 sends a frame to PC-B (VLAN 10) on Switch S2 across Trunk link G0/1. What does S1 add to the frame before transmitting it onto G0/1?',
      options: ['An IEEE 802.1Q 4-byte tag containing VLAN ID 10', 'A new destination IP address', 'A NAT translation header', 'An ACL wildcard mask'],
      answer: 'An IEEE 802.1Q 4-byte tag containing VLAN ID 10',
      hint: 'How does S2 know which VLAN the incoming trunk frame belongs to?',
      explanation: 'S1 inserts a 4-byte 802.1Q tag marking VLAN 10 onto the trunk; S2 reads the tag, strips it, and forwards the untagged frame out PC-B\'s VLAN 10 access port.'
    },
    {
      id: 'SWR-016', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'In Spanning Tree Protocol (STP), which switch is elected as the Root Bridge?',
      options: ['The switch with the LOWEST Bridge ID (Bridge Priority + MAC address)', 'The switch with the HIGHEST IP address', 'The switch with the most Ethernet ports', 'The switch powered on most recently'],
      answer: 'The switch with the LOWEST Bridge ID (Bridge Priority + MAC address)',
      hint: 'Lower priority wins (default 32768); lowest MAC breaks ties.',
      explanation: 'Switches exchange BPDUs to elect the Root Bridge with the lowest Bridge ID (2-byte priority value + 6-byte base MAC address).'
    },
    {
      id: 'SWR-017', category: 'switching', difficulty: 'intermediate', type: 'mcq',
      question: 'Which exterior routing protocol runs the global Internet by routing between different Autonomous Systems (ISPs and major networks)?',
      options: ['BGP (Border Gateway Protocol)', 'RIP', 'OSPF', 'EIGRP'],
      answer: 'BGP (Border Gateway Protocol)',
      hint: 'A path-vector EGP connecting Autonomous Systems.',
      explanation: 'BGP is the Exterior Gateway Protocol (EGP) responsible for exchanging reachability and policy-based paths between Autonomous Systems across the Internet.'
    },
    {
      id: 'SWR-018', category: 'switching', difficulty: 'advanced', type: 'mcq',
      question: 'When a router learns the EXACT same prefix (172.16.4.0/24) from both Static routing (AD 1) and OSPF (AD 110), which route gets installed into the routing table?',
      options: ['The Static route, because lower Administrative Distance (AD) is more trustworthy', 'The OSPF route, because higher AD wins', 'Both routes load-balance 50/50', 'Neither route is installed'],
      answer: 'The Static route, because lower Administrative Distance (AD) is more trustworthy',
      hint: 'Connected=0, Static=1, EIGRP=90, OSPF=110, RIP=120.',
      explanation: 'Administrative Distance measures route-source trustworthiness (lower is better). Static (AD 1) beats OSPF (AD 110) for identical prefixes.'
    },
    {
      id: 'SWR-019', category: 'switching', difficulty: 'advanced', type: 'cisco',
      code: 'SW1(config)# interface GigabitEthernet0/1\nSW1(config-if)# switchport mode trunk\nSW1(config-if)# switchport trunk allowed vlan 10,20,30\nSW1(config-if)# switchport trunk native vlan 99',
      question: 'Based on this Cisco switch config, what happens if VLAN 40 traffic tries to cross GigabitEthernet0/1?',
      options: ['It is dropped on G0/1 because only VLANs 10, 20, and 30 are allowed on the trunk', 'It crosses untagged as native VLAN 99', 'It is automatically re-tagged as VLAN 10', 'It floods to all ports'],
      answer: 'It is dropped on G0/1 because only VLANs 10, 20, and 30 are allowed on the trunk',
      hint: 'Check the "allowed vlan" list carefully.',
      explanation: 'The command "switchport trunk allowed vlan 10,20,30" restricts G0/1 to pass only those listed VLANs; VLAN 40 is pruned/blocked from traversing this trunk.'
    },
    {
      id: 'SWR-020', category: 'switching', difficulty: 'advanced', type: 'mcq',
      question: 'Why does RSTP (IEEE 802.1w) converge dramatically faster than classic STP (IEEE 802.1D)?',
      options: ['RSTP collapses Blocking/Listening/Disabled into Discarding and uses active Proposal/Agreement handshakes instead of waiting 30–50 seconds on fixed timers', 'RSTP disables loop detection completely', 'RSTP only works on optical cables', 'RSTP uses Layer 3 routing tables'],
      answer: 'RSTP collapses Blocking/Listening/Disabled into Discarding and uses active Proposal/Agreement handshakes instead of waiting 30–50 seconds on fixed timers',
      hint: 'Classic STP waits 15s Listening + 15s Learning; RSTP converges in ~1–2 seconds.',
      explanation: 'RSTP defines Discarding, Learning, and Forwarding states plus Edge (PortFast) and Alternate backup ports, converging in under a second via handshakes.'
    },
    {
      id: 'SWR-021', category: 'switching', difficulty: 'advanced', type: 'mcq',
      question: 'On a Layer 3 multilayer switch, what is an SVI (Switched Virtual Interface)?',
      options: ['A logical Layer 3 interface (e.g., interface vlan 10) assigned an IP address to route traffic for that VLAN at wire speed', 'A virtual Wi-Fi SSID', 'A physical console port', 'An STP root guard setting'],
      answer: 'A logical Layer 3 interface (e.g., interface vlan 10) assigned an IP address to route traffic for that VLAN at wire speed',
      hint: 'Eliminates the single-cable bottleneck of Router-on-a-Stick.',
      explanation: 'An SVI gives a VLAN a routed Layer 3 gateway directly inside a multilayer switch ASIC, enabling high-throughput hardware-accelerated inter-VLAN routing.'
    },
    {
      id: 'SWR-022', category: 'switching', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: Host A (192.168.1.10/24) wants to send a packet to remote web server 203.0.113.50. Whose MAC address does Host A place in the Ethernet Frame\'s Destination MAC field?',
      options: ['Its Default Gateway router\'s LAN interface MAC address', 'The remote web server 203.0.113.50\'s MAC address', 'FF:FF:FF:FF:FF:FF', 'Its own MAC address'],
      answer: 'Its Default Gateway router\'s LAN interface MAC address',
      hint: 'Layer 2 MAC addresses only have local segment scope — remote traffic goes to the gateway first.',
      explanation: 'Because 203.0.113.50 is outside Host A\'s /24 subnet, Host A ARPs for its Default Gateway\'s MAC address and addresses the Layer 2 frame to the router while keeping Destination IP = 203.0.113.50.'
    },

    // ========================================================================
    // 9. NETWORK SECURITY (22 Questions)
    // ========================================================================
    {
      id: 'SEC-001', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'What is the primary purpose of a network Firewall?',
      options: ['Monitor and filter incoming and outgoing network traffic based on security rules', 'Boost Wi-Fi signal strength', 'Assign IP addresses to guests', 'Store database backups'],
      answer: 'Monitor and filter incoming and outgoing network traffic based on security rules',
      hint: 'Acts as a security barrier between trusted internal networks and untrusted external networks.',
      explanation: 'Firewalls enforce security policies at network boundaries by inspecting packets/connections and permitting or blocking traffic.'
    },
    {
      id: 'SEC-002', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'What security benefits does a VPN (Virtual Private Network) provide when connecting over public Wi-Fi?',
      options: ['Creates an encrypted tunnel across untrusted networks to protect confidentiality and integrity', 'Increases raw ISP line speed above hardware limits', 'Removes the need for IP addresses', 'Prevents physical theft of the laptop'],
      answer: 'Creates an encrypted tunnel across untrusted networks to protect confidentiality and integrity',
      hint: 'Stops eavesdroppers on coffee-shop Wi-Fi from reading your traffic.',
      explanation: 'A VPN encapsulates and encrypts packets (commonly with IPsec, WireGuard, or TLS) to form a secure private tunnel across public infrastructure.'
    },
    {
      id: 'SEC-003', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'Which wireless security standard is the MOST secure modern protocol for protecting Wi-Fi networks today?',
      options: ['WPA3', 'WEP', 'WPA (TKIP)', 'Open (No encryption)'],
      answer: 'WPA3',
      hint: 'Replaces WPA2\'s PSK handshake with SAE (Simultaneous Authentication of Equals).',
      explanation: 'WPA3 introduces Simultaneous Authentication of Equals (SAE) to resist offline dictionary attacks and provides forward secrecy; WEP is completely broken.'
    },
    {
      id: 'SEC-004', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'What type of cyberattack floods a target server or network with massive traffic from thousands of compromised devices (a botnet) to make services unavailable?',
      options: ['DDoS (Distributed Denial of Service)', 'Phishing', 'SQL Injection', 'ARP Caching'],
      answer: 'DDoS (Distributed Denial of Service)',
      hint: 'Targets the "Availability" pillar of the CIA triad.',
      explanation: 'A DDoS attack overwhelms a victim\'s bandwidth, CPU, or connection tables from many distributed sources so legitimate users cannot access the service.'
    },
    {
      id: 'SEC-005', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'Why should administrators ALWAYS use SSH instead of Telnet to manage routers and switches?',
      options: ['SSH encrypts all credentials and session commands, whereas Telnet sends everything in readable plaintext', 'Telnet does not work over TCP', 'SSH requires no password', 'Telnet only supports IPv6'],
      answer: 'SSH encrypts all credentials and session commands, whereas Telnet sends everything in readable plaintext',
      hint: 'Anyone running a packet sniffer can read a Telnet password immediately.',
      explanation: 'Telnet (TCP 23) transmits usernames, passwords, and configs in cleartext; SSH (TCP 22) protects them with strong encryption.'
    },
    {
      id: 'SEC-006', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'What is Phishing?',
      options: ['A social engineering attack using deceptive emails, texts, or websites to trick users into revealing credentials or installing malware', 'Scanning router ports with ping', 'Configuring VLAN trunking', 'Compressing IPv6 zeros'],
      answer: 'A social engineering attack using deceptive emails, texts, or websites to trick users into revealing credentials or installing malware',
      hint: 'Targets human trust rather than a software bug.',
      explanation: 'Phishing impersonates trusted institutions to lure victims into clicking malicious links, entering passwords, or opening infected attachments.'
    },
    {
      id: 'SEC-007', category: 'security', difficulty: 'beginner', type: 'mcq',
      question: 'Which form of NAT (also called NAT Overload) lets hundreds of internal private hosts share a SINGLE public IPv4 address using unique TCP/UDP port numbers?',
      options: ['PAT (Port Address Translation)', 'Static 1-to-1 NAT', 'ARP Proxy', 'DHCP Relay'],
      answer: 'PAT (Port Address Translation)',
      hint: 'Used by nearly every home and office router.',
      explanation: 'PAT (NAT Overload) maps many private internal IP:Port pairs onto one public IP address by tracking distinct translated source port numbers.'
    },
    {
      id: 'SEC-008', category: 'security', difficulty: 'beginner', type: 'tf',
      question: 'True or False: Disabling unused Ethernet ports on a network switch and placing them into an unused "blackhole" VLAN is a recommended Layer 2 security best practice.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'Prevents unauthorized visitors from plugging a rogue laptop into an empty wall jack.',
      explanation: 'True. Administratively shutting down unused switch ports ("shutdown") and moving them out of VLAN 1 prevents unauthorized physical LAN access.'
    },
    {
      id: 'SEC-009', category: 'security', difficulty: 'beginner', type: 'fill',
      question: 'What three-letter acronym describes the network perimeter zone that hosts public-facing servers (like web/mail servers) isolated from the internal private LAN?',
      answer: 'DMZ',
      accept: ['DMZ', 'Demilitarized Zone'],
      placeholder: '3 letters',
      hint: 'Stands for Demilitarized Zone.',
      explanation: 'A DMZ (Demilitarized Zone) isolates public-facing servers so that even if a web server is compromised, attackers cannot directly pivot into the internal corporate LAN.'
    },
    {
      id: 'SEC-010', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'How does a Stateful Firewall improve security over a basic Stateless packet-filtering ACL?',
      options: ['It tracks active connection states in a state table and dynamically allows legitimate return traffic while blocking unsolicited packets', 'It only inspects MAC addresses', 'It disables TCP three-way handshakes', 'It eliminates the need for encryption'],
      answer: 'It tracks active connection states in a state table and dynamically allows legitimate return traffic while blocking unsolicited packets',
      hint: 'State = remembers whether an outbound session was legitimately opened first.',
      explanation: 'Stateful firewalls maintain a dynamic session table (IPs, ports, TCP sequence/flags) to verify packets belong to valid active flows rather than evaluating each packet in isolation.'
    },
    {
      id: 'SEC-011', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'What is Switch Port Security used for on a Cisco Catalyst switch?',
      options: ['Limits the maximum number of MAC addresses allowed on a port and restricts access to authorized MAC addresses', 'Encrypts Ethernet cables with AES-256', 'Blocks HTTPS traffic on port 443', 'Replaces Spanning Tree Protocol'],
      answer: 'Limits the maximum number of MAC addresses allowed on a port and restricts access to authorized MAC addresses',
      hint: 'Defends against MAC flooding attacks and unauthorized devices plugging into wall jacks.',
      explanation: 'Port security restricts a switch port to a defined number of static or dynamically learned ("sticky") MAC addresses and triggers a violation action if exceeded.'
    },
    {
      id: 'SEC-012', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'Which Cisco Switch Port Security violation mode is the DEFAULT and immediately places the port into an err-disabled (shut down) state while sending an SNMP/Syslog alert?',
      options: ['Shutdown', 'Protect', 'Restrict', 'Monitor'],
      answer: 'Shutdown',
      hint: 'Requires an admin (or errdisable recovery) to bring the port back up.',
      explanation: 'Shutdown (default) disables the port (err-disabled) and logs the violation. Restrict drops bad frames and logs without shutting down; Protect drops silently.'
    },
    {
      id: 'SEC-013', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'In a Man-in-the-Middle (MITM) ARP Spoofing attack on a LAN, what does the attacker send to trick victims into routing traffic through the attacker\'s machine?',
      options: ['Forged ARP Reply messages associating the attacker\'s MAC address with the Default Gateway\'s IP address', 'Valid DNS MX queries', 'ICMP Echo Replies to 127.0.0.1', 'NTP time updates'],
      answer: 'Forged ARP Reply messages associating the attacker\'s MAC address with the Default Gateway\'s IP address',
      hint: 'Poisons the victims\' ARP cache tables.',
      explanation: 'ARP has no built-in authentication, so forged gratuitous ARP replies poison host ARP caches to redirect LAN traffic through the attacker (defended by Dynamic ARP Inspection).'
    },
    {
      id: 'SEC-014', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'Which switch security feature defends against Rogue DHCP servers handing out fake default gateways to LAN clients?',
      options: ['DHCP Snooping', 'PortFast', 'BPDU Guard', 'Static NAT'],
      answer: 'DHCP Snooping',
      hint: 'Designates legitimate DHCP server ports as "trusted" and drops DHCP Offers from all untrusted access ports.',
      explanation: 'DHCP Snooping classifies switch ports as trusted (uplinks to real DHCP servers) or untrusted (end-user ports), dropping rogue DHCP Offer/ACK messages from untrusted ports.'
    },
    {
      id: 'SEC-015', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'What does the Principle of Least Privilege mean in network security?',
      options: ['Users, devices, and services should receive only the minimum access permissions required to perform their legitimate duties', 'Every user should have administrator rights to prevent tickets', 'Firewalls should default to permit any', 'Only the CEO gets Wi-Fi encryption'],
      answer: 'Users, devices, and services should receive only the minimum access permissions required to perform their legitimate duties',
      hint: 'Limits blast radius if an account or host is compromised.',
      explanation: 'Least Privilege restricts permissions to the bare minimum necessary, drastically shrinking the attack surface if credentials are stolen.'
    },
    {
      id: 'SEC-016', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'What is the main difference between an IDS (Intrusion Detection System) and an IPS (Intrusion Prevention System)?',
      options: ['An IDS monitors traffic passively and sends alerts; an IPS sits inline and actively blocks malicious traffic in real time', 'An IPS only logs alerts without blocking', 'An IDS replaces your router', 'They are strictly identical'],
      answer: 'An IDS monitors traffic passively and sends alerts; an IPS sits inline and actively blocks malicious traffic in real time',
      hint: 'Detection = watch & alert; Prevention = stop inline.',
      explanation: 'An IDS inspects mirrored traffic out-of-band and raises alerts, whereas an IPS inspects traffic inline so it can immediately drop exploit packets or reset malicious sessions.'
    },
    {
      id: 'SEC-017', category: 'security', difficulty: 'intermediate', type: 'mcq',
      question: 'In Cisco NAT terminology, what is the "Inside Global" address?',
      options: ['The public IPv4 address that represents an internal host to the outside Internet', 'The private RFC 1918 IP configured on the internal PC', 'The public IP of a remote web server on the Internet', 'The router\'s MAC address'],
      answer: 'The public IPv4 address that represents an internal host to the outside Internet',
      hint: 'Inside Local = private IP on LAN; Inside Global = translated public IP seen by the Internet.',
      explanation: 'Inside Local is the internal host\'s actual private IP; Inside Global is the public IP address assigned to represent that internal host outside the network.'
    },
    {
      id: 'SEC-018', category: 'security', difficulty: 'advanced', type: 'cisco',
      code: 'SW1(config-if)# switchport mode access\nSW1(config-if)# switchport port-security\nSW1(config-if)# switchport port-security maximum 2\nSW1(config-if)# switchport port-security mac-address sticky\nSW1(config-if)# switchport port-security violation restrict',
      question: 'What happens if a THIRD unique MAC address sends a frame into this configured switch port?',
      options: ['Frames from the 3rd MAC are dropped, the violation counter increments, and a syslog alert is sent, while the port remains UP for the first 2 MACs', 'The port immediately shuts down into err-disabled state', 'The 1st MAC is deleted to make room for the 3rd', 'All 3 MAC addresses are permitted'],
      answer: 'Frames from the 3rd MAC are dropped, the violation counter increments, and a syslog alert is sent, while the port remains UP for the first 2 MACs',
      hint: 'Notice "violation restrict" (not shutdown).',
      explanation: 'With maximum 2 and violation restrict, the port keeps working for the 2 learned sticky MACs while dropping packets from any 3rd MAC and logging alerts.'
    },
    {
      id: 'SEC-019', category: 'security', difficulty: 'advanced', type: 'mcq',
      question: 'Which enterprise wireless authentication method uses IEEE 802.1X and a central RADIUS server so every employee logs in with individual credentials instead of a shared Wi-Fi password?',
      options: ['WPA2/WPA3-Enterprise', 'WPA2-Personal (PSK)', 'WEP-128', 'Captive Portal Open Wi-Fi'],
      answer: 'WPA2/WPA3-Enterprise',
      hint: 'Uses EAP (Extensible Authentication Protocol) between supplicant, authenticator (AP), and RADIUS server.',
      explanation: 'WPA2/WPA3-Enterprise integrates 802.1X/EAP with RADIUS so each user gets unique credentials and per-session keys that can be revoked individually.'
    },
    {
      id: 'SEC-020', category: 'security', difficulty: 'advanced', type: 'mcq',
      question: 'In an IPsec VPN suite, what does ESP (Encapsulating Security Payload) provide that AH (Authentication Header) does NOT?',
      options: ['Data confidentiality (encryption)', 'Packet integrity hashing', 'Origin authentication', 'Anti-replay protection'],
      answer: 'Data confidentiality (encryption)',
      hint: 'AH authenticates headers/data but leaves payload readable; ESP encrypts it.',
      explanation: 'Both AH and ESP provide integrity, authentication, and anti-replay, but only ESP provides confidentiality by encrypting the packet payload.'
    },
    {
      id: 'SEC-021', category: 'security', difficulty: 'advanced', type: 'mcq',
      question: 'What is "Defense in Depth" in cybersecurity architecture?',
      options: ['Layering multiple independent security controls (perimeter firewall, VLAN segmentation, MFA, endpoint AV, logging) so no single failure compromises the network', 'Relying on one extremely expensive firewall at the edge', 'Hiding server racks in a basement', 'Using only deep packet inspection without passwords'],
      answer: 'Layering multiple independent security controls (perimeter firewall, VLAN segmentation, MFA, endpoint AV, logging) so no single failure compromises the network',
      hint: 'Like castle walls, a moat, guards, and locked inner doors.',
      explanation: 'Defense in Depth stacks administrative, technical, and physical safeguards across layers so that if one defense is bypassed, others detect and stop the attacker.'
    },
    {
      id: 'SEC-022', category: 'security', difficulty: 'advanced', type: 'mcq',
      question: 'How does an administrator prevent Switch Spoofing (a VLAN Hopping attack) on end-user access ports?',
      options: ['Explicitly configure ports as "switchport mode access" and disable DTP with "switchport nonegotiate"', 'Leave all ports in "dynamic desirable" mode', 'Move all users into VLAN 1', 'Enable Telnet on all switches'],
      answer: 'Explicitly configure ports as "switchport mode access" and disable DTP with "switchport nonegotiate"',
      hint: 'DTP (Dynamic Trunking Protocol) lets an attacker negotiate a trunk link if left enabled.',
      explanation: 'Hardcoding access ports ("switchport mode access") and disabling DTP ("switchport nonegotiate") prevents attackers from tricking a switch port into becoming an 802.1Q trunk.'
    },

    // ========================================================================
    // 10. NETWORK TROUBLESHOOTING (22 Questions)
    // ========================================================================
    {
      id: 'TRB-001', category: 'troubleshooting', difficulty: 'beginner', type: 'mcq',
      question: 'Which command-line utility sends ICMP Echo Request packets to verify basic Layer 3 reachability and measure round-trip latency to a host?',
      options: ['ping', 'nslookup', 'ipconfig', 'mkdir'],
      answer: 'ping',
      hint: 'Replies display round-trip time in milliseconds (ms) and TTL.',
      explanation: 'ping sends ICMP Echo Requests and listens for Echo Replies to test IP connectivity, packet loss, and latency.'
    },
    {
      id: 'TRB-002', category: 'troubleshooting', difficulty: 'beginner', type: 'mcq',
      question: 'Which Windows command displays detailed IPv4/IPv6 addresses, subnet masks, default gateways, MAC addresses, and DNS server addresses for every network adapter?',
      options: ['ipconfig /all', 'ping -t', 'tracert', 'arp -d'],
      answer: 'ipconfig /all',
      hint: 'Plain ipconfig shows basic IP/mask/gateway; adding /all adds MAC, DHCP, and DNS details.',
      explanation: '"ipconfig /all" lists complete adapter settings including Physical (MAC) address, DHCP lease timestamps, and DNS servers.'
    },
    {
      id: 'TRB-003', category: 'troubleshooting', difficulty: 'beginner', type: 'mcq',
      question: 'Which command traces every Layer 3 router hop between your computer and a destination host to pinpoint where packets are being dropped or delayed?',
      options: ['traceroute (or tracert on Windows)', 'ipconfig /flushdns', 'netstat -an', 'hostname'],
      answer: 'traceroute (or tracert on Windows)',
      hint: 'Gradually increments the IP TTL value starting at 1.',
      explanation: 'traceroute/tracert increments packet TTL (1, 2, 3...) so each router returns an ICMP Time Exceeded reply, mapping the complete Layer 3 path.'
    },
    {
      id: 'TRB-004', category: 'troubleshooting', difficulty: 'beginner', type: 'mcq',
      question: 'Which command-line tool queries DNS servers directly to troubleshoot domain-name-to-IP resolution problems?',
      options: ['nslookup', 'arp -a', 'route print', 'ping 127.0.0.1'],
      answer: 'nslookup',
      hint: 'Short for "Name Server Lookup" (Linux/macOS also use dig).',
      explanation: 'nslookup queries configured or specified DNS servers to check A, AAAA, MX, and PTR records and verify DNS responsiveness.'
    },
    {
      id: 'TRB-005', category: 'troubleshooting', difficulty: 'beginner', type: 'scenario',
      question: 'Scenario: A student can successfully run "ping 8.8.8.8" and "ping 1.1.1.1", but typing "www.google.com" in a web browser fails with "Server IP address could not be found." What is the most likely culprit?',
      options: ['DNS server misconfiguration or unreachable DNS server', 'Broken Ethernet patch cable', 'Duplicate MAC address', 'Incorrect default gateway'],
      answer: 'DNS server misconfiguration or unreachable DNS server',
      hint: 'IP connectivity to the Internet already works — only NAME resolution is failing!',
      explanation: 'Successful pings to public IPs prove Layer 1–3 routing and gateway work. Failing to resolve domain names isolates the fault to DNS.'
    },
    {
      id: 'TRB-006', category: 'troubleshooting', difficulty: 'beginner', type: 'scenario',
      question: 'Scenario: You run "ipconfig" on a PC that cannot access the network and see IPv4 Address: 169.254.82.19. What does this immediately tell you?',
      options: ['The PC failed to contact a DHCP server and self-assigned an APIPA address', 'The PC has a valid public Internet address', 'The PC is connected to a VPN', 'The DNS cache is full'],
      answer: 'The PC failed to contact a DHCP server and self-assigned an APIPA address',
      hint: '169.254.0.0/16 is the automatic link-local fallback range.',
      explanation: 'An APIPA address (169.254.x.x) proves DHCP discovery timed out — check DHCP server health, VLAN assignment, port status, or ip helper-address.'
    },
    {
      id: 'TRB-007', category: 'troubleshooting', difficulty: 'beginner', type: 'scenario',
      question: 'Scenario: A workstation can ping every other PC on its local 192.168.10.0/24 LAN, but CANNOT reach any website or remote subnet. What setting should you verify first?',
      options: ['Default Gateway IP address', 'Ethernet cable pinout', 'Local loopback address 127.0.0.1', 'NIC MAC address'],
      answer: 'Default Gateway IP address',
      hint: 'Local LAN works, so Layer 1/2 and local IP are fine — what sends traffic OFF the subnet?',
      explanation: 'When local subnet communication works but off-subnet traffic fails, a missing, typoed, or unreachable Default Gateway is the prime suspect.'
    },
    {
      id: 'TRB-008', category: 'troubleshooting', difficulty: 'beginner', type: 'fill',
      question: 'Which two-word Windows command forces a PC to drop its current DHCP IP lease? (format: ipconfig /_______)',
      answer: 'ipconfig /release',
      accept: ['ipconfig /release', '/release', 'release'],
      placeholder: 'ipconfig /...',
      hint: 'Followed by "ipconfig /renew" to request a fresh lease.',
      explanation: '"ipconfig /release" releases the current DHCP lease, and "ipconfig /renew" initiates a fresh DORA handshake with the DHCP server.'
    },
    {
      id: 'TRB-009', category: 'troubleshooting', difficulty: 'beginner', type: 'tf',
      question: 'True or False: If two devices on the same LAN are manually assigned the exact same static IPv4 address, an IP address conflict occurs and causes intermittent or broken connectivity for both hosts.',
      options: ['True', 'False'],
      answer: 'True',
      hint: 'ARP replies conflict, causing switches and gateways to bounce traffic between two MACs.',
      explanation: 'True. Duplicate IPv4 addresses cause conflicting ARP entries so packets randomly misdeliver or fail until one host is given a unique IP.'
    },
    {
      id: 'TRB-010', category: 'troubleshooting', difficulty: 'intermediate', type: 'mcq',
      question: 'What does running "ipconfig /flushdns" on a Windows workstation accomplish?',
      options: ['Clears stale or corrupted locally cached DNS name-to-IP entries so fresh lookups are queried', 'Restarts the physical router', 'Releases the DHCP lease', 'Resets all Windows firewall rules'],
      answer: 'Clears stale or corrupted locally cached DNS name-to-IP entries so fresh lookups are queried',
      hint: 'Useful right after a server\'s IP address has been migrated in DNS.',
      explanation: 'Flushing the resolver cache removes outdated cached DNS records so the OS queries the DNS server for current IP mappings.'
    },
    {
      id: 'TRB-011', category: 'troubleshooting', difficulty: 'intermediate', type: 'mcq',
      question: 'Which command displays the local host\'s IP-to-MAC address resolution cache?',
      options: ['arp -a', 'ping -a', 'netstat -r', 'nslookup -a'],
      answer: 'arp -a',
      hint: 'Inspects the Address Resolution Protocol table.',
      explanation: '"arp -a" prints all dynamically learned and static IP-to-MAC mappings cached on the local computer.'
    },
    {
      id: 'TRB-012', category: 'troubleshooting', difficulty: 'intermediate', type: 'mcq',
      question: 'Which command shows active TCP/UDP connections, listening ports, and owning process IDs on a computer?',
      options: ['netstat (e.g. netstat -ano)', 'ipconfig /renew', 'tracert', 'arp -d'],
      answer: 'netstat (e.g. netstat -ano)',
      hint: 'Short for "Network Statistics".',
      explanation: '"netstat -ano" (or "ss -tulnp" on modern Linux) lists all open sockets, listening ports, connection states, and process IDs.'
    },
    {
      id: 'TRB-013', category: 'troubleshooting', difficulty: 'intermediate', type: 'scenario',
      question: 'Scenario: PC-1 (192.168.5.10, mask 255.255.255.0, gateway 192.168.6.1) cannot reach the Internet or ping its gateway. What is the exact configuration error?',
      options: ['The Default Gateway (192.168.6.1) is NOT in the same subnet as PC-1 (192.168.5.0/24)', 'The subnet mask 255.255.255.0 is invalid', '192.168.5.10 is a broadcast address', '192.168.5.10 is an APIPA address'],
      answer: 'The Default Gateway (192.168.6.1) is NOT in the same subnet as PC-1 (192.168.5.0/24)',
      hint: 'Compare the third octets under a /24 mask.',
      explanation: 'A host\'s default gateway MUST reside within the host\'s own local subnet. Under /24, 192.168.5.10 cannot reach 192.168.6.1 directly; the gateway should likely be 192.168.5.1.'
    },
    {
      id: 'TRB-014', category: 'troubleshooting', difficulty: 'intermediate', type: 'scenario',
      question: 'Scenario: A network link between a switch and a server is up, yet users experience extremely slow speeds and "show interfaces" reveals thousands of late collisions and CRC errors on the switch port. What is the likely cause?',
      options: ['Duplex mismatch (one side hardcoded Full-Duplex while the other auto-negotiated Half-Duplex)', 'Wrong DNS server configured', 'Missing default route', 'Expired SSL certificate'],
      answer: 'Duplex mismatch (one side hardcoded Full-Duplex while the other auto-negotiated Half-Duplex)',
      hint: 'Late collisions on one side and FCS/CRC errors on the other are the classic signature.',
      explanation: 'When one side is forced to Full-Duplex and the other falls back to Half-Duplex, simultaneous transmissions cause late collisions on the half-duplex end and CRC errors on the full-duplex end.'
    },
    {
      id: 'TRB-015', category: 'troubleshooting', difficulty: 'intermediate', type: 'diagram',
      diagram: 'troubleshoot_path',
      question: 'Look at the troubleshooting diagram. PC-1 (10.1.1.10/24) runs "tracert 10.2.2.20". Hop 1 replies 10.1.1.1 (R1), Hop 2 replies 10.0.0.2 (R2), and Hop 3 times out (* * *). Where should you investigate next?',
      options: ['On R2\'s LAN interface/route toward 10.2.2.0/24, firewall on PC-2, or PC-2\'s default gateway', 'PC-1\'s local Ethernet cable to Switch S1', 'R1\'s G0/0 interface IP 10.1.1.1', 'PC-1\'s DNS server'],
      answer: 'On R2\'s LAN interface/route toward 10.2.2.0/24, firewall on PC-2, or PC-2\'s default gateway',
      hint: 'Packets successfully crossed S1, R1, and reached R2 — the break is AFTER R2.',
      explanation: 'Since Hop 1 (R1) and Hop 2 (R2) responded, the path up to R2 is healthy. The fault lies between R2 and PC-2 (or PC-2\'s firewall/return gateway).'
    },
    {
      id: 'TRB-016', category: 'troubleshooting', difficulty: 'intermediate', type: 'mcq',
      question: 'During a traceroute, why might a single intermediate hop display "* * *" while subsequent hops still respond normally and the final destination is reached?',
      options: ['That intermediate router is configured to deprioritize or block ICMP Time Exceeded replies, even though it still forwards transit traffic', 'The cable at that hop is unplugged', 'DNS failed on that router', 'The packet looped infinitely'],
      answer: 'That intermediate router is configured to deprioritize or block ICMP Time Exceeded replies, even though it still forwards transit traffic',
      hint: 'If later hops succeed, packets ARE getting past that router!',
      explanation: 'Many ISP/enterprise routers rate-limit or suppress ICMP Time Exceeded messages for security/CPU reasons. As long as later hops reply, transit forwarding is working fine.'
    },
    {
      id: 'TRB-017', category: 'troubleshooting', difficulty: 'intermediate', type: 'mcq',
      question: 'On a Cisco router, what does "GigabitEthernet0/0 is up, line protocol is down" in "show ip interface brief" signify?',
      options: ['Layer 1 (physical signal) is working, but a Layer 2 problem (such as encapsulation mismatch or missing keepalives) is preventing the link from passing data', 'The port was administratively shut down', 'No cable is plugged into the port', 'Everything is operating normally'],
      answer: 'Layer 1 (physical signal) is working, but a Layer 2 problem (such as encapsulation mismatch or missing keepalives) is preventing the link from passing data',
      hint: 'First status = Layer 1; second status ("line protocol") = Layer 2.',
      explanation: 'In Cisco IOS, Status "up" means Layer 1 physical carrier is detected, while Protocol "down" points to a Layer 2 framing, encapsulation, or keepalive issue.'
    },
    {
      id: 'TRB-018', category: 'troubleshooting', difficulty: 'intermediate', type: 'mcq',
      question: 'When troubleshooting a host with zero connectivity, why is "ping 127.0.0.1" a useful diagnostic step?',
      options: ['It verifies whether the local operating system\'s TCP/IP software stack and NIC driver are functioning', 'It tests the ISP\'s fiber line', 'It checks whether the DHCP server is online', 'It resets the switch MAC table'],
      answer: 'It verifies whether the local operating system\'s TCP/IP software stack and NIC driver are functioning',
      hint: 'Loopback traffic never leaves the computer.',
      explanation: 'Pinging 127.0.0.1 isolates local OS TCP/IP stack issues before blaming cables, switches, or routers.'
    },
    {
      id: 'TRB-019', category: 'troubleshooting', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: PC-A (192.168.10.20/26) and PC-B (192.168.10.70/26) are plugged into the same VLAN 10 switch. PC-A cannot ping PC-B even though both cables and links are healthy. Why?',
      options: ['Under /26, .20 is in subnet 192.168.10.0/26 (.0–.63) while .70 is in 192.168.10.64/26 (.64–.127), so they are in different IP subnets despite sharing a VLAN', '192.168.10.70 is a multicast address', 'Switches block ICMP pings by default', '/26 subnets cannot use VLAN 10'],
      answer: 'Under /26, .20 is in subnet 192.168.10.0/26 (.0–.63) while .70 is in 192.168.10.64/26 (.64–.127), so they are in different IP subnets despite sharing a VLAN',
      hint: 'Check the /26 block boundary at .64!',
      explanation: 'Because /26 creates 64-address blocks (.0–.63 and .64–.127), PC-A sees PC-B as remote and sends packets to its default gateway rather than ARPing directly on the LAN.'
    },
    {
      id: 'TRB-020', category: 'troubleshooting', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: After migrating a workstation to a new office jack, the user receives an IP address from the Guest VLAN (192.168.99.x) instead of the Staff VLAN (192.168.10.x). What is the most probable cause?',
      options: ['The wall jack\'s switch access port is assigned to the Guest VLAN instead of the Staff VLAN', 'The user\'s browser needs cookies cleared', 'The PC\'s NIC only supports 100 Mbps', 'OSPF has a high cost'],
      answer: 'The wall jack\'s switch access port is assigned to the Guest VLAN instead of the Staff VLAN',
      hint: 'DHCP offers come from whichever VLAN the switch port belongs to.',
      explanation: 'Moving a PC to a different wall jack connects it to a different switch port; if that port is configured with "switchport access vlan 99", the PC receives a Guest VLAN DHCP lease.'
    },
    {
      id: 'TRB-021', category: 'troubleshooting', difficulty: 'advanced', type: 'scenario',
      question: 'Scenario: Users report that HTTP web pages load normally on small files, but large HTTPS downloads and VPN tunnels hang or freeze mid-transfer. Which network parameter is a classic root cause?',
      options: ['Path MTU mismatch / black-hole (oversized packets dropped while ICMP Fragmentation Needed is blocked)', 'Incorrect NTP time zone', 'Duplicate hostname in NetBIOS', 'Wrong Wi-Fi channel width'],
      answer: 'Path MTU mismatch / black-hole (oversized packets dropped while ICMP Fragmentation Needed is blocked)',
      hint: 'VPN headers shrink the effective MTU below 1500 bytes; small packets fit, large packets silently drop.',
      explanation: 'A Path MTU black-hole happens when a tunnel lowers MTU (e.g., 1400 bytes) and a firewall blocks ICMP "Fragmentation Needed" / "Packet Too Big", causing large full-size frames to vanish silently.'
    },
    {
      id: 'TRB-022', category: 'troubleshooting', difficulty: 'advanced', type: 'mcq',
      question: 'What does "administratively down, line protocol is down" indicate in Cisco IOS "show ip interface brief"?',
      options: ['The interface has been manually disabled with the "shutdown" command and needs "no shutdown"', 'The Ethernet cable is unplugged', 'An ACL is blocking the port', 'The router CPU is overloaded'],
      answer: 'The interface has been manually disabled with the "shutdown" command and needs "no shutdown"',
      hint: 'Notice the word "administratively".',
      explanation: 'Router interfaces ship shut down by default ("administratively down"). Entering interface config mode and typing "no shutdown" activates the port.'
    }
  ];

  // Export globally for game.js (works on file:// and GitHub Pages without ES module CORS issues)
  global.NetPetQuestions = {
    CATEGORIES: NETWORK_CATEGORIES,
    BASE_QUESTIONS: BASE_QUESTIONS,
    SubnettingGenerator: SubnettingGenerator
  };
})(window);
