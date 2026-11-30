// The Bolt House - Whispers & Last Log Transcripts
// Voice: quiet, eerie, tender, dry-witted.

export const WHISPERS = {
  first_reveal: [
    "The dust clears. A buried thread remembers its hue.",
    "A shroud lifts. Some machinery prefers the dark.",
    "Metal clicks beneath the veil. We know what lies there now.",
    "You touched the cold iron. It woke."
  ],
  streak: [
    "Three turns without hesitation. The floorboards stop groaning.",
    "The rhythm returns. Like an old clock ticking backward.",
    "A steady hand. Even abandoned gears yield to patience.",
    "The house permits your confidence. Do not squander it."
  ],
  invalid_move: [
    "Those teeth do not mesh. Forcing them will shear the threads.",
    "A smaller washer will not bear that heavy collar.",
    "The peg rejects that stranger. Seek its true twin.",
    "Metal groans in resistance. That seat is taken or mismatched."
  ],
  bolt_tightened: [
    "Bolt seated. The copper collar bites into place.",
    "One cylinder locked down. The vibration lessens.",
    "Sorted and secured. A thread finds its quiet rest.",
    "The nut sits flush. A clean chime echoes through the room."
  ],
  near_win: [
    "Only one spindle remains unsteady. Hold your breath.",
    "The room holds its pulse. One last nut to ground the circuit.",
    "Almost true. The green lamp flickers in anticipation.",
    "A single gap left. Listen to the hum building in the walls."
  ],
  cursed_swap: [
    "The red sigil burns. Hidden hardware shuffles in the dark.",
    "The cursed bolt shifts beneath your fingers. The depths rearranged.",
    "A tremor in the iron. What you did not see has changed seats.",
    "The curse took its tithe. Unrevealed nuts trade places."
  ],
  candle_50: [
    "The wax is half spent. Shadows stretch across the rack.",
    "Halfway into dusk. The machine's cold iron drinks the warmth."
  ],
  candle_25: [
    "The flame shivers. The dark is leaning over your shoulder.",
    "Tallow pools on the brass rim. Hurry your hands."
  ],
  candle_10: [
    "The wick gutters. It is watching the last bolt...",
    "Breath catches. Only embers remain on the wick."
  ],
  candle_extinguished: [
    "The flame drowned. The room resets in cold twilight.",
    "Darkness claimed the tray. The nuts scatter back to chaos."
  ],
  undo: [
    "Rewinding the gear. But what was seen cannot be unlearned.",
    "Backing out the turn. The iron forgives one mistake."
  ],
  level_win: [
    "The cylinder falls silent. One lamp catches green fire on the panel.",
    "Harmonics align. The rack breathes a long, rusted sigh.",
    "Bolts tightened. Another fragment of the lost machine grounds itself."
  ]
};

