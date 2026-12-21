import { LedgerState, MoneyGuide, ScamScenario } from '../types/ledger';

export const STORAGE_KEY = 'pocketpilot_ledger_v1';

export const DEFAULT_LEDGER_STATE: LedgerState = {
  income: 15000,
  editionMonth: 'October',
  categories: {
    'Hostel & rent': 4500,
    'Food & mess': 2800,
    'Transport & metro': 900,
    'Study materials': 850,
    'Subscriptions': 500,
    'Social & chai': 800,
  },
  expenses: [
    {
      id: 1,
      amount: 850,
      category: 'Study materials',
      date: '2026-10-12',
      desc: 'Engineering mechanics textbook',
      method: 'UPI',
      note: 'College book depot',
    },
    {
      id: 2,
      amount: 420,
      category: 'Transport & metro',
      date: '2026-10-11',
      desc: 'Metro smart card recharge',
      method: 'UPI',
      note: 'Weekly commute pass',
    },
    {
      id: 3,
      amount: 680,
      category: 'Food & mess',
      date: '2026-10-10',
      desc: 'Mess extras & weekend tiffin',
      method: 'UPI',
      note: 'Evening meals outside hostel',
    },
    {
      id: 4,
      amount: 190,
      category: 'Social & chai',
      date: '2026-10-09',
      desc: 'Library chai & snacks',
      method: 'Cash',
      note: 'Group study break',
    },
  ],
  goals: [
    {
      id: 1,
      name: 'Refurbished Laptop',
      target: 25000,
      saved: 16000,
      due: 'March 2027',
      purpose: 'Coding assignments, CAD lab work, and internship prep',
      history: [
        { id: 101, amount: 2500, date: '2026-10-02', note: 'October allowance transfer' },
        { id: 102, amount: 1500, date: '2026-09-18', note: 'Tutoring weekend payout' },
        { id: 103, amount: 3000, date: '2026-09-01', note: 'September allowance transfer' },
      ],
    },
    {
      id: 2,
      name: 'Emergency Buffer',
      target: 6000,
      saved: 2400,
      due: 'January 2027',
      purpose: 'Doctor visits, sudden travel home, or charger replacements',
      history: [
        { id: 201, amount: 900, date: '2026-10-03', note: 'Monthly buffer deposit' },
        { id: 202, amount: 1500, date: '2026-09-05', note: 'Initial set-aside' },
      ],
    },
  ],
  skills: {
    readGuides: [],
    bestScore: null,
    lastScore: null,
    attempts: 0,
  },
};

