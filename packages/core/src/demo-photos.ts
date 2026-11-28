/**
 * Real photography for the demo catalogue. The seed stores placeholder illustrations at
 * /seed/<product>-<colour>[-alt].svg; this maps each one to an Unsplash photo of a matching
 * garment and colour, so the database stays untouched. Images an admin adds are returned as-is.
 *
 * Photos: Unsplash licence (free for commercial use). Credits are listed on the storefront /credits page.
 */

const PHOTOS: Record<string, [primary: string, detail: string]> = {
  "oxford-cotton-shirt-white": [
    "photo-1612541122840-bf7071c968a2",
    "photo-1633364821264-d03d6f3f4aec",
  ],
  "oxford-cotton-shirt-sky": [
    "photo-1732605559386-bc59426d1b16",
    "photo-1624835567150-0c530a20d8cc",
  ],
  "oxford-cotton-shirt-navy": [
    "photo-1783430405465-f30d52d1d743",
    "photo-1750015198511-8b451265b5f1",
  ],
  "linen-camp-collar-shirt-bone": [
    "photo-1713881587420-113c1c43e28a",
    "photo-1627686011747-74adda3d2343",
  ],
  "linen-camp-collar-shirt-olive": [
    "photo-1720203979339-d3e21cf7ee5d",
    "photo-1687435026387-b076d1d8bed3",
  ],
  "heavyweight-essential-tee-black": [
    "photo-1654570818480-54524bf0186b",
    "photo-1666358070731-f5bd1ef7d17b",
  ],
  "heavyweight-essential-tee-bone": [
    "photo-1618677603286-0ec56cb6e1b5",
    "photo-1668959843026-1a3af00607ab",
  ],
  "heavyweight-essential-tee-oxide": [
    "photo-1632799442159-42bb99708e37",
    "photo-1647268924096-5b8655ca6856",
  ],
  "pocket-tee-iron": ["photo-1624140499485-ce333df1056e", "photo-1778759335272-2aea6c337a63"],
  "pocket-tee-white": ["photo-1722310752951-4d459d28c678", "photo-1661181475147-bbd20ef65781"],
  "classic-cotton-panjabi-white": [
    "photo-1734418038517-ffc3a6a6751f",
    "photo-1734418046223-567d550f457d",
  ],
  "classic-cotton-panjabi-navy": [
    "photo-1686076685409-1340a2807a64",
    "photo-1713130925836-bc88c2116bdd",
  ],
  "classic-cotton-panjabi-maroon": [
    "photo-1628250521470-28c1fc54616c",
    "photo-1692313236887-c8d2f5cd30c3",
  ],
  "festive-jacquard-panjabi-black": [
    "photo-1776630982364-60bbcef71c27",
    "photo-1744551358303-46edae8b374b",
  ],
  "festive-jacquard-panjabi-gold": [
    "photo-1783188223126-69e5d0b56f39",
    "photo-1650873441621-08dbceadb7b8",
  ],
  "slim-chino-trousers-khaki": [
    "photo-1473966968600-fa801b869a1a",
    "photo-1615206798678-910e30c5666a",
  ],
  "slim-chino-trousers-navy": [
    "photo-1624378441864-6eda7eac51cb",
    "photo-1643057858937-2b1a5b256636",
  ],
  "slim-chino-trousers-black": [
    "photo-1618886614638-80e3c103d31a",
    "photo-1608030609295-a581b8f46672",
  ],
  "tailored-pleated-trousers-charcoal": [
    "photo-1682654324087-76eb18088c31",
    "photo-1661986385597-3c474fa7e2a0",
  ],
  "tailored-pleated-trousers-stone": [
    "photo-1789141732594-207d0e61cdf8",
    "photo-1744535814653-f14e23a1aa37",
  ],
  "relaxed-linen-shirt-women-white": [
    "photo-1776633733518-d81137214dc9",
    "photo-1776633734216-26b0dbcf61d1",
  ],
  "relaxed-linen-shirt-women-sand": [
    "photo-1655203091785-9b07e64e4459",
    "photo-1783697862576-52a6320c1839",
  ],
  "boxy-cropped-tee-women-black": [
    "photo-1709899684187-72d8fb998319",
    "photo-1589340848402-c5ec1ca47d7f",
  ],
  "boxy-cropped-tee-women-bone": [
    "photo-1768563579592-a0b0d2c9658e",
    "photo-1591877813825-e276030f6ed8",
  ],
  "wide-leg-trousers-women-black": [
    "photo-1715541448068-7a6af59ff4a4",
    "photo-1789110519554-bdca2e4549e5",
  ],
  "wide-leg-trousers-women-oxide": [
    "photo-1551854838-212c50b4c184",
    "photo-1550406256-9342afe5676b",
  ],
  "block-print-cotton-kurti-women-white": [
    "photo-1745313452052-0e4e341f326c",
    "photo-1731577506253-0fd9cd00ab7f",
  ],
  "block-print-cotton-kurti-women-indigo": [
    "photo-1669199527901-adc5c7e3b1b4",
    "photo-1693988120181-09bd14e2598a",
  ],
  "fleece-hoodie-black": ["photo-1614214191247-5b2d3a734f1b", "photo-1647797819874-f51a8a8fc5c0"],
  "fleece-hoodie-iron": ["photo-1746971054333-8b9610b397a5", "photo-1742392133846-a8b416e81661"],
  "fleece-hoodie-oxide": ["photo-1578768079052-aa76e52ff62e", "photo-1697681841187-2b59aa9aecf3"],
  "utility-overshirt-olive": [
    "photo-1741675122761-1f60833ad64d",
    "photo-1687102923144-325062a1087a",
  ],
  "utility-overshirt-black": [
    "photo-1612301974684-dbe0dd57373b",
    "photo-1651493284271-e35f7847c968",
  ],
  "kids-cotton-tee-white": ["photo-1749828989371-c005cc957849", "photo-1629710492334-8e990dcf66b8"],
  "kids-cotton-tee-sky": ["photo-1764724782711-d2c2993bddf1", "photo-1765795023462-691b7b03e226"],
  "kids-panjabi-white": ["photo-1611949341310-61649ecb5144", "photo-1727798450911-4f99a48cd03b"],
  "kids-panjabi-navy": ["photo-1714062453724-cd4a0e9f0831", "photo-1654363761792-5a9e1a562104"],
  "kids-fleece-hoodie-black": ["photo-1555895417-90b96a0485b5", "photo-1607454317530-68f30190f520"],
  "kids-fleece-hoodie-olive": [
    "photo-1772308548970-b1a68dee93a7",
    "photo-1616692994673-2feb09ac5770",
  ],
  "girls-cotton-frock-oxide": [
    "photo-1578897367107-2828e351c8a8",
    "photo-1578897366846-358bb1c2412a",
  ],
  "girls-cotton-frock-sky": ["photo-1759313560250-3bb4bc1d10bc", "photo-1562438995-20c8bc11d4a9"],
  "kids-joggers-khaki": ["photo-1607454317233-28962e07083a", "photo-1698097574794-d02addabbad9"],
  "kids-joggers-navy": ["photo-1735937105078-027e78c88147", "photo-1794435472777-5c7d2b986329"],
};

