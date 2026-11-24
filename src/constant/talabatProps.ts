/**
 * Photo-booth props.
 *
 * Drop transparent PNG, WebP, or JPEG files into:
 *   src/assets/Talabat_prop
 *
 * Each file is one prop. The filename (without the extension) is the label.
 * Transparent backgrounds are kept. Images are drawn at their own aspect ratio.
 */

import prop01 from "../assets/Talabat_prop/Brown Fedora with Orange Hatband.png";
import prop02 from "../assets/Talabat_prop/Caramel Leather Cowboy Hat.png";
import prop03 from "../assets/Talabat_prop/Classic Bronze Aviator Sunglasses.png";
import prop04 from "../assets/Talabat_prop/Elegant Black Satin Bow Tie.png";
import prop05 from "../assets/Talabat_prop/Glossy 3D Sparkle Stars.png";
import prop06 from "../assets/Talabat_prop/Glossy Chocolate Handlebar Mustache.png";
import prop07 from "../assets/Talabat_prop/Glossy Orange Party Popper Burst.png";
import prop08 from "../assets/Talabat_prop/Glossy Pink Cat-Eye Sunglasses.png";
import prop09 from "../assets/Talabat_prop/Glossy Pink Heart-Shaped Sunglasses.png";
import prop10 from "../assets/Talabat_prop/Glossy Pink Satin Bow.png";
import prop11 from "../assets/Talabat_prop/Glossy Pixelated Deal With It Sunglasses.png";
import prop12 from "../assets/Talabat_prop/Glossy Red Devil Horn Headband.png";
import prop13 from "../assets/Talabat_prop/Orange Polka-Dot Party Hat.png";
import prop14 from "../assets/Talabat_prop/Ornate Golden Jeweled Crown.png";
import prop15 from "../assets/Talabat_prop/Pearl Necklace with Pink Heart Pendant.png";
import prop16 from "../assets/Talabat_prop/Rose-Gold Heart Gem Tiara.png";
import prop17 from "../assets/Talabat_prop/Shiny Gold Cuban Link Necklace.png";
import prop18 from "../assets/Talabat_prop/Shiny Golden Trophy Cup PNG.png";
import prop19 from "../assets/Talabat_prop/Translucent Orange Retro Sunglasses.png";
import prop20 from "../assets/Talabat_prop/Vibrant Orange Stitched Baseball Cap.png";

export interface TalabatProp {
  id: string;
  name: string;
  src: string;
}

export const talabatProps: TalabatProp[] = [
  { id: "brown-fedora-with-orange-hatband", name: "Brown Fedora with Orange Hatband", src: prop01 },
  { id: "caramel-leather-cowboy-hat", name: "Caramel Leather Cowboy Hat", src: prop02 },
  { id: "classic-bronze-aviator-sunglasses", name: "Classic Bronze Aviator Sunglasses", src: prop03 },
  { id: "elegant-black-satin-bow-tie", name: "Elegant Black Satin Bow Tie", src: prop04 },
  { id: "glossy-3d-sparkle-stars", name: "Glossy 3D Sparkle Stars", src: prop05 },
  { id: "glossy-chocolate-handlebar-mustache", name: "Glossy Chocolate Handlebar Mustache", src: prop06 },
  { id: "glossy-orange-party-popper-burst", name: "Glossy Orange Party Popper Burst", src: prop07 },
  { id: "glossy-pink-cat-eye-sunglasses", name: "Glossy Pink Cat-Eye Sunglasses", src: prop08 },
  { id: "glossy-pink-heart-shaped-sunglasses", name: "Glossy Pink Heart-Shaped Sunglasses", src: prop09 },
  { id: "glossy-pink-satin-bow", name: "Glossy Pink Satin Bow", src: prop10 },
  { id: "glossy-pixelated-deal-with-it-sunglasses", name: "Glossy Pixelated Deal With It Sunglasses", src: prop11 },
  { id: "glossy-red-devil-horn-headband", name: "Glossy Red Devil Horn Headband", src: prop12 },
  { id: "orange-polka-dot-party-hat", name: "Orange Polka-Dot Party Hat", src: prop13 },
  { id: "ornate-golden-jeweled-crown", name: "Ornate Golden Jeweled Crown", src: prop14 },
  { id: "pearl-necklace-with-pink-heart-pendant", name: "Pearl Necklace with Pink Heart Pendant", src: prop15 },
  { id: "rose-gold-heart-gem-tiara", name: "Rose-Gold Heart Gem Tiara", src: prop16 },
  { id: "shiny-gold-cuban-link-necklace", name: "Shiny Gold Cuban Link Necklace", src: prop17 },
  { id: "shiny-golden-trophy-cup-png", name: "Shiny Golden Trophy Cup PNG", src: prop18 },
  { id: "translucent-orange-retro-sunglasses", name: "Translucent Orange Retro Sunglasses", src: prop19 },
  { id: "vibrant-orange-stitched-baseball-cap", name: "Vibrant Orange Stitched Baseball Cap", src: prop20 },
].sort((a, b) => a.name.localeCompare(b.name));

export function getTalabatProp(id: string): TalabatProp | null {
  return talabatProps.find((prop) => prop.id === id) ?? null;
}