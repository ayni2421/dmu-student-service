const hero = {
  title: "DMU Information Portal",
  subtitle:
    "Essential guides, campus services, and contact points sourced from the standalone E_service experience are now part of DMU Service Hub.",
  cta: [
    { label: "Student Life", anchor: "student-life" },
    { label: "New Student Checklist", anchor: "checklist" },
    { label: "Academic Programs", anchor: "academics" },
    { label: "Campus Buildings", anchor: "campus-buildings" },
  ],
  stats: [
    { label: "Students & Staff Served", value: "15,000+" },
    { label: "Academic Programs", value: "45+" },
    { label: "Support Offices", value: "20+" },
  ],
};

const officialSite = {
  url: "http://www.dmu.edu.et/",
  tagline: "GROW WISER AT THE WATER TOWER",
  contacts: [
    { label: "Email", value: "prcd@dmu.edu.et" },
    { label: "Phone", value: "+251-58-178-0033" },
  ],
};

const orientationSchedule = [
  {
    day: "September 1",
    title: "Welcome & Campus Tour",
    description:
      "University welcome ceremony, introduction to student services, and guided campus tours.",
    location: "Main Auditorium & Central Campus",
  },
  {
    day: "September 2",
    title: "Department Meetings & Registration",
    description:
      "Meet academic advisors, review program requirements, and finalize course registration.",
    location: "College / Department Buildings",
  },
  {
    day: "September 3",
    title: "Student ID & Library Orientation",
    description:
      "Collect university ID cards, activate email accounts, and receive a full library walkthrough.",
    location: "Student Center & Central Library",
  },
];

const checklist = [
  { item: "Pay tuition and mandatory fees", type: "deadline" },
  { item: "Get a DMU student ID card", type: "on-campus" },
  { item: "Activate university email + WiFi credentials", type: "technology" },
  { item: "Register for courses and confirm timetable", type: "academic" },
  { item: "Attend full orientation program", type: "orientation" },
  { item: "Secure housing and meal plan", type: "housing" },
  { item: "Enroll in student health insurance", type: "health" },
  { item: "Visit the library & pick up borrowing privileges", type: "academic" },
];

const studentServices = [
  {
    category: "Academic Services",
    description: "Records, transcripts, advising, and access to academic resources.",
    services: [
      {
        name: "Registrar's Office",
        contact: "+251-58-123-4570",
        email: "registrar@dmu.edu.et",
        location: "Administration Building, Ground Floor",
        hours: "8:30 AM - 5:00 PM (Mon-Fri)",
      },
      {
        name: "Library Services",
        contact: "+251-58-123-4569",
        email: "library@dmu.edu.et",
        location: "Central Library Building",
        hours: "8:00 AM - 10:00 PM (Mon-Sun)",
      },
      {
        name: "IT Help Desk",
        contact: "+251-58-123-4002",
        email: "it-support@dmu.edu.et",
        location: "ICT Building / 24-7 hotline",
        hours: "24/7 Support Available",
      },
    ],
  },
  {
    category: "Student Support",
    description: "Holistic services covering wellbeing, activities, and career readiness.",
    services: [
      {
        name: "Student Affairs",
        contact: "+251-58-123-4572",
        email: "student-affairs@dmu.edu.et",
        location: "Student Center",
        hours: "8:30 AM - 5:30 PM (Mon-Fri)",
      },
    ],
  },
  {
    category: "Administrative & Financial",
    description: "Payments, ID processing, and essential paperwork.",
    services: [
      {
        name: "Finance Office",
        contact: "+251-58-123-4571",
        email: "finance@dmu.edu.et",
        location: "Administration Building, 1st Floor",
        hours: "8:30 AM - 4:30 PM (Mon-Fri)",
      },
    ],
  },
];

