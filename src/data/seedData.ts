import type {
  AquacultureService,
  BusinessConfig,
  Enquiry,
  FaqItem,
  GalleryItem,
  Product,
  TestimonialItem,
} from '../types.ts';

export const HERO_IMAGE_PATH = '/src/assets/images/fishes_in_pond_1792236853432.jpg';
export const FISHES_IN_POND_IMAGE_PATH = '/src/assets/images/fishes_in_pond_card_1792236854206.jpg';
export const TABLE_SIZE_POND_FISH_IMAGE_PATH = '/src/assets/images/table_size_pond_fish_1792237509623.jpg';
export const UNDERWATER_FISHES_IMAGE_PATH = '/src/assets/images/underwater_freshwater_fishes_1794655933686.jpg';
export const FARM_PANORAMA_IMAGE_PATH = '/src/assets/images/hero_aquaculture_farm_1791630333521.jpg';
export const CATFISH_FRESH_IMAGE_PATH = '/src/assets/images/catfish_harvest_fresh_1791630346100.jpg';
export const SMOKED_CATFISH_IMAGE_PATH = '/src/assets/images/smoked_catfish_premium_1791630356682.jpg';
export const TILAPIA_IMAGE_PATH = '/src/assets/images/tilapia_fresh_stock_1791630367617.jpg';
export const FINGERLINGS_IMAGE_PATH = '/src/assets/images/fingerlings_hatchery_tank_1791630378741.jpg';

