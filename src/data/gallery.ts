export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  description: string;
  sigil: string;
  color: string;
  image?: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "valley",
    title: "Valley of the End",
    category: "Environments",
    description: "The legendary gorge where Hashirama Senju and Madara Uchiha engaged in their epoch-ending duel, co-founding the cycle of fate which Sasuke and Naruto would eventually break.",
    sigil: "valley",
    color: "#d62828",
    image: "/Gallery/The Valley of the end.jpg"
  },
  {
    id: "monument",
    title: "Hokage Rock Monument",
    category: "Structures",
    description: "The massive cliffside overlooking Konohagakure, carved with the faces of all who have served as Hokage. A symbol of leadership and protection.",
    sigil: "monument",
    color: "#ffb347",
    image: "/Gallery/Hokage Rock Monument.jpg"
  },
  {
    id: "rasengan",
    title: "Rasengan vs Chidori",
    category: "Techniques",
    description: "The ultimate clash of ideals: Naruto's spiraling wind sphere of cooperation versus Sasuke's piercing lightning blade of isolated vengeance.",
    sigil: "rasengan",
    color: "#ff7a18",
    image: "/Gallery/Rasengan vs Chidori.jpg"
  },
  {
    id: "sharingan",
    title: "Mangekyō Sharingan",
    category: "Dojutsu",
    description: "An advanced form of the Sharingan awakened by experiencing deep loss. Possesses god-like techniques but gradually blinds the user.",
    sigil: "sharingan",
    color: "#6d28d9",
    image: "/Gallery/Mangekyō Sharingan.jpg"
  },
  {
    id: "will",
    title: "The Will of Fire",
    category: "Ideology",
    description: "The spiritual belief that the entire village is like a large family unit, and every Leaf shinobi must love, trust, and protect the next generation.",
    sigil: "will",
    color: "#ff7a18",
    image: "/Gallery/The will of fire.jpg"
  },
  {
    id: "akatsuki",
    title: "Akatsuki Red Cloud",
    category: "Symbols",
    description: "The symbol of the rogue organization dedicated to collecting all Tailed Beasts. The red cloud represents the rain of blood that fell in their home country.",
    sigil: "akatsuki",
    color: "#d62828"
  }
];