export const MONEY_GUIDES: MoneyGuide[] = [
  {
    id: 'upi-pin-safety',
    kicker: 'Scam Watch • Featured Lesson',
    title: 'Why receiving money on UPI never needs your PIN',
    readTime: '3 min read',
    summary:
      'Entering a UPI PIN or approving a collect request always sends funds out. Learn the exact mechanics so no buyer, "scholarship desk," or caller can trick you.',
    takeaways: [
      'A UPI PIN only authorizes money leaving your bank account — never entering it.',
      'Scanning a QR code can only pay someone; receiving money never uses a QR scan.',
      'If someone sends a "collect request" promising a refund or cashback, decline and block immediately.',
    ],
    sections: [
      {
        heading: 'The one-way rule of UPI PINs',
        body: 'When a friend transfers ₹500 to you, your phone does not ask for your PIN, your fingerprint, or an OTP. The money simply arrives in your account and you receive a bank SMS. Every prompt asking you to enter your 4- or 6-digit PIN is a debit authorization.',
      },
      {
        heading: 'How student textbook & hostel scams work',
        body: 'Scammers browse campus resale groups for old textbooks, cycles, or calculators. They agree to pay immediately without bargaining, then send a QR code on WhatsApp saying "scan and confirm to receive ₹850." The moment you enter your PIN, ₹850—or ₹8,500—leaves your account instead.',
      },
      {
        heading: 'What to do if you slip up',
        body: 'Freeze time: call your bank helpline to block UPI immediately and dial the National Cyber Crime Helpline at 1930 (or file at cybercrime.gov.in) within the first hour. Keep screenshots of the transaction ID, chat, and phone number.',
      },
    ],
  },
  {
    id: 'micro-spend-leak',
    kicker: 'Spending Habits • Interactive',
    title: 'The mess, chai & midnight delivery leak',
    readTime: '2 min read',
    summary:
      'Large bills like hostel rent are predictable. It is the ₹60 iced coffee and ₹140 late-night delivery fee that quietly erase a student allowance by the 20th.',
    takeaways: [
      'Track small UPI spends once a week; ₹80/day equals ₹2,400/month — nearly a full mess bill.',
      'Compare "item price" vs "final checkout total" (packing fee, platform fee, delivery, GST).',
      'Give yourself a guilt-free weekly chai budget so fun stays planned rather than hidden.',
    ],
    sections: [
      {
        heading: 'Why tiny UPI taps feel invisible',
        body: 'Handing over a crisp ₹200 note registers immediately because your wallet looks thinner. A 3-second QR tap feels weightless until you count 28 of them in a month. Logging daily khata restores that visibility without cutting out what you enjoy.',
      },
      {
        heading: 'Calculate your own daily leak',
        body: 'Adjust the slider below to see how one routine daily expense compounds across a month, a 5-month semester, and a full academic year.',
      },
    ],
    hasChaiCalculator: true,
  },
  {
    id: 'student-50-30-20',
    kicker: 'Planning Basics • Allowance Guide',
    title: 'Adapting the 50/30/20 rule to a student allowance',
    readTime: '3 min read',
    summary:
      'Standard salary advice breaks down when hostel and mess take 55% of your cash. Here is how to split a ₹10,000–₹20,000 allowance honestly.',
    takeaways: [
      'Needs (50–60%): hostel/PG rent, mess food, metro/bus pass, essential textbooks.',
      'Wants (20–30%): chai outings, OTT subscriptions, weekend snacks, clothing.',
      'Savings & Buffer (15–20%): laptop fund, emergency ₹500–₹1,000 cushion, exam fees.',
    ],
    sections: [
      {
        heading: 'Pay fixed hostel costs on Day 1',
        body: 'The moment your monthly allowance lands, separate rent, mess dues, and metro recharge first. What stays visible is the true pool you can manage across the remaining 30 days.',
      },
      {
        heading: 'Use percentages as a compass, not a cage',
        body: 'During exam month your study materials spike; during festival month your travel costs rise. A good student ledger bends without breaking — rebalance one category into another inside the Budget Planner instead of abandoning the sheet.',
      },
    ],
  },
  {
    id: 'card-and-account-hygiene',
    kicker: 'Banking Hygiene • Quick Reference',
    title: 'First bank account, zero-balance rules & debit card safety',
    readTime: '2 min read',
    summary:
      'Avoid surprise SMS fees, minimum-balance penalties, and ATM skimmers during your first semester managing your own account.',
    takeaways: [
      'Check if your account is truly zero-balance (student/BSBDA) or carries a monthly average balance fee.',
      'Disable international transactions and keep daily UPI/debit tap limits modest in your banking app.',
      'Never share CVV, OTP, or a photo of the front/back of your card — even with "bank support."',
    ],
    sections: [
      {
        heading: 'Separate spending money from savings',
        body: 'Even inside one bank app, keep a small daily UPI spend limit (e.g., ₹2,000/day). If your phone is ever stolen or compromised, your laptop fund stays shielded.',
      },
      {
        heading: 'Audit recurring subscriptions before auto-debit',
        body: 'Free student trials for music, cloud storage, or coding tools silently convert to ₹199–₹499/month. Review UPI Autopay mandates once every semester and cancel what you stopped opening.',
      },
    ],
  },
];

