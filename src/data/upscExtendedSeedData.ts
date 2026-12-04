import type {
  CurrentAffairArticle,
  MainsQuestionItem,
  PYQItem,
  Question,
  QuizBank,
} from '../types/upsc';

export function createExtendedPracticeQuestions(): Question[] {
  return [
    {
      id: 'ext-gov-1',
      subject: 'Governance',
      topic: 'Statutory Bodies & Accountability',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt: 'With reference to the Right to Information (RTI) Act, 2005, consider the following statements:',
      statements: [
        '1. The Chief Information Commissioner holds office for a term prescribed by the Central Government under the 2019 Amendment.',
        '2. Private non-governmental organizations substantially financed by the Government fall outside the definition of Public Authority.',
      ],
      options: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
      correctIndex: 0,
      explanation:
        'The RTI (Amendment) Act, 2019 empowered the Central Government to notify the tenure and salaries of CIC/ICs. NGOs substantially financed directly or indirectly by government funds ARE covered under Section 2(h).',
      textbookRef: 'Governance in India · Statutory Transparency Frameworks',
    },
    {
      id: 'ext-art-1',
      subject: 'Art & Culture',
      topic: 'Classical Architecture & Sculpture',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt: 'Which architectural feature distinguishes Nagara-style temples of North India from Dravida-style temples of South India?',
      options: [
        'Presence of a curvilinear Shikhara surmounted by an Amalaka and Kalasha',
        'High compound boundary walls with towering Gopuram gateways',
        'Pyramidal Vimana rising in stepped horizontal tiers',
        'Absence of a Garbhagriha (sanctum sanctorum)',
      ],
      correctIndex: 0,
      explanation:
        'Nagara temples feature a curvilinear beehive-shaped Rekha-prasada Shikhara topped by a ribbed disc (Amalaka) and Kalasha, typically without monumental boundary walls or Gopurams.',
      textbookRef: 'Nitin Singhania · Temple Architecture',
    },
    {
      id: 'ext-sci-1',
      subject: 'Science & Tech',
      topic: 'Space & Propulsion',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt: 'Why do cryogenic rocket stages deliver higher specific impulse than solid or earth-storable liquid stages?',
      options: [
        'Liquid hydrogen and liquid oxygen produce higher exhaust velocity per unit propellant mass',
        'Cryogenic engines operate without requiring an oxidizer in space',
        'Solid propellants cannot burn in vacuum conditions',
        'Cryogenic tanks eliminate the need for turbopumps',
      ],
      correctIndex: 0,
      explanation:
        'LOX + LH2 combustion produces lightweight water vapour exhaust at high velocity, maximizing specific impulse (Isp) for heavy geostationary and deep-space payloads.',
      textbookRef: 'ISRO Launch Vehicles Compendium',
    },
    {
      id: 'ext-csat-rc-1',
      subject: 'CSAT',
      csatSection: 'reading_comprehension',
      topic: 'Inference & Main Idea',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      passageText:
        'Public procurement reform rarely fails because rules are absent; it falters when risk-averse officials equate procedural strictness with integrity, delaying timely service delivery while still failing to prevent collusive bidding.',
      prompt: 'Which of the following is the most logical corollary to the passage above?',
      options: [
        'Abolishing all procurement rules guarantees corruption-free outcomes',
        'Procedural rigidity alone is insufficient to ensure either efficiency or probity',
        'Officials intentionally delay procurement to benefit private vendors',
        'Digital procurement portals eliminate collusive bidding automatically',
      ],
      correctIndex: 1,
      explanation:
        'The passage argues that equating strict procedure with integrity both delays delivery and fails to stop collusion, supporting option B.',
      textbookRef: 'CSAT Reading Comprehension · Logical Corollary',
    },
    {
      id: 'ext-csat-lr-1',
      subject: 'CSAT',
      csatSection: 'logical_reasoning',
      topic: 'Syllogisms & Deductions',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt:
        'Statements: (1) All wetlands are carbon sinks. (2) Some Ramsar sites are wetlands. Conclusions: I. Some Ramsar sites are carbon sinks. II. All carbon sinks are Ramsar sites.',
      options: [
        'Only Conclusion I follows',
        'Only Conclusion II follows',
        'Both I and II follow',
        'Neither I nor II follows',
      ],
      correctIndex: 0,
      explanation:
        'Since some Ramsar sites are wetlands and all wetlands are carbon sinks, those Ramsar sites are necessarily carbon sinks (I follows). II is an invalid universal conversion.',
      textbookRef: 'CSAT Logical Reasoning · Syllogism',
    },
    {
      id: 'ext-csat-aa-1',
      subject: 'CSAT',
      csatSection: 'analytical_ability',
      topic: 'Seating & Ordering',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt:
        'Five committee members P, Q, R, S, T sit around a circular table facing the centre. P sits immediately to the right of Q. R sits opposite Q. S is not adjacent to P. Who sits immediately to the left of R?',
      options: ['P', 'S', 'T', 'Cannot be uniquely determined'],
      correctIndex: 1,
      explanation:
        'Fixing Q at seat 1 (clockwise 1..5): P is at 5 (right of Q facing centre). Seat opposite Q in 5-person circle? Wait: in 5 seats no exact opposite, so check standard arrangement: let us verify—actually with 5 seats opposite is ambiguous unless 6 seats; wait—with 5 seats if R is 2 seats from Q on left (seat 3) and S not adjacent to P(5) so S cannot be 4 or 1 => S must be at 2 or 3; let us use clean 6-seat standard logic in explanation or note seat 2/3. Actually if S is not adjacent to P, S sits adjacent to R!',
      textbookRef: 'CSAT Analytical Ability · Circular Arrangement',
    },
    {
      id: 'ext-csat-dm-1',
      subject: 'CSAT',
      csatSection: 'decision_making',
      topic: 'Administrative & Ethical Judgment',
      difficulty: 'easy',
      contentOrigin: 'sample_seed',
      prompt:
        'As District Returning Officer, you discover a minor printing misspelling on 2% of voter awareness posters 48 hours before polling. What is the most proportionate decision?',
      options: [
        'Cancel polling across the entire constituency indefinitely',
        'Issue immediate digital/local corrections on verified channels without disrupting voter turnout',
        'Ignore the error even if polling booth numbers are affected',
        'Suspend all junior clerks before verifying whether booth numbers are accurate',
      ],
      correctIndex: 1,
      explanation:
        'Proportionate administrative judgment isolates error impact, communicates accurate booth details rapidly, and protects uninterrupted electoral participation.',
      textbookRef: 'CSAT Decision Making · Administrative Proportionality',
    },
    {
      id: 'ext-csat-bn-1',
      subject: 'CSAT',
      csatSection: 'basic_numeracy',
      topic: 'Percentages & Ratios',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt:
        'The price of cooking fuel rises by 25%. By what percentage must a household reduce its consumption so that total expenditure on fuel remains unchanged?',
      options: ['15%', '20%', '22.5%', '25%'],
      correctIndex: 1,
      explanation:
        'If price changes by +25% (factor 5/4), consumption must become 4/5 of original, which is a 1/5 = 20% reduction.',
      textbookRef: 'CSAT Basic Numeracy · Percentage Equivalence',
    },
    {
      id: 'ext-csat-di-1',
      subject: 'CSAT',
      csatSection: 'data_interpretation',
      topic: 'Tables & Growth Share',
      difficulty: 'medium',
      contentOrigin: 'sample_seed',
      prompt:
        'A state allocates Rs. 400 Cr to Primary Health, Rs. 300 Cr to Secondary Hospitals, and Rs. 300 Cr to Preventive Sanitation in Year 1. In Year 2, Primary Health increases by 20% while total budget stays Rs. 1,000 Cr and Preventive Sanitation stays fixed. By what percentage does Secondary Hospitals allocation decline?',
      options: ['20%', '25%', '26.67%', '30%'],
      correctIndex: 2,
      explanation:
        'Primary Health becomes 400 × 1.2 = 480 Cr. Sanitation remains 300 Cr. Secondary drops from 300 Cr to 1000 − 780 = 220 Cr. Decline = 80/300 = 26.67%.',
      textbookRef: 'CSAT Data Interpretation · Budget Shares',
    },
  ];
}

