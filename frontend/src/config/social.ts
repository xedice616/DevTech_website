import type { IconName } from "@/components/ui/Icon";

/** Official DevTech community channels, as supplied by DevTech. Labels: messages `footer.social.<key>`. */
export const SOCIAL_LINKS = [
  { key: "linkedin", icon: "linkedin", href: "https://www.linkedin.com/company/devtechcommunity/posts/" },
  { key: "instagram", icon: "instagram", href: "https://www.instagram.com/devtech.beu/" },
  { key: "whatsappChannel", icon: "whatsapp", href: "https://whatsapp.com/channel/0029Vb8nmji4CrfbHHRc4V31" },
  { key: "whatsappGroup", icon: "whatsapp", href: "https://chat.whatsapp.com/Hnabxx0N7V652GjjGY31mB" },
] as const satisfies readonly { key: string; icon: IconName; href: string }[];

/** Where a new event is announced first. */
export const WHATSAPP_CHANNEL = SOCIAL_LINKS[2].href;