const academicColleges = [
  {
    name: "College of Engineering",
    programs: [
      "Electrical & Computer Engineering",
      "Civil Engineering",
      "Mechanical Engineering",
      "Chemical Engineering",
      "Software Engineering",
      "Industrial Engineering",
      "Environmental Engineering",
      "Construction Technology",
    ],
    location: "Engineering Building (East Campus)",
    contactPhone: "+251-58-771-2001",
    contactEmail: "engineering@dmu.edu.et",
  },
  {
    name: "College of Health Sciences",
    programs: [
      "Medicine",
      "Nursing",
      "Pharmacy",
      "Public Health",
      "Medical Laboratory Science",
      "Midwifery",
    ],
    location: "Health Sciences Complex (West Campus)",
    contactPhone: "+251-58-771-2002",
    contactEmail: "health@dmu.edu.et",
  },
  {
    name: "College of Business & Economics",
    programs: [
      "Business Administration",
      "Accounting & Finance",
      "Economics",
      "Management",
      "Marketing",
      "Banking & Finance",
      "Entrepreneurship",
    ],
    location: "Business Building (Central Campus)",
    contactPhone: "+251-58-771-2003",
    contactEmail: "business@dmu.edu.et",
  },
  {
    name: "College of Natural & Computational Sciences",
    programs: [
      "Computer Science",
      "Mathematics",
      "Physics",
      "Chemistry",
      "Biology",
      "Statistics",
      "Information Systems",
      "Data Science",
      "Environmental Science",
      "Biotechnology",
    ],
    location: "Science Complex (North Campus)",
    contactPhone: "+251-58-771-2004",
    contactEmail: "science@dmu.edu.et",
  },
];

const preparation = {
  beforeArrival: [
    "Pay tuition and fees by August 25",
    "Apply for housing by August 20",
    "Gather required documents (ID, admission letter, transcripts)",
    "Monitor university email for orientation updates",
  ],
  essentialDocuments: [
    "Admission letter",
    "Government-issued ID or passport",
    "Two passport-size photos",
    "Official high school transcripts",
    "Medical records or immunization card (if applicable)",
  ],
};

const importantDates = {
  deadlines: [
    { date: "August 20", description: "Housing application deadline" },
    { date: "August 25", description: "Tuition payment deadline" },
    { date: "September 6-10", description: "Add/drop period" },
  ],
  fall: [
    { date: "September 1-3", description: "New student orientation" },
    { date: "September 5", description: "Classes begin" },
    { date: "October 15", description: "Mid-term exams" },
    { date: "December 20 - January 5", description: "Final exams" },
    { date: "January 10", description: "Fall semester ends" },
  ],
  spring: [
    { date: "February 1", description: "Classes begin" },
    { date: "March 15", description: "Mid-term exams" },
    { date: "May 20 - June 5", description: "Final exams" },
    { date: "June 10", description: "Spring semester ends" },
  ],
};

