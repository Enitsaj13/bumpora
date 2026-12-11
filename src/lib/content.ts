export type WeekContent = {
  week: number;
  length: number;
  weight: number;
  fruit: string;
  title: string;
  description: string;
  milestones: { title: string; text: string; area: string }[];
  maternal: string;
  script: string[];
  source: string;
};
const nhs =
  "https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/";
export const weeks: Record<number, WeekContent> = {
  11: {
    week: 11,
    length: 4.1,
    weight: 7,
    fruit: "fig",
    title: "Small wonders.\nBig little changes.",
    description:
      "Tiny fingers. Little toes. A whole world of growing, happening quietly inside you.",
    milestones: [
      {
        title: "Little fingers & toes",
        text: "Fingers and toes are separating, with tiny nails beginning to appear.",
        area: "limbs",
      },
      {
        title: "Made to move",
        text: "Small movements are happening, even though it is too early to feel them.",
        area: "body",
      },
      {
        title: "Growing into themselves",
        text: "The head is still large while the body grows quickly. Tiny ears are developing.",
        area: "head",
      },
    ],
    maternal:
      "Tiredness, nausea, breast tenderness and changing emotions can be part of this week. Every pregnancy feels different. Tell your care team about symptoms that concern you.",
    script: [
      "Welcome to week eleven. Your little one is around four point one centimetres from head to bottom, about the size of a fig.",
      "Fingers and toes are separating, and tiny nails and ears are developing.",
      "Your baby is already moving, although you are unlikely to feel these movements yet.",
      "You may still feel tired or nauseous. Every pregnancy is different, so bring any concerns to your prenatal care team.",
    ],
    source: nhs + "1st-trimester/week-11/",
  },
  12: {
    week: 12,
    length: 5.4,
    weight: 14,
    fruit: "plum",
    title: "A little stronger.\nEvery single day.",
    description:
      "A tiny body, busy growing. Another week of little wonders to discover together.",
    milestones: [
      {
        title: "Strength from within",
        text: "Muscles and internal organs continue to develop.",
        area: "body",
      },
      {
        title: "A growing framework",
        text: "The skeleton is beginning to harden into bone.",
        area: "limbs",
      },
      {
        title: "A little heartbeat",
        text: "A heartbeat may be seen during an ultrasound. Your clinician can explain your scan.",
        area: "body",
      },
    ],
    maternal:
      "Your waist and breasts may be changing. Some people begin to feel more energetic, while nausea and tiredness can continue. There is no single way you should feel.",
    script: [
      "Welcome to week twelve. Your little one is around five point four centimetres from head to bottom, about the size of a plum.",
      "The muscles and internal organs continue to grow. The skeleton is beginning to harden into bone.",
      "You may notice your body changing, and your energy may begin to return. It is also common for tiredness and nausea to continue.",
      "Keep your questions for your next appointment. Your care team can help you understand your own pregnancy.",
    ],
    source: nhs + "1st-trimester/week-12/",
  },
  13: {
    week: 13,
    length: 7.4,
    weight: 23,
    fruit: "peach",
    title: "Hello, new chapter.\nHello, little one.",
    description:
      "Welcome to the second trimester. Your story is growing, one beautiful week at a time.",
    milestones: [
      {
        title: "Catching up",
        text: "The body is growing, with the head becoming more in proportion.",
        area: "head",
      },
      {
        title: "Busy little movements",
        text: "Arms and legs are moving, still too gently for most people to feel.",
        area: "limbs",
      },
      {
        title: "Growing every day",
        text: "The developing organs continue to mature as your baby grows.",
        area: "body",
      },
    ],
    maternal:
      "For some people, nausea starts to ease in the second trimester. Others need more time. Your bump and appetite may change. Keep discussing your wellbeing with your care team.",
    script: [
      "Welcome to week thirteen and the second trimester. Your little one is around seven point four centimetres from head to bottom, about the size of a peach.",
      "The body is growing and becoming more in proportion to the head. Little arms and legs are moving.",
      "Some people begin to feel better, but everyone has their own pace. It is okay if you still feel tired or nauseous.",
      "Take this journey one day at a time, and stay connected with your care team.",
    ],
    source: nhs + "2nd-trimester/week-13/",
  },
};
