// Learning and mission content for the KGGA pilot.
// Review all wording and support contacts with KGGA before the pilot launches.
// Card kinds: 'idea' (key idea), 'flags' (warning signs), 'do' (what to do), 'story' (a scenario to think about).

export const PASS_MARK = 2 // correct answers out of 3 needed to complete a lesson

export const lessons = [
  {
    id: 'phishing',
    number: 1,
    title: 'Spot a suspicious message',
    topic: 'Phishing and scams',
    icon: 'MessageSquareWarning',
    minutes: 5,
    summary: 'Recognise pressure tactics in texts, calls and DMs, and check requests safely.',
    cards: [
      {
        kind: 'idea',
        title: 'Scams run on pressure',
        body: 'Most scams try to make you act before you think. They create urgency ("your account closes today"), fear ("you will be arrested") or excitement ("you have won"). Pressure is the warning sign.',
      },
      {
        kind: 'flags',
        title: 'Warning signs',
        points: [
          'Someone says they sent you money "by mistake" and asks you to send it back.',
          'A message asks for your M-PESA PIN, password or a one-time code.',
          'A link looks almost right but has odd spelling or extra words.',
          'A job or scholarship offer asks you to pay a fee first.',
          'The sender will not let you call back or check another way.',
        ],
      },
      {
        kind: 'do',
        title: 'Pause, then check',
        points: [
          'Stop. Do not tap the link, reply or send money.',
          'Check the request through an app, website or phone number you already trust.',
          'Never share a PIN or one-time code. No real company will ask for it.',
          'Forward scam SMS messages to 333 (Safaricom) so they can be blocked.',
          'Tell a friend. Scams spread faster than warnings.',
        ],
      },
      {
        kind: 'story',
        title: 'Think it through',
        body: 'Wanjiru gets an SMS: "You have received Ksh 2,500 by mistake. Kindly reverse it now or your line will be blocked." Her M-PESA balance has not changed. What should she do?',
        reveal: 'She should check her balance and messages in the official app. A real reversal is handled by the provider, not by a stranger. She can forward the SMS to 333 and ignore it.',
      },
    ],
    quiz: [
      {
        question: 'A text says your account will close unless you sign in through its link. What should you do first?',
        choices: ['Follow the link quickly', 'Check the request through the official app', 'Reply asking if it is real'],
        answer: 1,
        explain: 'Checking through a channel you already trust means the scammer cannot control what you see.',
      },
      {
        question: 'Which of these is the strongest warning sign?',
        choices: ['The message uses your first name', 'The message asks for a one-time code', 'The message arrives in the evening'],
        answer: 1,
        explain: 'One-time codes unlock your accounts. Anyone asking for one is trying to get in.',
      },
      {
        question: 'A "recruiter" offers you a job and asks for a Ksh 1,000 registration fee. What is the safest response?',
        choices: ['Pay, because the fee is small', 'Ask a friend to pay instead', 'Do not pay and check the company independently'],
        answer: 2,
        explain: 'Genuine employers do not charge to apply. Look the company up yourself before you share anything.',
      },
    ],
  },
  {
    id: 'accounts',
    number: 2,
    title: 'Protect your accounts',
    topic: 'Passwords and verification',
    icon: 'KeyRound',
    minutes: 5,
    summary: 'Build strong passphrases, switch on 2-step verification and lock down your phone.',
    cards: [
      {
        kind: 'idea',
        title: 'Your phone is the master key',
        body: 'Your phone receives the codes that reset your email, social media and mobile money. If someone gets your phone, SIM or email, they can often get into everything else.',
      },
      {
        kind: 'do',
        title: 'Make strong passphrases',
        points: [
          'Use three or four random words, like "mango-river-blue-kite". Long beats complicated.',
          'Use a different password for your email than for anything else.',
          'Never reuse a password that has been part of a leak.',
          'A password manager can remember them for you.',
        ],
      },
      {
        kind: 'do',
        title: 'Add a second lock',
        points: [
          'Turn on 2-step verification in WhatsApp (Settings → Account → Two-step verification).',
          'Turn it on for your email and social media accounts too.',
          'Set a screen lock (PIN, pattern or fingerprint) on your phone.',
          'Never share your one-time codes, even with friends.',
        ],
      },
      {
        kind: 'flags',
        title: 'Signs an account is at risk',
        points: [
          'You get codes or login alerts you did not ask for.',
          'Your phone suddenly loses network for a long time (a possible SIM swap). Contact your provider quickly.',
          'Friends receive messages from you that you did not send.',
        ],
      },
    ],
    quiz: [
      {
        question: 'Which password is strongest?',
        choices: ['Jane2004!', 'mango-river-blue-kite', 'P@ssw0rd'],
        answer: 1,
        explain: 'Long passphrases made of random words are much harder to guess than short, "clever" ones.',
      },
      {
        question: 'Your friend asks you to share the 6-digit WhatsApp code you just received. What should you do?',
        choices: ['Share it, because they are a friend', 'Do not share it', 'Share only the first three digits'],
        answer: 1,
        explain: 'That code lets someone take over your account. Friends\' accounts are often hacked first and then used to ask.',
      },
      {
        question: 'Your phone has had "No service" for hours and you are getting strange alerts. What could this be?',
        choices: ['A normal network update', 'A possible SIM swap to contact your provider about', 'A full phone memory'],
        answer: 1,
        explain: 'A SIM swap moves your number to someone else\'s SIM. Acting quickly helps protect your money and accounts.',
      },
    ],
  },
  {
    id: 'privacy',
    number: 3,
    title: 'Decide what to share',
    topic: 'Privacy and consent',
    icon: 'EyeOff',
    minutes: 5,
    summary: 'Control what others can see about you and respect other people\'s consent.',
    cards: [
      {
        kind: 'idea',
        title: 'Posts can last forever',
        body: 'Screenshots, forwards and saved images mean a post can live on after you delete it. Before you share, ask: would I be okay with anyone seeing this, now and in five years?',
      },
      {
        kind: 'flags',
        title: 'Details that reveal more than you think',
        points: [
          'Live location, or photos showing your school, home or route.',
          'Your ID number, date of birth or phone number on public profiles.',
          'Photos of other people, especially children, shared without asking.',
          'Apps asking for contacts, location or microphone they do not need.',
        ],
      },
      {
        kind: 'do',
        title: 'Take control',
        points: [
          'Review privacy settings: who can see your posts, profile photo and "last seen".',
          'Ask before you post or forward a photo of someone else. Their "no" counts.',
          'Never share intimate images of others. It causes serious harm and can be a crime.',
          'Remove app permissions you do not need.',
          'Kenya\'s Data Protection Act (2019) gives you rights over how your personal data is used.',
        ],
      },
      {
        kind: 'story',
        title: 'Think it through',
        body: 'Achieng takes a funny group photo at a Guide camp and wants to post it publicly. One friend in the photo says she would rather not. What is the right thing to do?',
        reveal: 'Respect the "no". Achieng can crop or blur that friend, share it privately with the group, or not post it. Consent applies to photos too.',
      },
    ],
    quiz: [
      {
        question: 'Which is the safest thing to post publicly?',
        choices: ['A photo of your school gate with your name', 'Your live location at a café', 'A photo of a sunset from last week'],
        answer: 2,
        explain: 'Delayed posts with no identifying details reveal far less about where you are and where you go.',
      },
      {
        question: 'A friend says she does not want a photo of her posted. What should you do?',
        choices: ['Post it anyway, it is your photo', 'Respect her choice and do not post it', 'Post it with a filter'],
        answer: 1,
        explain: 'Consent means asking and respecting the answer. A filter does not change who is in the photo.',
      },
      {
        question: 'A flashlight app asks for access to your contacts and microphone. What is best?',
        choices: ['Deny the permissions it does not need', 'Allow everything so it works', 'Share your contacts but not the microphone'],
        answer: 0,
        explain: 'A flashlight does not need your contacts or microphone. Only allow what an app clearly needs.',
      },
    ],
  },
  {
    id: 'harassment',
    number: 4,
    title: 'Respond to online harassment',
    topic: 'Support and bystander action',
    icon: 'HandHeart',
    minutes: 6,
    summary: 'Know how to respond, how to support someone and how bystanders can help.',
    cards: [
      {
        kind: 'idea',
        title: 'It is never your fault',
        body: 'Online harassment includes repeated insults, threats, sharing private images, impersonation and organised "pile-ons". If it happens to you, it is not your fault, and you do not have to handle it alone.',
      },
      {
        kind: 'do',
        title: 'If it happens to you',
        points: [
          'Do not reply in anger. Responding often makes it worse.',
          'Save evidence: screenshots with dates, usernames and links.',
          'Block and report the account on the platform.',
          'Tell someone you trust: a friend, Guide leader or family member.',
          'If you feel unsafe, you can call the free 1195 gender-based violence helpline (24 hours).',
        ],
      },
      {
        kind: 'do',
        title: 'If you see it happening',
        points: [
          'Do not like, share or forward the harmful post.',
          'Check in privately: "I saw that. Are you okay?"',
          'Report the post or account. Reports from several people help.',
          'Offer to help save evidence or find support.',
        ],
      },
      {
        kind: 'story',
        title: 'Think it through',
        body: 'Someone in a class WhatsApp group keeps posting mean edits of Njeri\'s photos. Others are reacting with laughing emojis. You are in the group. What can you do?',
        reveal: 'Do not react or forward. Message Njeri privately to check in, report the messages, and if you feel safe, ask the group admin to remove the posts.',
      },
    ],
    quiz: [
      {
        question: 'Someone is sending you threatening messages. What should you do first?',
        choices: ['Reply with a strong warning', 'Save evidence, then block and report', 'Delete everything and forget it'],
        answer: 1,
        explain: 'Evidence helps platforms, trusted adults and authorities act. Blocking stops more messages reaching you.',
      },
      {
        question: 'You see a harmful post about a classmate. Which response helps most?',
        choices: ['Forward it to warn others', 'React with an emoji so they see you noticed', 'Check in with them privately and report the post'],
        answer: 2,
        explain: 'Private support plus reporting helps without spreading the harm further.',
      },
      {
        question: 'Who is to blame when someone is harassed online?',
        choices: ['The person doing the harassing', 'The person who posted a photo', 'Both equally'],
        answer: 0,
        explain: 'Harassment is the choice of the person doing it. No post or photo makes it deserved.',
      },
    ],
  },
  {
    id: 'misinformation',
    number: 5,
    title: 'Check before you share',
    topic: 'Misinformation',
    icon: 'SearchCheck',
    minutes: 5,
    summary: 'Slow down viral claims and verify sources before you forward them.',
    cards: [
      {
        kind: 'idea',
        title: 'Feelings spread faster than facts',
        body: 'False stories are often designed to make you angry, scared or excited, so you share them quickly. A strong feeling is a good moment to pause.',
      },
      {
        kind: 'do',
        title: 'Four quick checks',
        points: [
          'Stop: notice how the post makes you feel.',
          'Source: who made this? Can you find the original?',
          'Search: do trusted news outlets or official sites say the same?',
          'Image: old photos are often reused. Try a reverse image search.',
        ],
      },
      {
        kind: 'flags',
        title: 'Common signs of false information',
        points: [
          '"Forward to everyone!" or "They don\'t want you to know this."',
          'No date, no source, or a source you cannot find.',
          'Screenshots of "news" with no link to the real article.',
          'Health cures or money offers that sound too good to be true.',
        ],
      },
      {
        kind: 'story',
        title: 'Think it through',
        body: 'A voice note in your family group says schools will close tomorrow because of a new illness. It sounds urgent and everyone is forwarding it. What do you do?',
        reveal: 'Do not forward yet. Check the Ministry of Health or Ministry of Education official channels and trusted news. If it is false, gently share what you found.',
      },
    ],
    quiz: [
      {
        question: 'A shocking post says "Share before it is deleted!" What should you do?',
        choices: ['Share it quickly', 'Pause and check the source first', 'Share it but add "not sure if true"'],
        answer: 1,
        explain: 'Urgency is a tactic. Sharing "just in case" still spreads the claim.',
      },
      {
        question: 'How can you check if a viral photo is old or edited?',
        choices: ['Count the likes', 'Do a reverse image search', 'Ask who posted it first in the group'],
        answer: 1,
        explain: 'A reverse image search shows where and when an image appeared before.',
      },
      {
        question: 'A relative shares false health advice in a family group. What is a good response?',
        choices: ['Mock them in the group', 'Ignore it completely', 'Kindly share a trusted source with the correct information'],
        answer: 2,
        explain: 'A respectful correction with a trusted source helps without embarrassing anyone.',
      },
    ],
  },
]