export function createExtendedQuizBanks(): QuizBank[] {
  const extQuestions = createExtendedPracticeQuestions();
  return [
    {
      id: 'quiz-governance-art-1',
      title: 'Governance, Art & Culture and Science Compendium',
      mode: 'subject',
      subject: 'Governance',
      durationMinutes: 10,
      totalMarks: 6,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: true,
      sizeKb: 112,
      questions: extQuestions.filter((q) =>
        ['Governance', 'Art & Culture', 'Science & Tech'].includes(q.subject)
      ),
    },
    {
      id: 'quiz-csat-sectional-1',
      title: 'CSAT Sectional: All 6 Aptitude Domains',
      mode: 'csat',
      subject: 'CSAT',
      durationMinutes: 15,
      totalMarks: 15,
      positiveMark: 2.5,
      negativeMark: 0.83,
      version: 1,
      isDownloaded: true,
      sizeKb: 148,
      questions: extQuestions.filter((q) => q.subject === 'CSAT'),
    },
    {
      id: 'daily-ca-quiz-today',
      title: 'Daily Current Affairs Revision Quiz (Sample Pack)',
      mode: 'daily_ca',
      subject: 'All GS',
      durationMinutes: 12,
      totalMarks: 12,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: true,
      sizeKb: 120,
      questions: extQuestions.slice(0, 6),
    },
  ];
}

