import { Event } from '../types';

export const events: Event[] = [
  // ==========================================
  // TECHNICAL EVENTS
  // ==========================================
  {
    id: 'output-prediction',
    title: 'Output Prediction',
    category: 'Technical',
    tagline: '',
    description: 'Read short code snippets on paper or screen and figure out the exact output before time runs out.',
    date: 'Day 1 — Jan 07',
    time: '11:30 AM – 12:30 PM',
    teamSize: 'Individual / 2 Members',
    icon: 'Binary',
    registrationUrl: '#/register?event=output-prediction',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '1st: ₹1,000',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Join solo or as a pair of 2.',
      'Predict the exact output of the given code snippets.',
      'Submit your answers before the timer ends.',
      'No phones, compilers, or outside help during the round.',
      'Accuracy decides the winner, with submission time breaking ties.'
    ]
  },
  {
    id: 'hackathon',
    title: 'Hackathon',
    category: 'Technical',
    tagline: '',
    description: 'Pick up a real problem statement with your team, build a working prototype in six hours, and demo it to the judges.',
    date: 'Day 2 — Jan 08',
    time: '10:00 AM – 04:00 PM',
    teamSize: '2–4 Members',
    icon: 'Cpu',
    registrationUrl: '#/register?event=hackathon',
    venue: 'Lab',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '₹4,000',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    bringLaptop: true,
    rules: [
      'Teams must have 2 to 4 members.',
      'Build your solution around the theme or problem shared at the start.',
      'Try to bring your own laptop.',
      'Do not copy existing projects without proper credit.',
      'Every team gets a fixed slot to demo their work.',
      'Judges look at originality, working features, and how clearly you present.',
      'Judges\' decisions will be final.'
    ]
  },
  {
    id: 'debugging',
    title: 'Debugging',
    category: 'Technical',
    tagline: '',
    description: 'You get broken code with hidden bugs. Track down what went wrong and get it running cleanly under the clock.',
    date: 'Day 2 — Jan 08',
    time: '10:30 AM – 11:30 AM',
    teamSize: 'Individual',
    icon: 'Bug',
    registrationUrl: '#/register?event=debugging',
    venue: 'Lab',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '₹1,000',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    bringLaptop: true,
    rules: [
      'Individual participation only.',
      'Find and fix the errors in the provided programs.',
      'Try to bring your own laptop.',
      'All fixes must be submitted within the given hour.',
      'No external help or internet copying.',
      'Fastest working solutions take the top spots.'
    ]
  },

  // ==========================================
  // WORKSHOP EVENTS
  // ==========================================
  {
    id: 'workshop-mern-stack',
    title: 'Workshop: MERN Stack',
    category: 'Workshop',
    tagline: '',
    description: 'A hands-on session walking through how MongoDB, Express, React, and Node fit together in a working full-stack web app.',
    date: 'Day 1 — Jan 07',
    time: '11:00 AM – 01:00 PM',
    teamSize: 'Individual',
    icon: 'Cpu',
    registrationUrl: '#/register?event=workshop-mern-stack',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    bringLaptop: true,
    rules: [
      'Try to bring a laptop with Node.js and a code editor installed.',
      'Arrive at the classroom 15 minutes early so we can start on time.',
      'Follow along with the live build during the session.',
      'Starter files and notes will be shared with attendees.'
    ]
  },
  {
    id: 'workshop-strategic-prompting',
    title: 'Workshop: Mastering Strategic Prompting',
    category: 'Workshop',
    tagline: '',
    description: 'An afternoon session on writing clearer prompts, structuring multi-step instructions, and getting genuinely useful output from AI tools.',
    date: 'Day 1 — Jan 07',
    time: '01:30 PM – 04:30 PM',
    teamSize: 'Individual',
    icon: 'Cpu',
    registrationUrl: '#/register?event=workshop-strategic-prompting',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    bringLaptop: true,
    rules: [
      'Try to bring your laptop to test prompts during the session.',
      'Make sure you have a device with internet access.',
      'You will practice structured prompting on real examples.',
      'Full-session attendance is required for the certificate.'
    ]
  },
  {
    id: 'workshop-password-phishing',
    title: 'Workshop: Password Attacks & Phishing Awareness',
    category: 'Workshop',
    tagline: '',
    description: 'Hosted by Offenso Hacking—see how weak passwords get cracked, how phishing emails trick people, and how to lock down your accounts.',
    date: 'Day 2 — Jan 08',
    time: '10:00 AM – 12:00 PM',
    teamSize: 'Individual',
    icon: 'Shield',
    registrationUrl: '#/register?event=workshop-password-phishing',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    bringLaptop: true,
    rules: [
      'Try to bring your laptop to follow the live security demos.',
      'Everything shown is strictly for learning and defense.',
      'Testing tools against the campus network or others\' accounts is strictly off-limits.',
      'Follow the safety guidelines shared at the start.'
    ]
  },
  {
    id: 'workshop-git-github',
    title: 'Workshop: Git & GitHub',
    category: 'Workshop',
    tagline: '',
    description: 'Led by Muhammed Shabeer—learn commits, branching, pull requests, and how to fix merge conflicts without losing your code.',
    date: 'Day 2 — Jan 08',
    time: '02:00 PM – 04:00 PM',
    teamSize: 'Individual',
    icon: 'GitBranch',
    registrationUrl: '#/register?event=workshop-git-github',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    bringLaptop: true,
    rules: [
      'Try to bring a laptop with Git installed if possible.',
      'Show up 15 minutes before 2:00 PM to get set up.',
      'Practice commits and branches alongside the speaker.',
      'Guides and reference links will be shared after the session.'
    ]
  },

  // ==========================================
  // CREATIVE EVENTS
  // ==========================================
  {
    id: 'face-painting',
    title: 'Face Painting',
    category: 'Creative',
    tagline: '',
    description: 'Pair up—one artist, one model—and turn the fest theme into a bold painted design within two hours.',
    date: 'Day 1 — Jan 07',
    time: '11:30 AM – 01:30 PM',
    teamSize: '2 Members',
    icon: 'Palette',
    registrationUrl: '#/register?event=face-painting',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '1st: ₹1,000 | 2nd: ₹500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Each team has 2 members: one artist and one model.',
      'Bring your own skin-safe paints and brushes.',
      'Paint according to the theme announced at the venue.',
      'No stencils, stickers, or pre-drawn transfers allowed.',
      'Judged on neatness, theme fit, and overall look.'
    ]
  },
  {
    id: 'mobile-photography',
    title: 'Mobile Photography',
    category: 'Creative',
    tagline: '',
    description: 'Walk around campus with just your phone camera, catch an honest moment, and submit your best unedited shot.',
    date: 'Day 1 — Jan 07',
    time: '10:00 AM – 04:00 PM',
    teamSize: 'Individual',
    icon: 'Camera',
    registrationUrl: '#/register?event=mobile-photography',
    venue: 'Campus',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '1st: ₹500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Individual entries only.',
      'Photos must be taken on campus during Day 1 using a phone camera.',
      'DSLRs, mirrorless cameras, and drones are not allowed.',
      'No heavy edits, AI tools, or watermarks—minor color tweaks only.',
      'Submit the original file with EXIF details before 4:00 PM.'
    ]
  },
  {
    id: 'reel-making',
    title: 'Reel Making',
    category: 'Creative',
    tagline: '',
    description: 'Film and edit a 30–60 second vertical reel on campus that captures the energy and people of Day 1.',
    date: 'Day 1 — Jan 07',
    time: '10:00 AM – 04:00 PM',
    teamSize: 'Individual / 2 Members',
    icon: 'Video',
    registrationUrl: '#/register?event=reel-making',
    venue: 'Campus',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '1st: ₹500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Enter solo or in a team of 2.',
      'All clips must be shot on campus during Day 1.',
      'Keep the reel between 30 and 60 seconds in vertical (9:16) format.',
      'Keep content original and campus-appropriate.',
      'Judged on framing, pacing, audio sync, and storytelling.'
    ]
  },

  // ==========================================
  // GAMING EVENTS
  // ==========================================
  {
    id: 'bgmi',
    title: 'BGMI',
    category: 'Gaming',
    tagline: '',
    description: 'Bring your 4-player squad and play through custom campus lobby matches for the win.',
    date: 'Day 2 — Jan 08',
    time: '10:00 AM – 04:00 PM',
    teamSize: '4 Members',
    icon: 'Crosshair',
    registrationUrl: '#/register?event=bgmi',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '₹500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Each squad must have 4 players.',
      'Every player in the squad must be registered.',
      'Hacks, emulators, or unfair tools lead to immediate disqualification.',
      'Follow the room and lobby rules announced by coordinators.',
      'Organizer decisions will be final.'
    ]
  },
  {
    id: 'pes',
    title: 'PES / eFootball',
    category: 'Gaming',
    tagline: '',
    description: '1v1 knockout matches in eFootball / PES. Pick your lineup, play smart, and take the bracket.',
    date: 'Day 2 — Jan 08',
    time: '10:00 AM – 04:00 PM',
    teamSize: 'Individual',
    icon: 'Trophy',
    registrationUrl: '#/register?event=pes',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '₹500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Individual participation only.',
      'Knockout brackets as announced at the venue.',
      'Match duration and settings will be shared before kickoff.',
      'Fair play required—exploits or tampering are not allowed.',
      'Organizer decisions will be final.'
    ]
  },
  {
    id: 'mini-militia',
    title: 'Mini Militia',
    category: 'Gaming',
    tagline: '',
    description: 'Classic Mini Militia campus matches—fast rounds, chaotic firefights, and bragging rights.',
    date: 'Day 2 — Jan 08',
    time: '10:00 AM – 04:00 PM',
    teamSize: 'Individual / Team',
    icon: 'Swords',
    registrationUrl: '#/register?event=mini-militia',
    venue: 'Classroom',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '₹500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Match format will be announced before rounds begin.',
      'All players must complete registration.',
      'Modded APKs, cheats, or glitch abuse are banned.',
      'Follow the match instructions from coordinators.',
      'Organizer decisions will be final.'
    ]
  },

  // ==========================================
  // OTHER FESTIVAL EVENTS
  // ==========================================
  {
    id: 'treasure-hunt',
    title: 'Treasure Hunt',
    category: 'Other',
    tagline: '',
    description: 'Teams of 3–5 race across campus decoding riddles and clues to reach the final spot first.',
    date: 'Day 2 — Jan 08',
    time: '10:00 AM – 03:00 PM',
    teamSize: '3–5 Members',
    icon: 'Compass',
    registrationUrl: '#/register?event=treasure-hunt',
    venue: 'Campus',
    deadline: 'January 6, 2027 (Spot registration available on-campus)',
    prizes: '₹2,500',
    eligibility: 'Open to all — students, faculty & guests.',
    contactPerson: 'Student Coordinator',
    contactPhone: '+91 79073 81377',
    registrationFee: '₹50 (Students) / ₹150 (Others)',
    slots: 'Open Entry',
    rules: [
      'Teams must have 3 to 5 members.',
      'Clues must be solved and followed in order.',
      'Do not damage campus property or enter restricted rooms.',
      'Finish within the official time window.',
      'First eligible team to solve the final clue wins.'
    ]
  }
];

// Backwards compatibility alias
export const EVENTS_DATA = events;

// Dynamically calculated prize pool based on active events
export const TOTAL_PRIZE_POOL = events.reduce((sum, event) => {
  if (!event.prizes) return sum;
  const matches = event.prizes.match(/₹\s*[\d,]+/g);
  if (!matches) return sum;
  const eventTotal = matches.reduce((s, m) => s + parseInt(m.replace(/[^0-9]/g, ''), 10), 0);
  return sum + eventTotal;
}, 0);

export const FORMATTED_PRIZE_POOL = `₹${TOTAL_PRIZE_POOL.toLocaleString('en-IN')}+`;
