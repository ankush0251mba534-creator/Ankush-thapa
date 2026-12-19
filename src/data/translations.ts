import type { Language } from '../types';

export const COPY = {
  en: {
    brand: 'GreenCarbon Bharat',
    tagline: 'Every Tree Counts. Every Farmer Earns. Every Plantation Matters.',
    nav: {
      howItWorks: 'How It Works',
      calculator: 'Calculator',
      satellite: 'Satellite',
      marketplace: 'Marketplace',
      faq: 'FAQ',
      joinFarmer: 'Join as Farmer',
      openDashboard: 'Open Dashboard',
    },
    hero: {
      eyebrow: 'Indian Smallholder Agroforestry Collective',
      headline: 'Grow Trees. Earn Carbon Credits. Build a Greener Bharat.',
      subheadline:
        'Empowering small and marginal Indian farmers to aggregate bamboo, fruit, and native tree plantations into verifiable carbon removal projects for annual additional income.',
      ctaPrimary: 'Join as a Farmer',
      ctaGoogle: 'Login with Google',
      ctaExplore: 'Explore Our Platform',
      demoExplore: 'Preview Demo Workspace',
      note: 'All public calculator figures and sample plots are illustrative estimates until independently verified.',
    },
    stats: [
      { label: 'Active Demo Farmers', value: '1,284', unit: 'Across 6 states' },
      { label: 'Trees Monitored', value: '7,42,100', unit: 'Bamboo, Mango, Neem & fruit' },
      { label: 'Plantation Area', value: '3,890', unit: 'Acres aggregated' },
      { label: 'Issued & Pipeline', value: '5,810 t', unit: 'Demo CO₂e estimates' },
    ],
    about: {
      title: 'Closing the carbon market gap for small Indian farms',
      body: 'Individual farmers owning 1 to 5 acres face prohibitive audit fees, complex registry documentation, and technical MRV barriers. GreenCarbon Bharat pools neighboring smallholders into one transparent collective—sharing verification costs while delivering annual net carbon payouts directly to participating growers.',
    },
    howItWorks: {
      title: 'How aggregation works',
      steps: [
        {
          num: '01.',
          title: 'Register Farm & Plantation',
          desc: 'Add your village, state, acreage, species, sapling count, and plantation photos in Hindi or English.',
        },
        {
          num: '02.',
          title: 'Field & Satellite Monitoring',
          desc: 'Local field officers record geo-tagged survival checks alongside periodic remote imagery tracking.',
        },
        {
          num: '03.',
          title: 'Collective Verification',
          desc: 'Eligible clusters are aggregated under approved methodologies with additionality, permanence, and leakage reviews.',
        },
        {
          num: '04.',
          title: 'Annual Farmer Payouts',
          desc: 'When credits are verified and sold to institutional buyers, net farmer shares are distributed transparently.',
        },
      ],
    },
    benefits: {
      title: 'Built for farmer resilience and buyer trust',
      items: [
        {
          title: 'Zero upfront audit fee',
          desc: 'Smallholders avoid ₹10–25 lakh standalone registry costs by entering a pooled state-level cluster.',
        },
        {
          title: 'Dual-income tree models',
          desc: 'Bamboo poles, mango, guava, and amla provide regular farm produce alongside long-term carbon potential.',
        },
        {
          title: 'Simple bilingual workflow',
          desc: 'Designed for rural mobile screens with clear Hindi and English interfaces and GreenBot guidance.',
        },
        {
          title: 'Transparent payment ledger',
          desc: 'Every farmer tracks estimated versus verified credit earnings, payout status, and downloadable receipts.',
        },
      ],
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        {
          q: 'Are calculator numbers guaranteed or immediately tradable carbon credits?',
          a: 'No. Every calculator output on this platform is an illustrative estimate. Official carbon credits can only be issued after independent third-party verification confirming additionality, permanence, leakage controls, and ongoing monitoring under an approved standard.',
        },
        {
          q: 'Which trees qualify for smallholder aggregation?',
          a: 'Fast-growing clump bamboo, mango, neem, guava, amla, and approved mixed native agroforestry species planted on eligible agricultural land or bunds.',
        },
        {
          q: 'How do farmers receive annual payments?',
          a: 'Once a cluster completes verification and credit sale, verified payouts are tracked via UPI or bank transfer with downloadable receipts. In this preview environment, all payment transactions are labeled as Demo.',
        },
        {
          q: 'Can I use GreenCarbon Bharat in Hindi?',
          a: 'Yes. Switch seamlessly between English and Hindi anywhere in the landing page, dashboards, and GreenBot assistant.',
        },
        {
          q: 'How is satellite monitoring handled?',
          a: 'Our interactive map uses real satellite basemaps (Esri World Imagery & OpenStreetMap) with plot markers and boundary indicators. Historical NDVI and growth charts are clearly labeled as demonstration curves until live Sentinel-2 or commercial satellite API keys are connected.',
        },
      ],
    },
    contact: {
      title: 'Contact GreenCarbon Bharat',
      subtitle: 'Questions about farmer enrollment, FPO partnerships, or institutional carbon credit procurement.',
      name: 'Full name',
      email: 'Email address',
      phone: 'Mobile number (optional)',
      message: 'Message',
      submit: 'Send Inquiry',
      sent: 'Thank you. Your inquiry has been recorded.',
    },
  },
  hi: {
    brand: 'GreenCarbon Bharat',
    tagline: 'हर पेड़ की कीमत। हर किसान की कमाई। हर पौधारोपण महत्वपूर्ण।',
    nav: {
      howItWorks: 'कैसे काम करता है',
      calculator: 'कैलकुलेटर',
      satellite: 'सैटेलाइट',
      marketplace: 'बाज़ार',
      faq: 'सवाल-जवाब',
      joinFarmer: 'किसान के रूप में जुड़ें',
      openDashboard: 'डैशबोर्ड खोलें',
    },
    hero: {
      eyebrow: 'भारतीय लघु किसान कृषि-वानिकी समूह',
      headline: 'पेड़ लगाएं। कार्बन क्रेडिट कमाएं। हरित भारत बनाएं।',
      subheadline:
        'छोटे और सीमांत भारतीय किसानों को बांस, फल और देसी वृक्षारोपण के माध्यम से सत्यापित कार्बन परियोजनाओं से जोड़कर अतिरिक्त वार्षिक आय दिलाने वाला डिजिटल मंच।',
      ctaPrimary: 'किसान के रूप में जुड़ें',
      ctaGoogle: 'Google से लॉगिन करें',
      ctaExplore: 'प्लेटफ़ॉर्म देखें',
      demoExplore: 'डेमो डैशबोर्ड देखें',
      note: 'सभी कैलकुलेटर परिणाम और नमूना प्लॉट अनुमानित हैं, जब तक स्वतंत्र सत्यापन न हो जाए।',
    },
    stats: [
      { label: 'सक्रिय डेमो किसान', value: '1,284', unit: '6 राज्यों में' },
      { label: 'निगरानी किए गए पेड़', value: '7,42,100', unit: 'बांस, आम, नीम और फलदार' },
      { label: 'पौधारोपण क्षेत्र', value: '3,890', unit: 'एकड़ एकीकृत' },
      { label: 'पाइपलाइन व अनुमानित', value: '5,810 t', unit: 'डेमो CO₂e अनुमान' },
    ],
    about: {
      title: 'छोटे भारतीय किसानों के लिए कार्बन बाज़ार की दूरी खत्म करना',
      body: '1 से 5 एकड़ भूमि वाले किसान अकेले भारी सत्यापन खर्च, जटिल दस्तावेज़ीकरण और तकनीकी बाधाओं के कारण अंतरराष्ट्रीय कार्बन बाज़ार तक नहीं पहुँच पाते। GreenCarbon Bharat आसपास के किसानों को एक पारदर्शी समूह में जोड़कर सत्यापन लागत कम करता है और शुद्ध वार्षिक लाभ सीधे किसानों तक पहुँचाता है।',
    },
    howItWorks: {
      title: 'एकत्रीकरण प्रक्रिया कैसे काम करती है',
      steps: [
        {
          num: '01.',
          title: 'खेत व पौधारोपण पंजीकरण',
          desc: 'हिंदी या अंग्रेज़ी में अपना गाँव, राज्य, क्षेत्रफल, पेड़ की प्रजाति, संख्या और फ़ोटो दर्ज करें।',
        },
        {
          num: '02.',
          title: 'फ़ील्ड व सैटेलाइट निगरानी',
          desc: 'फ़ील्ड अधिकारी जियो-टैग निरीक्षण करते हैं और समय-समय पर सैटेलाइट मानचित्र से विकास जाँचा जाता है।',
        },
        {
          num: '03.',
          title: 'सामूहिक सत्यापन',
          desc: 'स्वीकृत पद्धति के अनुसार अतिरिक्तता (additionality), स्थायित्व और लीकेज की जाँच के साथ समूह का सत्यापन होता है।',
        },
        {
          num: '04.',
          title: 'वार्षिक किसान भुगतान',
          desc: 'क्रेडिट सत्यापित और विक्रय होने के बाद किसान का शुद्ध हिस्सा पारदर्शी रूप से बैंक या UPI खाते में दिया जाता है।',
        },
      ],
    },
    benefits: {
      title: 'किसान सुरक्षा और खरीदार विश्वास के लिए निर्मित',
      items: [
        {
          title: 'शून्य अग्रिम ऑडिट शुल्क',
          desc: 'सामूहिक क्लस्टर से जुड़ने पर किसानों को ₹10–25 लाख का अकेला पंजीकरण खर्च नहीं उठाना पड़ता।',
        },
        {
          title: 'दोहरी आय का मॉडल',
          desc: 'बांस, आम, अमरूद और आंवला से नियमित उपज के साथ दीर्घकालिक कार्बन आय की संभावना।',
        },
        {
          title: 'सरल हिंदी और अंग्रेज़ी अनुभव',
          desc: 'ग्रामीण मोबाइल उपयोग के लिए सरल भाषा और GreenBot AI सहायक की सहायता।',
        },
        {
          title: 'पारदर्शी भुगतान खाता',
          desc: 'अनुमानित बनाम सत्यापित आय, भुगतान स्थिति और रसीदें एक ही स्थान पर देखें।',
        },
      ],
    },
    faq: {
      title: 'अक्सर पूछे जाने वाले सवाल',
      items: [
        {
          q: 'क्या कैलकुलेटर में दिखने वाले क्रेडिट तुरंत बेचे जा सकते हैं?',
          a: 'नहीं। सभी कैलकुलेटर आंकड़े केवल अनुमान हैं। वास्तविक और बिक्री योग्य कार्बन क्रेडिट स्वतंत्र तृतीय-पक्ष सत्यापन और स्वीकृत पद्धति के पूर्ण होने पर ही जारी होते हैं।',
        },
        {
          q: 'कौन से पेड़ इस कार्यक्रम में शामिल हो सकते हैं?',
          a: 'बांस, आम, नीम, अमरूद, आंवला और स्वीकृत मिश्रित देसी कृषि-वानिकी वृक्ष जो पात्र कृषि भूमि या खेत की मेड़ों पर लगाए गए हों।',
        },
        {
          q: 'किसानों को भुगतान कैसे मिलता है?',
          a: 'क्लस्टर सत्यापन और बिक्री के बाद UPI या बैंक खाते में वार्षिक भुगतान किया जाता है। इस डेमो वातावरण में सभी लेनदेन डेमो के रूप में चिह्नित हैं।',
        },
        {
          q: 'क्या मैं पूरा ऐप हिंदी में उपयोग कर सकता हूँ?',
          a: 'हाँ। आप लैंडिंग पेज, डैशबोर्ड और GreenBot सहायक में कभी भी हिंदी और अंग्रेज़ी बदल सकते हैं।',
        },
        {
          q: 'सैटेलाइट निगरानी कैसे होती है?',
          a: 'हमारा नक्शा वास्तविक सैटेलाइट बेसलेयर (Esri World Imagery व OpenStreetMap) दिखाता है। NDVI और ऐतिहासिक ग्राफ़ डेमो डेटा के रूप में चिह्नित हैं जब तक लाइव सैटेलाइट API कुंजी न जोड़ी जाए।',
        },
      ],
    },
    contact: {
      title: 'संपर्क करें',
      subtitle: 'किसान पंजीकरण, FPO साझेदारी या संस्थागत कार्बन क्रेडिट खरीद के लिए हमें लिखें।',
      name: 'पूरा नाम',
      email: 'ईमेल पता',
      phone: 'मोबाइल नंबर (वैकल्पिक)',
      message: 'संदेश',
      submit: 'संदेश भेजें',
      sent: 'धन्यवाद! आपका संदेश दर्ज कर लिया गया है।',
    },
  },
} as const;

export function getCopy(lang: Language) {
  return COPY[lang];
}
