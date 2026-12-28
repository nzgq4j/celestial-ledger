// English text of the four elements, opened from Element Balance on the birth chart and the day chart.
// Translations live in i18n/content/*.ts and must have the same shape (translations.test.ts).
import type { ElementText } from './content';
import type { Element } from './atlas';

export const ELEMENT_EN: Record<Element, ElementText> = {
  Fire: {
    tagline: "The will to live out loud",
    about: "Fire is spirit, courage and desire. It acts on what excites it and lights up the people nearby. It trusts the inner yes before the proof arrives. Its question is always: what makes me feel alive?",
    nature: "A flame gives light and warmth, and it always reaches upward. It needs fuel, air and room to move. Fire in a chart works the same way: it grows with inspiration and fades in a room where nothing is allowed to happen.",
    signs: [
      "The spark: quick, brave and ready before anyone else.",
      "The hearth: a steady glow that others gather around.",
      "The torch: a light carried far, in search of meaning.",
    ],
    strengths: "Enthusiasm, confidence and honesty. You lift the mood, say what you mean and recover quickly. When others lose heart, you remember why it mattered.",
    challenge: "Fire burns fast. Impatience, big promises and a short temper can cost more than you intended. Rest before you are empty, and let a good idea sleep for one night.",
    love: "You love openly and want to feel wanted. Play, adventure and honest praise keep you close. Cool down first when you argue, then say the true thing gently.",
    work: "You need work you can believe in. You inspire a team, sell an idea and thrive with freedom to move. Hand over the fine print, or give it a fixed hour each week.",
    mix: "Air feeds Fire with ideas and encouragement. Earth gives it a place to burn safely and last. Water softens it and reminds it how others feel.",
    lots: "You run on passion, and life tends to be vivid around you. Movement, sport or making something with your hands gives all that heat somewhere good to go.",
    little: "You may wait for permission or doubt your own spark. Small brave acts, warm company and one thing done purely for joy bring the fire up.",
  },
  Earth: {
    tagline: "The hands that make it real",
    about: "Earth is body, matter and time. It trusts what it can touch, test and use. It turns a wish into a plan and a plan into something that stands. Its question is always: does it work?",
    nature: "Soil holds, feeds and remembers. Seeds do nothing in a hurry there, and yet a whole forest comes out of it. Earth in a chart works the same way: slow at first, then solid for years.",
    signs: [
      "The garden: comfort, beauty and things that grow with patience.",
      "The workshop: skill, order and care in every detail.",
      "The mountain: a long climb, one sure step at a time.",
    ],
    strengths: "Patience, good sense and reliability. You notice what is needed and do it. People relax around you because what you say will happen usually does.",
    challenge: "Solid can turn into stuck. You may work past your limits, worry about money or say no to anything untested. Not everything of value can be measured.",
    love: "You show love through time, touch and practical care. A cooked meal or a repaired shelf can be your poem. Say the words as well, because not everyone reads shelves.",
    work: "You build things that last: systems, products, savings, trust. You do best with clear goals and the time to do it properly. Good work deserves to be seen, so show yours.",
    mix: "Water makes Earth fertile and gives its work a heart. Fire warms it and gets it moving. Air brings fresh ideas and a wider view.",
    lots: "You are the steady one, and you like life to be tangible. Leave a little unplanned space each week, so something unexpected can take root.",
    little: "Bills, routines and your own body may slip your mind. Simple anchors help: a regular meal, a walk, a list on paper, a set day for the practical things.",
  },
  Air: {
    tagline: "The mind that connects",
    about: "Air is thought, language and exchange. It wants to understand, compare and share. It steps back to see the whole picture and finds the link nobody noticed. Its question is always: what do you think?",
    nature: "Air is invisible, yet it touches everything and carries every sound. It cannot be held, only shared. Air in a chart works the same way: it lives in conversation and grows stale when it is shut in.",
    signs: [
      "The breeze: questions, stories and quick jokes.",
      "The balance: two sides heard, then a fair answer.",
      "The high wind: an original idea that clears the sky.",
    ],
    strengths: "Clarity, fairness and a gift for words. You stay curious, explain hard things simply and can disagree without making an enemy.",
    challenge: "It is easy to live in your head. You may talk about a feeling in place of feeling it, or weigh the options until the moment passes. At some point, choose and land.",
    love: "Good conversation is closeness for you. You need friendship, humour and space to breathe. When your partner is upset, listen first and solve later.",
    work: "You shine wherever ideas move: writing, teaching, technology, planning, bringing people together. A deadline and a listening colleague turn your thoughts into finished work.",
    mix: "Fire gives Air courage and a reason to act. Water gives its words feeling and depth. Earth turns its ideas into something you can hold.",
    lots: "Your mind rarely stops, and you collect people, facts and theories. Silence, sleep and time without a screen give your best ideas room to settle.",
    little: "You may act or feel long before you find the words. Writing it down, talking with a patient friend or asking one more question gives you distance.",
  },
  Water: {
    tagline: "The heart that knows",
    about: "Water is feeling, memory and intuition. It senses what is not being said and stays with what others hurry past. It joins people beneath the surface. Its question is always: how does this feel?",
    nature: "Water takes the shape of whatever holds it, and still it carves stone. It can be a cup, a river or an ocean. Water in a chart works the same way: gentle to the touch, and very strong over time.",
    signs: [
      "The tide pool: a sheltered place, full of life and memory.",
      "The deep lake: still on top, powerful below.",
      "The ocean: boundless, dreaming and open to everyone.",
    ],
    strengths: "Empathy, imagination and emotional courage. You know when someone needs you, you keep a confidence and you can sit with sadness without rushing it away.",
    challenge: "Without a shore, water goes everywhere. You may take in every mood in the room, hold on to old hurts or hide until it passes. Your own feelings need a door that closes.",
    love: "You love deeply and want to feel safe enough to show it. Tenderness and trust matter more than grand gestures. Ask for what you need, since nobody can guess all of it.",
    work: "You do well where people or imagination matter: care, art, music, counsel, research beneath the surface. A calm place to work and a clear end to the day protect your gift.",
    mix: "Earth gives Water banks to flow between. Air helps it put feelings into words. Fire warms it and brings it out to play.",
    lots: "You feel first and understand later. Time alone, music, a bath or a walk by a river helps you sort what is yours from what you picked up from others.",
    little: "Feelings may arrive late or come out as irritation. A quiet question such as \"what is under this?\" and one trusted person to tell make them easier to meet.",
  },
};
