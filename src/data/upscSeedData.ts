import type {
  CurrentAffairArticle,
  DailyActivityEntry,
  ForumThread,
  PYQItem,
  QuizAttempt,
  QuizBank,
  RevisionTask,
  StudyGoalConfig,
  TextbookModule,
} from '../types/upsc';
import { addDaysToDateKey } from '../utils/examEngine';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialGoalConfig(todayKey: string): StudyGoalConfig {
  return {
    dailyMinutesTarget: 180,
    dailyMcqsTarget: 25,
    dailyBriefsTarget: 3,
    targetExamName: 'UPSC CSE Prelims 2027',
    targetExamDate: addDaysToDateKey(todayKey, 172),
    reminderEnabled: true,
    reminderTime: '07:00',
  };
}

export function createSeedCurrentAffairs(todayKey: string): CurrentAffairArticle[] {
  const yesterday = addDaysToDateKey(todayKey, -1);
  const twoDaysAgo = addDaysToDateKey(todayKey, -2);
  return [
    {
      id: 'ca-1',
      date: todayKey,
      title: '16th Finance Commission Terms of Reference & Vertical Devolution Debate',
      gsPaper: 'GS-III',
      subject: 'Economy',
      source: 'PIB · The Hindu Editorial',
      readMinutes: 5,
      summary:
        'Constituted under Article 280 of the Constitution, the 16th Finance Commission is reviewing the vertical share of central taxes (currently 41% post-J&K reorganisation) and the horizontal weightage of demographic performance, forest cover, and fiscal discipline across states for the 2026–31 award period.',
      prelimsPointers: [
        'Article 280 mandates constitution of a Finance Commission every five years or earlier; its recommendations are advisory in nature.',
        '15th Finance Commission assigned 15% weightage to Population (2011 Census) and 12.5% to Demographic Performance.',
        'Cess and surcharge proceeds are excluded from the divisible pool under Article 270.',
      ],
      mainsPerspective:
        'Discuss how growing reliance on non-divisible cesses narrows state fiscal space, and evaluate criteria balancing equity (income distance) with efficiency (tax effort and green transition).',
      isRead: false,
      isBookmarked: true,
      cachedAt: new Date().toISOString(),
    },
    {
      id: 'ca-2',
      date: todayKey,
      title: 'Supreme Court Guidelines on Governor’s Assent to State Bills under Article 200',
      gsPaper: 'GS-II',
      subject: 'Polity',
      source: 'Indian Express · Legal Digest',
      readMinutes: 6,
      summary:
        'Clarifying the scope of "as soon as possible" in the first proviso to Article 200, the Court reiterated that a Governor cannot indefinitely withhold assent by sitting on re-enacted Bills without sending them back or reserving them under Article 201 for Presidential consideration.',
      prelimsPointers: [
        'Article 200 offers four options to the Governor: give assent, withhold assent, return (if not a Money Bill), or reserve for the President.',
        'If a returned Bill is passed again by the State Legislature with or without amendments, the Governor must not withhold assent.',
        'Under Article 201, the President is not bound by a fixed constitutional timeline when a Bill is reserved.',
      ],
      mainsPerspective:
        'Examine how Sarkaria and Punchhi Commission recommendations on gubernatorial discretion strengthen cooperative federalism without undermining constitutional checks.',
      isRead: false,
      isBookmarked: false,
      cachedAt: new Date().toISOString(),
    },
    {
      id: 'ca-3',
      date: todayKey,
      title: 'India’s Critical Minerals Mission & Offshore Mining Regulations',
      gsPaper: 'GS-III',
      subject: 'Environment',
      source: 'PIB · Down To Earth',
      readMinutes: 4,
      summary:
        'To secure lithium, cobalt, and rare earth supply chains for battery storage and grid-scale renewables, the Mines and Minerals (Development and Regulation) Amendment framework pairs domestic exploration blocks with overseas acquisition vehicles like KABIL.',
      prelimsPointers: [
        '30 minerals including Lithium, Cobalt, Nickel, Titanium, and Rare Earth Elements are notified as Critical Minerals for India.',
        'Offshore Areas Mineral (Development and Regulation) Act governs India’s Territorial Waters, Continental Shelf, and EEZ.',
        'India is a partner in the US-led Minerals Security Partnership (MSP).',
      ],
      mainsPerspective:
        'Balance strategic mineral self-reliance with marine biodiversity safeguards and Environmental Impact Assessments (EIA) in coastal zones.',
      isRead: true,
      isBookmarked: false,
      cachedAt: new Date().toISOString(),
    },
    {
      id: 'ca-4',
      date: yesterday,
      title: 'India–Middle East–Europe Economic Corridor (IMEC) Maritime & Rail Connectivity',
      gsPaper: 'GS-II',
      subject: 'Geography',
      source: 'Ministry of External Affairs · Mint',
      readMinutes: 5,
      summary:
        'IMEC links Mumbai and Mundra ports on India’s west coast via UAE, Saudi Arabia, Jordan, and Israel’s Haifa port to European rail networks, embedding clean hydrogen pipelines and high-speed data cables alongside container freight.',
      prelimsPointers: [
        'Two distinct corridors: Eastern Corridor connecting India to the Arabian Gulf, and Northern Corridor connecting Gulf to Europe.',
        'Key chokepoints in proximity: Strait of Hormuz, Bab-el-Mandeb, and Suez Canal.',
        'Launched at the New Delhi G20 Summit under the Partnership for Global Infrastructure and Investment (PGII).',
      ],
      mainsPerspective:
        'Analyze IMEC’s geopolitical significance relative to INSTC and BRI, focusing on supply chain resilience and port-led diplomacy.',
      isRead: false,
      isBookmarked: true,
      cachedAt: new Date().toISOString(),
    },
    {
      id: 'ca-5',
      date: yesterday,
      title: 'Quantum Key Distribution (QKD) Trials under National Quantum Mission',
      gsPaper: 'GS-III',
      subject: 'Science & Tech',
      source: 'DST Release · The Hindu Science',
      readMinutes: 4,
      summary:
        'Indian research consortia demonstrated entanglement-based Quantum Key Distribution over 100 km of standard telecom fiber, advancing tamper-evident encryption ahead of post-quantum decryption threats.',
      prelimsPointers: [
        'National Quantum Mission (2023–31) targets intermediate-scale quantum computers with 50–1000 physical qubits.',
        'Four Thematic Hubs (T-Hubs): Quantum Computing, Quantum Communication, Quantum Sensing & Metrology, and Quantum Materials.',
        'QKD relies on Heisenberg’s Uncertainty Principle and the No-Cloning Theorem to detect eavesdropping.',
      ],
      mainsPerspective:
        'Evaluate India’s readiness for post-quantum cryptography in banking, defence communication, and digital public infrastructure.',
      isRead: false,
      isBookmarked: false,
      cachedAt: new Date().toISOString(),
    },
    {
      id: 'ca-6',
      date: twoDaysAgo,
      title: 'Moidams of Charaideo Inscribed as UNESCO World Heritage Site',
      gsPaper: 'GS-I',
      subject: 'History',
      source: 'PIB Culture · Frontline',
      readMinutes: 4,
      summary:
        'The mound-burial system of the Ahom Dynasty in Assam—spanning 600 years of Tai-Ahom funerary architecture—became India’s 43rd World Heritage Site and the first cultural property from Northeast India recognized under this category.',
      prelimsPointers: [
        'Charaideo served as the first permanent capital established by Ahom founder Chaolung Sukapha in 1253 CE.',
        'Moidams feature hemispherical brick/stone vaults covered by earthen mounds, structurally comparable to royal tumuli.',
        'India now hosts 43 UNESCO World Heritage Sites (35 Cultural, 7 Natural, 1 Mixed — Khangchendzonga).',
      ],
      mainsPerspective:
        'Highlight the syncretic Tai-Ahom and Brahmaputra valley architectural traditions and heritage conservation tourism potential in Northeast India.',
      isRead: true,
      isBookmarked: false,
      cachedAt: new Date().toISOString(),
    },
  ];
}