export type PhotoCredit = { id: string; name: string; username: string };

export const DEMO_PHOTO_CREDITS: PhotoCredit[] = [
  {
    id: "photo-1612541122840-bf7071c968a2",
    name: "Jeremy McGilvrey",
    username: "jeremy_mcgilvrey",
  },
  {
    id: "photo-1633364821264-d03d6f3f4aec",
    name: "mehrab zahedbeigi",
    username: "estoymhrb",
  },
  {
    id: "photo-1732605559386-bc59426d1b16",
    name: "Neakasa",
    username: "neakasa",
  },
  {
    id: "photo-1624835567150-0c530a20d8cc",
    name: "Mohamad Khosravi",
    username: "mohamadkhosravi",
  },
  {
    id: "photo-1783430405465-f30d52d1d743",
    name: "Victor Melo",
    username: "victoraugusto_melo",
  },
  {
    id: "photo-1750015198511-8b451265b5f1",
    name: "Lê Lâm",
    username: "lamlele",
  },
  {
    id: "photo-1713881587420-113c1c43e28a",
    name: "tian dayong",
    username: "tonnnyj",
  },
  {
    id: "photo-1627686011747-74adda3d2343",
    name: "Ricardo Morales",
    username: "ricardoaaron",
  },
  {
    id: "photo-1720203979339-d3e21cf7ee5d",
    name: "Junior Feroj ShaH",
    username: "juniorferojshah",
  },
  {
    id: "photo-1687435026387-b076d1d8bed3",
    name: "Ali Hadadi Kia",
    username: "alihadadikia",
  },
  {
    id: "photo-1654570818480-54524bf0186b",
    name: "Redicul Pict",
    username: "rdcl",
  },
  {
    id: "photo-1632799442159-42bb99708e37",
    name: "Aedrian Salazar",
    username: "aedrian",
  },
  {
    id: "photo-1624140499485-ce333df1056e",
    name: "André Miranda",
    username: "recordador",
  },
  {
    id: "photo-1722310752951-4d459d28c678",
    name: "Jonathan Mattson",
    username: "jonathan_mg",
  },
  {
    id: "photo-1661181475147-bbd20ef65781",
    name: "Mediamodifier",
    username: "mediamodifier",
  },
  {
    id: "photo-1734418038517-ffc3a6a6751f",
    name: "Muhammad Numan",
    username: "numaninsari",
  },
  {
    id: "photo-1734418046223-567d550f457d",
    name: "Muhammad Numan",
    username: "numaninsari",
  },
  {
    id: "photo-1686076685409-1340a2807a64",
    name: "aneeq nishat",
    username: "aneeq_nishat_58",
  },
  {
    id: "photo-1713130925836-bc88c2116bdd",
    name: "Kawsar Hossain",
    username: "kawsarhossai560",
  },
  {
    id: "photo-1628250521470-28c1fc54616c",
    name: "Shazaf Zafar",
    username: "szpremium",
  },
  {
    id: "photo-1692313236887-c8d2f5cd30c3",
    name: "Salman Haider khan",
    username: "salmanhaider47",
  },
  {
    id: "photo-1776630982364-60bbcef71c27",
    name: "Zahir Abbas Hossain",
    username: "zahir_abbas_hossain",
  },
  {
    id: "photo-1744551358303-46edae8b374b",
    name: "Shan A. Rajpoot",
    username: "shanalirajpoot",
  },
  {
    id: "photo-1783188223126-69e5d0b56f39",
    name: "ARTO SURAJ",
    username: "artosuraj",
  },
  {
    id: "photo-1650873441621-08dbceadb7b8",
    name: "Vetrivel Viswanathar",
    username: "vetrivikashviswanathar",
  },
  {
    id: "photo-1473966968600-fa801b869a1a",
    name: "Redd Francisco",
    username: "reddfrancisco",
  },
  {
    id: "photo-1615206798678-910e30c5666a",
    name: "Simona Sergi",
    username: "i_am_simoesse",
  },
  {
    id: "photo-1624378441864-6eda7eac51cb",
    name: "Matthew Moloney",
    username: "mattmoloney",
  },
  {
    id: "photo-1643057858937-2b1a5b256636",
    name: "Joel Muniz",
    username: "jmuniz",
  },
  {
    id: "photo-1618886614638-80e3c103d31a",
    name: "Mohamad Khosravi",
    username: "mohamadkhosravi",
  },
  {
    id: "photo-1608030609295-a581b8f46672",
    name: "Amir Javadzadeh",
    username: "awmirjim",
  },
  {
    id: "photo-1682654324087-76eb18088c31",
    name: "mehrab zahedbeigi",
    username: "estoymhrb",
  },
  {
    id: "photo-1661986385597-3c474fa7e2a0",
    name: "Mahdi Bafande",
    username: "mahdibafande",
  },
  {
    id: "photo-1789141732594-207d0e61cdf8",
    name: "ALIREZA Pandkhahi",
    username: "kroba313",
  },
  {
    id: "photo-1744535814653-f14e23a1aa37",
    name: "Faizan Bhadarka",
    username: "faizan223",
  },
  {
    id: "photo-1776633733518-d81137214dc9",
    name: "Margo Evardson",
    username: "stadinstudio",
  },
  {
    id: "photo-1776633734216-26b0dbcf61d1",
    name: "Margo Evardson",
    username: "stadinstudio",
  },
  {
    id: "photo-1655203091785-9b07e64e4459",
    name: "Minh Dang",
    username: "dangminh97",
  },
  {
    id: "photo-1783697862576-52a6320c1839",
    name: "Zulfugar Karimov",
    username: "zulfugarkarimov",
  },
  {
    id: "photo-1709899684187-72d8fb998319",
    name: "Federico Faccipieri",
    username: "efecubo",
  },
  {
    id: "photo-1589340848402-c5ec1ca47d7f",
    name: "Jeffery Erhunse",
    username: "j_erhunse",
  },
  {
    id: "photo-1768563579592-a0b0d2c9658e",
    name: "Ondre Justus",
    username: "jusondre",
  },
  {
    id: "photo-1591877813825-e276030f6ed8",
    name: "Dima DallAcqua",
    username: "dimadallacqua",
  },
  {
    id: "photo-1715541448068-7a6af59ff4a4",
    name: "Freddy Rezvanian",
    username: "farshadrezvanian",
  },
  {
    id: "photo-1789110519554-bdca2e4549e5",
    name: "engin akyurt",
    username: "enginakyurt",
  },
  {
    id: "photo-1551854838-212c50b4c184",
    name: "Emmeline T.",
    username: "concretelies_photography",
  },
  {
    id: "photo-1550406256-9342afe5676b",
    name: "Amy Geier",
    username: "amy_geier",
  },
  {
    id: "photo-1745313452052-0e4e341f326c",
    name: "Shahenaz India",
    username: "shahenazindia",
  },
  {
    id: "photo-1731577506253-0fd9cd00ab7f",
    name: "Naseebo",
    username: "naseebo",
  },
  {
    id: "photo-1669199527901-adc5c7e3b1b4",
    name: "nikhil uttam",
    username: "nikutm",
  },
  {
    id: "photo-1693988120181-09bd14e2598a",
    name: "nikhil uttam",
    username: "nikutm",
  },
  {
    id: "photo-1746971054333-8b9610b397a5",
    name: "Ivan Prokhorov",
    username: "prokhorov",
  },
  {
    id: "photo-1578768079052-aa76e52ff62e",
    name: "Ali Saadat",
    username: "camsaadat",
  },
  {
    id: "photo-1741675122761-1f60833ad64d",
    name: "Let hho",
    username: "let_hho",
  },
  {
    id: "photo-1687102923144-325062a1087a",
    name: "Kazi Mizan",
    username: "kaziminmizan",
  },
  {
    id: "photo-1612301974684-dbe0dd57373b",
    name: "Adrian Balasoiu",
    username: "abphoto_dot_it",
  },
  {
    id: "photo-1651493284271-e35f7847c968",
    name: "Brock Wegner",
    username: "isthatbrock",
  },
  {
    id: "photo-1666358070731-f5bd1ef7d17b",
    name: "Or Hakim",
    username: "orhakim",
  },
  {
    id: "photo-1618677603286-0ec56cb6e1b5",
    name: "Mediamodifier",
    username: "mediamodifier",
  },
  {
    id: "photo-1668959843026-1a3af00607ab",
    name: "Will Breen",
    username: "willbreen",
  },
  {
    id: "photo-1647268924096-5b8655ca6856",
    name: "Michelle Toh",
    username: "michelleesmeetoh",
  },
  {
    id: "photo-1614214191247-5b2d3a734f1b",
    name: "Sonny Mauricio",
    username: "northernstatemedia",
  },
  {
    id: "photo-1647797819874-f51a8a8fc5c0",
    name: "MEHRAX",
    username: "mehrax",
  },
  {
    id: "photo-1742392133846-a8b416e81661",
    name: "Anastasiia Polishchuk",
    username: "polishuchka",
  },
  {
    id: "photo-1697681841187-2b59aa9aecf3",
    name: "Yianni Mathioudakis",
    username: "yiannifive",
  },
  {
    id: "photo-1778759335272-2aea6c337a63",
    name: "Husien Bisky",
    username: "husien_bisky1",
  },
  {
    id: "photo-1749828989371-c005cc957849",
    name: "Giu Vicente",
    username: "giuvicente",
  },
  {
    id: "photo-1629710492334-8e990dcf66b8",
    name: "Potters Media",
    username: "pottersmedia",
  },
  {
    id: "photo-1764724782711-d2c2993bddf1",
    name: "Superr",
    username: "superr",
  },
  {
    id: "photo-1765795023462-691b7b03e226",
    name: "Aarón Blanco Tejedor",
    username: "the_meaning_of_love",
  },
  {
    id: "photo-1611949341310-61649ecb5144",
    name: "Brayan Espitia",
    username: "espitiaba",
  },
  {
    id: "photo-1727798450911-4f99a48cd03b",
    name: "Wafiq Raza",
    username: "wafiqraza",
  },
  {
    id: "photo-1714062453724-cd4a0e9f0831",
    name: "Faiaz Elahi",
    username: "faiaz_elahi",
  },
  {
    id: "photo-1654363761792-5a9e1a562104",
    name: "Ashish Mughal",
    username: "ashishmughal",
  },
  {
    id: "photo-1555895417-90b96a0485b5",
    name: "Taylor Smith",
    username: "whoistaylorsmith",
  },
  {
    id: "photo-1607454317530-68f30190f520",
    name: "Nathan Dumlao",
    username: "nate_dumlao",
  },
  {
    id: "photo-1772308548970-b1a68dee93a7",
    name: "Niko Samik",
    username: "urbanriviera26",
  },
  {
    id: "photo-1616692994673-2feb09ac5770",
    name: "Lobacheva Ina",
    username: "inna_lobacheva",
  },
  {
    id: "photo-1578897367107-2828e351c8a8",
    name: "Kayan Baby",
    username: "kayanbaby",
  },
  {
    id: "photo-1578897366846-358bb1c2412a",
    name: "Kayan Baby",
    username: "kayanbaby",
  },
  {
    id: "photo-1759313560250-3bb4bc1d10bc",
    name: "Modupe Falade",
    username: "memoriesbymodupe",
  },
  {
    id: "photo-1562438995-20c8bc11d4a9",
    name: "Omid Armin",
    username: "itsomidarmin",
  },
  {
    id: "photo-1607454317233-28962e07083a",
    name: "Nathan Dumlao",
    username: "nate_dumlao",
  },
  {
    id: "photo-1698097574794-d02addabbad9",
    name: "Demid Druz",
    username: "demidsega",
  },
  {
    id: "photo-1735937105078-027e78c88147",
    name: "Kahar Erbol",
    username: "kahar",
  },
  {
    id: "photo-1794435472777-5c7d2b986329",
    name: "Keithen Schwahn",
    username: "keithen",
  },
];

const unsplash = (id: string, w: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * 1.25)}&q=80`;

/** Display URL for a stored product image URL. Seed placeholders become real photos. */
export function displayImage(url: string): string;
export function displayImage(url: string | null | undefined): string | null;
export function displayImage(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = /^\/seed\/(.+?)(-alt)?\.svg$/.exec(url);
  const photos = m ? PHOTOS[m[1]!] : undefined;
  if (!m || !photos) return url;
  return unsplash(m[2] ? photos[1] : photos[0], 1000);
}
