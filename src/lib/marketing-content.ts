// Copy for the public marketing pages. Describe only what the product actually does:
// no invented user counts, outcomes, customers or testimonials.

export type Faq = { q: string; a: string };

export type Feature = {
  slug: string;
  name: string;
  /** Page <title>, written for search. */
  seoTitle: string;
  /** Meta description, ~150 characters. */
  seoDescription: string;
  tagline: string;
  summary: string;
  intro: string[];
  howItWorks: { title: string; desc: string }[];
  benefits: string[];
  audiences: ("students" | "alumni" | "faculty" | "investors" | "employers")[];
  faqs: Faq[];
};

export const FEATURES: Feature[] = [
  {
    slug: "career-gps",
    name: "Career GPS",
    seoTitle: "AI Career Roadmap for MBA Students",
    seoDescription:
      "Career GPS builds a personalised 5-phase MBA career roadmap from your profile and goal, names alumni who can help, and adds matching opportunities every morning.",
    tagline: "A personalised career roadmap that updates itself",
    summary: "A 5-phase AI roadmap from your profile and goal, refreshed with new opportunities every morning.",
    intro: [
      "Most MBA career advice is the same for everyone. Career GPS starts from you: your program, work history, skills and the goal you set, whether that is consulting, product management, venture capital or founding a company.",
      "It turns that goal into a roadmap with five phases (Foundation, Exploration, Building, Execution and Launch), each with milestones and the people in your network who have already made the move.",
    ],
    howItWorks: [
      { title: "Set a goal", desc: "Pick a career goal or write your own. You can change it at any time and a new roadmap is generated." },
      { title: "Get your roadmap", desc: "The AI reads your profile and builds five phases of milestones, naming alumni on the platform who work in that field." },
      { title: "Wake up to updates", desc: "Every morning a scheduled job scores new jobs, internships and events against your goal and adds the relevant ones to your roadmap." },
    ],
    benefits: [
      "A plan built from your real profile, not a generic template",
      "Alumni on the platform suggested at each stage",
      "New matching opportunities added daily",
      "Switch goals and get a new plan instantly",
    ],
    audiences: ["students"],
    faqs: [
      { q: "How is Career GPS different from asking a chatbot?", a: "A general chatbot does not know who is in your network or which opportunities are open. Career GPS uses your profile plus the alumni, jobs and events on UniConnect, so its suggestions point to people and openings you can act on." },
      { q: "How often does Career GPS update?", a: "A scheduled job runs every morning and adds newly posted opportunities that match your goal." },
      { q: "Can I change my career goal?", a: "Yes. Set a new goal and a new roadmap is generated." },
    ],
  },
  {
    slug: "ai-matchmaking",
    name: "AI Matchmaking",
    seoTitle: "AI Mentor and Alumni Matching for MBA Students",
    seoDescription:
      "UniConnect's AI ranks alumni, mentors, faculty and investors by how relevant they are to your goal and explains why each person is a good match.",
    tagline: "Find the right people, not just more people",
    summary: "AI ranks alumni, mentors, faculty and investors for your exact goal, and says why.",
    intro: [
      "A large alumni network only helps if you know who to talk to. Searching by job title or company leaves you with hundreds of names and no idea who is relevant.",
      "UniConnect's AI advisors read your profile and goal, score the people on the platform, and give you a short list with a reason for each match.",
    ],
    howItWorks: [
      { title: "Complete your profile", desc: "Your program, experience, skills and interests give the AI the context it needs." },
      { title: "Open your AI advisor", desc: "Each role has its own advisor: students see mentors and alumni, alumni see students and founders, faculty see collaborators, investors see startups." },
      { title: "Act on the shortlist", desc: "Send a connection request or draft an introduction directly from a match." },
    ],
    benefits: [
      "Matches based on career path, not just industry",
      "A plain-language reason for every recommendation",
      "See who is open to mentoring before you reach out",
      "Separate advisors for students, alumni, faculty and investors",
    ],
    audiences: ["students", "alumni", "faculty", "investors"],
    faqs: [
      { q: "Who can I be matched with?", a: "Anyone with a profile on the platform: students, alumni, faculty, investors and organisations." },
      { q: "How are matches ranked?", a: "The AI compares your goal, background and interests with other members' profiles and explains each recommendation." },
    ],
  },
  {
    slug: "warm-introductions",
    name: "Warm Introductions",
    seoTitle: "AI Introduction Email Writer for Networking",
    seoDescription:
      "Write personalised networking and introduction emails that reference both profiles. UniConnect's AI Introduction Writer replaces generic cold outreach.",
    tagline: "Outreach that sounds like you did your homework",
    summary: "The AI drafts a personal introduction that references both people's backgrounds.",
    intro: [
      "Generic cold messages get ignored. A good introduction explains who you are, why you are reaching out to this particular person, and what you are asking for.",
      "UniConnect's Introduction Writer reads both profiles and drafts that message for you. You edit it, then send it as a connection request.",
    ],
    howItWorks: [
      { title: "Pick a person", desc: "From search, your AI matches or the network directory." },
      { title: "Add context", desc: "Say what you want to talk about, for example a role, a research area or a startup." },
      { title: "Review and send", desc: "Edit the draft and send it with your connection request." },
    ],
    benefits: [
      "References real details from both profiles",
      "Clear ask, short and specific",
      "Available to every member type",
      "You always review before anything is sent",
    ],
    audiences: ["students", "alumni", "faculty", "investors"],
    faqs: [
      { q: "Does UniConnect send messages without my approval?", a: "No. The AI only writes a draft. You decide what to send." },
      { q: "Is there a limit on AI drafts?", a: "Yes, there is a daily limit per member to keep the service fair and fast." },
    ],
  },
  {
    slug: "mentorship",
    name: "Mentorship",
    seoTitle: "MBA Mentorship Platform: Book Sessions with Alumni",
    seoDescription:
      "Find alumni mentors who have walked the career path you want, request a session with an agenda, and manage mentoring in one place.",
    tagline: "Mentors who have made the move you want to make",
    summary: "Request structured sessions with alumni who are open to mentoring.",
    intro: [
      "The most useful mentor is someone who has already made the transition you are planning. Alumni on UniConnect can mark themselves as open to mentoring, and their full career history is visible before you ask.",
      "Students request a session with a topic, and alumni manage requests from their mentoring inbox.",
    ],
    howItWorks: [
      { title: "Find a mentor", desc: "Browse mentors or let the AI suggest alumni whose path matches your goal." },
      { title: "Request a session", desc: "Choose a topic so the conversation has a clear purpose." },
      { title: "Meet and follow up", desc: "Alumni accept from their mentoring inbox, and you both get notified." },
    ],
    benefits: [
      "Only alumni who opted in to mentoring",
      "Full background visible before you ask",
      "Sessions with a clear topic",
      "Email and in-app notifications",
    ],
    audiences: ["students", "alumni"],
    faqs: [
      { q: "Who can become a mentor?", a: "Alumni can turn on 'open to mentoring' in their profile." },
      { q: "How much time does mentoring take?", a: "Alumni choose which requests to accept, so they control their time." },
    ],
  },
  {
    slug: "opportunities",
    name: "Jobs & Internships",
    seoTitle: "MBA Jobs and Internships from Your Alumni Network",
    seoDescription:
      "Browse internships, full-time roles, research positions and projects posted by alumni and organisations, and apply directly on UniConnect.",
    tagline: "Roles posted by people who want to hire from your network",
    summary: "Internships, full-time roles and research positions posted by alumni and employers.",
    intro: [
      "Many good roles are shared through networks rather than job boards. On UniConnect, alumni and organisations post opportunities directly to the people they want to hire.",
      "Students apply on the platform, and employers review applications in one place.",
    ],
    howItWorks: [
      { title: "Employers post", desc: "Organisations and alumni post internships, jobs, research roles and projects." },
      { title: "Students apply", desc: "Filter the feed and apply with a short note." },
      { title: "Employers review", desc: "Applications are tracked from applied to shortlisted to offered." },
    ],
    benefits: [
      "Roles from your own network",
      "Apply without leaving the platform",
      "Clear application status",
      "Matching roles added to Career GPS each morning",
    ],
    audiences: ["students", "alumni", "employers"],
    faqs: [
      { q: "Who can post opportunities?", a: "Organisations and alumni can post opportunities for students." },
      { q: "Does it cost anything to apply?", a: "No. Students apply for free." },
    ],
  },
  {
    slug: "events",
    name: "Events",
    seoTitle: "University Networking Events, Workshops and Hackathons",
    seoDescription:
      "One feed for networking nights, workshops, hackathons, seminars and recruiting events hosted by organisations, clubs and faculty.",
    tagline: "Every networking night and workshop in one feed",
    summary: "Networking nights, workshops and recruiting events from across the network.",
    intro: [
      "Events get announced in email threads, group chats and notice boards, and it is easy to miss the ones that matter.",
      "On UniConnect, organisations and faculty post events to a single feed with the type, host, date, location and registration details.",
    ],
    howItWorks: [
      { title: "Hosts post events", desc: "Organisations create networking nights, workshops, hackathons and recruiting events." },
      { title: "Members browse", desc: "Filter by type and see dates, location or virtual links up front." },
      { title: "Relevant events surface", desc: "Career GPS adds events that match a student's goal." },
    ],
    benefits: [
      "One place instead of five channels",
      "Filter by event type",
      "Host and registration details up front",
      "Virtual and in-person events",
    ],
    audiences: ["students", "alumni", "employers"],
    faqs: [
      { q: "Who can host events?", a: "Organisations can create and manage events on the platform." },
    ],
  },
  {
    slug: "cofounder-matching",
    name: "Co-founder Matching",
    seoTitle: "Find a Co-founder: Startup Co-founder Matching for MBA Students",
    seoDescription:
      "Find MBA classmates who want to start a company, see their skills and background, and reach out with a personalised introduction.",
    tagline: "Meet the other half of your founding team",
    summary: "Find students whose goal is to found a startup, with their skills and background visible.",
    intro: [
      "Finding a co-founder inside a business school is hard when you do not know who else wants to build. Co-founder matching shows you the students whose career goal is founding or joining a startup.",
      "You can see each person's program, skills and background before you start the conversation.",
    ],
    howItWorks: [
      { title: "Set a founder goal", desc: "Students whose career goal is founding or joining a startup appear in co-founder search." },
      { title: "Browse profiles", desc: "See each person's program, specialisation and skills." },
      { title: "Start talking", desc: "Send a connection request with an AI-drafted introduction." },
    ],
    benefits: [
      "Classmates who have said they want to build",
      "Skills and background visible up front",
      "AI-drafted introductions",
      "Investors and alumni mentors on the same platform",
    ],
    audiences: ["students"],
    faqs: [
      { q: "Who appears in co-founder search?", a: "Students whose career goal mentions founding, startups, entrepreneurship or venture." },
    ],
  },
  {
    slug: "investor-discovery",
    name: "Investor Discovery",
    seoTitle: "Find Startup Investors Through Warm Introductions",
    seoDescription:
      "Browse investor profiles with industries, stage and check size, get AI matches for your startup, and reach investors through warm introductions.",
    tagline: "Warm paths to investors who back founders like you",
    summary: "Investor profiles with focus, stage and check size, plus AI-matched warm introductions.",
    intro: [
      "Investors say they prefer warm introductions, but students rarely know anyone who knows them. Investors on UniConnect publish their focus industries, preferred stages and typical check size.",
      "Founders see which investors fit, and investors get deal flow from the university network matched to their thesis.",
    ],
    howItWorks: [
      { title: "Investors publish a thesis", desc: "Industries, stage and check size on their profile." },
      { title: "AI matches both sides", desc: "Founders see thesis-aligned investors; investors see matching startups and founders." },
      { title: "Connect warmly", desc: "Reach out with an AI-drafted introduction that explains the fit." },
    ],
    benefits: [
      "Investor focus and stage visible up front",
      "AI matching in both directions",
      "Introductions that explain the fit",
      "Deal flow from students, alumni and faculty research",
    ],
    audiences: ["students", "alumni", "investors"],
    faqs: [
      { q: "Is UniConnect a fundraising platform?", a: "No. UniConnect helps founders and investors find and meet each other. Any investment happens outside the platform." },
    ],
  },
  {
    slug: "research-collaboration",
    name: "Research Collaboration",
    seoTitle: "Research Collaboration Platform for Faculty and Students",
    seoDescription:
      "Faculty find students aligned with their research, alumni collaborators and industry partners. Students discover research projects that fit their interests.",
    tagline: "Connect research with the people who can advance it",
    summary: "Faculty find aligned students, collaborators and industry partners for their research.",
    intro: [
      "Faculty research often needs student assistants, industry partners and practitioners, and these people rarely meet by chance.",
      "UniConnect's Faculty Advisor recommends students whose interests match a faculty member's research, along with alumni and industry collaborators.",
    ],
    howItWorks: [
      { title: "Describe your research", desc: "Faculty add research areas and current projects to their profile." },
      { title: "Get recommendations", desc: "The AI suggests aligned students, alumni and partners." },
      { title: "Collaborate", desc: "Track collaborations and message collaborators on the platform." },
    ],
    benefits: [
      "Students matched to research interests",
      "Alumni and industry collaborators",
      "Collaboration tracking",
      "Visibility for research with commercial potential",
    ],
    audiences: ["faculty", "students", "investors"],
    faqs: [
      { q: "Can students find research opportunities?", a: "Yes. Research positions appear in the opportunity feed and faculty can reach out to matched students." },
    ],
  },
];