export function createSeedQuizzes(): QuizBank[] {
  return [
    {
      id: 'quiz-polity-1',
      title: 'Indian Polity: Fundamental Rights & Parliament',
      mode: 'subject',
      subject: 'Polity',
      durationMinutes: 10,
      totalMarks: 10,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: true,
      sizeKb: 145,
      questions: [
        {
          id: 'qp-1',
          subject: 'Polity',
          prompt: 'Consider the following statements regarding the Writ of Mandamus:',
          statements: [
            '1. It can be issued against a private individual to enforce a contractual obligation.',
            '2. It cannot be issued against the President of India or State Governors.',
            '3. It can be issued against an inferior court or tribunal for excess of jurisdiction.',
          ],
          options: ['1 and 2 only', '2 only', '2 and 3 only', '1, 2 and 3'],
          correctIndex: 1,
          explanation:
            'Mandamus ("we command") is issued to public officials/bodies to perform a public duty—it cannot lie against a private individual or against the President/Governor. Restraining excess of jurisdiction is Prohibition/Certiorari, not Mandamus.',
          textbookRef: 'M. Laxmikanth · Ch. 8 (Fundamental Rights)',
        },
        {
          id: 'qp-2',
          subject: 'Polity',
          prompt: 'Which of the following provisions of the Indian Constitution can be amended by a Simple Majority of Parliament?',
          statements: [
            '1. Admission or establishment of new States',
            '2. Election of the President and its manner',
            '3. Salaries and allowances of Members of Parliament',
          ],
          options: ['1 only', '1 and 3 only', '2 and 3 only', '1, 2 and 3'],
          correctIndex: 1,
          explanation:
            'New states (Article 2–3) and MP salaries/privileges require a simple majority outside Article 368. Election of the President requires a special majority of Parliament plus ratification by half the states.',
          textbookRef: 'M. Laxmikanth · Ch. 11 (Amendment of the Constitution)',
        },
        {
          id: 'qp-3',
          subject: 'Polity',
          prompt: 'In the context of Indian Parliamentary procedures, what does a "Token Cut Motion" signify?',
          options: [
            'Policy underlying the demand is disapproved and amount is reduced to Re. 1',
            'Amount of the demand is reduced by a specified lump sum due to economy',
            'Amount of the demand is reduced by Rs. 100 to ventilate a specific grievance',
            'Total rejection of the Finance Bill in the Lok Sabha',
          ],
          correctIndex: 2,
          explanation:
            'A Token Cut Motion reduces the demand by Rs. 100 to voice a specific grievance within the responsibility of the Government of India. Policy Cut reduces it to Re. 1; Economy Cut reduces by a specified sum.',
          textbookRef: 'M. Laxmikanth · Ch. 23 (Parliament)',
        },
        {
          id: 'qp-4',
          subject: 'Polity',
          prompt: 'Which Schedule of the Constitution contains provisions regarding disqualification on ground of defection?',
          options: ['Eighth Schedule', 'Ninth Schedule', 'Tenth Schedule', 'Eleventh Schedule'],
          correctIndex: 2,
          explanation:
            'The Tenth Schedule (Anti-Defection Law) was inserted by the 52nd Constitutional Amendment Act, 1985.',
          textbookRef: 'M. Laxmikanth · Ch. 4 (Salient Features)',
        },
        {
          id: 'qp-5',
          subject: 'Polity',
          prompt: 'Under Article 352, a proclamation of National Emergency must be approved by both Houses of Parliament within:',
          options: ['14 days', '1 month', '2 months', '6 months'],
          correctIndex: 1,
          explanation:
            'After the 44th Constitutional Amendment Act, 1978, a National Emergency proclamation must be approved by both Houses by special majority within 1 month (reduced from 2 months).',
          textbookRef: 'M. Laxmikanth · Ch. 17 (Emergency Provisions)',
        },
      ],
    },
    {
      id: 'quiz-economy-1',
      title: 'Indian Economy: Monetary Policy & External Sector',
      mode: 'subject',
      subject: 'Economy',
      durationMinutes: 10,
      totalMarks: 10,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: true,
      sizeKb: 138,
      questions: [
        {
          id: 'qe-1',
          subject: 'Economy',
          prompt: 'Which of the following instruments is used by RBI to absorb surplus liquidity without providing government securities as collateral?',
          options: [
            'Marginal Standing Facility (MSF)',
            'Standing Deposit Facility (SDF)',
            'Long-Term Repo Operations (LTRO)',
            'Cash Reserve Ratio (CRR)',
          ],
          correctIndex: 1,
          explanation:
            'Introduced in 2022, the Standing Deposit Facility (SDF) allows RBI to absorb overnight liquidity from banks without pledging collateral, acting as the floor of the LAF corridor.',
          textbookRef: 'Ramesh Singh · Ch. 12 (Banking & Monetary Policy)',
        },
        {
          id: 'qe-2',
          subject: 'Economy',
          prompt: 'In India’s Balance of Payments, which items are recorded under the Current Account?',
          statements: [
            '1. Merchandise exports and imports',
            '2. Remittances from Non-Resident Indians',
            '3. Foreign Direct Investment (FDI) inflows',
          ],
          options: ['1 only', '1 and 2 only', '2 and 3 only', '1, 2 and 3'],
          correctIndex: 1,
          explanation:
            'Merchandise trade (visibles) and net transfers/remittances (invisibles) belong to the Current Account. FDI and FPI belong to the Capital Account.',
          textbookRef: 'NCERT Class XII Macroeconomics · Open Economy',
        },
        {
          id: 'qe-3',
          subject: 'Economy',
          prompt: 'If the Real Effective Exchange Rate (REER) of the Indian Rupee rises above 100, it generally indicates:',
          options: [
            'An improvement in India’s export price competitiveness',
            'Overvaluation of the Rupee relative to trading-partner currencies',
            'Decline in domestic inflation relative to global peers',
            'Mandatory devaluation by the IMF',
          ],
          correctIndex: 1,
          explanation:
            'A rise in REER means the Rupee has appreciated in real, inflation-adjusted terms against the currency basket, making exports relatively costlier.',
          textbookRef: 'Ramesh Singh · External Sector',
        },
        {
          id: 'qe-4',
          subject: 'Economy',
          prompt: 'Primary Deficit in the Union Budget is defined as:',
          options: [
            'Revenue Deficit minus Interest Payments',
            'Fiscal Deficit minus Interest Payments',
            'Capital Expenditure minus Borrowings',
            'Total Expenditure minus Total Receipts excluding grants',
          ],
          correctIndex: 1,
          explanation:
            'Primary Deficit = Fiscal Deficit − Interest Payments on past debt, showing the current year’s borrowing requirement excluding legacy debt servicing.',
          textbookRef: 'NCERT Macroeconomics · Government Budget',
        },
        {
          id: 'qe-5',
          subject: 'Economy',
          prompt: 'Which body calculates and publishes the Wholesale Price Index (WPI) in India?',
          options: [
            'National Statistical Office (NSO)',
            'Office of the Economic Adviser, DPIIT',
            'Reserve Bank of India',
            'Labour Bureau',
          ],
          correctIndex: 1,
          explanation:
            'WPI is compiled by the Office of the Economic Adviser under the Department for Promotion of Industry and Internal Trade (Ministry of Commerce & Industry). CPI (Combined) is published by NSO.',
          textbookRef: 'Ramesh Singh · Inflation & Business Cycle',
        },
      ],
    },
    {
      id: 'quiz-history-1',
      title: 'Modern History: National Movement (1905–1947)',
      mode: 'subject',
      subject: 'History',
      durationMinutes: 10,
      totalMarks: 8,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: true,
      sizeKb: 126,
      questions: [
        {
          id: 'qh-1',
          subject: 'History',
          prompt: 'Consider the following pairs of organizations and founders:',
          statements: [
            '1. Indian Home Rule Society (London) — Shyamji Krishna Varma',
            '2. Hindustan Socialist Republican Association — Chandrashekhar Azad',
            '3. Servants of India Society — Gopal Krishna Gokhale',
          ],
          options: ['1 only', '1 and 2 only', '2 and 3 only', 'All three'],
          correctIndex: 3,
          explanation:
            'All three pairs are accurately matched: India House/IHRS (1905) by Shyamji Krishna Varma, HSRA (1928) reorganized under Azad and Bhagat Singh, and Servants of India Society (1905) by Gokhale.',
          textbookRef: 'Spectrum Modern India · Ch. 12–17',
        },
        {
          id: 'qh-2',
          subject: 'History',
          prompt: 'Which Round Table Conference saw the participation of Mahatma Gandhi as the sole representative of the Indian National Congress?',
          options: [
            'First Round Table Conference (1930)',
            'Second Round Table Conference (1931)',
            'Third Round Table Conference (1932)',
            'None of the above',
          ],
          correctIndex: 1,
          explanation:
            'Following the Gandhi–Irwin Pact (March 1931), Mahatma Gandhi attended the Second Round Table Conference in London.',
          textbookRef: 'Spectrum Modern India · Civil Disobedience Movement',
        },
        {
          id: 'qh-3',
          subject: 'History',
          prompt: 'The "August Offer" of 1940 proposed by Viceroy Linlithgow explicitly promised:',
          options: [
            'Immediate transfer of defence portfolio to Indian leaders',
            'Dominion Status as the objective for India after the War',
            'Partition of British India into two sovereign dominions',
            'Abolition of separate electorates',
          ],
          correctIndex: 1,
          explanation:
            'The August Offer (1940) offered Dominion Status after World War II and expansion of the Viceroy’s Executive Council, which Congress rejected.',
          textbookRef: 'Spectrum Modern India · Ch. 22',
        },
        {
          id: 'qh-4',
          subject: 'History',
          prompt: 'Who among the following led the Salt Satyagraha march from Trichinopoly to Vedaranyam in 1930?',
          options: ['K. Kelappan', 'C. Rajagopalachari', 'T. Prakasam', 'Sarojini Naidu'],
          correctIndex: 1,
          explanation:
            'C. Rajagopalachari led the Vedaranyam Salt March in Tamil Nadu, while K. Kelappan led the Vaikom/Payyanur march in Malabar.',
          textbookRef: 'Spectrum Modern India · Ch. 19',
        },
      ],
    },
    {
      id: 'quiz-geo-env-1',
      title: 'Geography & Environment: Monsoon, Biomes & Conventions',
      mode: 'subject',
      subject: 'Environment',
      durationMinutes: 10,
      totalMarks: 8,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: false,
      sizeKb: 162,
      questions: [
        {
          id: 'qge-1',
          subject: 'Environment',
          prompt: 'Which international treaty establishes the Prior Informed Consent (PIC) procedure for certain hazardous chemicals and pesticides in international trade?',
          options: [
            'Basel Convention',
            'Rotterdam Convention',
            'Stockholm Convention',
            'Minamata Convention',
          ],
          correctIndex: 1,
          explanation:
            'Rotterdam Convention governs Prior Informed Consent (PIC). Basel covers transboundary hazardous waste, Stockholm covers Persistent Organic Pollutants (POPs), and Minamata covers mercury.',
          textbookRef: 'Shankar IAS Environment · International Conventions',
        },
        {
          id: 'qge-2',
          subject: 'Geography',
          prompt: 'A positive Indian Ocean Dipole (IOD) event is typically associated with:',
          options: [
            'Warmer sea surface temperatures in the western Indian Ocean relative to the east',
            'Complete suppression of the South-West Monsoon over peninsular India',
            'Weakening of Somali Jet near the Horn of Africa',
            'Cooling of the Arabian Sea accompanied by El Niño intensification',
          ],
          correctIndex: 0,
          explanation:
            'During a positive IOD, the western Indian Ocean (near East Africa/Arabian Sea) becomes warmer than the eastern Indian Ocean, often reinforcing Indian monsoon rainfall.',
          textbookRef: 'NCERT Class XI India Physical Environment · Climate',
        },
        {
          id: 'qge-3',
          subject: 'Environment',
          prompt: 'Under the Wildlife (Protection) Amendment Act, 2022, how many schedules are retained for species protection?',
          options: ['Two', 'Four', 'Six', 'Eight'],
          correctIndex: 1,
          explanation:
            'The 2022 Amendment rationalized the original six schedules down to four: Schedule I (highest protection), Schedule II (lesser protection), Schedule III (protected plants), and Schedule IV (CITES specimens).',
          textbookRef: 'Shankar IAS · Environmental Legislation',
        },
        {
          id: 'qge-4',
          subject: 'Geography',
          prompt: 'Which one of the following rivers flows through a rift valley in India?',
          options: ['Godavari', 'Mahanadi', 'Tapi', 'Kaveri'],
          correctIndex: 2,
          explanation:
            'Narmada, Tapi, and Damodar flow through structural rift valleys.',
          textbookRef: 'NCERT Class XI · Drainage System',
        },
      ],
    },
    {
      id: 'mock-prelims-gs1',
      title: 'All-India Prelims GS Paper I — Full Pattern Mock 01',
      mode: 'mock',
      subject: 'All GS',
      durationMinutes: 20,
      totalMarks: 24,
      positiveMark: 2,
      negativeMark: 0.66,
      version: 1,
      isDownloaded: true,
      sizeKb: 310,
      questions: [
        {
          id: 'm1-1',
          subject: 'Polity',
          prompt: 'Consider the following statements about the Speaker of the Lok Sabha:',
          statements: [
            '1. The Speaker continues in office even after the dissolution of the Lok Sabha until the first meeting of the new House.',
            '2. A resolution for removing the Speaker requires a 14-day advance notice and an effective majority of the House.',
            '3. The Speaker exercises a casting vote in the first instance during a tie.',
          ],
          options: ['1 only', '1 and 2 only', '2 and 3 only', '1, 2 and 3'],
          correctIndex: 1,
          explanation:
            'Statements 1 and 2 are correct. Statement 3 is incorrect because the Speaker does NOT vote in the first instance—only exercises a casting vote in case of equality of votes.',
          textbookRef: 'M. Laxmikanth · Ch. 23',
        },
        {
          id: 'm1-2',
          subject: 'Economy',
          prompt: 'Which of the following measures would directly help curb Demand-Pull Inflation?',
          statements: [
            '1. Increasing the Repo Rate by the RBI',
            '2. Reducing government fiscal deficit',
            '3. Reducing the Statutory Liquidity Ratio (SLR)',
          ],
          options: ['1 only', '1 and 2 only', '2 and 3 only', '1, 2 and 3'],
          correctIndex: 1,
          explanation:
            'Raising Repo Rate and cutting fiscal deficit reduce aggregate demand. Lowering SLR frees more bank funds for lending, which is expansionary.',
          textbookRef: 'Ramesh Singh · Inflation',
        },
        {
          id: 'm1-3',
          subject: 'History',
          prompt: 'With reference to medieval Indian history, the term "Diwan-i-Kohi" was associated with:',
          options: [
            'Department of military intelligence under Alauddin Khalji',
            'Department of agriculture established by Muhammad bin Tughlaq',
            'Department of royal slaves under Firuz Shah Tughlaq',
            'Revenue settlement system introduced by Sher Shah Suri',
          ],
          correctIndex: 1,
          explanation:
            'Muhammad bin Tughlaq created Diwan-i-Amir-i-Kohi to extend cultivation in the Doab region via Sondhar (taccavi) agricultural loans.',
          textbookRef: 'Satish Chandra · Delhi Sultanate',
        },
        {
          id: 'm1-4',
          subject: 'Geography',
          prompt: 'Arrange the following mountain passes from West to East:',
          statements: [
            '1. Zoji La',
            '2. Shipki La',
            '3. Nathu La',
            '4. Bomdi La',
          ],
          options: ['1 - 2 - 3 - 4', '2 - 1 - 3 - 4', '1 - 3 - 2 - 4', '2 - 1 - 4 - 3'],
          correctIndex: 0,
          explanation:
            'From West to East: Zoji La (Ladakh) -> Shipki La (Himachal Pradesh) -> Nathu La (Sikkim) -> Bomdi La (Arunachal Pradesh).',
          textbookRef: 'NCERT Class XI · Structure and Physiography',
        },
        {
          id: 'm1-5',
          subject: 'Environment',
          prompt: 'Which of the following protected areas is the primary habitat of the Hangul (Kashmir Stag)?',
          options: [
            'Hemis National Park',
            'Dachigam National Park',
            'Great Himalayan National Park',
            'Kishtwar National Park',
          ],
          correctIndex: 1,
          explanation:
            'Dachigam National Park near Srinagar is the last undisturbed home of the critically endangered Hangul.',
          textbookRef: 'Shankar IAS · Protected Area Network',
        },
        {
          id: 'm1-6',
          subject: 'Science & Tech',
          prompt: 'In CRISPR-Cas9 gene editing technology, what is the role of the "guide RNA" (gRNA)?',
          options: [
            'It physically cleaves the double-stranded DNA helix',
            'It directs the Cas9 enzyme to the exact target DNA sequence',
            'It synthesizes amino acids inside the ribosome',
            'It neutralizes viral RNA inside host T-cells',
          ],
          correctIndex: 1,
          explanation:
            'Guide RNA locates and binds to the complementary target DNA sequence, guiding the Cas9 molecular scissors to cut precisely at that locus.',
          textbookRef: 'Science & Tech Compendium · Biotechnology',
        },
        {
          id: 'm1-7',
          subject: 'Polity',
          prompt: 'Which Constitutional Amendment lowered the voting age from 21 years to 18 years?',
          options: ['42nd Amendment', '44th Amendment', '61st Amendment', '73rd Amendment'],
          correctIndex: 2,
          explanation:
            'The 61st Constitutional Amendment Act, 1988 (effective 1989) amended Article 326 to lower the voting age from 21 to 18.',
          textbookRef: 'M. Laxmikanth · Elections',
        },
        {
          id: 'm1-8',
          subject: 'Economy',
          prompt: 'The "Tobin Tax" is proposed as a small levy on:',
          options: [
            'Carbon emissions from thermal power plants',
            'Short-term cross-border foreign exchange transactions',
            'Windfall profits of upstream oil companies',
            'Luxury digital services',
          ],
          correctIndex: 1,
          explanation:
            'Named after economist James Tobin, it is a currency transaction tax designed to deter speculative short-term capital flows.',
          textbookRef: 'Ramesh Singh · International Financial Institutions',
        },
        {
          id: 'm1-9',
          subject: 'History',
          prompt: 'The famous rock-cut Kailasanatha temple at Ellora was built under the patronage of:',
          options: [
            'Narasimhavarman I (Pallava)',
            'Krishna I (Rashtrakuta)',
            'Pulakeshin II (Chalukya)',
            'Rajaraja I (Chola)',
          ],
          correctIndex: 1,
          explanation:
            'Cave 16 at Ellora (Kailasanatha monolithic temple) was excavated under Rashtrakuta ruler Krishna I in the 8th century CE.',
          textbookRef: 'Nitin Singhania · Indian Architecture',
        },
        {
          id: 'm1-10',
          subject: 'Geography',
          prompt: 'Which ocean current is a cold current flowing along the western coast of South America?',
          options: [
            'Agulhas Current',
            'Kuroshio Current',
            'Humboldt (Peru) Current',
            'Brazil Current',
          ],
          correctIndex: 2,
          explanation:
            'The Humboldt / Peru Current is a cold upwelling current along Peru and Chile; its warming marks El Niño.',
          textbookRef: 'G.C. Leong · The Oceans',
        },
        {
          id: 'm1-11',
          subject: 'Environment',
          prompt: 'Which gas has the highest Global Warming Potential (GWP) over a 100-year horizon under IPCC assessments?',
          options: ['Methane (CH4)', 'Nitrous Oxide (N2O)', 'Sulphur Hexafluoride (SF6)', 'Carbon Dioxide (CO2)'],
          correctIndex: 2,
          explanation:
            'SF6 has a GWP exceeding 23,500 times that of CO2 over 100 years.',
          textbookRef: 'Shankar IAS · Climate Change',
        },
        {
          id: 'm1-12',
          subject: 'Science & Tech',
          prompt: 'India’s Aditya-L1 mission is positioned at Lagrange Point L1 primarily because:',
          options: [
            'It stays permanently in Earth’s shadow to avoid thermal noise',
            'It provides an uninterrupted view of the Sun without occultation or eclipses',
            'It sits in a low polar orbit for high-resolution Earth imaging',
            'It requires zero station-keeping fuel indefinitely',
          ],
          correctIndex: 1,
          explanation:
            'Sun-Earth L1 (~1.5 million km from Earth) allows continuous solar observation free from planetary eclipses.',
          textbookRef: 'ISRO Mission Briefs · Space Tech',
        },
      ],
    },
    {
      id: 'mock-prelims-csat',
      title: 'CSAT Paper II — Quantitative & Comprehension Mock',
      mode: 'mock',
      subject: 'CSAT',
      durationMinutes: 15,
      totalMarks: 15,
      positiveMark: 2.5,
      negativeMark: 0.83,
      version: 1,
      isDownloaded: true,
      sizeKb: 185,
      questions: [
        {
          id: 'csat-1',
          subject: 'CSAT',
          prompt:
            'A candidate attempts a test where +2.5 is awarded for every right answer and 1/3rd of that mark (0.833) is deducted for each wrong answer. If she scores 55 marks after answering all 30 questions, how many were right?',
          options: ['20', '22', '24', '25'],
          correctIndex: 2,
          explanation:
            'Let R be right answers and (30 − R) be wrong answers. Then 2.5R − (2.5/3)(30 − R) = 55, which simplifies to (10/3)R − 25 = 55, giving (10/3)R = 80 and R = 24.',
          textbookRef: 'CSAT Quantitative Aptitude · Linear Equations',
        },
        {
          id: 'csat-2',
          subject: 'CSAT',
          prompt:
            'What is the remainder when 2^100 is divided by 7?',
          options: ['1', '2', '4', '6'],
          correctIndex: 1,
          explanation:
            '2^3 = 8 ≡ 1 (mod 7). Since 100 = 3×33 + 1, 2^100 = (2^3)^33 × 2^1 ≡ 1 × 2 = 2 (mod 7).',
          textbookRef: 'CSAT Number System · Modular Arithmetic',
        },
        {
          id: 'csat-3',
          subject: 'CSAT',
          prompt:
            'In a row of 40 aspirants, Aarav is 13th from the left end and Diya is 18th from the right end. How many aspirants sit between Aarav and Diya?',
          options: ['7', '8', '9', '10'],
          correctIndex: 2,
          explanation:
            'Diya’s position from left = 40 − 18 + 1 = 23rd. Number of aspirants strictly between 13th and 23rd = 23 − 13 − 1 = 9.',
          textbookRef: 'CSAT Logical Reasoning · Ranking',
        },
        {
          id: 'csat-4',
          subject: 'CSAT',
          prompt:
            'Read the passage: "Adaptive water governance requires treating urban wetlands not as wastelands awaiting reclamation, but as living sponges buffering flood peaks." Which inference is most logically valid?',
          options: [
            'All urban flooding can be stopped solely by wetland preservation',
            'Wetland reclamation increases vulnerability to extreme flood surges',
            'Rural wetlands have no role in flood mitigation',
            'Engineering concrete embankments is completely ineffective',
          ],
          correctIndex: 1,
          explanation:
            'Since wetlands act as buffers against flood peaks, reclaiming them removes that natural buffer and increases flood vulnerability.',
          textbookRef: 'CSAT Reading Comprehension · Critical Inference',
        },
        {
          id: 'csat-5',
          subject: 'CSAT',
          prompt:
            'A clock shows 3:15 PM. What is the acute angle between the hour hand and the minute hand?',
          options: ['0°', '7.5°', '15°', '22.5°'],
          correctIndex: 1,
          explanation:
            'Minute hand at 15 min is at 90°. Hour hand at 3:15 is at 3×30° + 15×0.5° = 97.5°. Angle = 97.5° − 90° = 7.5°.',
          textbookRef: 'CSAT Clocks & Calendars',
        },
        {
          id: 'csat-6',
          subject: 'CSAT',
          prompt:
            'How many 3-digit numbers can be formed using digits 1, 2, 3, 4, 5 without repetition that are divisible by 5?',
          options: ['12', '16', '20', '24'],
          correctIndex: 0,
          explanation:
            'The units digit must be 5 (1 choice). Remaining two positions can be filled from 4 remaining digits in 4 × 3 = 12 ways.',
          textbookRef: 'CSAT Permutations & Combinations',
        },
      ],
    },
  ];
}