export const INITIAL_BUSINESS_CONFIG: BusinessConfig = {
  businessName: 'Dara Farm',
  businessLocation: '[YOUR CITY, STATE, COUNTRY]',
  phoneNumber: '08035468266',
  whatsappNumber: '08035468266',
  emailAddress: 'alaededarasimi@gmail.com',
  businessAddress: '[YOUR BUSINESS ADDRESS]',
  currencySymbol: '₦',
  currencyCode: 'NGN',
  openingHours: 'Monday – Saturday: 7:00 AM – 6:00 PM (Farm Pickup & Enquiries)',
  mapEmbedOrLink: '',
  heroHeadline: 'Quality Fish Farming. Reliable Supply. Sustainable Aquaculture.',
  heroSubheadline:
    'We raise healthy table-size catfish and tilapia, supply vigorous hatchery fingerlings and juveniles, and partner with wholesalers, restaurants, retailers, and fellow fish farmers.',
  storyText:
    'Dara Farm was established to bridge the gap between dependable aquaculture production and consistent market supply in [YOUR CITY, STATE, COUNTRY]. Operating with disciplined water management, structured grading protocols, and high-protein feed regimens, our farm focuses on raising clean, healthy fish for households, hospitality buyers, seafood processors, and commercial distributors.',
  missionText:
    'To produce healthy, hygienically raised fish and viable hatchery seed stock while supporting fellow aquaculture operators with practical farm guidance and dependable supply schedules.',
  visionText:
    'To serve as a trusted regional benchmark for sustainable aquaculture production, transparent farm-gate commerce, and technical excellence in fish farming.',
  farmingMethodsText:
    'Our fish are raised across purpose-built earthen and reinforced concrete ponds alongside flow-through fiberglass hatchery tanks. We monitor dissolved oxygen, pH, and ammonia levels daily, feed strictly with balanced floating and sinking extruded diets, and observe zero-chemical purging protocols prior to harvest and kiln smoking.',
  facilitiesText:
    'Our facility comprises dedicated broodstock and indoor hatchery nurseries, juvenile grading basins, grow-out concrete and earthen ponds, borehole and oxygenated water treatment infrastructure, and a hygienic stainless-steel smoking kiln unit.',
  qualityCommitmentText:
    'Every harvest batch is sorted by weight class so buyers receive uniform sizes—whether ordering 500g–800g smoking-grade catfish, 1.2kg+ hotel-grade table fish, fresh tilapia, or shooter-free fingerlings.',
  socialLinks: {
    facebook: '',
    instagram: '',
    linkedin: '',
    twitter: '',
  },
  teamMembers: [
    {
      id: 'team-1',
      name: '[FARM DIRECTOR / FOUNDER NAME]',
      role: 'Managing Director & Lead Aquaculture Specialist',
      bio: 'Oversees overall farm operations, commercial bulk supply agreements, and technical farm setup consultancy. Replace this placeholder in the Admin Dashboard.',
      isPlaceholder: true,
    },
    {
      id: 'team-2',
      name: '[HATCHERY & PRODUCTION MANAGER NAME]',
      role: 'Hatchery & Water Quality Supervisor',
      bio: 'Manages broodstock conditioning, spawning cycles, fingerling sorting, and daily pond water parameter monitoring. Replace this placeholder in the Admin Dashboard.',
      isPlaceholder: true,
    },
    {
      id: 'team-3',
      name: '[PROCESSING & LOGISTICS LEAD NAME]',
      role: 'Harvest, Kiln Processing & Customer Dispatch',
      bio: 'Coordinates live harvest weighing, hygienic kiln smoking, packaging, and customer pickup or delivery scheduling. Replace this placeholder in the Admin Dashboard.',
      isPlaceholder: true,
    },
  ],
  showSampleBanner: true,
  formspreeEndpoint: 'https://formspree.io/f/xqpqdlzr',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-live-catfish',
    name: 'Table-Size Live African Catfish (Clarias gariepinus)',
    category: 'Live Catfish',
    shortDescription:
      'Active, farm-fresh live catfish graded by weight for markets, restaurants, pepper-soup joints, and bulk distributors.',
    fullDescription:
      'Raised in clean, well-oxygenated water and fed high-protein floating extruded feed for firm flesh and low fat accumulation. Harvested on schedule and sorted into uniform weight classes to match buyer requirements.',
    sizeRange: '0.8 kg – 2.5 kg per fish',
    availableSizes: ['500g – 800g (Smoking / Retail Grade)', '900g – 1.3kg (Standard Table Size)', '1.5kg – 2.5kg+ (Hotel & Event Jumbo)'],
    priceDisplay: '₦2,900 / kg (Sample Price — Request Quote)',
    priceType: 'fixed_sample',
    unit: 'kg',
    minimumOrder: '10 kg (Retail) / 100 kg (Wholesale)',
    orderingRequirements:
      'Please book harvest orders at least 24 hours in advance so fish can be properly purged and graded prior to collection or dispatch.',
    availability: 'Available for Order',
    imageUrl: TABLE_SIZE_POND_FISH_IMAGE_PATH,
    featured: true,
    isSampleData: true,
  },
  {
    id: 'prod-fresh-catfish',
    name: 'Freshly Dressed & Chilled Catfish',
    category: 'Fresh Catfish',
    shortDescription:
      'Hygienically degutted, washed, and chilled fresh catfish prepared to your preferred cut size for immediate cooking or cold storage.',
    fullDescription:
      'Processed immediately after harvest in our clean preparation bay. Available whole-degutted or steaked into uniform portions for households, catering services, hotels, and corporate kitchens.',
    sizeRange: '0.8 kg – 2.0 kg pre-dressed weight',
    availableSizes: ['Whole Dressed & Degutted', 'Steak Cut Portions (4–6 cuts per fish)', 'Filleted Catfish Portions'],
    priceDisplay: '₦3,300 / kg (Sample Price — Request Quote)',
    priceType: 'fixed_sample',
    unit: 'kg',
    minimumOrder: '5 kg',
    orderingRequirements:
      'Processed to order on the morning of pickup or local delivery. Cold-chain insulated packaging available for bulk hospitality orders.',
    availability: 'Available for Order',
    imageUrl: UNDERWATER_FISHES_IMAGE_PATH,
    featured: true,
    isSampleData: true,
  },
  {
    id: 'prod-smoked-catfish',
    name: 'Kiln-Dried Premium Smoked Catfish',
    category: 'Smoked Catfish',
    shortDescription:
      'Sand-free, low-moisture smoked catfish cured in modern stainless-steel kilns for extended shelf life and rich natural aroma.',
    fullDescription:
      'Prepared in controlled-temperature smoking kilns to ensure low polycyclic aromatic hydrocarbon (PAH) levels, golden-brown finish, and zero grit. Ideal for domestic retail packs, supermarkets, interstate trade, and export preparation.',
    sizeRange: '150g – 600g dry weight per fish',
    availableSizes: ['Retail Pack (4–5 Folded Fish / 500g)', 'Carton Pack (2.5 kg Net Dry Weight)', 'Wholesale Bulk Carton (10 kg Net Dry Weight)'],
    priceDisplay: '₦14,500 / kg dry weight (Sample Price)',
    priceType: 'fixed_sample',
    unit: 'kg',
    minimumOrder: '1 kg (Retail) / 10 kg (Wholesale)',
    orderingRequirements:
      'Custom moisture levels (soft-smoked vs. export dry) can be specified for bulk orders of 20 kg and above with 48–72 hours notice.',
    availability: 'Available for Order',
    imageUrl: UNDERWATER_FISHES_IMAGE_PATH,
    featured: true,
    isSampleData: true,
  },
  {
    id: 'prod-tilapia',
    name: 'Fresh Whole Nile Tilapia (Oreochromis niloticus)',
    category: 'Tilapia',
    shortDescription:
      'Clean-tasting, silver-scaled Nile tilapia raised in oxygenated ponds with zero muddy off-flavor.',
    fullDescription:
      'Our Nile tilapia stock is cultivated under strict water-exchange and dissolved-oxygen standards to guarantee sweet, firm white meat prized by grills, restaurants, and household consumers.',
    sizeRange: '350g – 800g per fish',
    availableSizes: ['Medium Grade (300g – 450g)', 'Large Grill Grade (500g – 800g)', 'Gutted & Scaled Ready-to-Cook'],
    priceDisplay: '₦3,600 / kg (Sample Price — Request Quote)',
    priceType: 'fixed_sample',
    unit: 'kg',
    minimumOrder: '10 kg',
    orderingRequirements:
      'Available fresh on scheduled harvest days or chilled on ice. Contact us to confirm current pond harvest windows.',
    availability: 'Available for Order',
    imageUrl: TILAPIA_IMAGE_PATH,
    featured: true,
    isSampleData: true,
  },
  {
    id: 'prod-fingerlings',
    name: 'Fast-Growing Catfish Fingerlings (Hatchery Seed)',
    category: 'Fingerlings',
    shortDescription:
      'Vigorous, uniform 4–5 week old catfish fingerlings bred from selected broodstock with high survival rates.',
    fullDescription:
      'Produced in our bio-secure indoor hatchery from carefully selected mature broodstock. Every batch is hand-graded to remove shooters and runts, minimizing cannibalism and ensuring uniform growth in your grow-out ponds.',
    sizeRange: '3g – 5g average weight (4–6 cm)',
    availableSizes: ['Standard Fingerlings (3g – 4g)', 'Post-Fingerlings (5g – 7g)'],
    priceDisplay: 'Request a Quote',
    priceType: 'quote_only',
    unit: '1,000 pieces',
    minimumOrder: '1,000 pieces',
    orderingRequirements:
      'Oxygenated poly-bag packaging provided for safe transport. Book 3–5 days ahead so stock can be conditioned before transit.',
    availability: 'Available for Order',
    imageUrl: FINGERLINGS_IMAGE_PATH,
    featured: true,
    isSampleData: true,
  },
  {
    id: 'prod-juveniles',
    name: 'Hardened Catfish Juveniles (Pond-Ready Stock)',
    category: 'Juvenile Fish',
    shortDescription:
      'Well-sorted 7–9 week old catfish juveniles with strong immunity for rapid grow-out turnover.',
    fullDescription:
      'Ideal for farmers seeking shorter production cycles and minimal early-stage mortality. Our juveniles are already weaned onto 2mm extruded floating pellets and graded for uniform size.',
    sizeRange: '10g – 20g average weight (8–12 cm)',
    availableSizes: ['Standard Juveniles (10g – 15g)', 'Jumbo Juveniles (16g – 25g)'],
    priceDisplay: 'Request a Quote',
    priceType: 'quote_only',
    unit: '1,000 pieces',
    minimumOrder: '500 pieces',
    orderingRequirements:
      'Transported in oxygenated bags or aerated plastic tanks for large farm restocking orders.',
    availability: 'Available for Order',
    imageUrl: FINGERLINGS_IMAGE_PATH,
    featured: false,
    isSampleData: true,
  },
  {
    id: 'prod-fish-feed',
    name: 'Extruded Floating Fish Feed (Starter & Grower)',
    category: 'Fish Feed',
    shortDescription:
      'High-digestibility floating pelleted fish feeds in 1.5mm to 6mm pellet sizes for fingerlings, juveniles, and grow-out stock.',
    fullDescription:
      'We supply quality floating pelleted feeds formulated for optimal feed conversion ratio (FCR), water stability, and balanced crude protein levels across all stages of catfish and tilapia production.',
    sizeRange: '15 kg bag (1.5mm, 2mm, 3mm, 4.5mm, 6mm)',
    availableSizes: ['1.5mm – 2mm Extruded Starter (15kg Bag)', '3mm – 4.5mm Grower Pellet (15kg Bag)', '6mm Finisher Pellet (15kg Bag)'],
    priceDisplay: 'Request a Quote',
    priceType: 'quote_only',
    unit: '15 kg bag',
    minimumOrder: '1 bag (Retail) / 20 bags (Bulk)',
    orderingRequirements:
      'Feed pricing fluctuates with raw material batches; submit an enquiry for current per-bag and per-ton quotations.',
    availability: 'Seasonal / Pre-Order',
    imageUrl: HERO_IMAGE_PATH,
    featured: false,
    isSampleData: true,
  },
  {
    id: 'prod-aquaculture-equipment',
    name: 'Water Testing Kits, Tarpaulin Ponds & Grading Sieves',
    category: 'Other Aquaculture Products',
    shortDescription:
      'Essential farm accessories including mobile tarpaulin tanks, pH/ammonia test kits, grading baskets, and harvesting nets.',
    fullDescription:
      'Equip your fish farm with durable, field-tested aquaculture tools: reinforced galvanized-frame tarpaulin ponds, multi-parameter water test kits, fingerling sorting sieves, and knotless harvest drag nets.',
    sizeRange: 'Custom sizes & standard farm kits',
    availableSizes: ['Mobile Tarpaulin Pond (1,000-fish capacity)', 'Water Quality Test Kit (pH, Ammonia, Nitrite, DO)', 'Fingerling Grading Sieve Set'],
    priceDisplay: 'Request a Quote',
    priceType: 'quote_only',
    unit: 'unit / set',
    minimumOrder: '1 unit',
    orderingRequirements:
      'Specify pond dimensions or equipment specifications in your enquiry for an itemized quotation.',
    availability: 'Bulk Order Only',
    imageUrl: HERO_IMAGE_PATH,
    featured: false,
    isSampleData: true,
  },
];

