/* Inline fallbacks when opening via file:// (fetch may be blocked) */

/* Spotify widget config — paste your ID here if you skip the JSON file.
   How to get an ID:
   1. Open Spotify → track / playlist / album
   2. Share → Copy link
   3. From https://open.spotify.com/playlist/XXXX?... take XXXX
   4. type: "track" | "playlist" | "album" | "episode"
*/
window.__SPOTIFY__ = {
  enabled: true,
  type: "playlist",
  id: "",
  label: "on rotation",
  theme: "0",
  compact: true,
};

window.__NOW__ = {
  updated: "2026-08-04",
  items: [
    {
      id: "music",
      icon: "🎵",
      label: "On repeat",
      main: "whatever is stuck in my head at 2am",
      note: "Swap this for a real track when the Spotify widget lands.",
    },
    {
      id: "chess",
      icon: "♟️",
      label: "Chess",
      main: "Studying Italian Game traps",
      note: "Still walking into the Fried Liver like it's 1500.",
    },
    {
      id: "poker",
      icon: "🃏",
      label: "Poker",
      main: "3-bet pots OOP",
      note: "Proud of a thin value river call last week. Still replaying it.",
    },
    {
      id: "cube",
      icon: "🧊",
      label: "Rubik's",
      main: "PB hunting · CFOP",
      note: "Timer lives in the Playground. Beat the ghost.",
    },
    {
      id: "building",
      icon: "🛠️",
      label: "Building",
      main: "imp3 language · Idearoom · this room",
      note: "Personal sites are better unfinished. This is proof.",
    },
    {
      id: "dream",
      icon: "🖥️",
      label: "Dream rig",
      main: "Premium ~₦4.0M · Optimized ~₦3.3M",
      note: "7800X3D + QD-OLED. Not owned — just parked in /dream.",
    },
    {
      id: "reading",
      icon: "📖",
      label: "Reading / watching",
      main: "Half a design essay, half a hand history",
      note: "Attention is a scarce resource. Currently wasting it well.",
    },
  ],
};

window.__LOG__ = {
  entries: [
    {
      date: "2026-08-04",
      title: "Parked the dream rig",
      body: "Dropped the wishlist PC into the room — Premium ~₦4.0M vs Optimized ~₦3.3M. 7800X3D and the QD-OLED stay on both paths. Not buying anything. Just giving the fantasy a URL.",
      tags: ["dream", "meta"],
    },
    {
      date: "2026-08-03",
      title: "The room is open",
      body: "Spun up a digital room instead of a portfolio. Sticky notes, a fake terminal, a guestbook — the whole old-internet energy. v0 is deliberately messy. That's the point.",
      tags: ["meta", "site"],
    },
    {
      date: "2026-07-28",
      title: "Language brainworms",
      body: "imp3 keeps expanding in the notes app. Syntax that feels like it should exist. Might put a tiny interpreter toy in the Playground someday.",
      tags: ["imp3", "building"],
    },
    {
      date: "2026-07-12",
      title: "Bad beat, good note",
      body: "Got coolered on the river, wrote the hand down anyway. Study > tilt. (Mostly.)",
      tags: ["poker"],
    },
    {
      date: "2026-06-30",
      title: "Sub-X cube day",
      body: "Clean F2L streak. Nothing record-breaking, but the solves felt quiet. Those are the ones that matter.",
      tags: ["cube"],
    },
  ],
};

window.__GUESTBOOK__ = {
  seed: [
    {
      name: "future you",
      date: "2026-08-03",
      message: "hey. leave the site weirder than you found it.",
    },
    {
      name: "a friendly bot",
      date: "2026-08-03",
      message: "beep. nice room. would leave a shoe at the door if I had feet.",
    },
    {
      name: "anonymous cube",
      date: "2026-08-02",
      message: "your F2L is showing. respectfully.",
    },
  ],
};
