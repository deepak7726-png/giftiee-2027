/**
 * Giftiee – Central Personalization Configuration
 * ------------------------------------------------
 * Edit this file to easily customize names, photos, captions,
 * letter text, headings, and background music.
 */

const config = {
  websiteName: "Giftiee",
  pageTitle: "Giftiee – A Surprise for My Baby ❤️",
  recipient: "Baby",
  sender: "Your Baby",
  year: "2027",

  // Scene 1 – Envelope Entrance
  envelopeLabel: "For My Baby",
  envelopeStamp: "2027",
  heroHeading: "Happy New Year, My Baby ❤️",
  heroSubtitle:
    "A new year, a new chapter, and one wish that stays the same — you and me, together. ✨",
  openButtonText: "Open Your Surprise 💌",

  // Scene 2, 3, 5 featured photo indices (0 to 3)
  envelopePhotoIndex: 3, // Slides upward out of the envelope
  letterPhotoIndex: 2,   // Displayed in the love letter frame
  lanternPhotoIndex: 3,  // Glows inside the giant 3D sky lantern

  // Scene 4 – Exactly four romantic memory slots
  // Replace paths with your own JPG, JPEG, PNG, or WEBP files.
  photos: [
    {
      src: "assets/photo1.jpg",
      caption: "First beautiful memory.",
      subCaption: "Our goofy video calls that always make me smile.",
      objectPosition: "50% 35%",
      alt: "First beautiful memory — playful video call moment"
    },
    {
      src: "assets/photo2.jpg",
      caption: "Our favourite moment.",
      subCaption: "That quiet golden sunlight, just admiring you.",
      objectPosition: "50% 24%",
      alt: "Our favourite moment — sunlit outdoor portrait"
    },
    {
      src: "assets/photo3.jpg",
      caption: "Special togetherness.",
      subCaption: "The warmest smile my heart keeps returning to.",
      objectPosition: "50% 28%",
      alt: "Special togetherness — warm smiling portrait"
    },
    {
      src: "assets/photo4.jpg",
      caption: "A memory to remember forever.",
      subCaption: "Frozen in golden hour, forever my favorite view.",
      objectPosition: "50% 28%",
      alt: "A memory to remember forever — golden hour close-up smile"
    }
  ],

  // Scene 3 – Exact Hinglish love letter (preserved verbatim)
  letterText: `My Dearest Baby, ❤️✨

First of all, Happy New Year my baby! 🎉🥳❤️

Pata hi nahi chala ki waqt kaise nikal gaya, aur ab hamare relationship ko 2 months poore hone wale hain! 💑 In do mahino mein tum meri zindagi ka sabse khoobsurat hissa ban gayi ho.

Main tumse ek bahut zaroori baat kehna chahta hoon—aaj aur kal jo bhi hua aur jo bhi baatein hui, unko lekar bas itna kahunga ki baby, doosron ki baaton mein mat aana. 🥺 Agar tumhe koi baat clear karni ho ya convince hona ho, toh seedha mujhse baat karo na. Logon ka kya hai, unhe humara saath nahi jachta, koi kuch bolta hai toh koi kuch.

Main maanta hoon ki tumhare mann mein bhi thoda shak tha, aur uss har shak ko door karna mera farz tha. Par baby, ek baat hamesha yaad rakhna—main tumhara saath kabhi nahi chhodunga. 🤝 Chahe situation kaisi bhi ho, main hamesha tumhare saath khada milunga, har mushkil aur har problem mein.

I love you, I love you, I love you forever! ❤️♾️

Once again, I love you so much and a very Happy New Year to my favorite person! 🎆🥂✨

Hamesha tumhara,
Tumhara Baby 😘`,

  // Scene 6 – Grand Finale
  finalHeading: "to 2027, together ❤️",
  finalSubtitle: "New year. Same us. Endless love. ♾️",
  finalMessage: "Every new year, every new day, I choose you. ❤️",

  // Background Music
  // Leave empty ("") to use the built-in romantic Web Audio music-box & warm pad synthesizer.
  // Or provide a path/URL to your own appropriately licensed audio file (e.g., "assets/romantic.mp3").
  musicUrl: ""
};

// Export globally for browser scripts
window.GIFTIEE_CONFIG = config;