export const INITIAL_SERVICES: AquacultureService[] = [
  {
    id: 'srv-setup-consultancy',
    codeNumber: '01',
    title: 'Fish Farming Setup & Consultancy',
    shortDescription:
      'End-to-end site feasibility assessment, production planning, financial projections, and farm layout design for new and expanding fish farms.',
    fullDescription:
      'Whether you are launching a backyard tarpaulin system or a multi-hectare commercial aquaculture facility, we evaluate water sources, soil topography, stocking density targets, and capital expenditure to prevent costly setup mistakes.',
    benefits: [
      'Site hydro-geological & water source suitability evaluation',
      'Custom stocking calendar & feed conversion budget modeling',
      'Bio-security workflow and drainage layout blueprints',
    ],
    deliverables: 'On-site/remote assessment report, pond layout plan, and bill of quantities.',
    imageUrl: HERO_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-pond-construction',
    codeNumber: '02',
    title: 'Fish Pond Construction & Setup',
    shortDescription:
      'Engineering and installation of earthen ponds, reinforced concrete tanks, mobile tarpaulin ponds, and water plumbing systems.',
    fullDescription:
      'Proper pond slope, monk drainage, inlet aeration, and leak-free civil works determine long-term farm profitability. Our technical team supervises excavation, block/concrete reinforcement, liner installation, and gravity-flow piping.',
    benefits: [
      'Bottom-drainage plumbing for effortless sediment flushing',
      'Predator-proof perimeter netting and overflow screening',
      'Turnkey plumbing for borehole, overhead tank, and flow-through systems',
    ],
    deliverables: 'Constructed, leak-tested pond infrastructure ready for curing and stocking.',
    imageUrl: HERO_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-farm-management',
    codeNumber: '03',
    title: 'Aquaculture Farm Management',
    shortDescription:
      'Structured operational supervision, staff SOPs, routine auditing, and production cycle management for farm owners and investors.',
    fullDescription:
      'Designed for diaspora investors, busy agricultural entrepreneurs, and institutional farm owners who require transparent record-keeping, feed accountability, mortality tracking, and scheduled harvest reporting.',
    benefits: [
      'Bi-weekly biomass sampling and feed conversion auditing',
      'Strict inventory controls on feed bags and stocking counts',
      'Scheduled harvest marketing and off-taker coordination',
    ],
    deliverables: 'Monthly operational audit reports, FCR logs, and full cycle supervision.',
    imageUrl: CATFISH_FRESH_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-seed-supply',
    codeNumber: '04',
    title: 'Fingerlings & Juvenile Fish Supply',
    shortDescription:
      'Scheduled hatchery supply of uniform, disease-free catfish fingerlings and hardened juveniles for commercial restocking.',
    fullDescription:
      'Reliable seed stock is the foundation of a profitable harvest. We supply hand-sorted fingerlings and juveniles bred from vigorous broodstock, accompanied by acclimatization and stocking support.',
    benefits: [
      'Shooter-graded batches to minimize pond cannibalism',
      'Oxygenated packaging for safe long-distance transit',
      'Post-stocking acclimatization and starter-feed guidance',
    ],
    deliverables: 'Graded live seed stock delivered or prepared for farm-gate pickup.',
    imageUrl: FINGERLINGS_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-training',
    codeNumber: '05',
    title: 'Practical Fish Farming Training',
    shortDescription:
      'Hands-on training programs covering hatchery spawning, pond management, feed formulation, kiln smoking, and agribusiness economics.',
    fullDescription:
      'Learn directly inside an active farm environment rather than purely theoretical classrooms. Available for individual beginners, farm attendants, corporate agricultural schemes, and youth empowerment cohorts.',
    benefits: [
      'Practical broodstock induced spawning and hatchery incubation',
      'Daily feeding charts, grading schedules, and disease prevention',
      'Value-addition training in hygienic kiln smoking and packaging',
    ],
    deliverables: 'Practical farm sessions, reference manual, and post-training mentorship.',
    imageUrl: FINGERLINGS_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-feeding-guidance',
    codeNumber: '06',
    title: 'Fish Feeding & Growth Optimization Guidance',
    shortDescription:
      'Custom feeding regimes, pellet size transitions, and biomass sampling protocols to reduce feed waste and improve margins.',
    fullDescription:
      'Feed accounts for over 65% of fish production cost. We help farmers eliminate overfeeding and underfeeding by establishing weight-indexed daily ration tables and pellet transition schedules.',
    benefits: [
      'Reduction in Feed Conversion Ratio (FCR) and wasted pellets',
      'Stage-appropriate crude protein transition schedules',
      'Faster time-to-market with uniform harvest weights',
    ],
    deliverables: 'Customized pond feeding chart and biomass sampling schedule.',
    imageUrl: CATFISH_FRESH_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-water-quality',
    codeNumber: '07',
    title: 'Water Quality Management Guidance',
    shortDescription:
      'Diagnostic testing and remediation protocols for pH, dissolved oxygen, ammonia, nitrite, and borehole water treatment.',
    fullDescription:
      'Poor water quality is the leading cause of sudden fish mortality and stunted growth. We test your source and pond water, design aeration or filtration upgrades, and establish safe water-exchange schedules.',
    benefits: [
      'On-site testing for pH, dissolved oxygen, ammonia, and iron content',
      'Borehole degassing and pH buffering treatment plans',
      'Emergency mortality intervention and bio-security protocols',
    ],
    deliverables: 'Water quality diagnostic report and corrective action protocol.',
    imageUrl: TILAPIA_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-bulk-supply',
    codeNumber: '08',
    title: 'Bulk Fish Supply (B2B & Hospitality)',
    shortDescription:
      'Contract and recurring bulk supply of live catfish, fresh tilapia, and kiln-smoked fish for hotels, restaurants, retailers, and wholesalers.',
    fullDescription:
      'We partner with hospitality procurement teams, market women associations, cold-room operators, and food processors to provide predictable weekly or monthly tonnage at competitive farm-gate rates.',
    benefits: [
      'Consistent weight grading tailored to menu or retail specifications',
      'Scheduled weekly or bi-weekly supply allocation',
      'Flexible live, dressed-chilled, or kiln-smoked fulfillment',
    ],
    deliverables: 'Recurring or one-off bulk supply quotation and fulfillment schedule.',
    imageUrl: SMOKED_CATFISH_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
  {
    id: 'srv-harvest-arrangements',
    codeNumber: '09',
    title: 'Fish Harvesting & Supply Coordination',
    shortDescription:
      'Organized pond draining, net dragging, live sorting, digital weighing, and off-taker logistics coordination.',
    fullDescription:
      'Whether you are buying an entire pond harvest from us or need experienced harvesting support and off-taker linkage for your farm stock, we manage the entire sorting and weighing process transparently.',
    benefits: [
      'Stress-free seining and live holding tank transfers',
      'Transparent digital scale weighing by size grade',
      'Coordinated loading for live transport tanks and market buyers',
    ],
    deliverables: 'Scheduled pond harvest execution and graded weight manifest.',
    imageUrl: CATFISH_FRESH_IMAGE_PATH,
    active: true,
    isSampleData: true,
  },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Fishes in the Pond & Surface Feeding',
    category: 'Fish Ponds',
    caption: 'Vibrant healthy fish active at the pond water surface during daily feeding sessions at Dara Farm.',
    imageUrl: HERO_IMAGE_PATH,
    isSampleData: false,
  },
  {
    id: 'gal-2',
    title: 'Live African Catfish Harvest Grading',
    category: 'Catfish',
    caption: 'Healthy, active table-size Clarias gariepinus in oxygenated holding basins during harvest sorting (Sample Image).',
    imageUrl: CATFISH_FRESH_IMAGE_PATH,
    isSampleData: true,
  },
  {
    id: 'gal-3',
    title: 'Hygienic Kiln-Dried Smoked Catfish',
    category: 'Harvesting',
    caption: 'Golden-brown smoked catfish cured on food-grade stainless-steel perforated trays (Sample Image).',
    imageUrl: SMOKED_CATFISH_IMAGE_PATH,
    isSampleData: true,
  },
  {
    id: 'gal-4',
    title: 'Fresh Whole Nile Tilapia Stock',
    category: 'Tilapia',
    caption: 'Clean, silver-scaled Nile tilapia harvested from our oxygenated grow-out tanks (Sample Image).',
    imageUrl: TILAPIA_IMAGE_PATH,
    isSampleData: true,
  },
  {
    id: 'gal-5',
    title: 'Indoor Hatchery & Fingerling Nursery',
    category: 'Fingerlings',
    caption: 'Bio-secure fiberglass nursery tanks housing graded catfish fingerlings and juveniles (Sample Image).',
    imageUrl: FINGERLINGS_IMAGE_PATH,
    isSampleData: true,
  },
  {
    id: 'gal-6',
    title: 'Farm Water Treatment & Bio-Filtration',
    category: 'Farm Facilities',
    caption: 'Recirculating and flow-through water oxygenation infrastructure inside our hatchery complex (Sample Image).',
    imageUrl: FINGERLINGS_IMAGE_PATH,
    isSampleData: true,
  },
  {
    id: 'gal-7',
    title: 'Practical Farm Setup & Management Sessions',
    category: 'Training & Consultancy',
    caption: 'On-farm water parameter checks and stock grading demonstrations for visiting farmers (Sample Image).',
    imageUrl: HERO_IMAGE_PATH,
    isSampleData: true,
  },
];

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    quote:
      'Before switching our weekly kitchen procurement, inconsistent fish weights made portion costing difficult. Sourcing graded 1.2kg live catfish on a scheduled weekly pickup has kept our grill menu consistent.',
    authorName: '[SAMPLE BUYER NAME — Hospitality Partner]',
    authorRole: 'Head of Kitchen Procurement',
    organization: '[Sample Restaurant & Grill, Replace with Genuine Review]',
    location: 'Nigeria',
    outcomeMetric: 'Consistent 1.2kg portion grading across weekly bulk orders',
    isSampleData: true,
  },
  {
    id: 'test-2',
    quote:
      'Shooter cannibalism used to cost us nearly 30% of our stocked seed. The hand-sorted juveniles we stocked from the hatchery showed uniform growth and strong appetite from day one.',
    authorName: '[SAMPLE FARMER NAME — Outgrower Client]',
    authorRole: 'Owner & Farm Operator',
    organization: '[Sample Outgrower Fish Farm, Replace with Genuine Review]',
    location: 'Nigeria',
    outcomeMetric: 'Uniform juvenile batch sorting & reduced early-stage mortality',
    isSampleData: true,
  },
  {
    id: 'test-3',
    quote:
      'Our retail customers specifically ask for sand-free smoked catfish. The stainless-steel kiln batches arrive well-dried, neatly packed, and ready for shelf display.',
    authorName: '[SAMPLE RETAILER NAME — Wholesale Distributor]',
    authorRole: 'Managing Partner',
    organization: '[Sample Foodstuff & Coldroom Outlet, Replace with Genuine Review]',
    location: 'Nigeria',
    outcomeMetric: 'Extended shelf stability on kiln-dried wholesale cartons',
    isSampleData: true,
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Ordering & Quotations',
    question: 'How do I place an order or request a price quotation?',
    answer:
      'You can browse our Products page, select any fish category or seed stock, and submit an enquiry with your required quantity and preferred size—or click any WhatsApp button to send a prefilled message directly to our sales desk. Because live fish and feed prices vary by weight grade and season, we confirm exact availability and current farm-gate pricing promptly upon receiving your request.',
  },
  {
    id: 'faq-2',
    category: 'Bulk Orders & Minimum Quantities',
    question: 'Do you supply bulk quantities to restaurants, wholesalers, and fish distributors?',
    answer:
      'Yes. We work with hotels, restaurants, pepper-soup lounges, market wholesalers, smoked-fish exporters, and cold-room operators. You can request one-off bulk harvests or arrange recurring weekly/monthly supply allocations tailored to your preferred fish weight range.',
  },
  {
    id: 'faq-3',
    category: 'Hatchery Seed Stock',
    question: 'How should I prepare my pond before collecting fingerlings or juveniles?',
    answer:
      'We recommend booking your fingerlings or juveniles at least 3–5 days in advance. Prior to collection, ensure your pond is properly cured/limed, filled with clean oxygenated water with stable pH (6.5–8.0), and equipped with predator netting. We package seed stock in oxygenated poly-bags and provide acclimatization instructions on pickup.',
  },
  {
    id: 'faq-4',
    category: 'Collection & Delivery',
    question: 'Can I pick up directly from the farm, or do you offer delivery?',
    answer:
      'Farm-gate pickup is always welcome during our operating hours by prior appointment so your harvest batch can be purged and weighed on time. Local delivery and interstate waybill dispatch (especially for kiln-smoked catfish and oxygenated fingerling bags) can be arranged based on order volume and location—select your preference in the enquiry form.',
  },
  {
    id: 'faq-5',
    category: 'Payment & Confirmation',
    question: 'What payment methods and booking terms do you accept?',
    answer:
      'Payment terms, bank transfer details, and deposit requirements for scheduled harvests or pond construction projects are shared directly on your official quotation invoice once stock availability and delivery logistics are confirmed.',
  },
  {
    id: 'faq-6',
    category: 'Consultancy & Training',
    question: 'Can you help me set up a new fish farm or troubleshoot high mortality on my existing farm?',
    answer:
      'Yes. Visit our Services page and click "Request This Service" under Fish Farming Setup & Consultancy or Water Quality Management Guidance. Provide your farm location and a brief description of your project or water issue, and our technical team will schedule an assessment.',
  },
];