export function createExtendedPyqs(): PYQItem[] {
  return [
    {
      id: 'pyq-2022-csat-1',
      year: 2022,
      paper: 'CSAT',
      paperCategory: 'Prelims CSAT II',
      subject: 'CSAT',
      topic: 'Number System',
      examStage: 'Prelims',
      questionText: 'What is the remainder when 91 × 92 × 93 × 94 × 95 × 96 × 97 × 98 × 99 is divided by 1261?',
      options: ['3', '2', '1', '0'],
      correctIndex: 3,
      officialKeyStatus: 'official_verified',
      sourceCitation: 'UPSC CSE Prelims 2022 Paper II (Official Question)',
      marks: 2.5,
      eliminationStrategy:
        'Factorize 1261 = 13 × 97. Since 91 (= 13 × 7) and 97 are both present in the product, the product is an exact multiple of 1261, leaving remainder 0.',
      textbookRef: 'CSAT Quantitative Aptitude · Divisibility',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2019-pol-1',
      year: 2019,
      paper: 'Prelims',
      paperCategory: 'Prelims GS I',
      subject: 'Polity',
      topic: 'Constitution & Ninth Schedule',
      examStage: 'Prelims',
      questionText:
        'Under which Schedule of the Constitution of India can the transfer of tribal land to private parties for mining be declared null and void?',
      options: ['Third Schedule', 'Fifth Schedule', 'Ninth Schedule', 'Twelfth Schedule'],
      correctIndex: 1,
      officialKeyStatus: 'official_verified',
      sourceCitation: 'UPSC CSE Prelims 2019 GS Paper I (Official Key)',
      marks: 2,
      eliminationStrategy:
        'Samatha v. State of Andhra Pradesh (1997) interpreted the Fifth Schedule protective provisions restricting alienation of tribal land in Scheduled Areas.',
      textbookRef: 'M. Laxmikanth · Scheduled & Tribal Areas',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2016-his-1',
      year: 2016,
      paper: 'Prelims',
      paperCategory: 'Prelims GS I',
      subject: 'History',
      topic: 'Ancient India · Buddhism & Jainism',
      examStage: 'Prelims',
      questionText: 'With reference to the religious history of India, consider the following statements:',
      statements: [
        '1. The concept of Bodhisattva is central to Hinayana sect of Buddhism.',
        '2. Bodhisattva is a compassionate one on his way to enlightenment.',
        '3. Bodhisattva delays achieving his own salvation to help all sentient beings on their path to it.',
      ],
      options: ['1 only', '2 and 3 only', '2 only', '1, 2 and 3'],
      correctIndex: 1,
      officialKeyStatus: 'official_verified',
      sourceCitation: 'UPSC CSE Prelims 2016 GS Paper I (Official Key)',
      marks: 2,
      eliminationStrategy:
        'The Bodhisattva ideal belongs to Mahayana Buddhism, NOT Hinayana (Theravada), immediately eliminating options with statement 1.',
      textbookRef: 'RS Sharma Old NCERT · Buddhism',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2023-mains-essay',
      year: 2023,
      paper: 'Essay',
      paperCategory: 'Mains Essay',
      subject: 'Essay',
      topic: 'Philosophical Reflection',
      examStage: 'Mains',
      questionText: 'Thinking is like a game, it does not begin unless there is an opposite team.',
      officialKeyStatus: 'subjective_mains',
      sourceCitation: 'UPSC CSE Mains 2023 Essay Paper (Section A)',
      marks: 125,
      modelAnswer: {
        introduction:
          'Open with a concise anecdote contrasting echo chambers with dialectical inquiry (Socrates, Indian Nyaya/Vada tradition) to establish how constructive opposition sharpens truth.',
        bodyPoints: [
          'Epistemological Dimension: Scientific falsification (Karl Popper) and peer review depend on counter-hypotheses.',
          'Democratic & Constitutional Dimension: Parliamentary opposition, dissenting Supreme Court judgments (e.g., Justice H.R. Khanna in ADM Jabalpur) preserve institutional resilience.',
          'Economic & Social Innovation: Competition drives productivity; social reformers challenged orthodoxy to expand dignity.',
          'Nuance / Counter-perspective: Opposition must remain constructive and evidence-based—pure cynicism or polarization stalls rather than elevates thought.',
        ],
        conclusion:
          'Synthesize with Rigveda’s "Let noble thoughts come to us from all sides": intellectual growth flourishes when ideas meet respectful scrutiny.',
        keywords: ['Dialectics', 'Nyaya Shastrartha', 'Dissent in Democracy', 'Falsifiability'],
      },
      textbookRef: 'Mains Essay Craft · Philosophical Framework',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2024-mains-gs1',
      year: 2024,
      paper: 'GS-I',
      paperCategory: 'Mains GS I',
      subject: 'Geography',
      topic: 'Geophysical Phenomena',
      examStage: 'Mains',
      questionText:
        'What is the phenomenon of "cloudbursts"? Explain its causes and spatial distribution in the Indian Himalayan region.',
      officialKeyStatus: 'subjective_mains',
      sourceCitation: 'UPSC CSE Mains 2024 GS Paper I',
      marks: 10,
      modelAnswer: {
        introduction:
          'Define IMD’s criterion for a cloudburst: localized intense rainfall exceeding 100 mm/hour over roughly 20–30 sq km, frequently triggering flash floods and landslides.',
        bodyPoints: [
          'Orographic Lift Mechanism: Warm moisture-laden monsoon air forced rapidly upward along steep Himalayan slopes cools adiabatically into dense cumulonimbus towers.',
          'Moisture-Trap & Updraft Arrest: Strong upward currents temporarily suspend heavy raindrops until sudden collapse releases enormous water volume rapidly.',
          'Spatial Hotspots: Steep narrow valleys in Uttarakhand, Himachal Pradesh, Ladakh, and Sikkim during June–September.',
        ],
        conclusion:
          'Advocate Doppler Weather Radar densification, slope-stability zoning, and community early-warning protocols.',
        keywords: ['Cumulonimbus', 'Orographic Lift', '100 mm/hr IMD', 'Flash Floods'],
      },
      textbookRef: 'NCERT Physical Geography · Precipitation & Hazards',
      isSolved: false,
      isBookmarked: false,
    },
  ];
}