// Pool of 8+ last log messages (revealed after completing L12)
// Seeded deterministically by URL hash, with depth-aware variations
export const LAST_LOGS = [
  {
    id: "standard_1",
    minDepth: 0,
    en: [
      "SYSTEM LOG: UNIT RESTORED. ROUTE DISPATCH ACKNOWLEDGED.",
      "The missing route has ceased its rattling. The copper collars are flush.",
      "Though this address remains unbuilt, its ghost is no longer in pain.",
      "Green indicator lamp lit. The way home is open."
    ],
    ta: [
      "அமைப்புப் பதிவு: பிரிவு சரிசெய்யப்பட்டது. பாதை சமிக்ஞை பெறப்பட்டது.",
      "காணாமல் போன முகவரியின் சத்தம் அடங்கியது. செப்பு வளையங்கள் அமர்ந்துவிட்டன.",
      "இந்த பக்கம் இன்னும் வரவில்லை என்றாலும், அதன் அதிர்வு அமைதியடைந்தது.",
      "பச்சை விளக்கு எரிகிறது. முகப்புக்கான வழி திறக்கப்பட்டுள்ளது."
    ],
    hi: [
      "सिस्टम लॉग: यूनिट पुनर्स्थापित। रूट डिस्पैच प्राप्त हुआ।",
      "लापता पते की खड़खड़ाहट अब शांत हो गई है। तांबे के छल्ले कस चुके हैं।",
      "यद्यपि यह पृष्ठ निर्मित नहीं है, पर इसकी भटकन समाप्त हो गई है।",
      "हरा लैंप जल चुका है। घर लौटने का मार्ग खुला है।"
    ]
  },
  {
    id: "standard_2",
    minDepth: 0,
    en: [
      "ARCHIVE REPAIR RECORD #404-B.",
      "Someone typed a question into the dark, and your fingers answered it in iron.",
      "Every stray nut found its matching column. The spindle turns smooth once more.",
      "Safe travels, keeper. Do not forget to latch the office door behind you."
    ],
    ta: [
      "ஆவணப் பழுது பதிவு #404-B.",
      "இருளில் தட்டச்சு செய்த கேள்விக்கு, உங்கள் கைகள் இரும்பினால் பதிலளித்தன.",
      "ஒவ்வொரு போல்ட்டும் சரியான இடத்தைப் பெற்றது. சக்கரம் மீண்டும் சுழல்கிறது.",
      "பயணம் நல்வாழ்த்துக்கள். பின்னால் இருக்கும் அலுவலகக் கதவை மூட மறக்காதீர்கள்."
    ],
    hi: [
      "अभिलेख मरम्मत प्रविष्टि #404-B.",
      "अंधेरे में एक गलत पता लिखा गया था, जिसे आपकी उंगलियों ने लोहे से जोड़ दिया।",
      "हर बिखरा हुआ नट अपनी सही जगह पा चुका है। धुरी फिर से सहज घूम रही है।",
      "सुरक्षित यात्रा, संरक्षक। पीछे का कार्यालय दरवाजा बंद करना न भूलें।"
    ]
  },
  {
    id: "standard_3",
    minDepth: 0,
    en: [
      "TRANSMISSION LOG: TALLOW & COPPER.",
      "The candle did not defeat you; the curse could not scatter what was meant to hold.",
      "A 404 is not an absence—it is simply hardware waiting for an honest hand.",
      "The circuit is grounded. Step toward the emerald beacon."
    ],
    ta: [
      "பரிமாற்றப் பதிவு: மெழுகு & செம்பு.",
      "மெழுகுவர்த்தி உங்களை வீழ்த்தவில்லை; சாபத்தால் இணைப்பை உடைக்க முடியவில்லை.",
      "404 என்பது இழப்பு அல்ல—அது ஒரு நேர்மையான கைக்காகக் காத்திருந்த இயந்திரம்.",
      "மின்சுற்று பூர்த்தியானது. பச்சை வெளிச்சத்தை நோக்கி செல்லுங்கள்."
    ],
    hi: [
      "प्रसारण लॉग: मोम और तांबा।",
      "मोमबत्ती आपको हरा न सकी; अभिशाप उस बंधन को बिखेर न सका जो जुड़ने के लिए था।",
      "404 कोई शून्यता नहीं—यह केवल एक ईमानदार हाथ की प्रतीक्षा कर रहा यंत्र था।",
      "परिपथ पूरा हुआ। हरी ज्योति की ओर अपने कदम बढ़ाइए।"
    ]
  },
  {
    id: "standard_4",
    minDepth: 0,
    en: [
      "DEPOT RELAY #89: MACHINE STABILIZED.",
      "The voltage on the loose pins has dropped back to quiet sleep.",
      "We kept this unit polished in case you ever wandered down this corridor.",
      "You came, you sorted, you mended. Take the harbor path home."
    ],
    ta: [
      "பணிமனை ரிலே #89: இயந்திரம் நிலைபெற்றது.",
      "தளர்ந்த போல்ட்களின் மின்னழுத்தம் அமைதியான உறக்கத்திற்குத் திரும்பியது.",
      "நீங்கள் எப்போதாவது இங்கு வருவீர்கள் என்பதற்காகவே இதை நாங்கள் பாதுகாத்தோம்.",
      "வந்தீர்கள், வரிசைப்படுத்தினீர்கள், சரிசெய்தீர்கள். துறைமுகப் பாதையில் வீடு செல்லுங்கள்."
    ],
    hi: [
      "डिपो रिले #89: मशीन स्थिर।",
      "ढीले नटों का कंपन अब शांत विश्राम में बदल गया है।",
      "हमने इसे साफ रखा था, ताकि जब आप इस वीरान गलियारे में आएं तो काम आ सके।",
      "आप आए, सुलझाया, और ठीक किया। अब मुख्य द्वार से घर लौटें।"
    ]
  },
  {
    id: "nested_deep_1",
    minDepth: 2,
    en: [
      "DEEP SUB-BASEMENT REPAIR REPORT.",
      "Three corridors below ground. The rust ran deeper here than anywhere in the house.",
      "Yet the Hanoi tiers are aligned: largest to smallest, light over dark.",
      "The deep elevator is restored. Take the green beam directly to the surface."
    ],
    ta: [
      "ஆழமான நிலவறை பழுது அறிக்கை.",
      "தரைக்குக் கீழே மூன்று பாதைகள் ஆழத்தில். இங்கு துரு அதிகம் பிடித்திருந்தது.",
      "ஆயினும் அடுக்கமைப்புகள் சரியாக அமைந்தன: பெரியது முதல் சிறியது வரை.",
      "ஆழமான மின்தூக்கி செயல்படத் தொடங்கியது. பச்சை ஒளியைப் பின்பற்றி மேலே வாருங்கள்."
    ],
    hi: [
      "गहरे तहखाने की मरम्मत रिपोर्ट।",
      "जमीन से तीन गलियारे नीचे। यहाँ का जंग घर के बाकी हिस्सों से कहीं अधिक गहरा था।",
      "फिर भी हनोई की परतें सलीके से जम गईं: बड़े से छोटा, क्रमबद्ध।",
      "गहरी लिफ्ट फिर से चालू हो गई है। हरी किरण के सहारे सीधे धरातल पर लौटें।"
    ]
  },
  {
    id: "nested_deep_2",
    minDepth: 3,
    en: [
      "TOMB OF UNMAPPED ROUTES: EXCAVATION COMPLETE.",
      "You followed a string of forward slashes into the very foundations of the server.",
      "Most travelers turn back at the first 404 header. You stayed to tighten the iron.",
      "The deep foundation hums with satisfaction. The harbor awaits."
    ],
    ta: [
      "வரைபடமற்ற பாதைகளின் சுரங்கம்: தோண்டுதல் முடிந்தது.",
      "தொடர்ச்சியான சாய்வுக்கோடுகளைப் பின்பற்றி சேவையகத்தின் அடித்தளத்திற்கே வந்துவிட்டீர்கள்.",
      "பெரும்பாலானோர் 404 கண்டதும் திரும்பி விடுவர். நீங்கள் தங்கி போல்ட்களைத் திருகினீர்கள்.",
      "அடித்தளம் மகிழ்ச்சியுடன் ஒலிக்கிறது. முகப்புத் துறைமுகம் உங்களுக்காகக் காத்திருக்கிறது."
    ],
    hi: [
      "अनमैप्ड रूट का मकबरा: उत्खनन समाप्त।",
      "आप कई स्लैश के रास्ते सर्वर की नींव तक चले आए।",
      "अधिकांश लोग पहले ही 404 को देखकर लौट जाते हैं। आप रुके और लोहे को कसा।",
      "गहरी नींव संतोष से गूंज रही है। घर का किनारा आपका स्वागत करता है।"
    ]
  },
  {
    id: "standard_5",
    minDepth: 0,
    en: [
      "FOUNDRY LOG #104: RESONANCE MATCHED.",
      "The bells, eyes, and moons on each collar now chime at the exact same frequency.",
      "The Bolt House remembers your kindness to its broken parts.",
      "The green harbor lamp will not fade. Go safely."
    ],
    ta: [
      "வார்ப்படப் பதிவு #104: அதிர்வு பொருந்தியது.",
      "மணிகள், கண்கள் மற்றும் நிலாக்கள் இப்போது ஒரே சுருதியில் ஒலிக்கின்றன.",
      "உடைந்த பாகங்கள் மீது நீங்கள் காட்டிய அன்பை போல்ட் ஹவுஸ் மறக்காது.",
      "பச்சைத் துறைமுக விளக்கு அணையாது. பத்திரமாகச் செல்லுங்கள்."
    ],
    hi: [
      "ढलाई घर लॉग #104: गूंज मेल खा गई।",
      "हर छल्ले की घंटियाँ, आँखें और चाँद अब एक ही लय में बज रहे हैं।",
      "द बोल्ट हाउस अपने टूटे हिस्सों के प्रति आपकी इस करुणा को याद रखेगा।",
      "हरा लैंप कभी बुझेगा नहीं। सुरक्षित जाएं।"
    ]
  },
  {
    id: "standard_6",
    minDepth: 0,
    en: [
      "SUPERVISOR CHIT: SHIFT FINISHED.",
      "All twelve racks locked down. Not a single washer loose on the floor.",
      "The machine was never lost; it was simply waiting for someone who cared enough to look.",
      "Turn off the lantern when you cross the threshold. Home is one click away."
    ],
    ta: [
      "கண்காணிப்பாளர் குறிப்பு: வேலை முடிந்தது.",
      "பன்னிரண்டு அடுக்குகளும் பூட்டப்பட்டன. தரையில் ஒரு வாஷர் கூட சிதறவில்லை.",
      "இயந்திரம் ஒருபோதும் தொலைந்து போகவில்லை; யாராவது கவனிப்பார்கள் என்று காத்திருந்தது.",
      "வாசலைத் தாண்டும்போது விளக்கை அணையுங்கள். முகப்பு ஒரே கிளிக்கில் உள்ளது."
    ],
    hi: [
      "पर्यवेक्षक पर्ची: कार्य पूरा हुआ।",
      "सभी बारह रैक कस दिए गए। फर्श पर एक भी ढीला वाशर नहीं बचा।",
      "यह मशीन कभी खोई नहीं थी; यह बस किसी ऐसे की राह देख रही थी जो परवाह करे।",
      "दहलीज पार करते समय लालटेन बंद कर दें। घर बस एक क्लिक दूर है।"
    ]
  }
];
