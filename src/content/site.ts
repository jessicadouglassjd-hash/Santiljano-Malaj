/**
 * Site-wide settings. Edit this file to change your name, links and copy:
 * every component and metadata route reads from here.
 */
export const site = {
  name: "Santiljano",
  role: "AI engineer & full-stack developer",
  url: "https://example.com", // TODO: your production domain (canonical URLs, sitemap, OG)
  email: "hello@example.com", // TODO: your public contact address
  year: 2026, // static: Date during render breaks prerendering with cacheComponents
  title: "Santiljano · AI engineer & full-stack developer",
  description:
    "I build intelligent applications and meaningful digital experiences by combining software engineering with artificial intelligence.",
  greeting:
    "Hi, I'm Santiljano. I build intelligent digital experiences by combining software engineering with artificial intelligence.",
  nav: [
    { label: "Hero", href: "/#character" },
    { label: "Items", href: "/#inventory" },
    { label: "Quests", href: "/#quests" },
    { label: "Tavern", href: "/#tavern" },
  ],
  startMenu: [
    { label: "View quests", hint: "Projects", href: "/#quests" },
    { label: "Character sheet", hint: "About", href: "/#character" },
    { label: "Inventory", hint: "Skills", href: "/#inventory" },
    { label: "Send a raven", hint: "Contact", href: "/#tavern" },
  ],
  social: [
    { label: "GitHub", href: "https://github.com/" }, // TODO
    { label: "LinkedIn", href: "https://linkedin.com/" }, // TODO
  ],
} as const;

export const character = {
  stats: [
    { label: "Name", value: "Santiljano" },
    { label: "Class", value: "AI engineer & full-stack developer" },
    { label: "Main quest", value: "AI Voice Assistant" },
    { label: "Party", value: "Open to collaborations and engineering roles" },
  ],
  abilities: [
    {
      icon: "tool",
      color: "#7dd3fc",
      shade: "#3b82c4",
      title: "Software engineering",
      text: "Typed, tested, readable code from API to interface.",
    },
    {
      icon: "relic",
      color: "#5be3b0",
      shade: "#2a9d78",
      title: "Artificial intelligence",
      text: "Speech, language models and machine learning in real products.",
    },
    {
      icon: "tome",
      color: "#ff9f85",
      shade: "#c2412a",
      title: "Web development",
      text: "Fast, accessible sites with React and Next.js.",
    },
  ],
  lede: "I'm passionate about building software that solves meaningful problems.",
  bio: "My interests include artificial intelligence, full-stack development, and creating applications that combine thoughtful engineering with practical functionality.",
  effects: [
    { label: "Building", text: "An AI voice assistant with speech recognition" },
    { label: "Exploring", text: "Agents and retrieval for language models" },
    { label: "Shipping", text: "This portfolio" },
  ],
} as const;
