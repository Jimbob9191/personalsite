import { caseStudies, type CaseStudy } from "@/lib/case-studies";

export const profile = {
  name: "James Molyneux-Birch",
  initials: "JMB",
  role: "UX/UI Designer",
  current: { name: "Foundation Health", href: "https://www.foundationhealth.com/" },
  experience: "5+ yrs",
};

export const experience = [
  {
    period: "2025 – Now",
    company: "Foundation Health",
    role: "UX/UI Designer",
    description:
      "Designing patient and client-facing products from zero to one, leading design on key products across rapid iteration cycles, prototyping web tools and interfaces, design system work and brand development.",
  },
  {
    period: "2024 – 2025",
    company: "Pavers Shoes",
    role: "UX/UI Developer",
    description:
      "Built React-based design system and component library in Storybook, championed WCAG accessibility compliance, and delivered digital rebrand in two weeks. Redesigned unified design systems for multiple brands and partnered with developers to implement user-friendly Sanity CMS.",
  },
  {
    period: "2020 – 2024",
    company: "Pavers Shoes",
    role: "UX/UI Designer",
    description:
      "Created wireframes, prototypes and user flows incorporating user personas and journey mapping. Designed page section library for Jones Bootmaker site enabling faster content creation, and designed and executed A/B and multivariate tests for CRO initiatives.",
  },
  {
    period: "2020 – 2022",
    company: "COEO",
    role: "UX Designer",
    description:
      'Managed brand identity through full rebrand of websites and materials, designed UX/UI for payment portal relaunch achieving 19% bounce rate reduction and 22% faster conversion. Oversaw design of 12 internal tools and organized "Shaping the Future of Collections" industry event.',
  },
  {
    period: "2017 – 2020",
    company: "Leeds Beckett University",
    role: "BA Graphic Art & Design",
    description:
      "Explored UX/UI design, photography, videography, and graphic design. Developed skills in creative process, research methodology, giving and receiving feedback, defending design decisions with evidence, and rapid iteration techniques.",
  },
];

export const contacts = [
  { label: "Email", href: "mailto:jamesmolyneuxbirch@gmail.com", display: "jamesmolyneuxbirch@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jamesmolyneuxbirch/", display: "in/jamesmolyneuxbirch" },
  { label: "Dribbble", href: "https://dribbble.com/jamesmolyneuxbirch", display: "dribbble/jamesmolyneuxbirch" },
];

/** Social profiles, shown on /links (the Safari page in the dock). */
export const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/jamesmolyneuxbirch/", display: "in/jamesmolyneuxbirch" },
  { label: "Dribbble", href: "https://dribbble.com/jamesmolyneuxbirch", display: "dribbble.com/jamesmolyneuxbirch" },
];

export const photos = [9, 10, 11, 13, 14, 12, 15, 17, 1, 2, 3, 4, 5, 6, 7, 8, 16, 18].map((n) => ({
  src: `/images/carousel/${n}.jpg`,
  name: `IMG_${String(n).padStart(4, "0")}.JPG`,
}));

/** First image in a case study, used as the hover preview and the cover. */
export function coverOf(study: CaseStudy): string | undefined {
  for (const b of study.blocks) {
    if (b.type === "image") return b.src;
    if (b.type === "carousel" && b.images[0]) return b.images[0].src;
  }
}

export function workItems() {
  return caseStudies.map((s, i) => ({
    no: String(i + 1).padStart(2, "0"),
    slug: s.slug,
    title: s.title,
    year: s.year,
    type: s.tags[1] ?? s.tags[0],
    cover: coverOf(s),
  }));
}