export function createSeedPyqs(): PYQItem[] {
  return [
    {
      id: 'pyq-2024-pol-1',
      year: 2024,
      paper: 'Prelims',
      subject: 'Polity',
      examStage: 'Prelims',
      questionText:
        'With reference to the Constitution of India, consider the following statements regarding the Delimitation Commission:',
      statements: [
        '1. Orders of the Delimitation Commission cannot be challenged in any court of law.',
        '2. When orders are laid before the Lok Sabha or State Legislative Assembly, no modifications are permitted.',
      ],
      options: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'],
      correctIndex: 2,
      marks: 2,
      eliminationStrategy:
        'Under Article 329(a) read with the Delimitation Act 2002, orders of the Delimitation Commission have the force of law, cannot be questioned in any court, and cannot be modified by legislatures when laid before them. Both statements reflect the statutory finality of electoral boundary redrawing.',
      textbookRef: 'M. Laxmikanth · Electoral Reforms & Delimitation',
      isSolved: true,
      isBookmarked: true,
    },
    {
      id: 'pyq-2024-eco-2',
      year: 2024,
      paper: 'Prelims',
      subject: 'Economy',
      examStage: 'Prelims',
      questionText: 'In India, which of the following can be considered as Public Investment in Agriculture?',
      statements: [
        '1. Fixing Minimum Support Price (MSP) for agricultural produce of all crops',
        '2. Computerization of Primary Agricultural Credit Societies (PACS)',
        '3. Social Capital Development & Cold-chain infrastructure by NABARD',
        '4. Free electricity supply to farmers by State governments',
      ],
      options: ['1 and 4 only', '2 and 3 only', '1, 2 and 3 only', '2, 3 and 4 only'],
      correctIndex: 1,
      marks: 2,
      eliminationStrategy:
        'Distinguish Capital Formation (asset creation) from Revenue Subsidies! Free electricity (4) and MSP price support (1) are subsidies/price interventions, not capital investment. PACS digitization and cold-chain creation build durable productive assets.',
      textbookRef: 'Economic Survey · Agriculture & Capital Formation',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2023-his-3',
      year: 2023,
      paper: 'Prelims',
      subject: 'History',
      examStage: 'Prelims',
      questionText: 'With reference to ancient South India, Korkai, Poompuhar, and Muchiri were well known as:',
      options: ['Capital cities', 'Ports', 'Centres of iron-and-steel making', 'Shrines of Jain Tirthankaras'],
      correctIndex: 1,
      marks: 2,
      eliminationStrategy:
        'Sangam literature and the Periplus of the Erythraean Sea celebrate Muchiri/Muziris (Chera port), Korkai (Pandya pearl port), and Poompuhar/Kaveripattinam (Chola port) as premier maritime trade emporia.',
      textbookRef: 'RS Sharma Old NCERT · Sangam Age',
      isSolved: true,
      isBookmarked: false,
    },
    {
      id: 'pyq-2023-env-4',
      year: 2023,
      paper: 'Prelims',
      subject: 'Environment',
      examStage: 'Prelims',
      questionText: 'Consider the following statements regarding Mercury Pollution:',
      statements: [
        '1. Gold mining activity is a source of mercury pollution in the world.',
        '2. Coal-based thermal power plants cause mercury pollution.',
        '3. There is no known safe level of exposure to mercury.',
      ],
      options: ['Only one', 'Only two', 'All three', 'None'],
      correctIndex: 2,
      marks: 2,
      eliminationStrategy:
        'Artisanal small-scale gold mining (amalgamation) and coal combustion are the top two anthropogenic sources globally. WHO states there is no known safe threshold for methylmercury exposure, making all three correct.',
      textbookRef: 'Shankar IAS · Environmental Pollution & Minamata',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2024-mains-gs2',
      year: 2024,
      paper: 'GS-II',
      subject: 'Polity',
      examStage: 'Mains',
      questionText:
        'Examine the role of Parliamentary Standing Committees in ensuring executive accountability. How can their functioning be made more effective?',
      marks: 15,
      modelAnswer: {
        introduction:
          'Department-Related Standing Committees (DRSCs)—24 in total across Lok Sabha and Rajya Sabha—act as "mini-parliaments" conducting non-partisan, in-depth scrutiny of Bills, Demands for Grants, and ministry performance beyond the televised din of the House.',
        bodyPoints: [
          'Executive Accountability Mechanisms: Detailed examination of Demands for Grants before budget voting; pre-legislative scrutiny of complex Bills (e.g., Data Protection, Criminal Law Bills); review of annual CAG audit paras.',
          'Current Institutional Bottlenecks: Declining referral rate of Bills to committees in recent sessions; short 1-year tenure limiting domain specialization; low attendance and non-binding nature of recommendations.',
          'Reform Roadmap: Mandatory referral of major Bills unless exempted by speaker with recorded reasons; dedicated research secretariat; 2-year minimum member tenure and Action Taken Report (ATR) tracking dashboard.',
        ],
        conclusion:
          'Empowering committees with research capacity and predictable legislative referrals transforms Parliament from a debating forum into an evidence-based accountability institution.',
        keywords: ['DRSCs', 'Article 105', 'Demands for Grants', 'Action Taken Report', 'M.N. Venkatachaliah NCRWC'],
      },
      textbookRef: 'M. Laxmikanth · Parliamentary Committees',
      isSolved: false,
      isBookmarked: true,
    },
    {
      id: 'pyq-2023-mains-gs3',
      year: 2023,
      paper: 'GS-III',
      subject: 'Economy',
      examStage: 'Mains',
      questionText:
        'Faster economic growth requires increased share of the manufacturing sector in GDP, particularly of MSMEs. Comment on the present policies of the Government in this regard.',
      marks: 15,
      modelAnswer: {
        introduction:
          'India’s services-led growth bypassed large-scale labour absorption; raising manufacturing’s share from ~17% toward 25% of GDP is pivotal for demographic dividend capture, with MSMEs contributing ~30% of GDP and over 45% of exports.',
        bodyPoints: [
          'Scale & Integration Incentives: Production Linked Incentive (PLI) across 14 strategic sectors builds anchor supply chains that pull Tier-2/3 MSMEs into global value chains.',
          'Credit & Formalisation Architecture: Udyam Registration, TReDS (Trade Receivables Discounting System) to solve delayed payments, CGTMSE collateral-free guarantees, and revised turnover-based MSME definitions reducing the "dwarfism" trap.',
          'Logistics & Cost Competitiveness: PM Gati Shakti National Master Plan, National Logistics Policy, and skilling alignment to cut logistics costs from ~13–14% toward global benchmarks.',
        ],
        conclusion:
          'Sustaining MSME competitiveness requires combining cheap formal credit and compliance simplification (Jan Vishwas framework) with R&D clusters and green energy transitions.',
        keywords: ['PLI Scheme', 'TReDS', 'PM Gati Shakti', 'Missing Middle', 'Udyam Portal'],
      },
      textbookRef: 'Economic Survey · Industry & Infrastructure',
      isSolved: false,
      isBookmarked: false,
    },
    {
      id: 'pyq-2022-mains-gs4',
      year: 2022,
      paper: 'GS-IV',
      subject: 'Ethics',
      examStage: 'Mains',
      questionText:
        'Wisdom lies in knowing what to reckon with and what to overlook. An officer being engrossed with the periphery, ignoring the core issues before him, is not rare in the bureaucracy. Do you agree that such preoccupation of an administrator leads to travesty of justice to the cause of effective service delivery?',
      marks: 10,
      modelAnswer: {
        introduction:
          'Public administration operates under finite time, budget, and cognitive bandwidth; distinguishing substantive public outcomes ("core") from procedural minutiae ("periphery") embodies administrative wisdom (Phronesis).',
        bodyPoints: [
          'Goal Displacement (Robert Merton): Over-emphasis on file-noting, ritual compliance, and superficial targets delays welfare delivery to vulnerable citizens.',
          'Case Contrast: Prioritising last-mile nutrition delivery during a heatwave vs. stalling relief over minor stamp discrepancies.',
          'Ethical Anchor: Applying Gandhiji’s Talisman, constitutional morality, and outcome-budgeting keeps civil servants focused on substantive justice.',
        ],
        conclusion:
          'True administrative leadership balances procedural probity with empathetic pragmatism so rules serve citizens rather than becoming barriers to justice.',
        keywords: ['Goal Displacement', 'Phronesis', 'Gandhiji Talisman', 'Substantive Justice', 'Rule-of-Law'],
      },
      textbookRef: 'Lexicon Ethics · Probity in Governance',
      isSolved: false,
      isBookmarked: false,
    },
  ];
}

