import { ScheduleItem } from '../types';

export const SCHEDULE_DATA: ScheduleItem[] = [
  // ==========================================
  // DAY 1 — JAN 07
  // ==========================================
  {
    id: 's1-reg',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '09:00 AM – 05:00 PM',
    title: 'Registration & Spot Desk',
    description: 'Check in at the front desk, pick up your participant pass, or register on the spot.',
    venue: 'Campus',
    category: 'Ceremony',
    icon: 'UserCheck'
  },
  {
    id: 's1-inaug',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '09:30 AM – 11:30 AM',
    title: 'Inauguration',
    description: 'Opening ceremony on the main stage with lamp lighting, guests, and the kickoff address.',
    venue: 'Main Stage',
    category: 'Ceremony',
    icon: 'Sparkles'
  },
  {
    id: 's1-photo',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '10:00 AM – 04:00 PM',
    title: 'Mobile Photography',
    description: 'Walk around campus, capture an honest frame with your phone, and submit before 4:00 PM.',
    venue: 'Campus',
    category: 'Competition',
    icon: 'Camera'
  },
  {
    id: 's1-reel',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '10:00 AM – 04:00 PM',
    title: 'Reel Making',
    description: 'Film and edit a 30–60 second vertical reel showing Day 1 around campus.',
    venue: 'Campus',
    category: 'Competition',
    icon: 'Video'
  },
  {
    id: 's1-ws-mern',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '11:00 AM – 01:00 PM',
    title: 'Workshop: MERN Stack',
    description: 'Hands-on web build using MongoDB, Express.js, React, and Node.js.',
    venue: 'Classroom',
    category: 'Workshop',
    icon: 'Cpu'
  },
  {
    id: 's1-debugging',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '11:30 AM – 12:30 PM',
    title: 'Debugging',
    description: 'Track down broken lines and fix faulty programs faster than the rest of the room.',
    venue: 'Lab',
    category: 'Competition',
    icon: 'Code2'
  },
  {
    id: 's1-face-painting',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '11:30 AM – 01:30 PM',
    title: 'Face Painting',
    description: 'Two-member teams paint live around the announced theme.',
    venue: 'Classroom',
    category: 'Competition',
    icon: 'Palette'
  },
  {
    id: 's1-ws-prompting',
    day: 1,
    dayTitle: 'DAY 1 — JAN 07',
    time: '01:30 PM – 04:30 PM',
    title: 'Workshop: Mastering Strategic Prompting',
    description: 'Practical afternoon session on writing clearer prompts and getting reliable output from AI tools.',
    venue: 'Classroom',
    category: 'Workshop',
    icon: 'Bot'
  },

  // ==========================================
  // DAY 2 — JAN 08
  // ==========================================
  {
    id: 's2-reg',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '09:00 AM – 01:00 PM',
    title: 'Registration & Spot Desk',
    description: 'Morning check-in, attendance confirmation, and Day 2 spot registrations.',
    venue: 'Campus',
    category: 'Ceremony',
    icon: 'UserCheck'
  },
  {
    id: 's2-project-expo',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '09:30 AM – 04:00 PM',
    title: 'Project Expo',
    description: 'Teams of 2–4 showcase working software and hardware projects to judges and visitors.',
    venue: 'Campus',
    category: 'Competition',
    icon: 'Rocket'
  },
  {
    id: 's2-ws-git',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '10:00 AM – 12:00 PM',
    title: 'Workshop: Git & GitHub',
    description: 'Hands-on session by Muhammed Shabeer on commits, branches, pull requests, and fixing merge conflicts.',
    venue: 'Classroom',
    category: 'Workshop',
    icon: 'GitBranch'
  },
  {
    id: 's2-treasure',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '10:00 AM – 04:00 PM',
    title: 'Treasure Hunt',
    description: 'Teams of 3–5 follow clues across campus to reach the final checkpoint.',
    venue: 'Campus',
    category: 'Competition',
    icon: 'Compass'
  },
  {
    id: 's2-hackathon',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '10:00 AM – 04:00 PM',
    title: 'Hackathon',
    description: 'Six-hour team build—take a problem statement from idea to working demo.',
    venue: 'Lab',
    category: 'Competition',
    icon: 'Flame'
  },
  {
    id: 's2-gaming',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '10:00 AM – 04:00 PM',
    title: 'Gaming — BGMI, PES & Mini Militia',
    description: 'Campus brackets for BGMI, eFootball / PES, and Mini Militia.',
    venue: 'Classroom',
    category: 'Gaming',
    icon: 'Gamepad2'
  },
  {
    id: 's2-output',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '10:30 AM – 11:30 AM',
    title: 'Output Prediction',
    description: 'Trace short code snippets and write down their exact runtime output.',
    venue: 'Classroom',
    category: 'Competition',
    icon: 'Code2'
  },
  {
    id: 's2-ws-python-flutter',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '02:00 PM – 04:00 PM',
    title: 'Workshop: Python Basics & Flutter',
    description: 'Hands-on session covering Python fundamentals and building cross-platform mobile apps with Flutter.',
    venue: 'Classroom',
    category: 'Workshop',
    icon: 'Cpu'
  },
  {
    id: 's2-closing',
    day: 2,
    dayTitle: 'DAY 2 — JAN 08',
    time: '04:00 PM – 06:00 PM',
    title: 'Closing Ceremony',
    description: 'Prize distribution, certificates, vote of thanks, and wrapping up YUGA.',
    venue: 'Main Stage',
    category: 'Ceremony',
    icon: 'Award'
  }
];