const campusBuildings = [
  {
    id: "engineering",
    name: "Engineering Building",
    type: "Academic",
    imageKey: "engineeringBuilding",
    description:
      "Home to Electrical, Mechanical, Civil, and Software Engineering programs with modern labs.",
    location: "North Campus, near the Main Gate",
    hours: "7:00 AM - 9:00 PM (Mon-Sat)",
    facilities: ["Computer Labs", "Electronics Lab", "Mechanical Workshop", "Faculty Offices"],
    services: ["Lab equipment rental", "Technical support", "Project consultation"],
  },
  {
    id: "science",
    name: "Science Complex",
    type: "Academic",
    imageKey: "scienceComplex",
    description:
      "Chemistry, Biology, and Physics hubs with advanced research equipment and lecture halls.",
    location: "Central Campus, beside the Library",
    hours: "7:00 AM - 8:00 PM (Mon-Sat)",
    facilities: ["Chemistry Lab", "Biology Lab", "Physics Lab", "Research Centers"],
    services: ["Lab safety training", "Research instrumentation", "Tutoring support"],
  },
  {
    id: "library",
    name: "Central Library",
    type: "Academic",
    imageKey: "centralLibrary",
    description:
      "Largest knowledge center on campus with extended hours, quiet rooms, and digital databases.",
    location: "Central Campus, near Administration Building",
    hours: "8:00 AM - 10:00 PM (Mon-Sun)",
    facilities: ["Quiet Study Areas", "Group Rooms", "Computer Lab", "Digital Library"],
    services: ["Book borrowing", "Research assistance", "Printing & copying"],
  },
  {
    id: "registrar",
    name: "Registrar's Office",
    type: "Administrative",
    imageKey: "registrarOffice",
    description:
      "Handles student records, course registration, transcripts, and enrollment verification.",
    location: "Administration Building, Ground Floor",
    hours: "8:30 AM - 5:00 PM (Mon-Fri)",
    facilities: ["Service Counters", "Waiting Area", "Document Processing"],
    services: ["Registration", "Transcript requests", "Degree verification"],
  },
  {
    id: "finance",
    name: "Finance Office",
    type: "Administrative",
    imageKey: "financeOffice",
    description:
      "Payment center for tuition, scholarships, and financial counseling for students.",
    location: "Administration Building, First Floor",
    hours: "8:30 AM - 4:30 PM (Mon-Fri)",
    facilities: ["Payment Counters", "Cashier", "Financial Aid Desk"],
    services: ["Fee payments", "Payment plans", "Scholarship info"],
  },
  {
    id: "studentAffairs",
    name: "Student Affairs",
    type: "Student Life",
    imageKey: "studentAffairs",
    description:
      "Support hub for counseling, student clubs, and campus activities.",
    location: "Student Center, Second Floor",
    hours: "8:30 AM - 5:30 PM (Mon-Fri)",
    facilities: ["Counseling Rooms", "Student Organization Offices"],
    services: ["Student counseling", "Club registration", "Event coordination"],
  },
  {
    id: "cafeteria",
    name: "Main Cafeteria",
    type: "Services",
    imageKey: "mainCafeteria",
    description:
      "Primary dining hall with daily breakfast, lunch, dinner, and vegetarian options.",
    location: "Between Dormitories and Academic Zone",
    hours: "6:30 AM - 8:00 PM (Mon-Sun)",
    facilities: ["Multiple Food Stations", "Outdoor Terrace"],
    services: ["Meal plans", "Grab-and-go bar", "Dietary support"],
  },
  {
    id: "sports",
    name: "Sports Complex",
    type: "Services",
    imageKey: "sportsComplex",
    description:
      "Indoor and outdoor athletic facilities, intramural leagues, and training programs.",
    location: "East Campus",
    hours: "6:00 AM - 10:00 PM (Mon-Sat), 8:00 AM - 8:00 PM (Sun)",
    facilities: ["Gymnasium", "Soccer Field", "Track", "Weight Room"],
    services: ["Equipment rental", "Fitness classes", "Personal training"],
  },
  {
    id: "womensDorm",
    name: "Women's Dormitory",
    type: "Residential",
    imageKey: "womensDorm",
    description:
      "Secured residential housing with study lounges, shared kitchens, and support staff.",
    location: "North Campus, near Main Cafeteria",
    hours: "24/7 Access (ID required)",
    facilities: ["Single & Shared Rooms", "Common Kitchen", "Laundry Facilities"],
    services: ["Resident assistance", "Maintenance desk", "Security support"],
  },
];

const announcements = [
  {
    title: "Registration for 2025/26 Academic Year",
    date: "November 10, 2025",
    message:
      "Online registration opens December 1. Clear outstanding balances to avoid delays.",
  },
  {
    title: "Campus Network Maintenance",
    date: "November 8, 2025",
    message:
      "Connectivity maintenance on Saturday from 10 PM – 2 AM. Some systems may be unavailable.",
  },
];

const events = [
  {
    title: "Career Fair 2025",
    date: "November 25",
    time: "9:00 AM – 4:00 PM",
    location: "Main Auditorium",
  },
  {
    title: "Research Symposium",
    date: "December 5",
    time: "10:00 AM – 2:00 PM",
    location: "Science Building",
  },
];

const contacts = {
  main: {
    phone: "+251-58-771-1111",
    email: "info@dmu.edu.et",
    website: "https://www.dmu.edu.et",
    address: "P.O. Box 269, Debre Markos, Ethiopia",
  },
  departments: [
    { name: "Registrar", phone: "+251-58-771-1234", email: "registrar@dmu.edu.et" },
    { name: "Finance", phone: "+251-58-771-1235", email: "finance@dmu.edu.et" },
    { name: "IT Help Desk", phone: "+251-58-771-1237", email: "ithelp@dmu.edu.et" },
    { name: "Library", phone: "+251-58-771-1236", email: "library@dmu.edu.et" },
    { name: "Health Center", phone: "+251-58-771-4001", email: "health@dmu.edu.et" },
    { name: "Student Affairs", phone: "+251-58-771-3002", email: "studentaffairs@dmu.edu.et" },
  ],
  emergency: [
    { service: "Campus Security", phone: "+251-58-123-4000" },
    { service: "Medical Emergency", phone: "+251-58-123-4001" },
    { service: "Fire Emergency", phone: "+251-58-123-4002" },
    { service: "Student Support", phone: "+251-58-123-4003" },
  ],
};