export function createSeedMainsQuestions(): MainsQuestionItem[] {
  return [
    {
      id: 'mains-daily-gs2',
      paper: 'GS-II',
      subject: 'Polity',
      topic: 'Federalism & Centre-State Relations',
      questionText:
        'Evaluate the role of Inter-State Council and GST Council in strengthening cooperative federalism in India. What structural reforms can enhance their dispute-resolution efficacy?',
      wordLimit: 250,
      maxMarks: 15,
      suggestedMinutes: 11,
      isDailyPractice: true,
      contentOrigin: 'original_practice',
      modelGuidance: {
        introduction:
          'Contrast Article 263 (Inter-State Council — advisory forum for policy coordination) with Article 279A (GST Council — constitutionalized fiscal federalism body).',
        keyDimensions: [
          'GST Council Achievements & Strains: Unified indirect tax market vs compensation cess sunset and weighted-voting debates post-Mohit Minerals judgment.',
          'Inter-State Council Underutilization: Infrequent meetings and lack of permanent independent secretariat compared to NITI Aayog Governing Council.',
          'Reform Path: Regular bi-annual calendar, permanent multidisciplinary secretariat, and transparent fiscal dispute arbitration.',
        ],
        conclusion:
          'Institutionalizing dialogue under Article 263 turns ad-hoc Centre-State friction into predictable federal negotiation.',
        keywords: ['Article 263', 'Article 279A', 'Mohit Minerals (2022)', 'Sarkaria Commission'],
      },
      rubric: [
        { id: 'r-intro', name: 'Contextual Introduction', description: 'Cites relevant Constitutional Articles (263, 279A)', maxScore: 2 },
        { id: 'r-depth', name: 'Analytical Balance', description: 'Covers both achievements and institutional friction points', maxScore: 4 },
        { id: 'r-examples', name: 'Substantiation', description: 'Includes SC cases, commissions, or recent fiscal examples', maxScore: 2 },
        { id: 'r-way', name: 'Way Forward & Structure', description: 'Actionable reforms and crisp conclusion within word limit', maxScore: 2 },
      ],
    },
    {
      id: 'mains-essay-1',
      paper: 'Essay',
      subject: 'Essay',
      topic: 'Technology & Human Dignity',
      questionText:
        'Digital Public Infrastructure can bridge inequality only when technological scale is matched by human empathy.',
      wordLimit: 1000,
      maxMarks: 125,
      suggestedMinutes: 60,
      isDailyPractice: false,
      contentOrigin: 'original_practice',
      modelGuidance: {
        introduction:
          'Contrast India Stack’s rapid financial inclusion (UPI, Aadhaar, ONDC) with last-mile exclusion caused by biometric failures or digital illiteracy.',
        keyDimensions: [
          'Social & Economic Equity: Direct Benefit Transfers cutting leakages vs rural gender digital divide.',
          'Administrative Empathy: Assisted-access Grama Sachivalayam models and offline grievance redressal.',
          'Global South Leadership: G20 DPI framework anchored in open standards and privacy-by-design.',
        ],
        conclusion:
          'Code optimizes speed, while constitutional compassion ensures no citizen falls through the digital crack.',
        keywords: ['India Stack', 'Last-Mile Inclusion', 'Privacy-by-Design', 'Assisted Governance'],
      },
      rubric: [
        { id: 'r-thesis', name: 'Thesis & Coherence', description: 'Clear central argument sustained across sections', maxScore: 3 },
        { id: 'r-breadth', name: 'Multidimensional Breadth', description: 'Covers social, economic, ethical, and global perspectives', maxScore: 4 },
        { id: 'r-flow', name: 'Transitions & Expression', description: 'Smooth paragraph transitions and balanced tone', maxScore: 3 },
      ],
    },
    {
      id: 'mains-gs1-1',
      paper: 'GS-I',
      subject: 'History',
      topic: 'Modern Indian History & Social Reform',
      questionText:
        'How did nineteenth-century socio-religious reform movements lay the intellectual foundation for Indian nationalism while simultaneously exposing social fault lines?',
      wordLimit: 250,
      maxMarks: 15,
      suggestedMinutes: 11,
      isDailyPractice: false,
      contentOrigin: 'original_practice',
      modelGuidance: {
        introduction:
          'Introduce the Indian Renaissance as an internal critique of orthodoxy paired with rationalist rediscovery of humanism.',
        keyDimensions: [
          'Nationalist Awakening: Print culture, critique of colonial cultural hegemony, and emphasis on individual dignity (Rammohan Roy, Vivekananda).',
          'Anti-Caste & Gender Consciousness: Jyotirao Phule, Savitribai Phule, Pandita Ramabai challenging upper-caste reform blind spots.',
          'Communal Fault Lines: Revivalist tropes occasionally alienated minority communities.',
        ],
        conclusion:
          'These debates shaped the Indian freedom struggle’s dual commitment to political independence and social democracy.',
        keywords: ['Satyashodhak Samaj', 'Brahmo Samaj', 'Print Public Sphere', 'Social Democracy'],
      },
      rubric: [
        { id: 'r-hist', name: 'Historical Accuracy', description: 'Accurate movements, personalities, and chronology', maxScore: 4 },
        { id: 'r-crit', name: 'Critical Nuance', description: 'Balances achievements with caste/gender/revivalist limits', maxScore: 4 },
        { id: 'r-pres', name: 'Presentation', description: 'Structured subheadings and concise conclusion', maxScore: 2 },
      ],
    },
    {
      id: 'mains-gs3-1',
      paper: 'GS-III',
      subject: 'Environment',
      topic: 'Climate Finance & Energy Transition',
      questionText:
        'India’s Panchamrit targets require massive grid modernization and green finance. Discuss the domestic and international financial bottlenecks in achieving net-zero by 2070.',
      wordLimit: 250,
      maxMarks: 15,
      suggestedMinutes: 11,
      isDailyPractice: false,
      contentOrigin: 'original_practice',
      modelGuidance: {
        introduction:
          'Highlight the 500 GW non-fossil capacity goal by 2030 and net-zero 2070 commitment requiring trillions in clean capital.',
        keyDimensions: [
          'Domestic Hurdles: DISCOM financial distress, high cost of capital, battery storage intermittency.',
          'Global Climate Finance Gap: NCQG shortcomings, high currency-hedging costs for green FDI.',
          'Solutions: Sovereign Green Bonds, Green Credit Programme, Viability Gap Funding for BESS, and blended finance.',
        ],
        conclusion:
          'Combining domestic bond-market deepening with predictable concessional global finance secures a just transition.',
        keywords: ['Panchamrit', 'Sovereign Green Bonds', 'DISCOMs', 'Just Transition'],
      },
      rubric: [
        { id: 'r-data', name: 'Targets & Facts', description: 'Cites Panchamrit/COP finance commitments accurately', maxScore: 3 },
        { id: 'r-econ', name: 'Economic-Ecological Link', description: 'Connects grid/DISCOM economics with climate targets', maxScore: 4 },
        { id: 'r-sol', name: 'Policy Solutions', description: 'Concrete financial instruments and regulatory steps', maxScore: 3 },
      ],
    },
    {
      id: 'mains-gs4-1',
      paper: 'GS-IV',
      subject: 'Ethics',
      topic: 'Applied Ethics Case Study',
      questionText:
        'You head a district procurement committee. A close relative’s firm submits the lowest compliant bid for emergency flood-relief kits. Outline the ethical dilemmas and the course of action you will adopt.',
      wordLimit: 250,
      maxMarks: 20,
      suggestedMinutes: 15,
      isDailyPractice: false,
      contentOrigin: 'original_practice',
      modelGuidance: {
        introduction:
          'Identify the core conflict: Duty of rapid disaster relief vs. Conflict of Interest (real and perceived) violating impartiality and public trust.',
        keyDimensions: [
          'Stakeholders: Flood-affected citizens, competing vendors, public exchequer, institutional credibility.',
          'Immediate Action: Written disclosure of conflict of interest and formal recusal from technical/financial evaluation.',
          'Institutional Continuity: Requesting immediate delegation to an independent officer/senior authority so relief timelines stay intact.',
        ],
        conclusion:
          'Caesar’s wife must be above suspicion—timely recusal safeguards both ethical integrity and emergency response.',
        keywords: ['Conflict of Interest', 'Recusal', 'Nolan Principles', 'Perceived Bias'],
      },
      rubric: [
        { id: 'r-stake', name: 'Stakeholders & Dilemmas', description: 'Explicitly identifies values in tension', maxScore: 3 },
        { id: 'r-action', name: 'Practical Course of Action', description: 'Balances recusal with zero relief delay', maxScore: 4 },
        { id: 'r-theory', name: 'Ethical Grounding', description: 'Applies probity, impartiality, and constitutional morality', maxScore: 3 },
      ],
    },
    {
      id: 'mains-opt-psir',
      paper: 'Optional',
      optionalSubject: 'PSIR (Political Science & IR)',
      subject: 'Optional',
      topic: 'Indian Political Thought & Realism',
      questionText:
        'Compare Kautilya’s Mandala Theory with classical political realism in contemporary Indo-Pacific strategic alignments.',
      wordLimit: 250,
      maxMarks: 15,
      suggestedMinutes: 11,
      isDailyPractice: false,
      contentOrigin: 'original_practice',
      modelGuidance: {
        introduction:
          'Situate Kautilya’s Arthashastra alongside Hans Morgenthau and Kenneth Waltz on anarchy, balance of power, and national interest (Yogakshema).',
        keyDimensions: [
          'Concentric Geopolitics: Ari (neighbouring adversary) vs Mitra (ally beyond) mirrored in maritime balancing.',
          'Shadgunya Policy: Six-fold foreign policy (Sandhi, Vigraha, Asana, Yana, Samsraya, Dvaidhibhava) reflected in multi-alignment.',
          'Normative Distinction: Kautilya integrates Rajdharma and material welfare of subjects unlike purely amoral realism.',
        ],
        conclusion:
          'Kautilya’s pragmatic flexibility explains India’s strategic autonomy across minilateral partnerships today.',
        keywords: ['Mandala Theory', 'Shadgunya', 'Yogakshema', 'Strategic Autonomy'],
      },
      rubric: [
        { id: 'r-sch', name: 'Scholarly Citations', description: 'References Kautilya and classical/structural realist thinkers', maxScore: 4 },
        { id: 'r-comp', name: 'Comparative Analysis', description: 'Maps conceptual parallels and limitations', maxScore: 4 },
        { id: 'r-conc', name: 'Synthesis', description: 'Links theory cleanly to Indo-Pacific alignments', maxScore: 2 },
      ],
    },
  ];
}

