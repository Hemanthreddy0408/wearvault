export const store = {
  name: process.env.NEXT_PUBLIC_STORE_NAME || "wearvault",
  address: process.env.NEXT_PUBLIC_STORE_ADDRESS || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/wear_vault._?avpt=cWVnMTdid2gwdm50",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  },
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/collections", label: "Collections" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export const SIZE_PRESETS = ["XS", "S", "M", "L", "XL", "XXL", "Free Size"];