export function createSeedTextbooks(): TextbookModule[] {
  return [
    {
      id: 'book-polity',
      bookTitle: 'Indian Polity',
      author: 'M. Laxmikanth',
      edition: '7th Revised Edition',
      subject: 'Polity',
      gsPaper: 'GS-II',
      coverImage: './src/assets/images/textbook_polity_emblem_1796354786743.jpg',
      accentHex: '#1E3A8A',
      version: 2,
      isDownloaded: true,
      sizeKb: 640,
      chapters: [
        {
          id: 'ch-pol-1',
          moduleNumber: 'Module 01',
          title: 'Historical Underpinnings & Preamble',
          estimatedMinutes: 35,
          summary:
            'Traces evolution from Regulating Act 1773 through Government of India Act 1935 to the Constituent Assembly debates and the Preamble’s sovereign, socialist, secular, democratic republic architecture.',
          highYieldFacts: [
            '42nd Amendment (1976) added Socialist, Secular, and Integrity to the Preamble.',
            'Kesavananda Bharati (1973) held the Preamble is an integral part of the Constitution and subject to the Basic Structure doctrine.',
            'GOI Act 1935 introduced Provincial Autonomy and proposed an All-India Federation.',
          ],
          keyReferences: ['Article 368', 'Kesavananda Bharati (1973)', 'Berubari Union (1960)'],
          completed: true,
        },
        {
          id: 'ch-pol-2',
          moduleNumber: 'Module 02',
          title: 'Fundamental Rights (Articles 12–35)',
          estimatedMinutes: 50,
          summary:
            'Covers state definition (Art. 12), judicial review (Art. 13), six fundamental freedoms, golden triangle (Arts. 14, 19, 21), constitutional remedies (Art. 32), and exceptions under martial law.',
          highYieldFacts: [
            'Articles 15, 16, 19, 29, and 30 are available exclusively to citizens; Articles 14, 20, 21, 21A, 22–28 extend to foreigners too.',
            'Articles 20 and 21 can never be suspended even during a National Emergency (44th Amendment).',
            'Right to Privacy declared intrinsic to Article 21 in K.S. Puttaswamy (2017).',
          ],
          keyReferences: ['Article 14', 'Article 21', 'Article 32', 'Maneka Gandhi (1978)'],
          completed: true,
        },
        {
          id: 'ch-pol-3',
          moduleNumber: 'Module 03',
          title: 'DPSP & Fundamental Duties',
          estimatedMinutes: 30,
          summary:
            'Examines non-justiciable socio-economic directives (Socialistic, Gandhian, Liberal-Intellectual) in Part IV and the 11 Fundamental Duties in Article 51A.',
          highYieldFacts: [
            'Swaran Singh Committee recommended Fundamental Duties (42nd Amendment, 1976); 86th Amendment (2002) added the 11th duty (Art. 51A(k)).',
            'Minerva Mills (1980) established harmony and balance between Fundamental Rights and DPSPs as Basic Structure.',
          ],
          keyReferences: ['Article 39(b)-(c)', 'Article 44 (UCC)', 'Article 51A'],
          completed: false,
        },
        {
          id: 'ch-pol-4',
          moduleNumber: 'Module 04',
          title: 'Parliament, Money Bills & Judicial Review',
          estimatedMinutes: 45,
          summary:
            'Compares legislative powers of Lok Sabha and Rajya Sabha, Joint Sitting (Art. 108), Money Bill certification (Art. 110), and Parliamentary Privileges.',
          highYieldFacts: [
            'Joint Sitting under Article 108 applies only to Ordinary and Financial Bills—never to Money Bills or Constitutional Amendment Bills.',
            'Speaker’s decision certifying a Bill as Money Bill is final, though subject to judicial review in cases of fraud/constitutional violation.',
          ],
          keyReferences: ['Article 108', 'Article 110', 'Article 112 (Annual Financial Statement)'],
          completed: false,
        },
      ],
    },
    {
      id: 'book-history',
      bookTitle: 'A Brief History of Modern India',
      author: 'Spectrum · Rajiv Ahir',
      edition: 'Revised UPSC Edition',
      subject: 'History',
      gsPaper: 'GS-I',
      coverImage: './src/assets/images/textbook_heritage_motif_1796354787017.jpg',
      accentHex: '#92400E',
      version: 1,
      isDownloaded: true,
      sizeKb: 580,
      chapters: [
        {
          id: 'ch-his-1',
          moduleNumber: 'Module 01',
          title: 'Revolt of 1857 & Socio-Religious Reforms',
          estimatedMinutes: 40,
          summary:
            'Analyses causes, regional leadership centres of 1857, Queen’s Proclamation (1858), and 19th-century reform movements led by Raja Rammohan Roy, Jyotirao Phule, and Dayananda Saraswati.',
          highYieldFacts: [
            'Brahmo Samaj (1828), Satyashodhak Samaj (1873), Arya Samaj (1875).',
            'Government of India Act 1858 ended East India Company rule and created the Secretary of State for India.',
          ],
          keyReferences: ['1857 Centres', 'Wood’s Despatch 1854', 'Ilbert Bill 1883'],
          completed: true,
        },
        {
          id: 'ch-his-2',
          moduleNumber: 'Module 02',
          title: 'Swadeshi Movement & Surat Split (1905–1918)',
          estimatedMinutes: 35,
          summary:
            'Details Partition of Bengal, Boycott & Swadeshi constructive programmes, Home Rule Leagues of Tilak and Annie Besant, and the Lucknow Pact (1916).',
          highYieldFacts: [
            'National Council of Education set up in 1906; Bengal National College headed by Aurobindo Ghosh.',
            'Lucknow Session (1916) presided by A.C. Majumdar reunited Moderates and Extremists.',
          ],
          keyReferences: ['1905 Bengal Partition', '1907 Surat Split', '1916 Lucknow Pact'],
          completed: false,
        },
        {
          id: 'ch-his-3',
          moduleNumber: 'Module 03',
          title: 'Gandhian Era: Non-Cooperation to Quit India',
          estimatedMinutes: 55,
          summary:
            'Covers Champaran, Kheda, Ahmedabad Mill Strike, Khilafat & Non-Cooperation, Civil Disobedience, Poona Pact (1932), and Quit India Movement (1942).',
          highYieldFacts: [
            'Karachi Session (1931) adopted landmark resolutions on Fundamental Rights and National Economic Programme.',
            'Parallel governments (Prati Sarkar) during 1942 arose in Ballia, Tamluk, and Satara.',
          ],
          keyReferences: ['Dandi March 1930', 'GOI Act 1935', 'Cripps Mission 1942'],
          completed: false,
        },
      ],
    },
    {
      id: 'book-economy',
      bookTitle: 'Indian Economy & Macro Foundations',
      author: 'Ramesh Singh & NCERT XI–XII',
      edition: '16th Edition',
      subject: 'Economy',
      gsPaper: 'GS-III',
      accentHex: '#065F46',
      version: 1,
      isDownloaded: true,
      sizeKb: 510,
      chapters: [
        {
          id: 'ch-eco-1',
          moduleNumber: 'Module 01',
          title: 'National Income Accounting & Growth Models',
          estimatedMinutes: 35,
          summary:
            'Clarifies GDP vs GNP, Factor Cost vs Basic Prices vs Market Prices, GDP Deflator, and Inclusive Growth indicators.',
          highYieldFacts: [
            'India computes headline GDP at Market Prices (Base year 2011–12) and GVA at Basic Prices.',
            'GDP Deflator covers all domestically produced goods and services, unlike CPI/WPI fixed baskets.',
          ],
          keyReferences: ['GVA Formula', 'Incremental Capital-Output Ratio (ICOR)'],
          completed: true,
        },
        {
          id: 'ch-eco-2',
          moduleNumber: 'Module 02',
          title: 'Monetary Policy Framework & Banking Reforms',
          estimatedMinutes: 45,
          summary:
            'Explains Flexible Inflation Targeting (4% ± 2%), MPC composition, LAF corridor (MSF, Repo, SDF), Basel III norms, and IBC 2016.',
          highYieldFacts: [
            'Monetary Policy Committee has 6 members (3 RBI including Governor with casting vote, 3 Government nominees).',
            'Prompt Corrective Action (PCA) framework tracks CRAR, Net NPA, and Leverage Ratio.',
          ],
          keyReferences: ['RBI Act 1934 Sec 45ZB', 'IBC 2016', 'PSL 40%'],
          completed: false,
        },
        {
          id: 'ch-eco-3',
          moduleNumber: 'Module 03',
          title: 'Fiscal Policy, FRBM & GST Architecture',
          estimatedMinutes: 40,
          summary:
            'Covers Revenue vs Capital Budget, FRBM escape clauses, GST Council voting weightage (1/3rd Centre, 2/3rd States), and Debt-to-GDP glide path.',
          highYieldFacts: [
            'GST Council (Article 279A) requires a 3/4th weighted majority of members present and voting.',
            'NK Singh Committee recommended 60% combined debt-to-GDP ceiling (40% Centre, 20% States).',
          ],
          keyReferences: ['Article 279A', 'FRBM Act 2003', 'Article 266 Consolidated Fund'],
          completed: false,
        },
      ],
    },
    {
      id: 'book-geography',
      bookTitle: 'Physical & Indian Geography',
      author: 'G.C. Leong & NCERT XI',
      edition: 'Integrated Syllabus Pack',
      subject: 'Geography',
      gsPaper: 'GS-I',
      accentHex: '#0369A1',
      version: 1,
      isDownloaded: false,
      sizeKb: 495,
      chapters: [
        {
          id: 'ch-geo-1',
          moduleNumber: 'Module 01',
          title: 'Geomorphology & Plate Tectonics',
          estimatedMinutes: 35,
          summary:
            'Continental drift, seafloor spreading, convergent/divergent boundaries, Himalayan orogeny, and volcanic landforms.',
          highYieldFacts: [
            'Indian plate’s northward collision with Eurasia created syntaxis bends at Nanga Parbat and Namcha Barwa.',
            'Shield volcanoes (basaltic, low viscosity) vs Composite/Stratovolcanoes (andesitic, explosive).',
          ],
          keyReferences: ['Benioff Zone', 'Isostasy', 'Indus-Tsangpo Suture Zone'],
          completed: false,
        },
        {
          id: 'ch-geo-2',
          moduleNumber: 'Module 02',
          title: 'Climatology & Indian Monsoon Mechanism',
          estimatedMinutes: 45,
          summary:
            'Atmospheric pressure belts, Jet Streams (STWJ & TEJ), ITCZ migration, El Niño–Southern Oscillation (ENSO), and Indian Ocean Dipole.',
          highYieldFacts: [
            'Tropical Easterly Jet (TEJ) over peninsular India during summer strengthens the South-West Monsoon.',
            'Western Disturbances originate over the Mediterranean/Caspian region and bring winter rabi rainfall.',
          ],
          keyReferences: ['ITCZ Shift', 'Mascarene High', 'Somali Jet'],
          completed: false,
        },
      ],
    },
    {
      id: 'book-environment',
      bookTitle: 'Environment, Ecology & Biodiversity',
      author: 'Shankar IAS Academy',
      edition: '9th Edition',
      subject: 'Environment',
      gsPaper: 'GS-III',
      accentHex: '#047857',
      version: 1,
      isDownloaded: true,
      sizeKb: 460,
      chapters: [
        {
          id: 'ch-env-1',
          moduleNumber: 'Module 01',
          title: 'Ecosystem Functions & Biogeochemical Cycles',
          estimatedMinutes: 30,
          summary:
            'Energy flow (10% Lindeman law), ecological pyramids, trophic cascades, and Carbon/Nitrogen/Phosphorus cycles.',
          highYieldFacts: [
            'Pyramid of energy is ALWAYS upright; pyramids of biomass in aquatic ecosystems can be inverted.',
            'Phosphorus cycle is sedimentary (no significant atmospheric reservoir).',
          ],
          keyReferences: ['Ecotone & Edge Effect', 'Eutrophication', 'BOD vs COD'],
          completed: true,
        },
        {
          id: 'ch-env-2',
          moduleNumber: 'Module 02',
          title: 'Indian Biodiversity, Acts & Global Treaties',
          estimatedMinutes: 45,
          summary:
            'Four biodiversity hotspots in India, Ramsar Wetlands, WPA 1972 (2022 Amendment), EPA 1986, CBD Kunming-Montreal Framework, and UNFCCC COP outcomes.',
          highYieldFacts: [
            'India’s 4 Hotspots: Himalayas, Indo-Burma, Western Ghats & Sri Lanka, Sundaland (Nicobar).',
            'Kunming-Montreal Global Biodiversity Framework sets the "30x30" target by 2030.',
          ],
          keyReferences: ['WPA 1972', 'Forest Rights Act 2006', 'Loss & Damage Fund'],
          completed: false,
        },
      ],
    },
    {
      id: 'book-ethics',
      bookTitle: 'Ethics, Integrity & Civil Service Aptitude',
      author: 'Lexicon & 2nd ARC 4th Report',
      edition: 'UPSC Mains GS-IV',
      subject: 'Ethics',
      gsPaper: 'GS-IV',
      accentHex: '#4338CA',
      version: 1,
      isDownloaded: false,
      sizeKb: 390,
      chapters: [
        {
          id: 'ch-eth-1',
          moduleNumber: 'Module 01',
          title: 'Foundational Civil Service Values & Nolan Principles',
          estimatedMinutes: 30,
          summary:
            'Covers Objectivity, Empathy, Integrity, Impartiality, and the 7 Nolan Principles of Public Life alongside 2nd ARC recommendations.',
          highYieldFacts: [
            'Seven Principles (Nolan): Selflessness, Integrity, Objectivity, Accountability, Openness, Honesty, Leadership.',
            'Distinction between Code of Ethics (aspirational values) and Code of Conduct (enforceable rules).',
          ],
          keyReferences: ['2nd ARC 4th Report', 'Nolan Committee', 'Emotional Intelligence'],
          completed: false,
        },
      ],
    },
  ];
}