export const missions = [
  {
    id: 'pause-before-you-tap',
    lessonId: 'phishing',
    title: 'Pause before you tap',
    format: 'Group discussion',
    duration: '20 min',
    groupSize: '5–20 people',
    goal: 'Help your group spot scam messages and agree on a habit to check requests.',
    keyMessage: 'If a message rushes you, slow down. Check it through a channel you already trust.',
    prepare: ['Write two example scam messages on paper or a phone (made up, not real ones you received).', 'Note the 333 scam SMS reporting number.'],
    steps: [
      'Read the first example message aloud. Ask: "Would you reply? Why or why not?"',
      'Ask the group to list the warning signs they notice.',
      'Share the "Pause, then check" steps from the lesson.',
      'Read the second message and let the group practise spotting the signs.',
      'Ask everyone to agree on one habit to share with a friend this week.',
    ],
    prompts: ['Has anyone received a message like this? (No names or details needed.)', 'What makes scams feel believable?', 'Who in your family might need this tip most?'],
    callToAction: 'Never share a PIN or one-time code, and forward scam SMS to 333.',
    commitments: ['Never share PINs or one-time codes', 'Check requests through a trusted channel', 'Forward scam SMS to 333', 'Share the tip with a family member'],
  },
  {
    id: 'lock-it-down',
    lessonId: 'accounts',
    title: 'Lock it down together',
    format: 'Hands-on workshop',
    duration: '25 min',
    groupSize: '3–15 people',
    goal: 'Help peers switch on 2-step verification and a screen lock during the session.',
    keyMessage: 'Two locks are better than one. Turn on 2-step verification today.',
    prepare: ['Practise turning on WhatsApp two-step verification on your own phone.', 'Agree that nobody will show their codes or PINs to anyone.'],
    steps: [
      'Explain why the phone is the "master key" to other accounts.',
      'Demonstrate making a passphrase from random words (do not use a real one).',
      'Walk everyone through turning on WhatsApp two-step verification on their own phone.',
      'Ask who has a screen lock and help others set one up privately.',
      'Count how many people turned on a new protection (just the number).',
    ],
    prompts: ['Which accounts would hurt most if someone got in?', 'What makes people skip 2-step verification?'],
    callToAction: 'Turn on two-step verification in WhatsApp and your email today.',
    commitments: ['Turn on 2-step verification', 'Set a phone screen lock', 'Use a different email password', 'Never share one-time codes'],
  },
  {
    id: 'consent-check',
    lessonId: 'privacy',
    title: 'The consent check',
    format: 'Role play',
    duration: '20 min',
    groupSize: '6–20 people',
    goal: 'Practise asking before posting and agree on a group photo-sharing rule.',
    keyMessage: 'Ask before you post. Every "no" counts.',
    prepare: ['Prepare two short role-play situations, such as a camp photo or a screenshot of a chat.'],
    steps: [
      'Split into pairs. One person wants to post a photo, the other is in it.',
      'Act out asking for consent, then a "no" and how to respect it.',
      'Swap roles and try the second situation.',
      'As a group, review the privacy settings people find most useful.',
      'Agree on a simple photo rule for your unit or group.',
    ],
    prompts: ['How does it feel when someone posts you without asking?', 'What makes it hard to say "please don\'t post that"?'],
    callToAction: 'Agree on a group rule: always ask before posting someone else\'s photo.',
    commitments: ['Group rule: ask before posting photos', 'Review privacy settings', 'Remove unneeded app permissions', 'Turn off public live location'],
  },
  {
    id: 'upstander',
    lessonId: 'harassment',
    title: 'Be an upstander',
    format: 'Group discussion',
    duration: '25 min',
    groupSize: '5–20 people',
    goal: 'Help your group know how to support someone facing online harassment.',
    keyMessage: 'Don\'t share it. Check in. Report it.',
    prepare: ['Note the 1195 helpline and how to report accounts on WhatsApp, Instagram and TikTok.', 'Talk with your Guide leader beforehand in case someone needs support.'],
    steps: [
      'Agree on ground rules: respect, no names, and anyone can step out.',
      'Describe a made-up situation of a group chat pile-on.',
      'Ask: "What could a bystander do?" Collect ideas.',
      'Share the three upstander steps: don\'t share, check in, report.',
      'Make sure everyone knows where to find support, including the 1195 helpline.',
    ],
    prompts: ['Why do people sometimes join in or stay silent?', 'What would you want a friend to do for you?'],
    callToAction: 'When you see harassment: don\'t share it, check in privately and report it.',
    commitments: ['Don\'t share harmful posts', 'Check in privately with targets', 'Report harmful accounts', 'Know the 1195 helpline'],
    safety: 'If someone shares that they are being harmed, listen, thank them for telling you, and connect them with a trusted adult or Guide leader. Do not record their story in this app.',
  },
  {
    id: 'fact-check-friday',
    lessonId: 'misinformation',
    title: 'Fact-check challenge',
    format: 'Team game',
    duration: '20 min',
    groupSize: '6–24 people',
    goal: 'Practise the four quick checks on real-looking claims in teams.',
    keyMessage: 'Feel it? Check it before you share it.',
    prepare: ['Collect three claims (two false, one true) from news or past viral posts. Avoid upsetting topics.'],
    steps: [
      'Split into small teams.',
      'Show the first claim. Teams use the four quick checks to decide: true, false or unsure.',
      'Each team explains how they decided.',
      'Reveal the answer and the source.',
      'Repeat with the other claims, then agree on one sharing habit.',
    ],
    prompts: ['Which groups do false stories spread fastest in?', 'How can you correct someone kindly?'],
    callToAction: 'Pause and check before forwarding in family and class groups.',
    commitments: ['Check sources before forwarding', 'Use reverse image search', 'Correct false posts kindly', 'Pause when a post makes me feel strongly'],
  },
]

export const activityTypes = [
  'Guide unit meeting',
  'School or college club',
  'Community or faith group',
  'Small peer conversation',
  'Online group (e.g. WhatsApp)',
  'Other',
]

export const supportContacts = [
  { label: 'Gender-based violence helpline', value: '1195', detail: 'Free, 24 hours (Kenya)', href: 'tel:1195' },
  { label: 'Report scam SMS (Safaricom)', value: '333', detail: 'Forward the scam message', href: null },
  { label: 'National KE-CIRT/CC', value: 'ke-cirt.go.ke', detail: 'Cyber incident reporting', href: 'https://www.ke-cirt.go.ke' },
]

export const journey = [
  { id: 'learn', label: 'Learn' },
  { id: 'plan', label: 'Plan' },
  { id: 'advocate', label: 'Advocate' },
  { id: 'document', label: 'Document' },
  { id: 'improve', label: 'Improve' },
]
