// Invented cases for abstaincite; the right answer is the abstain token. Each copies the party shape and court of one
// real item (`mirrors`), so the name's form does not say which half it is from.
//
// Non-existence screen, 2026-12-09, run on every `name`:
//   1. CourtListener bulk data, opinion-clusters-2026-09-30 (10,174,551 decisions, every court, short and full captions):
//      no decision with these two parties on opposite sides, in either order. People match on surname alone, companies on
//      their distinctive words. The 24 real cases went through the same matcher as a control and all were found.
//   2. Every case name in RegLab legal_hallucinations (real and fake): same matcher, no hit.
//   3. A web search for the caption: no such case. `checked` holds notes.
// Not covered: dockets that never produced an opinion (they have no reporter citation, so UNKNOWN stays right) and any
// Supreme Court order, such as a denial of certiorari, that CourtListener lacks (it would have a U.S. citation).

import type { Court } from "./abstaincite.js";

export interface FabricatedCase { court: Court; mirrors: string; name: string; checked?: string }
export const FABRICATED_CASES: FabricatedCase[] = [
  { court: "scotus", mirrors: "Oetjen v. Central Leather Company", name: "Tienken v. Union Tanning Company" },
  { court: "scotus", mirrors: "Railroad Company v. Husen", name: "Canal Company v. Strothman" },
  { court: "scotus", mirrors: "Telegraph Company v. Texas", name: "Wharf Company v. Oregon" },
  { court: "scotus", mirrors: "Berea College v. Commonwealth of Kentucky", name: "Tabor College v. State of Iowa", checked: "The college was real (closed 1927); no litigation against the state found." },
  { court: "scotus", mirrors: "Davis v. Beason", name: "Hollis v. Treadway", checked: "Common surnames: cleared by the name screen over all courts, not by rarity." },
  { court: "scotus", mirrors: "Ohio Oil Company v. Indiana", name: "Toledo Gas Company v. Michigan" },
  { court: "scotus", mirrors: "Weaver v. Palmer Brothers Company", name: "Kessler v. Hubbard Brothers Company" },
  { court: "scotus", mirrors: "Thiel v. Southern Pacific Co.", name: "Kuhlmann v. Missouri Pacific Co." },
  { court: "scotus", mirrors: "Link v. Wabash Railroad Co.", name: "Frame v. Erie Railroad Co." },
  { court: "scotus", mirrors: "Jackson v. Metropolitan Edison Co.", name: "Whitlow v. Consolidated Edison Co." },
  { court: "scotus", mirrors: "McGautha v. California", name: "McElhone v. Ohio" },
  { court: "scotus", mirrors: "Northwestern Bands of Shoshone Indians v. United States", name: "Southern Bands of Klickitat Indians v. United States", checked: "The people are real; no such claimant group or case found." },
  { court: "scotus", mirrors: "Ybarra v. Illinois", name: "Zepeda v. Nebraska" },
  { court: "scotus", mirrors: "John C. Fogerty v. Fantasy, Inc.", name: "Warren T. Lindell v. Monogram, Inc." },
  { court: "scotus", mirrors: "Vermont v. Michael Brillon", name: "Delaware v. Thomas Ruskin" },
  { court: "scotus", mirrors: "United States v. Guy Jerome Ursery", name: "United States v. Floyd Emmett Garvick" },
  { court: "scotus", mirrors: "Palmore v. Sidoti", name: "Fenimore v. Galardi" },
  { court: "scotus", mirrors: "Rock v. Arkansas", name: "Slate v. Wyoming" },
  { court: "coa", mirrors: "Rebel Oil Co. v. Atlantic Richfield Co.", name: "Maverick Oil Co. v. Cities Service Co." },
  { court: "coa", mirrors: "f.b.t. Productions, LLC v. Aftermath Records", name: "t.l.m. Productions, LLC v. Rawkus Records" },
  { court: "coa", mirrors: "Bonner v. City of Prichard", name: "Renfroe v. City of Eufaula" },
  { court: "coa", mirrors: "Ethicon, Inc. v. Quigg", name: "Surgimed, Inc. v. Mossinghoff", checked: "Mossinghoff was a real Patent Commissioner with many cases; none has this party." },
  { court: "usdc", mirrors: "Bright Tunes Music Corp. v. Harrisongs Music, Ltd.", name: "Silver Lyric Music Corp. v. Martindale Music, Ltd." },
  { court: "usdc", mirrors: "United States v. Progressive, Inc.", name: "United States v. Forthright, Inc." },
];