const successTips = [
  "Attend every orientation session to hear critical updates.",
  "Set up your DMU email, WiFi, and portal access on day one.",
  "Connect with your academic advisor before add/drop closes.",
  "Use campus resources—library, tutoring, counseling, and clubs.",
  "Balance coursework with wellness; sleep, eat, and stay active.",
];

const healthAndWellness = {
  healthCenter: {
    location: "Student Services Building",
    hours: "Monday-Friday, 8:00 AM - 6:00 PM",
    phone: "+251-58-771-4001",
    services: [
      "Medical consultations and emergency care",
      "Health insurance enrollment",
      "Mental health counseling",
    ],
  },
  insurance: {
    mandatory: true,
    notes:
      "Coverage is included within semester fees. Register during the first week to activate benefits.",
  },
};

const diningOptions = [
  {
    name: "Even Numbers Cafe",
    location: "Student Center, Ground Floor",
    hours: "7:00 AM - 9:00 PM (Even numbers)",
    payment: "Cash or student ID card",
  },
  {
    name: "Odd Numbers Cafe",
    location: "Student Center, 2nd Floor",
    hours: "7:00 AM - 9:00 PM (Odd numbers)",
    payment: "Cash or student ID card",
  },
];

const transportation = {
  campusShuttle: {
    description: "Free shuttle service for students with ID",
    schedule: "7:00 AM - 7:00 PM (routes between major campus zones)",
  },
  cityTransport: [
    { mode: "Bajaj (tuk-tuk)", fare: "10-30 ETB" },
    { mode: "Minibus", fare: "5-15 ETB" },
    { mode: "Taxi", fare: "50-150 ETB" },
  ],
};

const libraryServices = {
  location: "Central Library",
  hours: "8:00 AM - 10:00 PM (Mon-Sun)",
  offerings: [
    "Quiet and collaborative study spaces",
    "Book and journal borrowing",
    "Digital library access",
    "Research assistance and citation support",
  ],
};

const techSetup = {
  email: {
    format: "firstname.lastname@dmu.edu.et",
    setup: "Accounts activated during IT orientation (September 2, 2-4 PM)",
  },
  wifi: {
    network: "DMU-Student",
    login: "Use student ID and password provided at registration",
  },
  studentPortal: {
    url: "https://portal.dmu.edu.et",
    features: [
      "Course registration",
      "View grades and transcripts",
      "Check schedules",
      "Pay tuition and fees",
    ],
  },
};

const referenceDocuments = [
  {
    title: "New Student Guide",
    description:
      "Full 50+ page handbook covering life at DMU, student expectations, and services.",
  },
  {
    title: "Quick Reference Card",
    description: "One-page summary of the most important contacts, services, and deadlines.",
  },
  {
    title: "Campus Directory",
    description: "Complete list of buildings, offices, and service locations with directions.",
  },
  {
    title: "Printable Checklist",
    description: "Step-by-step onboarding checklist for the first week on campus.",
  },
];

const latestNews = [
  {
    title: "DMU graduates 124 medical professionals",
    date: "November 20, 2025",
    summary:
      "62 students completed their Doctor of Medicine program and another 62 finished postgraduate medical studies during the Health Sciences Campus ceremony.",
    source: "http://www.dmu.edu.et/",
  },
  {
    title: "Online workshop on academic & research partnerships",
    date: "November 10, 2025",
    summary:
      "DMU’s International Relations Directorate hosted Professor Belay Kassa for a session on critical success factors for research collaborations.",
    source: "http://www.dmu.edu.et/",
  },
  {
    title: "Signing ceremony for KPI contract",
    date: "October 24, 2025",
    summary:
      "University leaders formalized their commitment to Ethiopia’s KPI framework alongside the Ministry of Education.",
    source: "http://www.dmu.edu.et/",
  },
  {
    title: "New administration building now operational",
    date: "August 27, 2025",
    summary:
      "DMU inaugurated the Dr. Tewodros Bekafa Administration Building, easing office shortages and improving service delivery.",
    source: "http://www.dmu.edu.et/",
  },
];

const campusGuideData = {
  hero,
  officialSite,
  orientationSchedule,
  checklist,
  studentServices,
  academicColleges,
  preparation,
  importantDates,
  campusBuildings,
  announcements,
  events,
  contacts,
  successTips,
  healthAndWellness,
  diningOptions,
  transportation,
  libraryServices,
  techSetup,
  referenceDocuments,
  latestNews,
};

export default campusGuideData;

