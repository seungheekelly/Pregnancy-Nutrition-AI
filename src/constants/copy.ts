export const copy = {
  appName: 'Mothered',
  tagline: 'A gentle space for your nourishment',

  // Directional language — never deficit/streak framing
  hints: {
    calcium: 'A bit more calcium today would help — here\'s an easy way.',
    iron: 'Since lunch was light, here\'s an easy iron-rich snack for tonight.',
    protein: 'A gentle protein boost this evening could feel good.',
    hydration: 'A few more sips of water would support you and your baby today.',
    default: 'Here\'s one small thing that might help right now.',
  },

  goodEnough: {
    title: 'Good enough for today',
    body: 'Whatever you\'ve eaten is okay. You\'re doing enough.',
    affirmation: 'Rest is part of caring for your baby too.',
  },

  capacityStates: {
    normal: 'Feeling steady today',
    low: 'Low appetite day',
    nausea: 'Nausea day — gentle options only',
    'good-enough': 'Good enough mode',
  },

  onboarding: {
    welcomeTitle: 'Welcome to Mothered',
    welcomeSubtitle: "a safe space for mother's\nhealthy nourishment",
    welcomeCta: 'Start your journey',
    welcomeSignIn: 'Already have an account?',
    trustTitle: 'Your data stays on your device',
    trustTagline: 'Before we scan anything — our promise to you.',
    trustPoints: [
      {
        icon: '🔒',
        title: 'Never uploaded',
        body: 'Photos and health records stay on your phone.',
        tint: 'accent' as const,
      },
      {
        icon: '📱',
        title: 'Processed locally',
        body: 'Documents are read on-device, not in the cloud.',
        tint: 'warm' as const,
      },
      {
        icon: '✨',
        title: 'Built for you',
        body: 'Suggestions fit your body — not a generic checklist.',
        tint: 'accent' as const,
      },
    ],
    trustCta: 'Continue to scan',
    createAccountTitle: 'Create your account',
    createAccountSubtitle: 'A private account just for you — stored only on this device.',
    basicInfoTitle: 'Tell us about you',
    basicInfoSubtitle: 'Just the basics so we can personalize your experience.',
    scanTitle: 'Snap your documents',
    scanSubtitle:
      'Submit photos of any prescriptions, lab results, or visit summaries you have on hand to personalize your experience. We\'ll read them and fill in your profile for you.',
    scanHint: 'Add one photo for each document.',
    scanProgressPreparing: 'Preparing to read your documents…',
    scanProgressReading: 'Reading page {current} of {total}…',
    scanTimeoutNotice: 'Reading timed out — you can add your details manually on the next screen.',
    scanCloudNotice:
      'Upload your photos, then tap Scan files. We\'ll read them and fill in what we find.',
    scanServiceUnavailableNotice:
      'Document scanning isn\'t available right now. You can add your details manually on the next screen.',
    scanNetworkErrorNotice:
      'Could not reach the scanning service. Check your internet connection, reload the page, and try again.',
    scanEmptyNotice:
      'We read your documents but could not match specific health fields. You can add details on the next screen — by voice or typing.',
    scanUnreadableNotice:
      'We could not read text from these photos. If these are PDF screenshots, try exporting as PNG or uploading one page at a time — or enter details manually on the next screen.',
    scanCategories: ['Prescriptions', 'Blood work', 'Pregnancy chart'],
    fillMissingTitle: 'Just a few more details',
    fillMissingSubtitle: 'We couldn\'t find everything in your documents. Add what\'s missing — only the essentials.',
    fillMissingNoneTitle: 'Optional preferences',
    fillMissingNoneSubtitle: 'Your documents covered the basics. Add dietary preferences if you\'d like.',
    reviewTitle: 'Review your profile',
    reviewSubtitle:
      'We pre-filled what we found in your documents. Confirm each section, then add anything still missing.',
    reviewEssentialsHint: 'Please confirm or add the essential fields above before continuing.',
    signInTitle: 'Welcome back',
    signInSubtitle: 'Sign in to continue where you left off.',
    totalSteps: 5,
  },

  assistant: {
    title: 'Ask Nourish',
    subtitle: 'Questions about nutrition, symptoms, or what you\'re feeling',
    disclaimer: 'Educational guidance only — not a diagnosis. Always follow your OB/GYN.',
    redFlagTitle: 'Please contact your provider now',
    redFlagBody:
      'What you\'re describing may need immediate medical attention. Call your OB/GYN or go to the emergency room.',
  },

  logging: {
    photoPrompt: 'Snap what you\'re eating — we\'ll figure out the rest',
    voicePrompt: 'Just talk like you would to a friend',
    voiceExample: '"I only managed crackers and ginger tea, couldn\'t do more."',
    retroactive: 'Tell us about now, or about earlier today — whenever works.',
  },

} as const;