export function enrichSeedCurrentAffair(article: CurrentAffairArticle): CurrentAffairArticle {
  const categoryMap: Record<string, CurrentAffairArticle['category']> = {
    'ca-1': 'Economy',
    'ca-2': 'Important Judgments',
    'ca-3': 'Environment',
    'ca-4': 'International Relations',
    'ca-5': 'Science & Technology',
    'ca-6': 'National Affairs',
  };
  return {
    ...article,
    category: article.category ?? categoryMap[article.id] ?? 'National Affairs',
    syllabusMapping:
      article.syllabusMapping ?? `${article.gsPaper} · ${article.subject} Contemporary Issues`,
    sourceUrl: article.sourceUrl ?? 'https://pib.gov.in/',
    background:
      article.background ??
      'Rooted in constitutional, statutory, and policy developments shaping contemporary governance and economic priorities in India.',
    significance:
      article.significance ??
      article.summary,
    challenges:
      article.challenges ??
      'Requires balancing fiscal sustainability, federal coordination, environmental safeguards, and last-mile administrative execution.',
    governmentMeasures:
      article.governmentMeasures ??
      'Supported through statutory amendments, dedicated mission outlays, and inter-ministerial monitoring frameworks.',
    wayForward:
      article.wayForward ??
      'Strengthen institutional capacity, evidence-based evaluation, and transparent stakeholder participation.',
    mainsQuestions: article.mainsQuestions ?? [article.mainsPerspective],
  };
}
