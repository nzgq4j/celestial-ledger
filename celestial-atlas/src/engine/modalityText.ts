// English text of the three modalities, opened from Modality on the birth chart and the day chart.
// Translations live in i18n/content/*.ts and must have the same shape (translations.test.ts).
import type { ModalityText } from './content';
import type { Modality } from './atlas';

export const MODALITY_EN: Record<Modality, ModalityText> = {
  Cardinal: {
    tagline: "The spark that starts things",
    about: "Cardinal energy begins. It sees what could exist, takes the first step and trusts that the rest will follow. Where others wait for a sign, it becomes the sign. Its question is always: what needs to start?",
    season: "The four cardinal signs open the four seasons. The Sun enters them at the equinoxes and solstices, the days when the light turns. That is why this modality is tied to beginnings, thresholds and changes of direction.",
    signs: [
      "Starts with action: it moves first and learns on the way.",
      "Starts with care: it builds a home, a family, a circle that feels safe.",
      "Starts with people: it opens the conversation and brings two sides together.",
      "Starts with a plan: it sets the goal, then climbs toward it.",
    ],
    strengths: "Initiative, courage and a clear sense of direction. You notice when things are stuck and get them moving, and people often look to you for the first word.",
    challenge: "Starting is easier than finishing. Several projects can be open at once, and taking the lead can slip into deciding for everyone. Before the next beginning, ask what still deserves an ending.",
    love: "You make the first move, plan the trip and name what is not working. Closeness deepens when you leave room for the other person to lead too.",
    work: "You shine at launches, new roles and blank pages. Pair up with someone who loves the middle and the end of a project, and your ideas go further.",
    lots: "Life tends to feel like a series of launches. You are at your best with a goal in front of you, and restless when nothing is beginning.",
    little: "First steps may take you longer, and that can be a gift: you join things once they are worth joining. A date in the diary or a friend who says \"now\" helps.",
  },
  Fixed: {
    tagline: "The strength that holds",
    about: "Fixed energy sustains. It takes what has been started and gives it roots, depth and staying power. It commits slowly and means it. Its question is always: what is worth keeping?",
    season: "The four fixed signs hold the middle of each season, when spring, summer, autumn and winter are most fully themselves. Nothing is arriving and nothing is leaving. This modality carries that feeling of a season at its height.",
    signs: [
      "Holds what is real: comfort, money, craft and the people it loves.",
      "Holds the heart: loyalty, pride and a warmth that does not switch off.",
      "Holds the depths: trust, secrets and feelings others avoid.",
      "Holds the principle: an idea it believes in, even when it stands alone.",
    ],
    strengths: "Loyalty, focus and stamina. You keep promises, finish long projects and stay calm while others change their minds. People build on you because you do not move.",
    challenge: "What holds firm can also hold on too long. A habit, an opinion or a grudge may stay past its season. Changing your mind is not losing. It is making room.",
    love: "You love for the long run and show it by staying. Say out loud what you need, since a silent standoff can last longer than either of you wants.",
    work: "You do deep, steady work and become the person who truly knows how it is done. Ask for notice before big changes, and give new methods a fair trial.",
    lots: "You have a strong centre and a long memory. Once you choose, you choose fully, and it usually takes a very good reason to move you.",
    little: "You let go easily and rarely get stuck. When something does matter, structure helps: a routine, a promise or a person who expects you back tomorrow.",
  },
  Mutable: {
    tagline: "The grace that adapts",
    about: "Mutable energy changes shape. It connects, edits, translates and finds another way when the first way closes. It is at home in between. Its question is always: what else could this become?",
    season: "The four mutable signs close each season, when one kind of weather is turning into the next. They carry both what was and what is coming. This modality is tied to transitions, learning and letting go.",
    signs: [
      "Adapts through ideas: it asks, compares and finds the right words.",
      "Adapts through detail: it improves, repairs and makes things useful.",
      "Adapts through meaning: it travels, studies and widens the view.",
      "Adapts through feeling: it senses the mood and flows with it.",
    ],
    strengths: "Flexibility, curiosity and quick understanding. You can talk with almost anyone, see more than one side and stay useful when the plan falls apart.",
    challenge: "With so many open doors, choosing one can feel like losing the rest. Energy scatters, and other people's moods or plans can become yours. A small decision made today steadies you.",
    love: "You are a responsive partner who grows with the relationship. Let the other person see your own preference, not only how well you can adjust to theirs.",
    work: "You thrive on variety: several roles, new subjects, problems that keep changing. Clear priorities and real deadlines turn that range into results.",
    lots: "Change is where you feel alive. You may have lived several lives already, and your path makes more sense looking back than looking ahead.",
    little: "You like to know the plan and keep to it. When life swerves, give yourself extra time, and ask someone flexible to think through the options with you.",
  },
};