export function createSeedRevisionTasks(todayKey: string): RevisionTask[] {
  return [
    {
      id: 'rev-1',
      title: 'Constitutional Amendments 42nd, 44th & 86th comparative chart',
      subject: 'Polity',
      priority: 'high',
      dueDate: todayKey,
      intervalDay: 3,
      completed: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rev-2',
      title: 'RBI Liquidity Corridor (SDF, Repo, MSF) & Inflation Targeting',
      subject: 'Economy',
      priority: 'high',
      dueDate: todayKey,
      intervalDay: 7,
      completed: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rev-3',
      title: 'Ramsar Sites & Protected Areas in Western Ghats',
      subject: 'Environment',
      priority: 'medium',
      dueDate: addDaysToDateKey(todayKey, 1),
      intervalDay: 1,
      completed: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rev-4',
      title: 'Congress Sessions & Presidents (1885–1947) timeline',
      subject: 'History',
      priority: 'medium',
      dueDate: addDaysToDateKey(todayKey, 2),
      intervalDay: 7,
      completed: true,
      updatedAt: new Date().toISOString(),
    },
  ];
}

export function createSeedForumThreads(todayKey: string): ForumThread[] {
  const yesterday = addDaysToDateKey(todayKey, -1);
  return [
    {
      id: 'thread-1',
      title: 'How to distinguish Money Bill (Art. 110) vs Financial Bill Category I & II in Prelims traps?',
      body: 'I keep confusing whether Rajya Sabha can amend Financial Bill I (Art. 117(1)) and whether a Joint Sitting is allowed for it. Can someone summarize the exact distinction?',
      subject: 'Polity',
      gsPaper: 'GS-II',
      author: 'Raghavendra K.',
      createdAt: todayKey,
      upvotes: 18,
      solved: true,
      syncStatus: 'synced',
      replies: [
        {
          id: 'rep-1',
          author: 'Ananya Sharma',
          role: 'Mains 2025 Qualifier',
          body: 'Simple rule: Money Bill (Art 110) = LS only introduction + President prior recommendation + NO RS amendment + NO Joint Sitting. Financial Bill I (Art 117(1)) = LS only introduction + President prior recommendation, BUT once introduced, RS CAN amend/reject and Joint Sitting IS allowed. Financial Bill II (Art 117(3)) = either House can introduce!',
          createdAt: todayKey,
          upvotes: 24,
          isAccepted: true,
          syncStatus: 'synced',
        },
        {
          id: 'rep-2',
          author: 'Meera Iyer',
          role: 'Aspirant',
          body: 'Also remember for Financial Bill II: Presidential recommendation is required only at the *consideration* stage, not at the introduction stage.',
          createdAt: todayKey,
          upvotes: 9,
          syncStatus: 'synced',
        },
      ],
    },
    {
      id: 'thread-2',
      title: 'Is GVA at Basic Prices or GDP at Market Prices affected by indirect taxes?',
      body: 'When the Budget increases GST or cuts excise duty on fuel, which aggregate reflects the change directly?',
      subject: 'Economy',
      gsPaper: 'GS-III',
      author: 'Siddharth Verma',
      createdAt: yesterday,
      upvotes: 14,
      solved: true,
      syncStatus: 'synced',
      replies: [
        {
          id: 'rep-3',
          author: 'Vikramaditya R.',
          role: 'You',
          body: 'GDP at Market Prices = GVA at Basic Prices + Product Taxes − Product Subsidies. So GST/excise changes (product taxes) directly shift GDP at Market Prices, whereas GVA at Basic Prices only includes *production* taxes minus production subsidies.',
          createdAt: yesterday,
          upvotes: 11,
          isAccepted: true,
          syncStatus: 'synced',
        },
      ],
    },
    {
      id: 'thread-3',
      title: 'Best approach to integrate daily Current Affairs with static Laxmikanth notes?',
      body: 'My current affairs PDFs keep piling up every month. Should I annotate directly inside textbook modules or maintain separate GS-wise sheets?',
      subject: 'Polity',
      gsPaper: 'Prelims',
      author: 'Priya Nair',
      createdAt: yesterday,
      upvotes: 22,
      solved: false,
      syncStatus: 'synced',
      replies: [
        {
          id: 'rep-4',
          author: 'Kabir Mehta',
          role: 'Interview Appeared',
          body: 'Attach current judgements/bills (like Article 200 Governor assent) directly as 2-line examples next to the static chapter. Only keep separate notes for International Relations and Science & Tech.',
          createdAt: yesterday,
          upvotes: 15,
          syncStatus: 'synced',
        },
      ],
    },
    {
      id: 'thread-4',
      title: 'Doubt on Wildlife Protection Amendment 2022 Schedules vs CITES Appendices',
      body: 'In the 2022 Amendment, does Schedule IV list endemic Indian plants or exclusively CITES-listed specimens?',
      subject: 'Environment',
      gsPaper: 'GS-III',
      author: 'Tanvi Deshmukh',
      createdAt: addDaysToDateKey(todayKey, -3),
      upvotes: 11,
      solved: false,
      syncStatus: 'synced',
      replies: [],
    },
  ];
}

