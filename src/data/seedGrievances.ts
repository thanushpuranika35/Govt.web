import type { Grievance } from "../types/grievance";

const hoursFromNow = (hours: number): string =>
  new Date(Date.now() + hours * 3600 * 1000).toISOString();

const createSampleEvidenceDataUrl = (
  title: string,
  subtitle: string,
  bg: string,
): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <rect width="800" height="500" fill="${bg}"/>
      <rect x="32" y="32" width="736" height="436" rx="22" fill="rgba(15,23,42,0.58)" stroke="rgba(255,255,255,0.28)" stroke-width="2"/>
      <text x="64" y="230" fill="#ffffff" font-family="Arial,sans-serif" font-size="34" font-weight="700">${title}</text>
      <text x="64" y="275" fill="#cbd5e1" font-family="Arial,sans-serif" font-size="22">${subtitle}</text>
      <text x="64" y="410" fill="#94a3b8" font-family="monospace" font-size="16">AnushPath • Citizen Photo Evidence</text>
    </svg>`,
  )}`;

export const SEED_GRIEVANCES: Grievance[] = [
  {
    id: "seed-101",
    ticket_id: "KA-2026-101",
    citizen_name: "Prakash Alva",
    citizen_email: "prakash.alva@example.com",
    phone_number: "+91 9845011223",
    district: "Dakshina Kannada",
    taluk: "Mangaluru",
    area_type: "Urban",
    locality: "Hampankatta",
    duration: "1 day",
    complaint_title: "Electricity",
    description:
      "Overhead electric transformer near Hampankatta Clock Tower signal is emitting heavy sparks and burning smell since morning, posing a fire hazard.",
    original_language: "en",
    english_summary:
      "Sparking overhead transformer emitting burning odor near Hampankatta Clock Tower junction.",
    routed_department: "MESCOM Urban Electricity",
    recipient_emails: [
      "aee-mescom-dakshinakannada@mescom.karnataka.gov.in",
      "grievance@mescom.karnataka.gov.in",
    ],
    urgency: "High",
    urgency_reason:
      "Active electrical arcing in Urban Hampankatta (Mangaluru) poses an immediate fire and public safety risk.",
    status: "Open",
    is_duplicate: false,
    duplicate_of_ticket_id: null,
    affected_citizens_count: 3,
    photos: [
      createSampleEvidenceDataUrl(
        "Transformer Arcing — Hampankatta",
        "Dakshina Kannada • Mangaluru Urban • MESCOM",
        "#7f1d1d",
      ),
    ],
    verification_basis: "Verified via Text + Department + Photo Evidence",
    formal_letter: `FORMAL COMPLAINT LETTER

From: Prakash Alva • prakash.alva@example.com • +91 9845011223

To,
The Concerned Officer,
MESCOM Urban Electricity,
Email(s): aee-mescom-dakshinakannada@mescom.karnataka.gov.in, grievance@mescom.karnataka.gov.in
Mangaluru Municipal Office, Dakshina Kannada District (Urban),
Karnataka.

Date: 11/12/2026

Subject: Formal Complaint Regarding Sparking Electrical Transformer at Hampankatta Junction

Respected Sir/Madam,

I am writing this letter to formally bring to your attention an issue concerning an electrical transformer safety hazard in Hampankatta.

The issue is related to an overhead transformer emitting sparks and burning smell at Hampankatta, Mangaluru Taluk, Dakshina Kannada District. This problem has been occurring since 1 day and has caused inconvenience to local residents, pedestrians, and daily commuters.

Despite the situation, the issue remains unresolved. Therefore, I kindly request your department to look into this matter, investigate the issue and take the necessary action to resolve it at the earliest.

I have attached relevant photographs and supporting documents, wherever applicable, for your reference and verification.

I request you to acknowledge this complaint and provide information regarding the action taken and its current status.

Thank you for your time and consideration.

Yours faithfully,

Complainant Details
- Full Name: Prakash Alva
- Address: Hampankatta, Mangaluru Taluk, Dakshina Kannada District, Karnataka
- Mobile Number: +91 9845011223
- Email ID: prakash.alva@example.com

Complaint Reference Number: KA-2026-101

Attachments: Photographs Attached (1)`,
    sla_deadline: hoursFromNow(-2),
    created_at: hoursFromNow(-26),
    updated_at: hoursFromNow(-26),
    triage_source: "fallback",
  },
  {
    id: "seed-102",
    ticket_id: "KA-2026-102",
    citizen_name: "Kavitha Bhat",
    citizen_email: "kavitha.bhat@example.com",
    phone_number: "+91 9448122334",
    district: "Dakshina Kannada",
    taluk: "Bantwal",
    area_type: "Rural",
    locality: "BC Road",
    duration: "2 days",
    complaint_title: "Water",
    description:
      "ಬಿ.ಸಿ. ರೋಡ್ ಬಂಟ್ವಾಳ ಮುಖ್ಯ ವೃತ್ತದ ಬಳಿ ಕಳೆದ ಎರಡು ದಿನಗಳಿಂದ ಕುಡಿಯುವ ನೀರಿನ ಮುಖ್ಯ ಪೈಪ್ ಒಡೆದು ರಸ್ತೆಗೆ ನೀರು ವ್ಯರ್ಥವಾಗಿ ಹರಿಯುತ್ತಿದೆ.",
    original_language: "kn",
    english_summary:
      "Main drinking water pipeline burst near BC Road (Bantwal) causing heavy potable water wastage for two days.",
    routed_department: "Grama Panchayat Water Supply (RDPR)",
    recipient_emails: [
      "pdo-water-dakshinakannada@rdpr.karnataka.gov.in",
      "ruralwater-ka@karnataka.gov.in",
    ],
    urgency: "High",
    urgency_reason:
      "Major rural drinking water pipeline rupture in Bantwal taluk disrupts village household supply.",
    status: "In Progress",
    is_duplicate: false,
    duplicate_of_ticket_id: null,
    affected_citizens_count: 4,
    photos: [
      createSampleEvidenceDataUrl(
        "Water Pipeline Burst — BC Road",
        "Dakshina Kannada • Bantwal Rural • RDPR",
        "#0c4a6e",
      ),
    ],
    verification_basis: "Verified via Text + Department + Photo Evidence",
    formal_letter: `FORMAL COMPLAINT LETTER

From: Kavitha Bhat • kavitha.bhat@example.com • +91 9448122334

To,
The Concerned Officer,
Grama Panchayat Water Supply (RDPR),
Email(s): pdo-water-dakshinakannada@rdpr.karnataka.gov.in, ruralwater-ka@karnataka.gov.in
Bantwal Taluk / Grama Panchayat, Dakshina Kannada District (Rural),
Karnataka.

Date: 11/12/2026

Subject: Formal Complaint Regarding Broken Drinking Water Pipeline at BC Road

Respected Sir/Madam,

I am writing this letter to formally bring to your attention an issue concerning a burst drinking water main pipeline in BC Road.

The issue is related to heavy potable water wastage from a ruptured main line at BC Road, Bantwal Taluk, Dakshina Kannada District. This problem has been occurring since 2 days and has caused inconvenience to village households, farmers, and commuters.

Despite the situation, the issue remains unresolved. Therefore, I kindly request your department to look into this matter, investigate the issue and take the necessary action to resolve it at the earliest.

I have attached relevant photographs and supporting documents, wherever applicable, for your reference and verification.

I request you to acknowledge this complaint and provide information regarding the action taken and its current status.

Thank you for your time and consideration.

Yours faithfully,

Complainant Details
- Full Name: Kavitha Bhat
- Address: BC Road, Bantwal Taluk, Dakshina Kannada District, Karnataka
- Mobile Number: +91 9448122334
- Email ID: kavitha.bhat@example.com

Complaint Reference Number: KA-2026-102

Attachments: Photographs Attached (1)`,
    sla_deadline: hoursFromNow(11),
    created_at: hoursFromNow(-13),
    updated_at: hoursFromNow(-4),
    triage_source: "fallback",
  },
  {
    id: "seed-103",
    ticket_id: "KA-2026-103",
    citizen_name: "Arjun Kulkarni",
    citizen_email: "arjun.kulkarni@example.com",
    phone_number: "+91 9900133445",
    district: "Bengaluru Urban",
    taluk: "Bengaluru South",
    area_type: "Urban",
    locality: "Jayanagar 4th Block",
    duration: "1 week",
    complaint_title: "Road",
    description:
      "जयनगर 4th ब्लॉक बस स्टॉप के पास मुख्य सड़क पर गहरा गड्ढा हो गया है, जिससे दोपहिया वाहन चालकों को दुर्घटना का खतरा है।",
    original_language: "hi",
    english_summary:
      "Deep pothole on main road near Jayanagar 4th Block bus stop creating two-wheeler accident hazards.",
    routed_department: "PWD / Municipal Roads",
    recipient_emails: [
      "aee-roads-bengaluruurban@karnataka.gov.in",
      "pwd-urban-ka@karnataka.gov.in",
    ],
    urgency: "Medium",
    urgency_reason:
      "Urban arterial pothole in Bengaluru South requires cold-mix patching and barricading within 48 hours.",
    status: "Open",
    is_duplicate: false,
    duplicate_of_ticket_id: null,
    affected_citizens_count: 2,
    photos: [],
    verification_basis:
      "Verified via Text + Department Match (No Photo Attached)",
    formal_letter: `FORMAL COMPLAINT LETTER

From: Arjun Kulkarni • arjun.kulkarni@example.com • +91 9900133445

To,
The Concerned Officer,
PWD / Municipal Roads,
Email(s): aee-roads-bengaluruurban@karnataka.gov.in, pwd-urban-ka@karnataka.gov.in
Bengaluru South Municipal Office, Bengaluru Urban District (Urban),
Karnataka.

Date: 11/12/2026

Subject: Formal Complaint Regarding Deep Road Pothole near Jayanagar 4th Block Bus Stop

Respected Sir/Madam,

I am writing this letter to formally bring to your attention an issue concerning a dangerous pothole on the main road in Jayanagar 4th Block.

The issue is related to damaged road surface creating two-wheeler accident risk at Jayanagar 4th Block, Bengaluru South Taluk, Bengaluru Urban District. This problem has been occurring since 1 week and has caused inconvenience to local residents, pedestrians, and daily commuters.

Despite the situation, the issue remains unresolved. Therefore, I kindly request your department to look into this matter, investigate the issue and take the necessary action to resolve it at the earliest.

I have attached relevant photographs and supporting documents, wherever applicable, for your reference and verification.

I request you to acknowledge this complaint and provide information regarding the action taken and its current status.

Thank you for your time and consideration.

Yours faithfully,

Complainant Details
- Full Name: Arjun Kulkarni
- Address: Jayanagar 4th Block, Bengaluru South Taluk, Bengaluru Urban District, Karnataka
- Mobile Number: +91 9900133445
- Email ID: arjun.kulkarni@example.com

Complaint Reference Number: KA-2026-103

Attachments: None`,
    sla_deadline: hoursFromNow(32),
    created_at: hoursFromNow(-16),
    updated_at: hoursFromNow(-16),
    triage_source: "fallback",
  },
  {
    id: "seed-104",
    ticket_id: "KA-2026-104",
    citizen_name: "Meera Gowda",
    citizen_email: "meera.gowda@example.com",
    phone_number: "+91 9741244556",
    district: "Mysuru",
    taluk: "Nanjangud",
    area_type: "Rural",
    locality: "Kalale Grama",
    duration: "3 days",
    complaint_title: "Garbage",
    description:
      "Solid waste collection point near Kalale Grama main junction was overflowing and blocking pedestrian access.",
    original_language: "en",
    english_summary:
      "Overflowing garbage collection point at Kalale Grama junction in Nanjangud taluk cleared and sanitized.",
    routed_department: "Grama Panchayat Solid Waste Cell",
    recipient_emails: [
      "pdo-swm-mysuru@rdpr.karnataka.gov.in",
      "rural-swm-ka@karnataka.gov.in",
    ],
    urgency: "Medium",
    urgency_reason:
      "Accumulating solid waste in rural Nanjangud creates localized sanitation issues.",
    status: "Resolved",
    is_duplicate: false,
    duplicate_of_ticket_id: null,
    affected_citizens_count: 2,
    photos: [],
    verification_basis:
      "Verified via Text + Department Match (No Photo Attached)",
    formal_letter: `FORMAL COMPLAINT LETTER

From: Meera Gowda • meera.gowda@example.com • +91 9741244556

To,
The Concerned Officer,
Grama Panchayat Solid Waste Cell,
Email(s): pdo-swm-mysuru@rdpr.karnataka.gov.in, rural-swm-ka@karnataka.gov.in
Nanjangud Taluk / Grama Panchayat, Mysuru District (Rural),
Karnataka.

Date: 11/12/2026

Subject: Formal Complaint Regarding Overflowing Waste Collection Point at Kalale Grama

Respected Sir/Madam,

I am writing this letter to formally bring to your attention an issue concerning uncollected solid waste in Kalale Grama.

The issue is related to overflowing garbage bin blocking pedestrian access at Kalale Grama, Nanjangud Taluk, Mysuru District. This problem has been occurring since 3 days and has caused inconvenience to village households, farmers, and commuters.

Despite the situation, the issue remains unresolved. Therefore, I kindly request your department to look into this matter, investigate the issue and take the necessary action to resolve it at the earliest.

I have attached relevant photographs and supporting documents, wherever applicable, for your reference and verification.

I request you to acknowledge this complaint and provide information regarding the action taken and its current status.

Thank you for your time and consideration.

Yours faithfully,

Complainant Details
- Full Name: Meera Gowda
- Address: Kalale Grama, Nanjangud Taluk, Mysuru District, Karnataka
- Mobile Number: +91 9741244556
- Email ID: meera.gowda@example.com

Complaint Reference Number: KA-2026-104

Attachments: None`,
    sla_deadline: hoursFromNow(18),
    created_at: hoursFromNow(-30),
    updated_at: hoursFromNow(-5),
    triage_source: "fallback",
  },
  {
    id: "seed-105",
    ticket_id: "KA-2026-105",
    citizen_name: "Suresh Shetty",
    citizen_email: "suresh.shetty@example.com",
    phone_number: "+91 9611255667",
    district: "Udupi",
    taluk: "Kundapura",
    area_type: "Rural",
    locality: "Koteshwara Cross",
    duration: "5 days",
    complaint_title: "Transport",
    description:
      "ಕುಂದಾಪುರ ಕೋಟೇಶ್ವರ ಕ್ರಾಸ್ ಬಳಿ ಬೆಳಿಗ್ಗೆ ಶಾಲಾ ಮತ್ತು ಕಚೇರಿ ಸಮಯದಲ್ಲಿ ಕೆಎಸ್‌ಆರ್‌ಟಿಸಿ ಬಸ್ ನಿಲುಗಡೆ ಇಲ್ಲದೆ ಪ್ರಯಾಣಿಕರಿಗೆ ತೊಂದರೆಯಾಗುತ್ತಿದೆ.",
    original_language: "kn",
    english_summary:
      "Morning KSRTC bus service skipping Koteshwara Cross stop in Kundapura taluk affecting students and commuters.",
    routed_department: "KSRTC / Rural RTO Transport",
    recipient_emails: [
      "depot-ksrtc-udupi@ksrtc.karnataka.gov.in",
      "rto-rural-ka@karnataka.gov.in",
    ],
    urgency: "Low",
    urgency_reason:
      "Routine rural transit schedule compliance issue in Kundapura scheduled within 72 hours.",
    status: "Open",
    is_duplicate: false,
    duplicate_of_ticket_id: null,
    affected_citizens_count: 1,
    photos: [],
    verification_basis:
      "Verified via Text + Department Match (No Photo Attached)",
    formal_letter: `FORMAL COMPLAINT LETTER

From: Suresh Shetty • suresh.shetty@example.com • +91 9611255667

To,
The Concerned Officer,
KSRTC / Rural RTO Transport,
Email(s): depot-ksrtc-udupi@ksrtc.karnataka.gov.in, rto-rural-ka@karnataka.gov.in
Kundapura Taluk / Grama Panchayat, Udupi District (Rural),
Karnataka.

Date: 11/12/2026

Subject: Formal Complaint Regarding Morning KSRTC Bus Stoppage Issue at Koteshwara Cross

Respected Sir/Madam,

I am writing this letter to formally bring to your attention an issue concerning irregular KSRTC bus stoppage during morning hours in Koteshwara Cross.

The issue is related to buses skipping the Koteshwara Cross passenger stop at Koteshwara Cross, Kundapura Taluk, Udupi District. This problem has been occurring since 5 days and has caused inconvenience to village students, office commuters, and residents.

Despite the situation, the issue remains unresolved. Therefore, I kindly request your department to look into this matter, investigate the issue and take the necessary action to resolve it at the earliest.

I have attached relevant photographs and supporting documents, wherever applicable, for your reference and verification.

I request you to acknowledge this complaint and provide information regarding the action taken and its current status.

Thank you for your time and consideration.

Yours faithfully,

Complainant Details
- Full Name: Suresh Shetty
- Address: Koteshwara Cross, Kundapura Taluk, Udupi District, Karnataka
- Mobile Number: +91 9611255667
- Email ID: suresh.shetty@example.com

Complaint Reference Number: KA-2026-105

Attachments: None`,
    sla_deadline: hoursFromNow(56),
    created_at: hoursFromNow(-16),
    updated_at: hoursFromNow(-16),
    triage_source: "fallback",
  },
  {
    id: "seed-106",
    ticket_id: "KA-2026-106",
    citizen_name: "Farhan Shaikh",
    citizen_email: "farhan.shaikh@example.com",
    phone_number: "+91 9880366778",
    district: "Belagavi",
    taluk: "Gokak",
    area_type: "Urban",
    locality: "Gokak Falls Road",
    duration: "4 days",
    complaint_title: "Drainage",
    description:
      "गोकक फॉल्स रोड पर भूमिगत नाली जाम होने से गंदा सीवेज पानी सड़क पर बह रहा है और दुर्गंध फैल रही है।",
    original_language: "hi",
    english_summary:
      "Blocked underground drainage line on Gokak Falls Road causing raw sewage overflow onto the street.",
    routed_department: "Underground Drainage Board (UGD)",
    recipient_emails: [
      "aee-ugd-belagavi@karnataka.gov.in",
      "ugd-board-ka@karnataka.gov.in",
    ],
    urgency: "High",
    urgency_reason:
      "Raw sewage overflow on an urban Belagavi road poses an acute public health and vector hazard.",
    status: "Escalated",
    is_duplicate: false,
    duplicate_of_ticket_id: null,
    affected_citizens_count: 5,
    photos: [],
    verification_basis:
      "Verified via Text + Department Match (No Photo Attached)",
    formal_letter: `FORMAL COMPLAINT LETTER

From: Farhan Shaikh • farhan.shaikh@example.com • +91 9880366778

To,
The Concerned Officer,
Underground Drainage Board (UGD),
Email(s): aee-ugd-belagavi@karnataka.gov.in, ugd-board-ka@karnataka.gov.in
Gokak Municipal Office, Belagavi District (Urban),
Karnataka.

Date: 11/12/2026

Subject: Formal Complaint Regarding Blocked Underground Sewage Drain on Gokak Falls Road

Respected Sir/Madam,

I am writing this letter to formally bring to your attention an issue concerning raw sewage overflow on Gokak Falls Road.

The issue is related to blocked underground drainage causing foul wastewater stagnation at Gokak Falls Road, Gokak Taluk, Belagavi District. This problem has been occurring since 4 days and has caused inconvenience to local residents, pedestrians, and daily commuters.

Despite the situation, the issue remains unresolved. Therefore, I kindly request your department to look into this matter, investigate the issue and take the necessary action to resolve it at the earliest.

I have attached relevant photographs and supporting documents, wherever applicable, for your reference and verification.

I request you to acknowledge this complaint and provide information regarding the action taken and its current status.

Thank you for your time and consideration.

Yours faithfully,

Complainant Details
- Full Name: Farhan Shaikh
- Address: Gokak Falls Road, Gokak Taluk, Belagavi District, Karnataka
- Mobile Number: +91 9880366778
- Email ID: farhan.shaikh@example.com

Complaint Reference Number: KA-2026-106

Attachments: None`,
    sla_deadline: hoursFromNow(-5),
    created_at: hoursFromNow(-29),
    updated_at: hoursFromNow(-5),
    triage_source: "fallback",
  },
  {
    id: "seed-107",
    ticket_id: "KA-2026-107",
    citizen_name: "Deepa Kamath",
    citizen_email: "deepa.kamath@example.com",
    phone_number: "+91 9845233445",
    district: "Dakshina Kannada",
    taluk: "Mangaluru",
    area_type: "Urban",
    locality: "Hampankatta",
    duration: "18 hours",
    complaint_title: "Electricity",
    description:
      "Severe voltage fluctuation and loud crackling sounds from the Hampankatta Clock Tower pole transformer affecting shops along Market Road.",
    original_language: "en",
    english_summary:
      "Severe voltage fluctuation and crackling noises from Hampankatta Clock Tower transformer affecting nearby shops.",
    routed_department: "MESCOM Urban Electricity",
    recipient_emails: [
      "ae.mescom@karnataka.gov.in",
      "ee.mescom@karnataka.gov.in",
      "grievance.dakshinakannada@karnataka.gov.in",
    ],
    urgency: "High",
    urgency_reason:
      "Repeated transformer arcing reports in commercial Hampankatta elevate fire and equipment damage risk.",
    status: "Open",
    is_duplicate: true,
    duplicate_of_ticket_id: "KA-2026-101",
    affected_citizens_count: 1,
    photos: [
      createSampleEvidenceDataUrl(
        "Voltage Arcing — Hampankatta Market",
        "Dakshina Kannada • Mangaluru Urban • MESCOM",
        "#991b1b",
      ),
    ],
    verification_basis: "Verified via Text + Department + Photo Evidence",
    formal_letter: `From,
Deepa Kamath
Hampankatta, Mangaluru Taluk,
Dakshina Kannada District, Karnataka
Phone: +91 9845233445
Email: deepa.kamath@example.com

Date: 11/12/2026

To,
The Concerned Officer,
MESCOM Urban Electricity,
Mangaluru Taluk, Dakshina Kannada District,
Karnataka.

Subject: Formal Complaint Regarding Voltage Fluctuation & Sparking Transformer at Hampankatta

Respected Sir/Madam,

I am writing to formally bring to your attention an issue regarding severe voltage fluctuation and crackling noises from the pole transformer at Hampankatta, Mangaluru Taluk, Dakshina Kannada District. This problem has been causing severe inconvenience to local residents and commuters.

I kindly request your department to inspect the location and take the necessary action to resolve this issue at the earliest.

Thank you for your time and consideration.

Yours faithfully,

Deepa Kamath
Phone: +91 9845233445
Email: deepa.kamath@example.com`,
    sla_deadline: hoursFromNow(4),
    created_at: hoursFromNow(-20),
    updated_at: hoursFromNow(-20),
    triage_source: "fallback",
  },
  {
    id: "seed-108",
    ticket_id: "KA-2026-108",
    citizen_name: "Nikhil Prabhu",
    citizen_email: "nikhil.prabhu@example.com",
    phone_number: "+91 9740188990",
    district: "Dakshina Kannada",
    taluk: "Mangaluru",
    area_type: "Urban",
    locality: "Hampankatta",
    duration: "12 hours",
    complaint_title: "Electricity",
    description:
      "Power outage and burnt feeder fuse near Hampankatta signal junction after morning transformer sparks; medical clinic backup generator running low.",
    original_language: "en",
    english_summary:
      "Localized power outage near Hampankatta signal impacting a medical clinic after transformer fuse burnout.",
    routed_department: "MESCOM Urban Electricity",
    recipient_emails: [
      "ae.mescom@karnataka.gov.in",
      "ee.mescom@karnataka.gov.in",
      "grievance.dakshinakannada@karnataka.gov.in",
    ],
    urgency: "High",
    urgency_reason:
      "Power outage affecting nearby medical clinic in Urban Hampankatta requires urgent feeder restoration.",
    status: "Open",
    is_duplicate: true,
    duplicate_of_ticket_id: "KA-2026-101",
    affected_citizens_count: 1,
    photos: [],
    verification_basis:
      "Verified via Text + Department Match (No Photo Attached)",
    formal_letter: `From,
Nikhil Prabhu
Hampankatta, Mangaluru Taluk,
Dakshina Kannada District, Karnataka
Phone: +91 9740188990
Email: nikhil.prabhu@example.com

Date: 11/12/2026

To,
The Concerned Officer,
MESCOM Urban Electricity,
Mangaluru Taluk, Dakshina Kannada District,
Karnataka.

Subject: Formal Complaint Regarding Feeder Outage Near Hampankatta Signal

Respected Sir/Madam,

I am writing to formally bring to your attention an issue regarding power outage and burnt feeder fuse impacting a clinic at Hampankatta, Mangaluru Taluk, Dakshina Kannada District. This problem has been causing severe inconvenience to local residents and commuters.

I kindly request your department to inspect the location and take the necessary action to resolve this issue at the earliest.

Thank you for your time and consideration.

Yours faithfully,

Nikhil Prabhu
Phone: +91 9740188990
Email: nikhil.prabhu@example.com`,
    sla_deadline: hoursFromNow(12),
    created_at: hoursFromNow(-12),
    updated_at: hoursFromNow(-12),
    triage_source: "fallback",
  },
];
