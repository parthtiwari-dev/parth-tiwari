// Every word inside the film. Words about the projects live in src/data/projects.ts.
export const CHAT = [
  { at: 0.35, who: 'you', text: 'BeatMind launches at midnight, and every song still comes out as EDM.' },
  { at: 2.7, who: 'me', text: 'On it since 6. On my way.' },
  { at: 4.7, who: 'you', text: "It's 7 in the morning." },
  { at: 6.5, who: 'me', text: "It's Bangalore." },
];
export const DAY = {
  mg: '7:20 AM',
  run: '7:35 AM',
  dosa: '8:05 AM',
  church: '8:40 AM',
  biscuit: '8:55 AM',
  cricket: '9:10 AM',
};
export const PLACE = {
  mg: 'MG Road',
  run: 'Cubbon Park',
  dosa: 'Breakfast',
  church: 'Church Street',
  biscuit: 'Ulsoor Lake',
  cricket: 'Indiranagar',
};
export const MG = {
  // MG Road: BeatMind's own launch screen, and what you find when you take a song apart
  what: 'Say it. Hear it. Take it apart.',
  people: 'people signed up',
  ask: 'A lullaby for my daughter',
  making: 'Making your song...',
  open: 'Take a song apart',
  before: 'Finding the backing vocals, before',
  after: 'After',
  time: ['about 1 min', '23 s'],
  steps: [
    {
      h: 'BeatMind',
      p: 'One song in, four parts out. Tap a part to switch it off.',
      small: 'This song was made with BeatMind too.',
      go: [{ label: 'Play the song', hear: true }],
      next: 'What broke?',
    },
    {
      h: 'The log lied.',
      p: "It said the fast chip was on. It wasn't. One step took about a minute, every time, for two weeks. I pinned one version. Now that step takes 23 seconds.",
      next: 'And now?',
    },
    {
      h: '24 days.',
      p: 'From first commit to launch, for Stick and Dot. I built all of it.',
      go: [
        { label: 'Try BeatMind', href: 'https://www.beatmind.tech' },
        { label: 'More', card: 'beatmind' },
      ],
      next: 'Keep going',
    },
  ],
};
export const PHONE = [
  // his phone: shot, from, to, title, lines. The AI works while he lives.
  ['mg', 6.3, 8.4, 'BeatMind', ['Asked for a lullaby', 'Got EDM. Again.']],
  ['church', 1.7, 3.0, 'AI', ['Testing the fix on 12 songs']],
  ['church', 3.0, 4.3, 'AI', ['Failed. Trying again.']],
  ['desk', 2.6, 5.4, 'AI', ['Wrote a new fix']],
  ['desk', 5.85, 8.4, 'Tests', ['Still EDM. Go round again.']],
  ['desk', 9.9, 11.1, 'Tests', ['Every song is right now']],
  ['desk', 11.2, 12.7, 'Waiting for a person', ['AI can write it. It can not ship it.']],
];
export const FOUND = {
  title: 'Found it',
  told: 'The AI was told:',
  line: "You are BeatMind's senior EDM music director",
  tap: 'Delete that line',
  you: 'You deleted it.',
  me: 'Parth deleted it.',
  next: 'AI is testing the fix',
};
export const SHIP = {
  title: 'Ready to ship',
  ask: 'Asked for: a lullaby',
  was: ['This morning', 'EDM'],
  now: ['Now', 'A lullaby'],
  tap: 'Yes, ship it',
  you: 'You said yes.',
  me: 'Parth said yes.',
  next: 'It goes out at midnight',
};
export const SAY = [
  // shot, from, to, line
  ['open', 8.3, 10.2, "The bike's for later."],
  ['dosa', 1.5, 3.0, 'Changed. Ordered idli. Got a dosa.'],
  ['dosa', 3.1, 4.5, '“You told me I’m a dosa master.”'],
  ['biscuit', 1.5, 3.1, "Some things you can't fix."],
  ['cricket', 5.3, 7.1, "That's my office."],
  ['desk', 12.6, 13.9, 'I want to hear it first.'],
  ['leave', 0.5, 2.2, "Right. Now I'm on my way."],
  ['ride', 5.0, 6.3, 'I build things for fun.'],
  ['ride', 6.4, 7.5, 'For money.'],
  ['ride', 7.6, 8.8, 'And so I never have to do them twice.'],
  ['highway', 2.8, 5.2, "Cut that one's GPU time 5.9 times. It drew people twice. Didn't ship it."],
  ['highway', 7.6, 9.8, '40 people booked at once. 3 spaces. Exactly 3 got in.'],
  ['highway', 10.9, 12.5, 'That one checks my facts.'],
  ['highway', 14.4, 16.6, "That one's about me."],
  ['light', 2.0, 4.6, 'This signal takes forever.'],
  ['fly', 1.2, 3.6, 'Fixed. Shipped. Stuck.'],
  ['fly', 4.0, 6.6, 'They fixed Silk Board. Now everyone is stuck at the next one.'],
  ['roof', 2.4, 5.4, 'Someone asked for a lullaby. It was a lullaby.'],
];
export const LOOKING = 'Just looking.';