export function getFeature(slug: string): Feature | undefined {
  return FEATURES.find((f) => f.slug === slug);
}

export type AudienceKey = "students" | "alumni" | "faculty" | "investors" | "employers" | "universities";

export const AUDIENCE_PAGES: { key: AudienceKey; href: string; label: string }[] = [
  { key: "students", href: "/for-students", label: "Students" },
  { key: "alumni", href: "/for-alumni", label: "Alumni" },
  { key: "faculty", href: "/for-faculty", label: "Faculty" },
  { key: "investors", href: "/for-investors", label: "Investors" },
  { key: "employers", href: "/for-employers", label: "Employers" },
  { key: "universities", href: "/for-universities", label: "Universities" },
];

export function featuresFor(audience: Feature["audiences"][number]): Feature[] {
  return FEATURES.filter((f) => f.audiences.includes(audience));
}

export const GENERAL_FAQS: Faq[] = [
  { q: "What is UniConnect AI?", a: "UniConnect AI is a networking platform for business school communities. It connects MBA students with alumni, mentors, faculty, investors and employers, and uses AI to recommend who to meet, draft introductions and build career roadmaps." },
  { q: "Who is UniConnect for?", a: "Five types of member: students, alumni, faculty, investors and organisations (employers, clubs and companies). Universities can also use it to run their alumni and career network." },
  { q: "Is UniConnect free?", a: "Creating an account is free for students, alumni, faculty, investors and organisations. Universities that want to run the platform for their own community can contact us." },
  { q: "What do the AI features do?", a: "There are seven AI agents: Career GPS (career roadmaps), an AI advisor for each member type, an Introduction Writer, and a daily job that adds new matching opportunities to each student's roadmap." },
  { q: "How is my data protected?", a: "Every table is protected by row-level security, so members can only read and change what they are allowed to. Private details such as your email address and phone number are not shown on your public profile. See our privacy policy for details." },
  { q: "Does the AI send messages for me?", a: "No. The AI writes drafts and recommendations. You decide who to contact and what to send." },
  { q: "Can I change my role later?", a: "Your role is set when you sign up. If you signed up with the wrong one, contact us and we will help." },
  { q: "How do I delete my account?", a: "Contact us and we will delete your account and profile data." },
];
