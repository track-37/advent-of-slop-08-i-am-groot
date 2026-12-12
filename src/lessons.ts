// The lesson ramp. The player can type anything, but the ten slots only ever
// fill with "I am Groot" — and on the flagged lessons, the (off-screen) crew
// hears something they should not have. Nothing is ever stated; the reactions
// carry it, and they stay non-sexual.

export type SpeakerId = 'star' | 'drax' | 'rocket' | 'gamora' | 'mantis';

export interface BubbleScript {
  speaker: SpeakerId;
  text: string;
  side: 'left' | 'right';
}

export interface Lesson {
  title: string;
  prompt: string;
  grootLine: string;
  chaos: number; // how much this offense adds to the chaos meter
  bubbles: BubbleScript[];
}

export const SPEAKER_NAMES: Record<SpeakerId, string> = {
  star: '✨ Star Lord ✨',
  drax: 'Drax',
  rocket: 'Rocket',
  gamora: 'Gamora',
  mantis: 'Mantis',
};

export const LESSONS: Lesson[] = [
  {
    title: 'First Words',
    prompt: 'Teen Groot is learning to talk. Type anything to teach him a word.',
    grootLine: 'I am Groot.',
    chaos: 0.06,
    bubbles: [
      { speaker: 'star', text: "No, Groot. That's not how you say it.", side: 'right' },
    ],
  },
  {
    title: 'Greetings',
    prompt: 'Groot wants to greet the crew. Type a greeting. Any greeting.',
    grootLine: 'I am Groot.',
    chaos: 0.12,
    bubbles: [
      { speaker: 'rocket', text: "Yeah, he said something. I'm sure it's fine.", side: 'left' },
      { speaker: 'star', text: "Dude. That's not a greeting. That's a legal warning.", side: 'right' },
    ],
  },
  {
    title: 'Say Something Nice',
    prompt: 'Groot wants to compliment Rocket. Type something nice.',
    grootLine: 'I am GROOT.',
    chaos: 0.18,
    bubbles: [
      { speaker: 'drax', text: 'I have seen many things in the universe. I never heard THAT.', side: 'left' },
      { speaker: 'rocket', text: 'Hey! I filed a formal complaint about this tree!', side: 'right' },
      { speaker: 'star', text: 'Guys. Guys. He is WOOD. He does not mean it. Probably.', side: 'left' },
    ],
  },
  {
    title: 'Family Game Night',
    prompt: 'Groot wants to invite everyone to game night. Type the invitation.',
    grootLine: 'I am GRooOoT~',
    chaos: 0.2,
    bubbles: [
      { speaker: 'mantis', text: 'I felt what you just said… it was so RUDE… 😢', side: 'right' },
      { speaker: 'gamora', text: 'I heard that. Everyone heard that.', side: 'left' },
      { speaker: 'drax', text: 'My mother heard that!', side: 'right' },
      { speaker: 'rocket', text: "This is why we don't teach him new words.", side: 'left' },
    ],
  },
  {
    title: 'The Worst Possible Time',
    prompt: 'Groot wants to announce his high score. Type it. While everyone is watching.',
    grootLine: 'I AM GROOT.',
    chaos: 0.22,
    bubbles: [
      { speaker: 'star', text: 'DUDE. WE DO NOT SAY THAT ON THIS SHIP.', side: 'left' },
      { speaker: 'drax', text: 'I will throw you into the sun, tree.', side: 'right' },
      { speaker: 'gamora', text: "I'm uninstalling his game for him.", side: 'left' },
      { speaker: 'mantis', text: 'Why does it feel like everyone is mad?? I am scared!!', side: 'right' },
      { speaker: 'rocket', text: 'Print it. Frame it. Send it to his mother.', side: 'left' },
    ],
  },
  {
    title: 'Full Mutiny',
    prompt: 'Groot has one sentence left in him. Make it count. Or don’t.',
    grootLine: '…I am Groot.',
    chaos: 0.26,
    bubbles: [
      { speaker: 'star', text: "THAT'S IT. Language lesson OVER.", side: 'left' },
      { speaker: 'drax', text: 'I told you. I TOLD you this would happen.', side: 'right' },
      { speaker: 'rocket', text: 'New rule: he types, you translate. Nobody else speaks.', side: 'left' },
      { speaker: 'gamora', text: "I'm taking the console.", side: 'right' },
      { speaker: 'mantis', text: 'I forgive him… why is everyone still yelling?!', side: 'left' },
    ],
  },
];

// Vertical slots for bubbles, cycled by index so overlapping bubbles stagger.
// The first slot clears the lesson banner in the top-left corner.
export const BUBBLE_TOPS = [14, 32, 50, 66, 80];