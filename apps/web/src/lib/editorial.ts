/**
 * Editorial photography (Unsplash licence: free for commercial use, no attribution required).
 * Replace with Ferror's own shoots before launch; keep the shape so pages don't change.
 */
const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const photo = {
  rack: u("photo-1603400521630-9f2de124b33b", 1600),
  rackColour: u("photo-1495121605193-b116b5b9c5fe"),
  panjabiWhite: u("photo-1734418038517-ffc3a6a6751f", 1400),
  panjabiOutdoor: u("photo-1774527929750-f2f32fbb3b93"),
  panjabiBlue: u("photo-1770359993283-a2c2f386584e"),
  shirtBlue: u("photo-1624835567150-0c530a20d8cc"),
  shirtWhite: u("photo-1621072156002-e2fccdc0b176"),
  teeBlack: u("photo-1622519407650-3df9883f76a5"),
  hoodie: u("photo-1611817757591-c3f345024273"),
  jacket: u("photo-1627637454030-5ddd536e06e5"),
  trousers: u("photo-1789110520148-bb52ba37759b"),
  womenTrousers: u("photo-1580651214613-f4692d6d138f"),
  kurti: u("photo-1597983073750-16f5ded1321f"),
  linen: u("photo-1764298493197-a1c1cce57800"),
  womenWhite: u("photo-1636153279424-cb5d1e00f5a2"),
  folded: u("photo-1760013531865-89ff324f83a6", 1600),
  kids: u("photo-1686823939646-69f76240e778"),
};

/** One photo per category slug; unknown categories fall back to the rack. */
export const categoryPhoto: Record<string, string> = {
  shirts: photo.shirtBlue,
  "t-shirts": photo.teeBlack,
  panjabi: photo.panjabiOutdoor,
  trousers: photo.womenTrousers,
  kurti: photo.kurti,
  outerwear: photo.jacket,
  kids: photo.kids,
};

export const photoFor = (slug: string) => categoryPhoto[slug] ?? photo.rack;

/** Photographers of the editorial photos above (shown on /credits). */
export const EDITORIAL_CREDITS = [
  {
    id: "photo-1774527929750-f2f32fbb3b93",
    name: "Ashikul Islam Anik",
    username: "anikphotography",
  },
  { id: "photo-1764298493197-a1c1cce57800", name: "byhome work", username: "byhomework" },
  { id: "photo-1789110520148-bb52ba37759b", name: "engin akyurt", username: "enginakyurt" },
  { id: "photo-1603400521630-9f2de124b33b", name: "Thom Bradley", username: "thombradley" },
  { id: "photo-1495121605193-b116b5b9c5fe", name: "Alexandra Gorn", username: "alexagorn" },
  { id: "photo-1611817757591-c3f345024273", name: "Logan Weaver", username: "lgnwvr" },
  { id: "photo-1770359993283-a2c2f386584e", name: "Noor Alam", username: "itsmenoor2022" },
  { id: "photo-1734418038517-ffc3a6a6751f", name: "Muhammad Numan", username: "numaninsari" },
  { id: "photo-1636153279424-cb5d1e00f5a2", name: "Valeria Lendel", username: "lendel" },
  { id: "photo-1621072156002-e2fccdc0b176", name: "Mahdi Bafande", username: "mahdibafande" },
  { id: "photo-1624835567150-0c530a20d8cc", name: "Mohamad Khosravi", username: "mohamadkhosravi" },
  { id: "photo-1627637454030-5ddd536e06e5", name: "Dmitry Spravko", username: "kaprion" },
  { id: "photo-1597983073750-16f5ded1321f", name: "Dollar Gill", username: "dollargill" },
  { id: "photo-1622519407650-3df9883f76a5", name: "behrouz sasani", username: "behrouzsasani" },
  { id: "photo-1580651214613-f4692d6d138f", name: "Vladimir Fedotov", username: "fedotov_vs" },
  { id: "photo-1760013531865-89ff324f83a6", name: "Katya Azimova", username: "_katishna_" },
  { id: "photo-1686823939646-69f76240e778", name: "MiPhotography", username: "miphotography" },
];
