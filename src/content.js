export const products = [{ id: 'rooftop', price: 249 }, { id: 'bulk', price: 239 }];

export const nav = [['hive', 'amrit-hive'], ['scienceNav', 'science'], ['journeyNav', 'journey'], ['founderNav', 'founder']];
export const ingredientIcons = ['peel', 'seed', 'lime', 'lemon', 'microbe', 'leaf'];
export const journeyPhotos = ['soil', 'boiling', 'mixing', 'planting'].map((subject, index) => {
  const stem = `journey-${index + 1}-${subject}`;
  return { image: `${stem}.jpg`, fallback: `${stem}.jpeg` };
});

const copy = {
  pageTitle: ['KisanMitra.store · Amrit-Hive', 'KisanMitra.store · ଅମୃତ-ହାଇଭ୍'],
  description: ['Meet Amrit-Hive, a research-stage seed pod innovation from Odisha for kisans and rooftop gardeners.', 'ଓଡ଼ିଶାର ଗବେଷଣାରୁ ତିଆରି ଅମୃତ-ହାଇଭ୍ ବିହନ ପଡ୍ ବିଷୟରେ ଜାଣନ୍ତୁ। ଏହା ଚାଷୀ ଓ ଛାତ ବଗିଚା କରୁଥିବା ଲୋକଙ୍କ ପାଇଁ।'],
  brand: ['KisanMitra', 'କିଷାନମିତ୍ର'],
  brandSuffix: ['.store', '.store'],
  seedBrand: ['AMRITSEED', 'ଅମୃତସିଡ୍'],
  domain: ['www.kisanmitra.store', 'www.kisanmitra.store'],
  skip: ['Skip to content', 'ସିଧା ମୁଖ୍ୟ ବିଷୟକୁ ଯାଆନ୍ତୁ'],
  researchPhase: ['Research Phase MVP', 'ଗବେଷଣାର ପ୍ରଥମ ନମୁନା'],
  launch: ['Launch in 30 days', '୩୦ ଦିନ ପରେ ଶୁଭାରମ୍ଭ'],
  launchDetail: ['! Join the Waitlist or Pre-Book Early Access.', '। ଅପେକ୍ଷା ତାଲିକାରେ ନାଁ ଦିଅନ୍ତୁ କିମ୍ବା ଆଗୁଆ ବୁକ୍ କରନ୍ତୁ।'],
  timer: ['Time until the planned launch', 'ଶୁଭାରମ୍ଭ ପାଇଁ ବାକି ସମୟ'],
  days: ['days', 'ଦିନ'],
  day: ['day', 'ଦିନ'],
  countdownDone: ['Research countdown complete', 'ଗବେଷଣା ପାଇଁ ଧାର୍ଯ୍ୟ ସମୟ ପୂରା ହେଲା'],
  storeMode: ['Store mode', 'ଷ୍ଟୋର୍ ବିଭାଗ'],
  shop: ['Buy & Explore', 'କିଣନ୍ତୁ ଓ ଜାଣନ୍ତୁ (କୃଷକ / ଗ୍ରାହକ)'],
  shopLabel: ['Buy & Explore (Customer / Kisan)', 'କିଣନ୍ତୁ ଓ ଜାଣନ୍ତୁ (କୃଷକ / ଗ୍ରାହକ)'],
  creators: ['Women Creators', 'ମହିଳା ଉଦ୍ୟୋଗୀ'],
  creatorMode: ['Women Creators', 'ମହିଳା ଉଦ୍ୟୋଗୀ (ଘରୁ ରୋଜଗାର କରନ୍ତୁ)'],
  creatorModeLabel: ['Women Creators (Earn From Home)', 'ମହିଳା ଉଦ୍ୟୋଗୀ (ଘରୁ ରୋଜଗାର କରନ୍ତୁ)'],
  language: ['Site language', 'ୱେବସାଇଟ୍‌ର ଭାଷା'],
  mainNav: ['Main navigation', 'ମୁଖ୍ୟ ମେନୁ'],
  footerNav: ['Footer navigation', 'ତଳ ମେନୁ'],
  hive: ['Amrit-Hive', 'ଅମୃତ-ହାଇଭ୍'],
  boxBrand: ['AMRIT-HIVE', 'ଅମୃତ-ହାଇଭ୍'],
  scienceNav: ['Science', 'ବିଜ୍ଞାନ'],
  journeyNav: ['Her Journey', 'ତାଙ୍କ ଯାତ୍ରା'],
  founderNav: ['Founder', 'ପ୍ରତିଷ୍ଠାତା'],
  join: ['Join Waitlist', 'ଅପେକ୍ଷା ତାଲିକାରେ ନାଁ ଦିଅନ୍ତୁ'],
  researchBadge: ['Bal Vaigyanik 2026–27 · Research MVP', 'ବାଲ ବୈଜ୍ଞାନିକ ୨୦୨୬–୨୭ · ଗବେଷଣାର ପ୍ରଥମ ନମୁନା'],
  hero: [
    ['One Honeycomb Pod.', '14 Days of Water.', 'Zero Plastic.'],
    ['ଗୋଟିଏ ମହୁଫେଣା ପଡ୍ ।', '୧୪ ଦିନର ଆର୍ଦ୍ରତା ।', 'ଶୂନ୍ୟ ପ୍ଲାଷ୍ଟିକ୍ ।'],
  ],
  heroText: [
    'Meet {brand}. 18 biodegradable fruit-peel bio-hydrogel seed pods infused with living Beejamrit microbes. Built for India’s farmers and rooftop gardeners.',
    '{brand} ସହ ପରିଚିତ ହୁଅନ୍ତୁ। ଫଳ ଚୋପାର ଜେଲ୍ ଓ ବୀଜାମୃତର ଜୀବନ୍ତ ଅଣୁଜୀବରୁ ତିଆରି ୧୮ଟି ବିହନ ପଡ୍ ମାଟିରେ ମିଶିଯାଏ। ଭାରତର ଚାଷୀ ଓ ଛାତ ବଗିଚା କରୁଥିବା ଲୋକଙ୍କ ପାଇଁ ଏହା ତିଆରି ହୋଇଛି।',
  ],
  preBook: ['Pre-Book / Buy Upfront (₹249)', 'ଆଗୁଆ ବୁକ୍ କରନ୍ତୁ (₹୨୪୯)'],
  joinResearch: ['Join 30-Day Research Waitlist', '୩୦-ଦିନିଆ ଗବେଷଣା ୱେଟଲିଷ୍ଟରେ ଯୋଗ ଦିଅନ୍ତୁ'],
  waitCount: [
    ['{count} Kisans & gardeners on this device’s waitlist', '{count} Kisan or gardener on this device’s waitlist'],
    ['ଏହି ଡିଭାଇସ୍‌ର ଅପେକ୍ଷା ତାଲିକାରେ {count} ଜଣ ଚାଷୀ କିମ୍ବା ବଗିଚା କରୁଥିବା ଲୋକ', 'ଏହି ଡିଭାଇସ୍‌ର ଅପେକ୍ଷା ତାଲିକାରେ {count} ଜଣ ଚାଷୀ କିମ୍ବା ବଗିଚା କରୁଥିବା ଲୋକ'],
  ],
  podCount: ['18 SEED PODS', '୧୮ଟି ବିହନ ପଡ୍'],
  frontAlt: ['Front of the Amrit-Hive comic box', 'ଅମୃତ-ହାଇଭ୍ ଚିତ୍ରକଥା ବାକ୍ସର ଆଗପଟ'],
  backAlt: ['Back of the Amrit-Hive box showing ingredients and vision', 'ଅମୃତ-ହାଇଭ୍ ବାକ୍ସର ପଛପଟରେ ଉପାଦାନ ଓ ଲକ୍ଷ୍ୟ'],
  flipFront: ['Flip Box: See Front Cover', 'ବାକ୍ସ ଓଲଟାନ୍ତୁ: ଆଗପଟ ଦେଖନ୍ତୁ'],
  flipBack: ['Flip Box: See Ingredients & Vision', 'ବାକ୍ସ ଓଲଟାନ୍ତୁ: ଉପାଦାନ ଓ ଲକ୍ଷ୍ୟ ଦେଖନ୍ତୁ'],
  targets: ['RESEARCH TARGETS', 'ଗବେଷଣାର ଲକ୍ଷ୍ୟ'],
  retention: ['40×–60× Water Retention', '୪୦ରୁ ୬୦ ଗୁଣ ପାଣି ଧରିରଖେ'],
  biodegradable: ['100% Biodegradable in 45 Days', '୪୫ ଦିନରେ ପୂରା ମାଟିରେ ମିଶିଯାଏ'],
  microplastics: ['Zero Microplastics', 'ପ୍ଲାଷ୍ଟିକ୍‌ର ଛୋଟ କଣିକା ନାହିଁ'],
  inside: ['Inside Amrit Sponge', 'ଅମୃତ ସ୍ପଞ୍ଜ ଭିତରେ କ’ଣ ଅଛି'],
  scienceTitle: ['Not Magic. Pure Indigenous Science.', 'ଯାଦୁ ନୁହେଁ, ସମ୍ପୂର୍ଣ୍ଣ ଦେଶୀୟ ବିଜ୍ଞାନ'],
  scienceText: ['Combining ancient Indian Vrikshayurveda (Beejamrit) with 2026 bio-polymer hydrogel research.', 'ପୁରୁଣା ଭାରତୀୟ ବୃକ୍ଷାୟୁର୍ବେଦର ବୀଜାମୃତ ସହ ୨୦୨୬ର ଜୈବ ହାଇଡ୍ରୋଜେଲ୍ ଗବେଷଣାର ମିଶ୍ରଣ।'],
  foundations: ['Research foundations', 'ଗବେଷଣାର ଆଧାର'],
  foundationsText: ['Inspired by 2026 biomass atmospheric-moisture hydrogel research and agricultural research on Beejamrit microbes, including work at ICAR and agricultural universities.', '୨୦୨୬ରେ ବାୟୁରୁ ଆର୍ଦ୍ରତା ଧରିରଖୁଥିବା ଜୈବ ଜେଲ୍‌ର ଗବେଷଣା ଓ ଆଇସିଏଆର୍ ସହ କୃଷି ବିଶ୍ୱବିଦ୍ୟାଳୟରେ ବୀଜାମୃତ ଅଣୁଜୀବ ଉପରେ ହୋଇଥିବା କାମରୁ ପ୍ରେରଣା ମିଳିଛି।'],
  swelling: ['10 g → 400–500 g', '୧୦ ଗ୍ରାମ୍ → ୪୦୦–୫୦୦ ଗ୍ରାମ୍'],
  swellingText: ['Five dry pods weighed 10 g. The student project recorded 400–500 g after swelling.', 'ପାଞ୍ଚଟି ଶୁଖିଲା ପଡ୍‌ର ଓଜନ ୧୦ ଗ୍ରାମ୍ ଥିଲା। ଛାତ୍ରୀଙ୍କ ପରୀକ୍ଷାରେ ପାଣି ଶୋଷି ଫୁଲିବା ପରେ ଓଜନ ୪୦୦ରୁ ୫୦୦ ଗ୍ରାମ୍ ହେଲା।'],
  drought: ['14 days vs. 5 days', '୧୪ ଦିନ ଓ ୫ ଦିନର ତୁଳନା'],
  droughtText: ['In the student drought trial, treated plants lasted 14 days. Untreated plants wilted by day five.', 'ଛାତ୍ରୀଙ୍କ ଶୁଖିଲା ମାଟି ପରୀକ୍ଷାରେ ପଡ୍ ଦିଆ ଗଛ ୧୪ ଦିନ ଟିକିଲା। ପଡ୍ ନ ଦିଆ ଗଛ ପଞ୍ଚମ ଦିନ ସୁଦ୍ଧା ଝାଉଁଳିଗଲା।'],
  researchNote: ['Student project observations and research targets. Full product testing is planned.', 'ଏଗୁଡ଼ିକ ଛାତ୍ରୀଙ୍କ ପ୍ରକଳ୍ପର ଫଳ ଓ ଗବେଷଣା ଲକ୍ଷ୍ୟ। ପୂରା ପରୀକ୍ଷା ଆଗକୁ କରାଯିବ।'],
  journeyTitle: ['From a Village Backyard to a National Innovation', 'ଗାଁ ଅଗଣାରୁ ଜାତୀୟ ସ୍ତରର ଉଦ୍ଭାବନ'],
  journeyText: ['Follow Sonakhi’s experiments from gathering materials to testing the first pods.', 'ସାମଗ୍ରୀ ଯୋଗାଡ଼ଠାରୁ ପ୍ରଥମ ପଡ୍ ପରୀକ୍ଷା ଯାଏଁ ସୋନାକ୍ଷୀଙ୍କ ଯାତ୍ରା ଦେଖନ୍ତୁ।'],
  step: ['Step {count}', 'ପଦକ୍ଷେପ {count}'],
  did: ['What she did', 'ସେ କ’ଣ କଲେ'],
  found: ['What she discovered', 'ସେ କ’ଣ ଜାଣିଲେ'],
  founderAlt: ['Portrait of Sonakhi Malik', 'ସୋନାକ୍ଷୀ ମଲ୍ଲିକଙ୍କ ଫଟୋ'],
  meetFounder: ['Meet the Young Founder', 'ଯୁବ ପ୍ରତିଷ୍ଠାତାଙ୍କୁ ଭେଟନ୍ତୁ'],
  founderTitle: ['Sonakhi Malik', 'ସୋନାକ୍ଷୀ ମଲ୍ଲିକ — ଅଷ୍ଟମ ଶ୍ରେଣୀ, ଓଡ଼ିଶା (ପ୍ରତିଷ୍ଠାତା ଓ ଯୁବ ଉଦ୍ଭାବକ)'],
  founderRole: ['Young Innovator & Founder, Amrit-Seed / KisanMitra.store', 'ଅମୃତସିଡ୍ / KisanMitra.store'],
  founderLocation: ['Class 8 student, Odisha · Bal Vaigyanik Pradarshani 2026–27', 'ଓଡ଼ିଶା · ବାଲ ବୈଜ୍ଞାନିକ ପ୍ରଦର୍ଶନୀ ୨୦୨୬–୨୭'],
  founderStory: ['When a dry spell hit rainfed Odisha, Sonakhi saw farmers lose newly sown moong. At the same time, fruit peels were piling up outside juice stalls. She brought her grandmother’s Beejamrit tradition together with bio-hydrogel chemistry to see if those peels could help seedlings survive.', 'ଓଡ଼ିଶାରେ ବର୍ଷା ଅଭାବରୁ ଚାଷୀଙ୍କ ନୂଆ ବୁଣା ମୁଗ ନଷ୍ଟ ହେଉଥିବା ସୋନାକ୍ଷୀ ଦେଖିଲେ। ସେତେବେଳେ ରସ ଦୋକାନ ବାହାରେ ଫଳ ଚୋପା ଗଦା ହେଉଥିଲା। ସେଇ ଚୋପାରୁ ଗଜାକୁ ବଞ୍ଚାଇହେବ କି ନାହିଁ ଦେଖିବାକୁ ସେ ଜେଜେମା’ଙ୍କ ବୀଜାମୃତ ପଦ୍ଧତିକୁ ଜୈବ ଜେଲ୍ ବିଜ୍ଞାନ ସହ ମିଶାଇଲେ।'],
  founderVision: ['Sonakhi’s vision is to give farmers a homegrown option at a price they can afford, with commercial gels priced at ₹2,000 an acre in the project’s comparison.', 'ଚାଷୀଙ୍କୁ କମ୍ ଦାମରେ ଦେଶୀ ଉପାୟ ଦେବା ସୋନାକ୍ଷୀଙ୍କ ଲକ୍ଷ୍ୟ। ଏହି ପ୍ରକଳ୍ପର ହିସାବରେ ବଜାରର ଜେଲ୍ ପାଇଁ ଏକର ପିଛା ₹୨,୦୦୦ ପଡ଼େ।'],
  creatorEyebrow: ['Women Creators · Earn From Home', 'ମହିଳା ଉଦ୍ୟୋଗୀ · ଘରୁ ରୋଜଗାର'],
  creatorTitle: ['Turn Kitchen Waste Into Income.', 'ଓଡ଼ିଶାର ମହିଳା ଓ ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ (SHG) ପାଇଁ ଘରୁ ରୋଜଗାର'],
  creatorIntro: ['Empowering rural women and self-help groups to make and sell Amrit-Hive from home.', 'ଗାଁର ମହିଳା ଓ ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ ଘରେ ଅମୃତ-ହାଇଭ୍ ତିଆରି କରି ବିକିପାରିବେ।'],
  creatorForm: ['Become a Home Creator', 'ଘରେ ପଡ୍ ତିଆରି କରିବାକୁ ନାଁ ଦିଅନ୍ତୁ'],
  creatorFormText: ['Register your interest in the starter guide.', 'ଶିଖିବା ପାଇଁ ଆରମ୍ଭର ଗାଇଡ୍ ଚାହୁଁଥିଲେ ନାଁ ଦିଅନ୍ତୁ।'],
  yourName: ['Your name', 'ଆପଣଙ୍କ ନାଁ'],
  fullName: ['Full name', 'ପୂରା ନାଁ'],
  district: ['Village or district', 'ଗାଁ କିମ୍ବା ଜିଲ୍ଲା'],
  city: ['Village or city', 'ଗାଁ କିମ୍ବା ସହର'],
  phone: ['Phone', 'ଫୋନ୍ ନମ୍ବର'],
  optional: ['(optional)', '(ଇଚ୍ଛା ହେଲେ)'],
  group: ['Self-help group name', 'ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀର ନାଁ'],
  register: ['Register Interest', 'ଆଗ୍ରହ ଜଣାନ୍ତୁ'],
  creatorCount: [
    ['{count} signups saved on this device', '{count} signup saved on this device'],
    ['ଏହି ଡିଭାଇସ୍‌ରେ {count} ଜଣଙ୍କ ନାଁ ସେଭ୍ ହୋଇଛି', 'ଏହି ଡିଭାଇସ୍‌ରେ {count} ଜଣଙ୍କ ନାଁ ସେଭ୍ ହୋଇଛି'],
  ],
  tagline: ['Ancient Indian Wisdom. Modern Moisture Science.', 'ପ୍ରାଚୀନ ଭାରତୀୟ କୃଷି ଜ୍ଞାନ । ଆଧୁନିକ ଜଳ-ସଂରକ୍ଷଣ ବିଜ୍ଞାନ ।'],
  footerLaunch: ['Research Phase MVP · Launching Full Store in 30 Days', 'ଗବେଷଣାର ପ୍ରଥମ ନମୁନା · ୩୦ ଦିନ ପରେ ପୂରା ଷ୍ଟୋର୍ ଖୋଲିବ'],
  footerBadge: ['Innovated in Odisha for a Sustainable & Viksit Bharat.', 'ପରିବେଶକୁ ବଞ୍ଚାଇ ବିକଶିତ ଭାରତ ଗଢ଼ିବା ପାଇଁ ଓଡ଼ିଶାର ଉଦ୍ଭାବନ।'],
  close: ['Close dialog', 'ଏହି ୱିଣ୍ଡୋ ବନ୍ଦ କରନ୍ତୁ'],
  waitTitle: ['Join the 30-day research waitlist', '୩୦-ଦିନିଆ ଗବେଷଣା ୱେଟଲିଷ୍ଟରେ ଯୋଗ ଦିଅନ୍ତୁ'],
  waitText: ['Sign up for the research waitlist on this device.', 'ଏହି ଡିଭାଇସ୍‌ର ଗବେଷଣା ଅପେକ୍ଷା ତାଲିକାରେ ନାଁ ଦିଅନ୍ତୁ।'],
  orderTitle: ['Reserve early access', 'ଆଗୁଆ ବୁକିଂ କରନ୍ତୁ'],
  orderText: ['Reserve on this device and choose pay on delivery after the planned research launch.', 'ଏହି ଡିଭାଇସ୍‌ରେ ଆଗୁଆ ବୁକ୍ କରନ୍ତୁ। ଗବେଷଣା ପରେ ଯୋଜନା ଅନୁସାରେ ଷ୍ଟୋର୍ ଖୋଲିଲେ, ଜିନିଷ ପାଇବା ବେଳେ ଟଙ୍କା ଦେବେ।'],
  pack: ['Choose your pack', 'ଆପଣଙ୍କ ପ୍ୟାକ୍ ବାଛନ୍ତୁ'],
  productNames: [
    { rooftop: ['Urban Rooftop Box', '18 pods'], bulk: ['Kisan Bulk Pellet Pack', '1 acre moong'] },
    { rooftop: ['ଛାତ ବଗିଚା ବାକ୍ସ', '୧୮ଟି ପଡ୍'], bulk: ['ଚାଷୀଙ୍କ ବଡ଼ ପେଲେଟ୍ ପ୍ୟାକ୍', '୧ ଏକର ମୁଗ ଚାଷ'] },
  ],
  quantity: ['Quantity', 'ସଂଖ୍ୟା'],
  pay: ['Pay on delivery', 'ଜିନିଷ ପାଇଲେ ଟଙ୍କା ଦିଅନ୍ତୁ'],
  reserve: ['Reserve Pre-Order', 'ଆଗୁଆ ବୁକିଂ ପକ୍କା କରନ୍ତୁ'],
  requiredError: ['Please fill in the required fields.', 'ଦୟାକରି ଦରକାରୀ ଘରଗୁଡ଼ିକ ପୂରଣ କରନ୍ତୁ।'],
  invalidError: ['Please check the required fields and the values you entered.', 'ଦୟାକରି ଦରକାରୀ ଘରଗୁଡ଼ିକ ପୂରଣ କରନ୍ତୁ ଓ ଦେଇଥିବା ତଥ୍ୟ ଯାଞ୍ଚ କରନ୍ତୁ।'],
  storageError: ['This browser could not save your details. Check whether browser storage is available and try again.', 'ଏହି ବ୍ରାଉଜର୍‌ରେ ଆପଣଙ୍କ ତଥ୍ୟ ସେଭ୍ ହେଲା ନାହିଁ। ବ୍ରାଉଜର୍‌ରେ ତଥ୍ୟ ସେଭ୍ କରିହେଉଛି କି ଦେଖି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।'],
  confirmation: [
    { waitlist: 'You’re on the waitlist!', orders: 'Pre-Order Reserved!', creators: 'Welcome to the KisanMitra Creator Family!' },
    { waitlist: 'ତାଲିକାରେ ଆପଣଙ୍କ ନାଁ ରହିଲା!', orders: 'ଆଗୁଆ ବୁକିଂ ହୋଇଗଲା!', creators: 'କିଷାନମିତ୍ର ଉଦ୍ୟୋଗୀ ପରିବାରକୁ ସ୍ୱାଗତ!' },
  ],
  waitConfirm: ['Welcome, {name}! You’re one of {count} on this device’s research waitlist.', 'ସ୍ୱାଗତ, {name}! ଏହି ଡିଭାଇସ୍‌ର ଗବେଷଣା ଅପେକ୍ଷା ତାଲିକାରେ ଆପଣଙ୍କୁ ମିଶାଇ {count} ଜଣ ଅଛନ୍ତି।'],
  creatorConfirm: ['Thanks, {name}! Your interest in a free starter guide is saved on this device. The team plans to share guides when the creator program opens.', 'ଧନ୍ୟବାଦ, {name}! ମାଗଣା ଗାଇଡ୍ ପାଇଁ ଆପଣଙ୍କ ଆଗ୍ରହ ଏହି ଡିଭାଇସ୍‌ରେ ସେଭ୍ ହୋଇଛି। ଉଦ୍ୟୋଗୀ କାର୍ଯ୍ୟକ୍ରମ ଆରମ୍ଭ ହେଲେ ଗାଇଡ୍ ଦେବାକୁ ଯୋଜନା ଅଛି।'],
  orderConfirm: ['Pay on delivery after the planned 30-day research launch. Your reservation is saved on this device.', '୩୦ ଦିନର ଗବେଷଣା ପରେ ଯୋଜନା ଅନୁସାରେ ଷ୍ଟୋର୍ ଖୋଲିଲେ, ଜିନିଷ ପାଇବା ବେଳେ ଟଙ୍କା ଦେବେ। ବୁକିଂ ଏହି ଡିଭାଇସ୍‌ରେ ସେଭ୍ ହୋଇଛି।'],
  token: ['RESERVATION TOKEN', 'ବୁକିଂ ଟୋକନ୍'],
  due: ['{total} due on delivery', 'ଜିନିଷ ପାଇଲେ {total} ଦେବେ'],
  orderCount: [
    ['{count} reservations saved on this device', '{count} reservation saved on this device'],
    ['ଏହି ଡିଭାଇସ୍‌ରେ {count}ଟି ବୁକିଂ ସେଭ୍ ହୋଇଛି', 'ଏହି ଡିଭାଇସ୍‌ରେ {count}ଟି ବୁକିଂ ସେଭ୍ ହୋଇଛି'],
  ],
  done: ['Done', 'ହୋଇଗଲା'],
  imageUnavailable: ['Photo unavailable', 'ଫଟୋ ମିଳିଲା ନାହିଁ'],
  ingredients: [
    [
      ['Banana & Citrus Peels', 'Pectin & potassium (K₂O)', 'Peel-derived pectin forms the bio-sponge framework. The peels also contribute potassium, a plant nutrient.'],
      ['Tamarind Seed Powder', 'Xyloglucan polymer', 'The natural gum attracts water. The prototype targets absorption of 40–60 times its dry weight, including moisture it may collect from dew.'],
      ['Slaked Lime (Chuna)', 'Calcium ions (Ca²⁺)', 'Calcium ions connect pectin chains into a sponge. The team is exploring how the formulation interacts with acidic soils.'],
      ['Lemon Juice', 'Citric acid', 'The juice helps extract pectin from waste peels so it can form the gel.'],
      ['Beejamrit', 'Azotobacter, Rhizobium & IAA auxins', 'The team is exploring how the moist gel supports beneficial microbes and the natural compounds associated with root growth.'],
      ['Turmeric & Neem', 'Curcumin & azadirachtin', 'Turmeric and neem give the pods their yellow and green colors. The team is exploring their antifungal and pest-deterrent potential.'],
    ],
    [
      ['ପାଚିଲା କଦଳୀ ଚୋପା ଓ କମଳା / ମୌସୁମୀ ଚୋପା', 'ପେକ୍ଟିନ୍ ଓ ପୋଟାସିୟମ୍ (K₂O)', 'ଫଳ ଚୋପାର ପେକ୍ଟିନ୍‌ରୁ ଜୈବ ସ୍ପଞ୍ଜ ତିଆରି ହୁଏ। ଚୋପାରେ ଗଛ ପାଇଁ ଦରକାରୀ ପୋଟାସିୟମ୍ ମଧ୍ୟ ରହିଛି।'],
      ['ତେନ୍ତୁଳି ମଞ୍ଜି ଗୁଣ୍ଡ', 'ଜାଇଲୋଗ୍ଲୁକାନ୍ ପଲିମର୍', 'ମଞ୍ଜିର ପ୍ରାକୃତିକ ଅଠା ପାଣି ଟାଣେ। ଶୁଖିଲା ଓଜନର ୪୦ରୁ ୬୦ ଗୁଣ ପାଣି ଧରିରଖିବା ଏହି ନମୁନାର ଲକ୍ଷ୍ୟ। ଏଥିପାଇଁ କାକରରୁ ମଧ୍ୟ ଆର୍ଦ୍ରତା ମିଳିପାରେ।'],
      ['ଖାଇବା ଚୂନ / ସ୍ୱଚ୍ଛ ଚୂନ ପାଣି', 'କ୍ୟାଲସିୟମ୍ ଆୟନ୍ (Ca²⁺)', 'କ୍ୟାଲସିୟମ୍ ପେକ୍ଟିନ୍‌କୁ ଯୋଡ଼ି ସ୍ପଞ୍ଜ ଭଳି କରେ। ଅମ୍ଳିଆ ମାଟିରେ ଏହି ମିଶ୍ରଣ କିପରି କାମ କରେ ସେଥିରେ ଗବେଷଣା ଚାଲିଛି।'],
      ['ଲେମ୍ବୁ ରସ', 'ସାଇଟ୍ରିକ୍ ଏସିଡ୍', 'ଲେମ୍ବୁ ରସ ଫିଙ୍ଗା ଚୋପାରୁ ପେକ୍ଟିନ୍ ବାହାର କରିବାରେ ସାହାଯ୍ୟ କରେ। ସେଥିରୁ ଜେଲ୍ ତିଆରି ହୁଏ।'],
      ['ବୀଜାମୃତ', 'ଆଜୋଟୋବ୍ୟାକ୍ଟର୍, ରାଇଜୋବିୟମ୍ ଓ ଆଇଏଏ ଅକ୍ସିନ୍', 'ଓଦା ଜେଲ୍ ଉପକାରୀ ଅଣୁଜୀବ ଓ ଚେର ବଢ଼ିବାରେ କାମରେ ଆସୁଥିବା ପ୍ରାକୃତିକ ଉପାଦାନକୁ କିପରି ସାହାଯ୍ୟ କରେ, ତାହା ଦଳ ଦେଖୁଛି।'],
      ['ହଳଦୀ ଗୁଣ୍ଡ ଓ ନିମ୍ବ ପତ୍ର ରସ / ଗୁଣ୍ଡ', 'କର୍କ୍ୟୁମିନ୍ ଓ ଆଜାଡିରାକ୍ଟିନ୍', 'ହଳଦୀ ଓ ନିମ୍ବ ପଡ୍‌କୁ ହଳଦିଆ ଓ ସବୁଜ ରଙ୍ଗ ଦିଏ। ଏଗୁଡ଼ିକ ଫିମ୍ପି ଓ ପୋକକୁ ଦୂରେଇ ପାରିବ କି ନାହିଁ, ଦଳ ପରୀକ୍ଷା କରୁଛି।'],
    ],
  ],
  journey: [
    [
      ['Gathering Living Soil & Waste', 'Sonakhi collected soil near banyan roots and discarded fruit peels from local juice shops.', 'The experiment could start with local materials, including peels that were going to waste.'],
      ['Extracting Natural Bio-Polymers', 'She heated banana and citrus peels with lemon juice on a clay stove to extract a pectin-rich gel.', 'The discarded peels supplied the material for the first bio-gel prototype.'],
      ['Bio-Activating Below 40°C', 'She cooled the gel before mixing in chuna and fresh Beejamrit.', 'Cooling gave her a way to add the live inoculant after heating the peel mixture.'],
      ['The 14-Day Drought Trial', 'She tested moong and saplings in dry soil and added no extra water after day one.', 'In the student trial, treated plants lasted 14 days while untreated plants wilted by day five.'],
    ],
    [
      ['ମାଟି ଓ ଫିଙ୍ଗା ଚୋପା ଯୋଗାଡ଼', 'ସୋନାକ୍ଷୀ ବରଗଛ ମୂଳରୁ ମାଟି ଓ ପାଖ ରସ ଦୋକାନରୁ ଫିଙ୍ଗା ଫଳ ଚୋପା ଆଣିଲେ।', 'ଫିଙ୍ଗା ଚୋପା ସହ ପାଖରେ ମିଳୁଥିବା ସାମଗ୍ରୀରୁ ହିଁ ପରୀକ୍ଷା ଆରମ୍ଭ କରିହେଲା।'],
      ['ଚୋପାରୁ ପ୍ରାକୃତିକ ଜେଲ୍ ବାହାର କରିବା', 'ସେ ମାଟି ଚୁଲିରେ କଦଳୀ ଓ କମଳା ଚୋପା ସହ ଲେମ୍ବୁ ରସ ଗରମ କଲେ। ସେଥିରୁ ପେକ୍ଟିନ୍ ଥିବା ଜେଲ୍ ବାହାରିଲା।', 'ଫିଙ୍ଗା ଚୋପାରୁ ପ୍ରଥମ ଜୈବ ଜେଲ୍ ନମୁନା ପାଇଁ ସାମଗ୍ରୀ ମିଳିଲା।'],
      ['୪୦°C ତଳେ ବୀଜାମୃତ ମିଶାଇବା', 'ସେ ଜେଲ୍ ଥଣ୍ଡା କରି ଚୂନ ଓ ତାଜା ବୀଜାମୃତ ମିଶାଇଲେ।', 'ଚୋପା ମିଶ୍ରଣ ଗରମ କରିବା ପରେ ଥଣ୍ଡା କଲେ ଜୀବନ୍ତ ଅଣୁଜୀବ ମିଶାଇହେଲା।'],
      ['ଶୁଖିଲା ମାଟିରେ ୧୪ ଦିନର ପରୀକ୍ଷା', 'ସେ ଶୁଖିଲା ମାଟିରେ ମୁଗ ଓ ଚାରା ପରୀକ୍ଷା କଲେ। ପ୍ରଥମ ଦିନ ପରେ ଆଉ ପାଣି ଦେଲେ ନାହିଁ।', 'ଏହି ପରୀକ୍ଷାରେ ପଡ୍ ଦିଆ ଗଛ ୧୪ ଦିନ ଟିକିଲା। ପଡ୍ ନ ଦିଆ ଗଛ ପଞ୍ଚମ ଦିନ ସୁଦ୍ଧା ଝାଉଁଳିଗଲା।'],
    ],
  ],
  creatorSteps: [
    [
      ['Free Training & Expertise', 'Learn with step-by-step guides in Odia and Hindi, honeycomb molds, and quality checklists.'],
      ['Make From Home', 'Collect local fruit peels and craft the pods at home or with your self-help group. The project estimates ₹25 to make one 18-pod box.'],
      ['Sell Through KisanMitra.store', 'The planned marketplace connects home creators with rooftop gardeners across India and farmers nearby.'],
    ],
    [
      ['ମାଗଣାରେ କାମ ଶିଖନ୍ତୁ', 'ଓଡ଼ିଆ ଓ ହିନ୍ଦୀରେ ପଦକ୍ଷେପ ଅନୁସାରେ ଶିଖନ୍ତୁ। ମହୁଫେଣା ଛାଞ୍ଚ ଓ ତିଆରି ଜିନିଷ ଯାଞ୍ଚ କରିବାର ତାଲିକା ମିଳିବ।'],
      ['ଘରେ ତିଆରି କରନ୍ତୁ', 'ପାଖରୁ ଫଳ ଚୋପା ଆଣି ଘରେ କିମ୍ବା ନିଜ ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ ସହ ପଡ୍ ତିଆରି କରନ୍ତୁ। ପ୍ରକଳ୍ପ ହିସାବରେ ୧୮ଟି ପଡ୍‌ର ଗୋଟିଏ ବାକ୍ସ ପାଇଁ ₹୨୫ ଖର୍ଚ୍ଚ ହେବ।'],
      ['KisanMitra.store ଜରିଆରେ ବିକନ୍ତୁ', 'ଏହି ବଜାର ଖୋଲିଲେ ଘରେ ପଡ୍ ତିଆରି କରୁଥିବା ମହିଳାମାନେ ପାଖ ଚାଷୀ ଓ ସାରା ଭାରତର ଛାତ ବଗିଚା କରୁଥିବା ଲୋକଙ୍କ ପାଖରେ ପହଞ୍ଚିପାରିବେ।'],
    ],
  ],
  fieldTitle: ['Kisan Field Material & Ratio Calculator', 'କୃଷକ କ୍ଷେତ ସାମଗ୍ରୀ ଓ ଅନୁପାତ କ୍ୟାଲକୁଲେଟର'],
  fieldRatioTitle: ['Standard Mixing Ratio', 'ମିଶ୍ରଣର ମାନକ ଅନୁପାତ'],
  fieldRatio: [
    'Golden Field Ratio: 2 parts Banana Peel : 1 part Citrus Peel | 400g Tamarind Powder + 150g Chuna + 3L Beejamrit + 100g Turmeric + 250g Neem per 10 kg Peels (Coats 10 kg Seeds at 5:1 Seed-to-Dry-Gel Ratio)',
    'ସଠିକ୍ ମିଶ୍ରଣ ଅନୁପାତ: ୨ ଭାଗ କଦଳୀ ଚୋପା : ୧ ଭାଗ କମଳା ଚୋପା | ପ୍ରତି ୧୦ କେ.ଜି. ଚୋପାରେ ୪୦୦ ଗ୍ରାମ୍ ତେନ୍ତୁଳି ଗୁଣ୍ଡ + ୧୫୦ ଗ୍ରାମ୍ ଚୂନ + ୩ ଲିଟର ବୀଜାମୃତ + ୧୦୦ ଗ୍ରାମ୍ ହଳଦୀ + ୨୫୦ ଗ୍ରାମ୍ ନିମ୍ବ (୧୦ କେ.ଜି. ମଞ୍ଜି ପାଇଁ ୫:୧ ଅନୁପାତ)',
  ],
  fieldRatioNote: ['The field estimates use 6.5 kg banana peels and 3.5 kg citrus peels per acre as a practical approximation of the 2:1 ratio.', '୨:୧ ଅନୁପାତର ପାଖାପାଖି ହିସାବ ଭାବେ ଏକର ପିଛା ୬.୫ କେ.ଜି. କଦଳୀ ଚୋପା ଓ ୩.୫ କେ.ଜି. କମଳା ଚୋପା ଧରାଯାଇଛି।'],
  fieldInput: ['Land area in acres', 'ଜମିର ଆୟତନ (ଏକରରେ)'],
  boxTitle: ['Amrit-Hive 18-Pod Box Material & Profit Calculator', 'ଅମୃତ-ହାଇଭ୍ (୧୮-ପଡ୍ ବକ୍ସ) ସାମଗ୍ରୀ ଓ ଲାଭ କ୍ୟାଲକୁଲେଟର'],
  boxRatioTitle: ['Box Mixing Ratio', 'ବାକ୍ସ ପାଇଁ ମିଶ୍ରଣ ଅନୁପାତ'],
  boxRatio: [
    '1 Box = 18 Honeycomb Pods (6 Turmeric Yellow + 6 Neem Green + 6 Terracotta Orange) | Ratio: 2:1 Banana-to-Citrus Peels + 10% Tamarind Powder + 50 mL Beejamrit + 30 mL Clear Limewater',
    '୧ ବକ୍ସ = ୧୮ଟି ମହୁଫେଣା ପଡ୍ (୬ ହଳଦୀ + ୬ ନିମ୍ବ + ୬ ଗେରୁଆ) | ଅନୁପାତ: ୨:୧ କଦଳୀ-କମଳା ଚୋପା + ୧୦% ତେନ୍ତୁଳି ଗୁଣ୍ଡ + ୫୦ ମି.ଲି. ବୀଜାମୃତ + ୩୦ ମି.ଲି. ସ୍ୱଚ୍ଛ ଚୂନ ପାଣି',
  ],
  boxInput: ['Number of 18-pod boxes', '୧୮-ପଡ୍ ବାକ୍ସ ସଂଖ୍ୟା'],
  slider: ['{label} slider', '{label} ବାଛିବା ସ୍ଲାଇଡର୍'],
  acre: ['Acre', 'ଏକର'],
  acres: ['Acres', 'ଏକର'],
  box: ['Box', 'ବକ୍ସ'],
  boxes: ['Boxes', 'ବକ୍ସ'],
  units: [
    { g: 'g', kg: 'kg', ml: 'mL', l: 'L', sheet: 'sheet', sheets: 'sheets', seeds: 'seeds' },
    { g: 'ଗ୍ରାମ୍', kg: 'କେ.ଜି.', ml: 'ମି.ଲି.', l: 'ଲିଟର', sheet: 'ଟି ଫର୍ଦ୍ଦ', sheets: 'ଟି ଫର୍ଦ୍ଦ', seeds: 'ଟି ବିହନ' },
  ],
  cropSeeds: ['Crop Seeds', 'ମୁଗ ବିହନ'],
  banana: ['Ripe Banana Peels', 'ପାଚିଲା କଦଳୀ ଚୋପା'],
  citrus: ['Orange / Citrus Peels', 'କମଳା / ମୌସୁମୀ ଚୋପା'],
  tamarind: ['Tamarind Seed Powder', 'ତେନ୍ତୁଳି ମଞ୍ଜି ଗୁଣ୍ଡ'],
  lemonAcid: ['Lemons / Citric Acid', 'ଲେମ୍ବୁ ରସ (ସାଇଟ୍ରିକ୍ ଏସିଡ୍)'],
  lemon: ['Lemon Juice', 'ଲେମ୍ବୁ ରସ'],
  chuna: ['Slaked Lime (Chuna)', 'ଖାଇବା ଚୂନ'],
  limewater: ['Slaked Lime / Clear Limewater', 'ଖାଇବା ଚୂନ / ସ୍ୱଚ୍ଛ ଚୂନ ପାଣି'],
  freshBeejamrit: ['Fresh Beejamrit', 'ଘନ ବୀଜାମୃତ'],
  strainedBeejamrit: ['Strained Beejamrit', 'ଛଣା ବୀଜାମୃତ'],
  turmeric: ['Turmeric Powder', 'ହଳଦୀ ଗୁଣ୍ଡ'],
  neem: ['Neem Leaf Powder / Juice', 'ନିମ୍ବ ପତ୍ର ରସ / ଗୁଣ୍ଡ'],
  neemJuice: ['Neem Leaf Juice', 'ନିମ୍ବ ପତ୍ର ରସ'],
  gerua: ['Gerua Clay', 'ଗେରୁଆ ମାଟି'],
  cardboard: ['Recycled Cardboard', 'ପୁରୁଣା କାର୍ଡବୋର୍ଡ'],
  seeds: ['Seeds', 'ବିହନ'],
  inWater: ['in {volume} water', '{volume} ପାଣିରେ'],
  orJuice: ['or {volume} juice', 'କିମ୍ବା {volume} ରସ'],
  below40: ['Mix below 40°C', '୪୦°C ତଳେ ମିଶାନ୍ତୁ'],
  peelAmount: ['About {min}–{max} peels', 'ପ୍ରାୟ {min}–{max}ଟି ଚୋପା'],
  lemonAmount: ['About {count} lemons', 'ପ୍ରାୟ {count}ଟି ଲେମ୍ବୁ'],
  yellowPods: ['For {count} yellow pods', '{count}ଟି ହଳଦିଆ ପଡ୍ ପାଇଁ'],
  greenPods: ['For {count} green pods', '{count}ଟି ସବୁଜ ପଡ୍ ପାଇଁ'],
  orangePods: ['For {count} orange pods', '{count}ଟି ଗେରୁଆ ପଡ୍ ପାଇଁ'],
  cells: ['{count} cells', '{count}ଟି ଘର'],
  seedsPerPod: ['{count} per pod', 'ପଡ୍ ପିଛା {count}ଟି'],
  fieldCost: ['Total Amrit-Sponge Cost', 'ଅମୃତ ସ୍ପଞ୍ଜର ମୋଟ ଖର୍ଚ୍ଚ'],
  gelCost: ['Commercial Synthetic Gel Cost', 'ବଜାରର କୃତ୍ରିମ ଜେଲ୍ ଖର୍ଚ୍ଚ'],
  savings: ['Farmer’s Total Savings', 'ଚାଷୀଙ୍କ ମୋଟ ସଞ୍ଚୟ'],
  waste: ['Fruit Waste Recycled', 'କାମରେ ଲାଗିଥିବା ଫଳ ଚୋପା'],
  makingCost: ['Estimated Making Cost', 'ତିଆରି ପାଇଁ ଆନୁମାନିକ ଖର୍ଚ୍ଚ'],
  retail: ['Retail Box Value (₹249 per box)', 'ବିକ୍ରି ମୂଲ୍ୟ (ବାକ୍ସ ପିଛା ₹୨୪୯)'],
  earnings: ['Estimated Net Earnings for Women Creators', 'ମହିଳା ଉଦ୍ୟୋଗୀଙ୍କ ଆନୁମାନିକ ନିଟ୍ ରୋଜଗାର'],
  earningsNote: ['₹160 per box after packaging and logistics', 'ପ୍ୟାକିଂ ଓ ପରିବହନ ଖର୍ଚ୍ଚ ପରେ ବାକ୍ସ ପିଛା ₹୧୬୦'],
};

export const translations = Object.fromEntries(['en', 'or'].map((language, index) => [
  language,
  Object.fromEntries(Object.entries(copy).map(([key, values]) => [key, values[index]])),
]));

export const languageKey = 'kisanmitra-language';
export const languages = { en: 'English', or: 'ଓଡ଼ିଆ' };

export function interpolate(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

export function formatters(language) {
  const locale = 'en-IN';
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const padded = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  // Some browsers omit the Odia locale. Translate the digits after Indian grouping.
  const localize = formatter => value => {
    const formatted = formatter.format(value);
    return language === 'or' ? formatted.replace(/[0-9]/g, digit => '୦୧୨୩୪୫୬୭୮୯'[digit]) : formatted;
  };
  return { number: localize(number), money: localize(money), padded: localize(padded) };
}
