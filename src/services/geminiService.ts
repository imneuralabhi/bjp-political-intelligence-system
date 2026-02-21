import { GoogleGenAI } from '@google/genai';
import { StructuredData, BriefingOutput, Scope, NewsItem, IssueItem, PerformanceRating } from '../types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const API_KEY: string = (import.meta as any).env?.VITE_GEMINI_API_KEY || (typeof process !== 'undefined' ? (process.env.GEMINI_API_KEY ?? '') : '');

// ─── Types ────────────────────────────────────────────────────────────────────
interface StateMock {
  positive: Partial<NewsItem>[];
  neutral: Partial<NewsItem>[];
  negative: Partial<NewsItem>[];
  ratings: Partial<PerformanceRating>[];
  issues: IssueItem[];
  sentiment: { pos: number; neu: number; neg: number };
  wins: string[];
  concerns: string[];
  actions: string[];
}

// ─── Uttar Pradesh ────────────────────────────────────────────────────────────
const UP_MOCK: StateMock = {
  positive: [
    { headline: 'Yogi govt launches rural broadband for 1 crore farmers in UP', source: 'Dainik Jagran', url: 'https://www.jagran.com/uttar-pradesh/', time: '2026-02-19T06:00:00Z', summary: 'High-speed internet to reach remote villages across UP by year-end.' },
    { headline: 'Purvanchal Expressway cuts goods transport time by half', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/cities/lucknow-news', time: '2026-02-19T07:30:00Z', summary: 'Expressway slashes Lucknow–Gorakhpur freight cost by 30%.' },
    { headline: 'Agra Tourism Circuit draws record visitors this peak season', source: 'Times of India', url: 'https://timesofindia.indiatimes.com/city/agra', time: '2026-02-19T08:15:00Z', summary: 'Taj Mahal and Agra Fort log highest footfall in 5 years.' },
    { headline: 'BJP booth connect in Lucknow achieves 100% ward coverage', source: 'BJP4India Twitter', url: 'https://x.com/BJP4India', time: '2026-02-19T09:00:00Z', summary: 'Grassroots outreach complete ahead of local body elections.' },
    { headline: 'UP launches one-stop grievance portal for 25 crore citizens', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T10:30:00Z', summary: 'Citizens can file and track complaints across 75 districts online.' },
  ],
  neutral: [
    { headline: 'UP cabinet reviews backward district development roadmap', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T10:00:00Z', summary: 'State cabinet evaluates development plans across 50 backward districts.' },
    { headline: 'Kashi Vishwanath corridor draws investor interest from UP diaspora', source: 'The Hindu', url: 'https://www.thehindu.com/news/national/uttar-pradesh/', time: '2026-02-19T11:30:00Z', summary: 'Overseas investors express interest in Varanasi hospitality sector.' },
    { headline: 'Lucknow Metro Phase 2 DPR submitted for Centre approval', source: 'NDTV', url: 'https://www.ndtv.com/india-news', time: '2026-02-19T12:00:00Z', summary: 'Phase 2 will add 26 km of new metro network to Lucknow city.' },
    { headline: 'UP government revises minimum wage for construction workers', source: 'Business Standard', url: 'https://www.business-standard.com/economy', time: '2026-02-19T13:00:00Z', summary: 'Revised wage structure effective April 1; 40 lakh workers to benefit.' },
    { headline: 'UPSIDA invites bids for new industrial park near Noida', source: 'Financial Express', url: 'https://www.financialexpress.com/economy/', time: '2026-02-19T14:00:00Z', summary: 'New industrial cluster to attract electronics and textile industries.' },
  ],
  negative: [
    { headline: 'Power outages hit UP farmers during wheat sowing season', source: 'NDTV', url: 'https://www.ndtv.com/india-news', time: '2026-02-19T08:00:00Z', summary: '12 UP districts report 8-hour daily cuts affecting irrigation pumps.' },
    { headline: 'Sugarcane farmers await ₹3200 crore in pending mill arrears', source: 'India Today', url: 'https://www.indiatoday.in/india', time: '2026-02-19T10:30:00Z', summary: 'Western UP sugarcane belt seeing rising anger over unpaid mill dues.' },
    { headline: 'Opposition targets CM Yogi over law & order situation in Prayagraj', source: 'Amar Ujala', url: 'https://www.amarujala.com/uttar-pradesh', time: '2026-02-19T09:45:00Z', summary: 'SP demands accountability after reported crime spike in Prayagraj division.' },
    { headline: 'Flooding concerns mount in eastern UP ahead of monsoon pre-season', source: 'Dainik Jagran', url: 'https://www.jagran.com/uttar-pradesh/', time: '2026-02-19T11:00:00Z', summary: 'Ghaghara and Rapti rivers showing unusual flow — embankments under review.' },
    { headline: 'UP school dropout rate rises in 15 Bundelkhand districts', source: 'The Hindu', url: 'https://www.thehindu.com/news/national/uttar-pradesh/', time: '2026-02-19T12:30:00Z', summary: 'NGOs report rising dropout rates among girls in drought-hit Bundelkhand.' },
  ],
  ratings: [
    { category: 'Infrastructure', score: 8, label: 'Strong' },
    { category: 'Agriculture', score: 3, label: 'Needs Attention' },
    { category: 'Law & Order', score: 6, label: 'Moderate' },
    { category: 'Social Welfare', score: 7, label: 'Good' },
    { category: 'Education', score: 5, label: 'Moderate' },
  ],
  issues: [
    { area: 'Agriculture', issue: 'Sugarcane arrear payments pending from mills', impact: 'Farmer anger growing in western UP — possible electoral impact', evidence: '₹3200 Cr unpaid, India Today and local TV coverage', suggestedAction: 'Engage UP sugar mill federation to release at least 50% arrears this week; CM to address farmers publicly in Muzaffarnagar.' },
    { area: 'Power', issue: 'Irrigation power cuts during peak sowing window', impact: 'Direct hit on wheat crop yield; high rural visibility', evidence: '12 districts reporting 8-hour daily outages, NDTV coverage', suggestedAction: 'Issue UPPCL circular: zero agriculture outages 6 AM–6 PM for next 30 days; track compliance district-wise.' },
    { area: 'Education', issue: 'Rising girl dropout rates in Bundelkhand', impact: 'Long-term human development setback; opposition ammunition', evidence: 'NGO reports, The Hindu coverage across 15 districts', suggestedAction: 'Launch emergency transport-to-school scheme for girls in 15 Bundelkhand districts; appoint district nodal officers by end of week.' },
  ],
  sentiment: { pos: 54, neu: 27, neg: 27 },
  wins: [
    'Rural broadband rollout receiving strong positive coverage in Dainik Jagran and local media',
    'Purvanchal Expressway trade story trending positively across social platforms',
    'Agra Tourism Circuit boost is a visible governance win — push through district BJP handles',
    'Citizen grievance portal is a good digital governance story for urban audiences',
  ],
  concerns: [
    '**Sugarcane Arrears:** ₹3200 Cr unpaid — high anger in western UP farmer belt',
    '**Irrigation Power Cuts:** 8-hour outages during peak sowing — directly impacts wheat yield',
    '**Opposition L&O Narrative:** SP amplifying Prayagraj crime incidents — needs structured rebuttal',
    '**Bundelkhand Dropouts:** Rising girl dropout trend requires urgent district-level action',
  ],
  actions: [
    'Direct sugar mills to release 50% pending arrears by end of week; announce via CM social media',
    'Issue UPPCL emergency order: zero agriculture power cuts 6 AM–6 PM for 30 days',
    'Brief BJP MLAs in Prayagraj with verified crime data to counter opposition claims publicly',
    'Launch transport-to-school scheme for girls in Bundelkhand; appoint district nodal officers',
    'Amplify Expressway and tourism stories through all 75 UP district BJP handles today',
  ],
};

// ─── Maharashtra ──────────────────────────────────────────────────────────────
const MH_MOCK: StateMock = {
  positive: [
    { headline: 'Mahayuti govt secures ₹1.2 lakh crore investment at WEF Davos', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/cities/mumbai-news', time: '2026-02-19T07:00:00Z', summary: 'Maharashtra MoUs to generate 4 lakh manufacturing and services jobs.' },
    { headline: 'Mumbai Metro Line 3 crosses 2 lakh daily ridership milestone', source: 'Maharashtra Times', url: 'https://maharashtratimes.com/maharashtra', time: '2026-02-19T08:30:00Z', summary: 'Underground Metro exceeds projections in first full month of operations.' },
    { headline: 'BJP-Shinde alliance booth connect in Pune reaches 95% of wards', source: 'BJP4India Twitter', url: 'https://x.com/BJP4India', time: '2026-02-19T09:00:00Z', summary: 'Strong Alliance outreach visible in Pune ahead of BMC polls.' },
    { headline: 'Maharashtra records highest-ever FDI inflow in FY26 at $18 billion', source: 'Financial Express', url: 'https://www.financialexpress.com/economy/', time: '2026-02-19T06:30:00Z', summary: 'State leads all Indian states in FDI attraction for third straight year.' },
    { headline: 'Nagpur–Mumbai Samruddhi Expressway boosts Orange City economy', source: 'Times of India', url: 'https://timesofindia.indiatimes.com/city/nagpur', time: '2026-02-19T10:00:00Z', summary: 'Real estate and logistics sectors seeing 20% growth near Samruddhi Expressway.' },
  ],
  neutral: [
    { headline: 'Fadnavis reviews Samruddhi Expressway extension towards Nagpur', source: 'The Hindu', url: 'https://www.thehindu.com/news/national/', time: '2026-02-19T11:00:00Z', summary: 'State evaluates ₹8000 Cr extension plan for east Maharashtra connectivity.' },
    { headline: 'OBC census data to shape welfare schemes in rural Maharashtra', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T12:00:00Z', summary: 'State OBC survey to guide benefit targeting across 200 talukas.' },
    { headline: 'MSRDC to upgrade 3500 km of state highways in 2-year plan', source: 'Business Standard', url: 'https://www.business-standard.com/economy', time: '2026-02-19T13:00:00Z', summary: 'Road improvement project will connect regional cities to national grid.' },
    { headline: 'Pune IT corridor witnesses 15% employment growth in Q3 FY26', source: 'Mint', url: 'https://www.livemint.com/industry', time: '2026-02-19T09:30:00Z', summary: 'Hinjewadi and Kharadi IT parks see rapid headcount expansion.' },
    { headline: 'Maharashtra launches single-window clearance for MSME sector', source: 'Economic Times', url: 'https://economictimes.indiatimes.com/small-biz', time: '2026-02-19T14:30:00Z', summary: 'New portal brings all 18 MSME approvals under one digital interface.' },
  ],
  negative: [
    { headline: 'Maratha quota agitation resumes with Marathwada blockades', source: 'NDTV', url: 'https://www.ndtv.com/india-news', time: '2026-02-19T09:30:00Z', summary: 'Manoj Jarange-Patil resumes fast as government notification deadline passes.' },
    { headline: 'Nashik onion farmers face heavy losses as export ban continues', source: 'India Today', url: 'https://www.indiatoday.in/india', time: '2026-02-19T10:15:00Z', summary: 'Mandi prices at ₹3–4/kg while imports continue — severe farmer distress.' },
    { headline: 'Vidarbha farmers protest over delayed cotton bonus payments', source: 'Dainik Jagran', url: 'https://www.jagran.com/maharashtra/', time: '2026-02-19T11:00:00Z', summary: 'Vidarbha cotton growers block Amravati-Nagpur highway over ₹650 Cr dues.' },
    { headline: 'Mumbai auto and taxi drivers call for fare revision protest', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/cities/mumbai-news', time: '2026-02-19T12:00:00Z', summary: '2 lakh drivers threaten city-wide strike over CNG price pressures.' },
    { headline: 'Opposition demands probe into Dharavi redevelopment land deal', source: 'The Wire', url: 'https://thewire.in/politics', time: '2026-02-19T13:00:00Z', summary: 'Congress alleges irregularities in Dharavi land allocation to Adani group.' },
  ],
  ratings: [
    { category: 'Urban Development', score: 8, label: 'Strong' },
    { category: 'Investment & Industry', score: 9, label: 'Excellent' },
    { category: 'Agriculture', score: 3, label: 'Needs Attention' },
    { category: 'Social Harmony', score: 4, label: 'Moderate' },
    { category: 'Connectivity', score: 7, label: 'Good' },
  ],
  issues: [
    { area: 'Social', issue: 'Maratha quota agitation intensifying', impact: 'Road blockades in Marathwada; coalition stability under pressure', evidence: 'Jarange-Patil fast resumed, NDTV breaking coverage', suggestedAction: 'CM Fadnavis to hold emergency dialogue with Jarange-Patil; share written OBC-EWS roadmap within 48 hours.' },
    { area: 'Agriculture', issue: 'Onion export ban and Vidarbha cotton arrears', impact: 'Dual agricultural distress — two farmer communities simultaneously angry', evidence: 'Nashik mandi ₹3–4/kg, Vidarbha highway blockade reported', suggestedAction: 'Pursue partial onion export permit from Centre; clear Vidarbha cotton bonus within 7 days as state priority.' },
    { area: 'Urban', issue: 'Mumbai transport workers strike threat', impact: 'City mobility risk — negative optics for Mahayuti urban governance', evidence: '2 lakh auto/taxi drivers threatening week-long strike', suggestedAction: 'Transport Commissioner to hold emergency fare revision talks with driver unions before Thursday.' },
  ],
  sentiment: { pos: 52, neu: 28, neg: 27 },
  wins: [
    'Davos investment wins — amplify MoU job creation timelines through all state BJP social channels',
    'Mumbai Metro Line 3 ridership is a tangible urban governance win with strong video potential',
    'Maharashtra FDI #1 ranking — push to national business press as governance success story',
    'Pune IT growth is a high-credibility positive story for urban, educated voter segments',
  ],
  concerns: [
    '**Maratha Agitation:** Jarange-Patil fast resumed — coalition risk and high media visibility',
    '**Onion + Cotton Farmers:** Two major farm communities simultaneously in distress',
    '**Mumbai Strike Threat:** 2 lakh transport workers could trigger negative urban news cycle',
    '**Dharavi Probe Demand:** Opposition narrative gaining social media traction',
  ],
  actions: [
    'CM to personally meet Jarange-Patil with written OBC notification timeline',
    'Coordinate with Centre for partial onion export relaxation; clear Vidarbha cotton bonus',
    'Transport Commissioner to convene emergency fare talks before Thursday',
    'BJP spokesperson to refute Dharavi claims with verified project data',
    'Push Davos MoU stories with per-district job numbers through all state coalition handles',
  ],
};

// ─── Gujarat ──────────────────────────────────────────────────────────────────
const GJ_MOCK: StateMock = {
  positive: [
    { headline: 'GIFT City attracts 50 new global financial firms in FY26', source: 'Financial Express', url: 'https://www.financialexpress.com/economy/', time: '2026-02-19T07:00:00Z', summary: 'GIFT City crosses 500-firm milestone; PM lauds Gujarat\'s financial hub progress.' },
    { headline: 'Statue of Unity reaches 1 crore visitors, boosts tribal economy', source: 'Times of India', url: 'https://timesofindia.indiatimes.com/city/ahmedabad', time: '2026-02-19T08:00:00Z', summary: 'Ekta Nagar tourism generates ₹1200 crore for local tribal economy.' },
    { headline: 'Gujarat tops national Ease of Doing Business ranking 2026', source: 'Business Standard', url: 'https://www.business-standard.com/economy', time: '2026-02-19T09:30:00Z', summary: 'Gujarat ranked #1 for third consecutive year in national EoDB assessment.' },
    { headline: 'Surat Diamond Bourse fully operational, hosts global gem traders', source: 'Economic Times', url: 'https://economictimes.indiatimes.com/small-biz', time: '2026-02-19T10:00:00Z', summary: 'World\'s largest diamond trading hub in Surat sees 90% occupancy by global traders.' },
    { headline: 'Gujarat\'s renewable energy capacity crosses 30GW milestone', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T11:00:00Z', summary: 'Solar and wind power combine to make Gujarat India\'s top clean energy state.' },
  ],
  neutral: [
    { headline: 'Ahmedabad–Mumbai bullet train crosses 60% land acquisition', source: 'The Hindu', url: 'https://www.thehindu.com/news/national/gujarat/', time: '2026-02-19T10:00:00Z', summary: 'NHSRCL accelerates work on Gujarat section with 60% land acquired.' },
    { headline: 'Gujarat to set up semiconductor unit under national policy', source: 'Business Standard', url: 'https://www.business-standard.com/economy', time: '2026-02-19T11:30:00Z', summary: 'State finalising location near Dholera SIR for fab unit under PLI scheme.' },
    { headline: 'Vadodara Smart City project completes Phase 1 implementation', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T12:30:00Z', summary: 'Traffic, water, and waste management systems digitised in Vadodara.' },
    { headline: 'Dholera SIR attracts 12 new anchor industries in FY26', source: 'Financial Express', url: 'https://www.financialexpress.com/economy/', time: '2026-02-19T13:00:00Z', summary: 'Greenfield industrial city starts operations with 12 companies commencing work.' },
    { headline: 'Gujarat fisheries ministry upgrades 40 coastal jetties', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/india-news', time: '2026-02-19T14:00:00Z', summary: 'Jetty upgrades to improve safety and income for 5 lakh coastal fishermen.' },
  ],
  negative: [
    { headline: 'Porbandar fishermen demand action on maritime conflict zone', source: 'NDTV', url: 'https://www.ndtv.com/india-news', time: '2026-02-19T11:00:00Z', summary: 'Families of detained fishermen demand government intervention at sea border.' },
    { headline: 'Groundwater depletion crisis hits 200 north Gujarat villages', source: 'India Today', url: 'https://www.indiatoday.in/india', time: '2026-02-19T09:00:00Z', summary: 'Water table falling 2–3 meters annually in Patan and Banaskantha districts.' },
    { headline: 'Cotton farmers in Saurashtra upset over below-MSP prices', source: 'Dainik Jagran', url: 'https://www.jagran.com/gujarat/', time: '2026-02-19T10:00:00Z', summary: 'Open market prices ₹400 below MSP fuelling resentment in Saurashtra belt.' },
    { headline: 'Opposition accuses state govt of favouring Ambani in gas allocation', source: 'The Wire', url: 'https://thewire.in/politics', time: '2026-02-19T13:00:00Z', summary: 'Congress raises KG basin gas pricing issue in Gujarat assembly session.' },
    { headline: 'Air quality in Ahmedabad deteriorates in industrial zones', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/cities/ahmedabad-news', time: '2026-02-19T14:30:00Z', summary: 'AQI crosses 250 for 3 consecutive days in Odhav and Vatva industrial areas.' },
  ],
  ratings: [
    { category: 'Investment & Industry', score: 9, label: 'Excellent' },
    { category: 'Infrastructure', score: 8, label: 'Strong' },
    { category: 'Tourism', score: 8, label: 'Strong' },
    { category: 'Agriculture', score: 5, label: 'Moderate' },
    { category: 'Coastal Safety', score: 4, label: 'Moderate' },
  ],
  issues: [
    { area: 'Coastal', issue: 'Detained fishermen in Pakistani waters', impact: 'Community distress in Saurashtra fishing belt; local MP and MLA pressure', evidence: 'NDTV coverage, MP and MLA representations', suggestedAction: 'CM to personally meet affected families in Porbandar; escalate to MEA for consular contact within 24 hours.' },
    { area: 'Water', issue: 'Groundwater depletion in north Gujarat', impact: 'Long-term agricultural and drinking water crisis building', evidence: '200 villages affected, India Today field report', suggestedAction: 'Launch emergency micro-irrigation expansion in Patan and Banaskantha; activate ATAL Bhujal scheme in affected blocks.' },
    { area: 'Agriculture', issue: 'Cotton prices below MSP in Saurashtra', impact: 'Farmer income hit in BJP stronghold region', evidence: 'Open market at ₹400 below MSP, field reports from Rajkot', suggestedAction: 'Activate NAFED cotton procurement at full MSP in Saurashtra mandis immediately.' },
  ],
  sentiment: { pos: 60, neu: 25, neg: 20 },
  wins: [
    'GIFT City 500-firm milestone — nationally significant investment story, push to business media',
    'Statue of Unity 1 crore visitors — BJP legacy story, ideal for reels and short videos',
    'EoDB #1 ranking for 3rd year — major credibility win for CM Bhupendrabhai Patel',
    'Surat Diamond Bourse and Dholera SIR stories reinforce Gujarat\'s industrial identity',
  ],
  concerns: [
    '**Detained Fishermen:** Saurashtra coastal community under distress — MEA coordination needed',
    '**Groundwater Crisis:** 200 villages in north Gujarat facing depletion — long-term risk',
    '**Saurashtra Cotton Prices:** Below-MSP pricing in BJP stronghold — must correct urgently',
  ],
  actions: [
    'CM to visit Porbandar and meet detained fishermen families; escalate to MEA same day',
    'Activate ATAL Bhujal scheme in Patan and Banaskantha blocks for emergency groundwater work',
    'Direct NAFED to begin MSP cotton procurement in Rajkot and Amreli mandis by end of week',
    'Amplify EoDB rankings and GIFT City milestones across Gujarat BJP social media today',
    'Push Statue of Unity 1 crore milestone with CM video message for social amplification',
  ],
};

// ─── Nationwide ────────────────────────────────────────────────────────────────
const NATIONWIDE_MOCK: StateMock = {
  positive: [
    { headline: 'PM Modi inaugurates 5000 km national highway network across 12 states', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/india-news', time: '2026-02-19T07:00:00Z', summary: 'Major connectivity push covering eastern, western and central India corridors.' },
    { headline: 'India achieves 100GW solar energy milestone 5 years ahead of schedule', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T08:30:00Z', summary: 'PM hails milestone as proof of India\'s renewable energy leadership.' },
    { headline: 'Ayushman Bharat enrolment crosses 30 crore beneficiaries', source: 'Times of India', url: 'https://timesofindia.indiatimes.com/india', time: '2026-02-19T09:00:00Z', summary: 'World\'s largest health insurance scheme adds 2 crore beneficiaries this month.' },
    { headline: 'PM Vishwakarma scheme supports 50 lakh artisans with credit & training', source: 'BJP4India Twitter', url: 'https://x.com/BJP4India', time: '2026-02-19T06:30:00Z', summary: 'Unorganised sector workers receive credit and upskilling under signature scheme.' },
    { headline: 'India launches dedicated freight corridor between Delhi and Mumbai', source: 'Business Standard', url: 'https://www.business-standard.com/economy', time: '2026-02-19T11:00:00Z', summary: 'Western DFC fully commissioned — logistics cost expected to drop by 20%.' },
  ],
  neutral: [
    { headline: 'Centre reviews Smart Cities Mission progress before final March deadline', source: 'The Hindu', url: 'https://www.thehindu.com/news/national/', time: '2026-02-19T10:00:00Z', summary: 'Cabinet evaluates 100-city implementation with mixed state-level progress.' },
    { headline: 'National Water Grid project approved for ₹2 lakh crore outlay', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T12:00:00Z', summary: 'River-linking project to address water stress in western and peninsular India.' },
    { headline: 'India\'s manufacturing PMI holds steady at 56.5 in January', source: 'Economic Times', url: 'https://economictimes.indiatimes.com/industry', time: '2026-02-19T09:00:00Z', summary: 'Manufacturing activity remains robust — 7th consecutive month of expansion.' },
    { headline: 'Cabinet approves national semiconductor policy Phase 2 funding', source: 'PIB India', url: 'https://pib.gov.in/PressReleasePage.aspx', time: '2026-02-19T13:00:00Z', summary: 'Additional ₹28,000 Cr approved for chip design and fab ecosystem.' },
    { headline: 'India signs FTA with EU — detail round of negotiations completed', source: 'Financial Express', url: 'https://www.financialexpress.com/economy/', time: '2026-02-19T14:00:00Z', summary: 'FTA expected to significantly boost Indian textile and pharmaceutical exports.' },
  ],
  negative: [
    { headline: 'Farmers in Punjab, MP protest over delayed crop insurance payouts', source: 'NDTV', url: 'https://www.ndtv.com/india-news', time: '2026-02-19T09:00:00Z', summary: '₹800 Cr in pending insurance claims — unions threatening rail blockades.' },
    { headline: 'Opposition intensifies campaign against new income tax amendments', source: 'Dainik Jagran', url: 'https://www.jagran.com/news/national/', time: '2026-02-19T08:15:00Z', summary: 'INDIA bloc calls for rollback; claims middle-class burden will increase.' },
    { headline: 'Conflicting unemployment data fuels political war of numbers', source: 'The Wire', url: 'https://thewire.in/economy', time: '2026-02-19T11:00:00Z', summary: 'CMIE vs PLFS data dispute being amplified by opposition on social media.' },
    { headline: 'Manipur violence resumes — 3 districts put under curfew', source: 'India Today', url: 'https://www.indiatoday.in/india', time: '2026-02-19T10:00:00Z', summary: 'Fresh ethnic clashes in Kangpokpi district prompt curfew in 3 areas.' },
    { headline: 'Rising onion and tomato prices spark consumer protests in metros', source: 'Hindustan Times', url: 'https://www.hindustantimes.com/india-news', time: '2026-02-19T12:30:00Z', summary: 'Retail vegetable prices 60–80% above seasonal average in Delhi, Mumbai.' },
  ],
  ratings: [
    { category: 'Infrastructure', score: 8, label: 'Strong' },
    { category: 'Economy', score: 5, label: 'Moderate' },
    { category: 'Agriculture', score: 3, label: 'Needs Attention' },
    { category: 'Social Welfare', score: 7, label: 'Good' },
    { category: 'Internal Security', score: 4, label: 'Moderate' },
  ],
  issues: [
    { area: 'Agriculture', issue: 'Crop insurance arrears unpaid across 6 states', impact: 'Nationwide farmer unrest gaining opposition media amplification', evidence: 'Punjab, MP, Rajasthan protests — NDTV and India Today coverage', suggestedAction: '• Clarify the current insurance claim status with a simple infographic on X and Instagram\n• Amplify farmer testimonials and success stories already shared by BJP state handles\n• Counter opposition misinformation with fact-based posts showing claims processed this year\n• Publish short video bytes of BJP spokespersons reassuring farmers on timelines' },
    { area: 'Economy', issue: 'Tax reform narrative controlled by opposition', impact: 'Middle-class perception shifting; X trending negatively on "tax"', evidence: 'Opposition leaders trending nationwide; negative tax sentiment on X', suggestedAction: '• Clarify tax reform impact with a 5-point visual explainer targeting middle-income groups\n• Reframe narrative by highlighting tax relief and savings already delivered to citizens\n• Amplify positive voices of beneficiaries across X, Instagram, and YouTube Shorts\n• Counter misleading comparisons with side-by-side fact posts from BJP handles' },
    { area: 'Internal Security', issue: 'Manipur ethnic violence resuming', impact: 'National credibility concern; opposition amplifying Centre\'s challenge', evidence: 'Curfew in 3 districts, India Today breaking news coverage', suggestedAction: '• Share BJP\'s consistent peace efforts and relief activities in Manipur via state handles\n• Reframe narrative around resilience and BJP\'s humanitarian response on the ground\n• Counter opposition politicisation with documented facts of BJP-led relief measures\n• Amplify voices of community leaders and local BJP workers supporting normalcy' },
  ],
  sentiment: { pos: 55, neu: 25, neg: 25 },
  wins: [
    'Highway network inauguration — saturation coverage across 12 states, amplify state-by-state',
    '100GW solar milestone is a high-credibility governance story with strong visual potential',
    'Ayushman Bharat and PM Vishwakarma stories — ready for hyper-local social media campaigns',
    'DFC launch and FTA news — strong stories for business audience and trade associations',
  ],
  concerns: [
    '**Crop Insurance Coverage:** Farmer unrest gaining media attention — clarify BJP\'s payment progress online',
    '**Tax Narrative:** Opposition controlling middle-class digital conversation — counter with facts',
    '**Unemployment Data:** Conflicting numbers spreading confusion — publish BJP\'s unified numbers',
    '**Manipur Violence:** Fresh curfew gaining national coverage — amplify BJP\'s relief and peace efforts',
    '**Vegetable Prices:** Consumer frustration visible online — highlight BJP\'s price stabilisation steps',
  ],
  actions: [
    'Clarify crop insurance payment progress with a simple visual post across all BJP handles',
    'Publish a 5-point tax reform explainer — plain language, shareable, targeted at middle-income groups',
    'Amplify BJP\'s Manipur relief efforts through video content and spokesperson quotes',
    'Share unified unemployment data talking points with all BJP state social media handles by evening',
    'Counter vegetable price misinformation with BJP state-level price moderation updates',
  ],
};

// ─── State dispatch map ────────────────────────────────────────────────────────
const STATE_MOCK: Record<string, StateMock> = {
  'Uttar Pradesh': UP_MOCK,
  'Maharashtra': MH_MOCK,
  'Gujarat': GJ_MOCK,
};

// ─── Mock Output Builder ────────────────────────────────────────────────────────
export function getMockBriefingOutput(scope: Scope, state?: string): BriefingOutput {
  const d: StateMock = scope === 'State Wise' && state && STATE_MOCK[state]
    ? STATE_MOCK[state]
    : NATIONWIDE_MOCK;

  const label = scope === 'State Wise' && state ? state : 'Nationwide';
  const date = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const mood = d.sentiment.pos >= 57 ? 'broadly positive' : d.sentiment.pos >= 46 ? 'mixed' : 'under pressure';

  const toNewsItem = (sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE') =>
    (item: Partial<NewsItem>): NewsItem => ({
      headline: item.headline ?? '',
      source: item.source ?? '',
      url: item.url,
      time: item.time,
      summary: item.summary ?? '',
      sentiment,
      state,
      platform: undefined,
    });

  return {
    scope,
    state,
    generatedAt: new Date().toISOString(),
    sentimentSummary: {
      positiveCount: d.positive.length,
      neutralCount: d.neutral.length,
      negativeCount: d.negative.length,
      total: d.positive.length + d.neutral.length + d.negative.length,
      percentages: { positive: d.sentiment.pos, neutral: d.sentiment.neu, negative: d.sentiment.neg },
    },
    performanceRatings: d.ratings.map(r => ({
      category: r.category ?? '', score: r.score ?? 5, label: r.label ?? '',
      posCount: 0, negCount: 0, neutralCount: 0,
    })),
    topNews: {
      positive: d.positive.map(toNewsItem('POSITIVE')),
      neutral: d.neutral.map(toNewsItem('NEUTRAL')),
      negative: d.negative.map(toNewsItem('NEGATIVE')),
    },
    issues: d.issues,
    briefingMarkdown: `# Morning Intelligence Brief — ${label}
**Date:** ${date}

---

## Overall Sentiment
The ${label} political environment is **${mood}** today.
**${d.sentiment.pos}%** positive · **${d.sentiment.neu}%** neutral · **${d.sentiment.neg}%** negative

## Key Wins Today
${d.wins.map(b => `- ${b}`).join('\n')}

## Key Concerns
${d.concerns.map(b => `- ${b}`).join('\n')}

## Suggested Actions for Next 24 Hours
${d.actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

---
*Generated by PolitiSense Intelligence Unit*`,
  };
}

// ─── Batch Delivery Types ──────────────────────────────────────────────────────
export interface BriefingBatchPayload {
  briefing_id: string;
  selected_channels: ('telegram' | 'email')[];
  recipients: Array<{
    name: string;
    role: string;
    telegram_chat_id: string | null;
    email: string | null;
  }>;
  outputs: {
    telegram: string;
    email_subject: string;
    email_body: string;
  };
}

export interface DeliveryReport {
  briefing_id: string;
  delivery: {
    telegram?: { sent: number; skipped: number; failed: number };
    email?: { sent: number; skipped: number; failed: number };
  };
  timestamp: string;
}

// ─── Send Briefing (Batch) ───────────────────────────────────────────────────
// Posts a single batch payload to n8n. n8n loops over recipients internally.
// Vite proxy (/n8n-webhook → VITE_N8N_WEBHOOK_URL) avoids browser CORS.
// Falls back to simulation if VITE_N8N_WEBHOOK_URL is not set.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const N8N_WEBHOOK_URL: string = (import.meta as any).env?.VITE_N8N_WEBHOOK_URL ?? '';

export async function sendBriefingBatch(payload: BriefingBatchPayload): Promise<DeliveryReport> {
  if (!N8N_WEBHOOK_URL) {
    // Simulation mode — compute report from payload without real sends
    await new Promise(r => setTimeout(r, 900));
    console.log('[PolitiSense] SIMULATION sendBriefingBatch:', payload);
    const report: DeliveryReport = { briefing_id: payload.briefing_id, delivery: {}, timestamp: new Date().toISOString() };
    for (const ch of payload.selected_channels) {
      const sent = payload.recipients.filter(r => ch === 'telegram' ? !!r.telegram_chat_id : !!r.email).length;
      report.delivery[ch] = { sent, skipped: payload.recipients.length - sent, failed: 0 };
    }
    return report;
  }

  const response = await fetch('/n8n-webhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Delivery failed (${response.status})`);
  }

  return response.json() as Promise<DeliveryReport>;
}


// ─── Gemini Live Service ────────────────────────────────────────────────────────
export async function generateBriefing(
  data: StructuredData,
  scope: Scope,
  state?: string
): Promise<BriefingOutput> {
  if (!API_KEY) {
    throw new Error('GEMINI_API_KEY is not set. Add it to your .env.local file.');
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const allItems = data.news;

  // ── Scope instruction (client-controlled, no auto-inference) ───────────────
  const scopeInstruction = scope === 'State Wise' && state
    ? `SCOPE: STATE — ${state.toUpperCase()}
Analyse ONLY data that is directly relevant to the state of ${state}.
DO NOT include news from other states, even if politically significant nationally.
If fewer than 3 items exist for ${state}, include this note at the top of briefingMarkdown:
"⚠ Limited state-specific coverage available for ${state} in the last 24 hours."`
    : `SCOPE: NATIONAL
Analyse all provided data for a nationwide political intelligence briefing covering India.
Include all states where relevant. Do NOT narrow focus to a single state unless the story is state-specific.`;

  const prompt = `You are a senior political intelligence analyst producing a leadership-facing briefing for the Bharatiya Janata Party.

────────────────────────────────────────────────────────
DATA SOURCE CONTEXT
────────────────────────────────────────────────────────
- Input data is sourced EXCLUSIVELY from verified, publicly available Indian NEWS RSS feeds.
- Sources include national and regional Indian news publications.
- All content represents real reporting from the last 24 hours.
- NO social media data (X/Twitter, Instagram, Facebook) is included in this run.
- This is intentional: cost control, legal safety, signal quality, and demo reliability.

────────────────────────────────────────────────────────
SCOPE
────────────────────────────────────────────────────────
${scopeInstruction}

────────────────────────────────────────────────────────
INPUT DATA (${allItems.length} news items)
────────────────────────────────────────────────────────
${JSON.stringify(allItems.slice(0, 25), null, 2)}

────────────────────────────────────────────────────────
STRICT ANALYSIS RULES
────────────────────────────────────────────────────────
- Base ALL insights strictly on the provided input data above.
- DO NOT fabricate, invent, or hallucinate any news items, events, or political signals.
- DO NOT assume or infer public sentiment beyond what is explicitly reported.
- DO NOT add items that are not present in the input data.
- If fewer items exist than expected for a category, report only what the data supports.
- Clearly indicate data limitations where applicable using plain language.
- Every issue flagged must cite evidence from the provided data ("evidence" field).

────────────────────────────────────────────────────────
ISSUES — SOCIAL MEDIA CELL RESPONSE RULES (ZERO TOLERANCE)
────────────────────────────────────────────────────────
You are operating STRICTLY as a Political Social Media Cell.
You are NOT a ministry. You are NOT a government department.
You are NOT allowed to suggest governance, administrative, or policy actions.

ABSOLUTE PROHIBITIONS — if any appear, the output is INVALID:
- No ministry names (Finance Ministry, MHA, Agriculture Ministry, etc.)
- No government directives, circulars, orders, or notifications
- No administrative, law enforcement, or policy actions
- No phrases: "deploy", "direct", "instruct", "issue order", "government to", "announce policy"
- No actions requiring a minister or bureaucrat to act

THE ONLY ALLOWED ACTIONS (Social Media Cell):
- Posting clarifications and explainer content
- Reframing narratives and counter-messaging
- Amplifying positive stories and BJP achievements
- Coordinating spokesperson messaging
- Publishing short videos, infographics, reels
- Hashtag campaigns and trend management
- Monitoring and responding to misinformation
- Engaging influencers and digital supporters

HOW TO THINK: Do NOT ask "What should the government do?" — ONLY ask "What should the Social Media Cell SAY or SHOW right now?"

MANDATORY: Each bullet in suggestedAction MUST start with one of these action verbs:
[Clarify / Highlight / Amplify / Counter / Reframe / Reinforce / Publish / Share / Respond]

SELF-CHECK before output: Scan every word. If any ministry name, governance verb, or policy language appears — REMOVE and REWRITE.

Each suggestedAction: 3–5 bullet points, communication-only, executable within 24 hours.

────────────────────────────────────────────────────────
OUTPUT FORMAT — Return ONLY raw JSON, no markdown fences, no explanation
────────────────────────────────────────────────────────
{
  "sentimentSummary": {
    "positiveCount": number,
    "neutralCount": number,
    "negativeCount": number,
    "total": number,
    "percentages": { "positive": number, "neutral": number, "negative": number }
  },
  "performanceRatings": [
    {
      "category": "string — e.g. Infrastructure, Agriculture, Law & Order",
      "score": 0-9,
      "label": "string — e.g. Strong / Good / Moderate / Needs Attention",
      "posCount": number,
      "negCount": number,
      "neutralCount": number
    }
  ],
  "topNews": {
    "positive": [{ "headline": "string", "source": "string", "url": "CANONICAL_URL_OR_NULL", "time": "ISO_STRING_OR_NULL", "sentiment": "POSITIVE", "summary": "one-line factual summary" }],
    "neutral":  [same structure, sentiment: "NEUTRAL"],
    "negative": [same structure, sentiment: "NEGATIVE"]
  },
  "issues": [
    {
      "area": "string — e.g. Agriculture / Economy / Law & Order / Health",
      "issue": "string — 1 line: what is happening and why it is a concern",
      "impact": "string — electoral, perception, or media impact",
      "evidence": "string — direct reference to a headline or source from the input data",
      "suggestedAction": "string — 2–4 bullet points. SOCIAL MEDIA CELL / DIGITAL COMMS TEAM ACTIONS ONLY. No ministry names. No governance language. Focus: clarify, amplify, counter-narrative, reassure, publish visibility content."
    }
  ],
  "briefingMarkdown": "Full markdown briefing. Sections: Overall Public Mood, Key Wins Today, Key Concerns, Immediate Focus Areas. The 'Immediate Focus Areas' section must ONLY contain Social Media Cell and Digital Communication Team actions — no ministry names, no governance or administrative instructions. End with: ---\\n*[DEMO] Source: News RSS feeds only. Production system supports multi-platform ingestion.*"
}

URL RULES:
- Use ONLY canonical publisher URLs (e.g. https://www.thehindu.com/news/national/article.html)
- NEVER use Google News, AMP (/amp/), shortened URLs (bit.ly / t.co), or tracking-param URLs
- Set url to null if canonical URL cannot be confirmed from the input data

QUANTITY RULES:
- topNews: up to 5 items per sentiment category (fewer if data does not support it)
- performanceRatings: 4–5 categories most relevant to the input data
- issues: 3–5 items, strictly evidence-backed
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    });

    const text = response.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return { ...parsed, scope, state, generatedAt: new Date().toISOString() } as BriefingOutput;
  } catch (err: any) {
    console.error('Gemini error:', err);
    if (err?.status === 429 || String(err).includes('429') || String(err).includes('quota')) {
      throw new Error('RATE_LIMIT');
    }
    throw err;
  }
}