export const INITIAL_SAMPLE_ENQUIRIES: Enquiry[] = [
  {
    id: 'enq-sample-1001',
    referenceNumber: 'ENQ-2026-1001',
    fullName: '[Sample] Chinedu Okafor — Lagoon View Grill',
    phone: '+234 800 000 0001',
    email: 'procurement.sample@example.com',
    customerType: 'Restaurant',
    enquiryType: 'Bulk Purchase',
    itemOfInterest: 'Table-Size Live African Catfish (Clarias gariepinus)',
    quantity: '150 kg weekly',
    preferredSize: '900g – 1.3kg (Standard Table Size)',
    deliveryPreference: 'Local Delivery',
    location: 'Victoria Island, Lagos (Sample)',
    preferredContactMethod: 'WhatsApp',
    message:
      '[SAMPLE DEMONSTRATION ENQUIRY] We are looking for a reliable farm supplier for 150kg of uniform 1kg–1.2kg live catfish every Thursday morning. Please share your bulk contract rate.',
    status: 'New',
    internalNotes: 'Sample demonstration record for testing the Admin Dashboard. Can be deleted anytime.',
    createdAt: '2026-10-08T09:30:00.000Z',
    updatedAt: '2026-10-08T09:30:00.000Z',
    isSampleData: true,
    notificationLog: 'Sample record seeded on initialization',
  },
  {
    id: 'enq-sample-1002',
    referenceNumber: 'ENQ-2026-1002',
    fullName: '[Sample] Amina Bello — AgroVentures Farms',
    phone: '+234 800 000 0002',
    email: 'amina.sample@example.com',
    customerType: 'Fish Farmer',
    enquiryType: 'Product Enquiry',
    itemOfInterest: 'Hardened Catfish Juveniles (Pond-Ready Stock)',
    quantity: '5,000 pieces',
    preferredSize: 'Standard Juveniles (10g – 15g)',
    deliveryPreference: 'Farm Pickup',
    location: 'Ibadan, Oyo State (Sample)',
    preferredContactMethod: 'Phone Call',
    message:
      '[SAMPLE DEMONSTRATION ENQUIRY] I have four newly cured tarpaulin ponds ready for stocking next week Saturday. Please confirm availability and price per piece for 5,000 shooter-graded juveniles.',
    status: 'Contacted',
    internalNotes: 'Sample record: Confirmed hatchery tank 14 batch availability.',
    createdAt: '2026-10-09T14:15:00.000Z',
    updatedAt: '2026-10-09T16:40:00.000Z',
    isSampleData: true,
    notificationLog: 'Sample record seeded on initialization',
  },
  {
    id: 'enq-sample-1003',
    referenceNumber: 'SRV-2026-1003',
    fullName: '[Sample] Engr. Tunde Adeyemi',
    phone: '+234 800 000 0003',
    email: 'tunde.sample@example.com',
    customerType: 'Individual',
    enquiryType: 'Service Request',
    itemOfInterest: 'Fish Farming Setup & Consultancy',
    quantity: '6 Pond Commercial Setup',
    preferredSize: 'Not Applicable',
    deliveryPreference: 'Not Applicable',
    location: 'Ikorodu, Lagos State (Sample)',
    preferredContactMethod: 'Email',
    estimatedBudget: '₦4,500,000 – ₦6,000,000 (Sample)',
    preferredDate: '2026-10-24',
    message:
      '[SAMPLE DEMONSTRATION SERVICE REQUEST] Requesting a site feasibility visit and bill of quantities for setting up 6 reinforced concrete ponds and a borehole water treatment unit on a half-plot parcel.',
    status: 'In Progress',
    internalNotes: 'Sample record: Site visit scheduled with lead aquaculture specialist.',
    createdAt: '2026-10-09T18:05:00.000Z',
    updatedAt: '2026-10-10T08:10:00.000Z',
    isSampleData: true,
    notificationLog: 'Sample record seeded on initialization',
  },
];