export function createSeedAttempts(todayKey: string): QuizAttempt[] {
  return [
    {
      attemptId: 'att-seed-1',
      testId: 'quiz-polity-1',
      testTitle: 'Indian Polity: Fundamental Rights & Parliament',
      mode: 'subject',
      startedAt: `${addDaysToDateKey(todayKey, -2)}T09:00:00Z`,
      completedAt: `${addDaysToDateKey(todayKey, -2)}T09:08:00Z`,
      durationUsedSec: 462,
      answers: { 'qp-1': 1, 'qp-2': 1, 'qp-3': 2, 'qp-4': 2, 'qp-5': 0 },
      markedForReview: [],
      score: 7.34,
      maxMarks: 10,
      correctCount: 4,
      incorrectCount: 1,
      unattemptedCount: 0,
      accuracyPct: 80,
      subjectBreakdown: [
        {
          subject: 'Polity',
          correct: 4,
          incorrect: 1,
          unattempted: 0,
          marks: 7.34,
          maxMarks: 10,
          accuracyPct: 80,
        },
      ],
      syncStatus: 'synced',
    },
    {
      attemptId: 'att-seed-2',
      testId: 'mock-prelims-gs1',
      testTitle: 'All-India Prelims GS Paper I — Full Pattern Mock 01',
      mode: 'mock',
      startedAt: `${addDaysToDateKey(todayKey, -1)}T10:00:00Z`,
      completedAt: `${addDaysToDateKey(todayKey, -1)}T10:17:00Z`,
      durationUsedSec: 1020,
      answers: {
        'm1-1': 1,
        'm1-2': 1,
        'm1-3': 1,
        'm1-4': 0,
        'm1-5': 1,
        'm1-6': 1,
        'm1-7': 2,
        'm1-8': 1,
        'm1-9': 0,
        'm1-10': 2,
      },
      markedForReview: ['m1-11'],
      score: 17.34,
      maxMarks: 24,
      correctCount: 9,
      incorrectCount: 1,
      unattemptedCount: 2,
      accuracyPct: 90,
      subjectBreakdown: [
        { subject: 'Polity', correct: 2, incorrect: 0, unattempted: 0, marks: 4, maxMarks: 4, accuracyPct: 100 },
        { subject: 'Economy', correct: 2, incorrect: 0, unattempted: 0, marks: 4, maxMarks: 4, accuracyPct: 100 },
        { subject: 'History', correct: 1, incorrect: 1, unattempted: 0, marks: 1.34, maxMarks: 4, accuracyPct: 50 },
        { subject: 'Geography', correct: 2, incorrect: 0, unattempted: 0, marks: 4, maxMarks: 4, accuracyPct: 100 },
        { subject: 'Environment', correct: 1, incorrect: 0, unattempted: 1, marks: 2, maxMarks: 4, accuracyPct: 100 },
        { subject: 'Science & Tech', correct: 1, incorrect: 0, unattempted: 1, marks: 2, maxMarks: 4, accuracyPct: 100 },
      ],
      syncStatus: 'synced',
    },
  ];
}