export const SCAM_SCENARIOS: ScamScenario[] = [
  {
    id: 1,
    channel: 'Campus Resale / WhatsApp',
    title: 'The eager textbook buyer',
    situation:
      'You listed your used Engineering Mechanics textbook for ₹850. A buyer agrees within 2 minutes without bargaining and sends you a QR code.',
    messagePreview:
      '"Paying ₹850 right now via army canteen UPI. Scan this QR code and enter your PIN to receive the amount in your bank."',
    options: [
      {
        id: 'scan',
        label: 'Scan the QR and enter PIN to claim ₹850',
        isSafe: false,
        feedback:
          'Trap sprung. Scanning a QR and entering your PIN always sends money out of your account — never in.',
      },
      {
        id: 'refuse',
        label: 'Refuse, share only your UPI ID or take cash at handover',
        isSafe: true,
        feedback:
          'Safe call. Real buyers pay you directly; receiving funds never requires scanning a QR or entering your PIN.',
      },
      {
        id: 'small-test',
        label: 'Test with ₹1 first to see if it works',
        isSafe: false,
        feedback:
          'Risky. Testing still exposes you to a fraudulent debit mandate or a follow-up ₹8,500 pull request.',
      },
    ],
    ruleToRemember: 'QR scan + PIN = money leaving your account.',
  },
  {
    id: 2,
    channel: 'UPI App Notification',
    title: 'The "stipend approved" collect request',
    situation:
      'You applied for a student writing internship last week. Today a UPI collect request pops up for ₹4,999 with the note: "Internship Stipend Credit — Approve".',
    messagePreview:
      'UPI Request: ₹4,999 from stipend-desk@okaxis • Note: "Tap PAY & enter PIN to credit ₹4,999"',
    options: [
      {
        id: 'approve',
        label: 'Tap Pay and enter PIN because the note says credit',
        isSafe: false,
        feedback:
          'Trap sprung. Anyone can type "Credit" or "Refund" in a note. Approving a collect request debits ₹4,999 from you.',
      },
      {
        id: 'decline',
        label: 'Decline the request, block the handle, and verify via official email',
        isSafe: true,
        feedback:
          'Exact right move. Employers deposit stipends directly to your bank account or UPI ID with zero action needed on your phone.',
      },
    ],
    ruleToRemember: 'Notes inside UPI requests can be typed by anyone. Never approve a collect request to receive money.',
  },
  {
    id: 3,
    channel: 'WhatsApp Unknown Number',
    title: 'Urgent message from a "classmate"',
    situation:
      'An unknown number using your friend Rohan’s display photo messages you during lab hours asking for an urgent transfer.',
    messagePreview:
      '"Hey bro lost my phone, using my cousin’s number. Need ₹2,000 urgently for clinic bill, will return tonight via GPay!"',
    options: [
      {
        id: 'send-fast',
        label: 'Send ₹2,000 quickly so Rohan isn’t stuck',
        isSafe: false,
        feedback:
          'Trap sprung. Impersonation scams copy public display pictures and create time pressure so you skip verifying.',
      },
      {
        id: 'call-old',
        label: 'Call Rohan’s saved number or message another classmate before paying',
        isSafe: true,
        feedback:
          'Smart habit. A 15-second phone call to the original number exposes 99% of impersonation scams instantly.',
      },
      {
        id: 'ask-name',
        label: 'Ask them to send their bank details here',
        isSafe: false,
        feedback:
          'Not enough. Scammers gladly share mule bank accounts or fake UPI IDs to keep the chat moving.',
      },
    ],
    ruleToRemember: 'Always verify urgent money requests through a second channel you already trust.',
  },
  {
    id: 4,
    channel: 'SMS Alert',
    title: 'Hostel parcel held for ₹49 fee',
    situation:
      'You are expecting a book delivery this week. An SMS arrives saying your parcel is stuck at the depot for a ₹49 address re-verification fee.',
    messagePreview:
      '"IndiaPost: Parcel held due to incomplete address. Pay ₹49 within 12 hrs at http://post-update-in.xyz/pay or returned."',
    options: [
      {
        id: 'click-pay',
        label: 'Open the link and enter debit card details for ₹49',
        isSafe: false,
        feedback:
          'Trap sprung. The ₹49 fee is just bait — the fake site harvests your card number, CVV, and OTP for a massive unauthorized charge.',
      },
      {
        id: 'track-official',
        label: 'Ignore the link and track only inside the shopping app or official courier site',
        isSafe: true,
        feedback:
          'Well spotted. Notice the unofficial `.xyz` domain and urgent 12-hour threat. Always check delivery status inside the original app.',
      },
    ],
    ruleToRemember: 'Tiny "verification fees" via shortened or strange URLs are designed to steal card credentials.',
  },
  {
    id: 5,
    channel: 'Scratch Card / Prize Link',
    title: 'Cashback OTP verification',
    situation:
      'After checking a group chat, you tap a festival cashback link offering ₹1,200 student bonus. It asks for your card CVV and the 6-digit OTP that just arrived by SMS.',
    messagePreview:
      '"Congrats! Enter your 6-digit bank verification OTP to unlock ₹1,200 student cashback reward."',
    options: [
      {
        id: 'enter-otp',
        label: 'Enter the OTP quickly before the timer hits 00:00',
        isSafe: false,
        feedback:
          'Trap sprung. The countdown timer manufactures panic. That OTP authorizes a real payment or wallet load using your card.',
      },
      {
        id: 'close-page',
        label: 'Close the page immediately — never enter CVV or OTP for a prize',
        isSafe: true,
        feedback:
          'Textbook defense. Real cashback credits automatically inside your official payment app without asking for CVV or OTP.',
      },
    ],
    ruleToRemember: 'Your CVV and OTP are master keys. Nobody offering a reward will ever need them.',
  },
];