export function createSeedActivityLogs(todayKey: string): DailyActivityEntry[] {
  const logs: DailyActivityEntry[] = [];
  // Deterministic 168-day (24-week) history ending today with a strong recent streak
  for (let offset = -167; offset <= 0; offset++) {
    const dateKey = addDaysToDateKey(todayKey, offset);
    const absIdx = offset + 167;
    if (offset >= -6 && offset < 0) {
      logs.push({
        dateKey,
        studyMinutes: 150 + ((absIdx * 17) % 75),
        mcqsSolved: 20 + ((absIdx * 5) % 18),
        briefsRead: 2 + (absIdx % 2),
        chaptersCompleted: absIdx % 2,
        revisionsCleared: 1 + (absIdx % 2),
      });
    } else if (offset === 0) {
      logs.push({
        dateKey,
        studyMinutes: 95,
        mcqsSolved: 14,
        briefsRead: 2,
        chaptersCompleted: 1,
        revisionsCleared: 1,
      });
    } else if (absIdx % 5 !== 0 && absIdx % 11 !== 0) {
      logs.push({
        dateKey,
        studyMinutes: 65 + ((absIdx * 23) % 150),
        mcqsSolved: 8 + ((absIdx * 7) % 25),
        briefsRead: 1 + (absIdx % 3),
        chaptersCompleted: absIdx % 3 === 0 ? 1 : 0,
        revisionsCleared: absIdx % 2,
      });
    }
  }
  return logs;
}
