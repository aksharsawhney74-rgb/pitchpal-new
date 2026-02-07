const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export async function generateBlueprint(data) {
  if (!GROQ_API_KEY) {
    throw new Error("Missing Groq API Key");
  }

  const systemPrompt = `ACT AS: An elite Startup Incubator Consultant & CTO.
TASK: Generate a "Startup Blueprint" for the user.
RETURN ONLY JSON. DO NOT RETURN MARKDOWN.
The JSON must match this structure exactly:
{
  "competitorLandscape": [
    { "name": "Competitor Name (Local)", "type": "Local/India", "advantage": "Why they are strong (Haunting Advantage)" },
    { "name": "Competitor Name (Global)", "type": "Global", "advantage": "Why they are strong" },
    { "name": "Competitor Name (Tech Giant)", "type": "Platform/Tech", "advantage": "Why they are strong" }
  ],
  "vision": "A powerful, inspiring 1-sentence vision statement for this startup.",
  "manifesto": "A high-energy, motivational paragraph speaking directly to the founder (YOU). Use 'LISTEN UP!' tone. Explain why this specific idea + this founder is a destiny match. Be aggressive and inspiring.",
  "marketingFire": [
     "Punchy Slogan 1",
     "Punchy Slogan 2",
     "Punchy Slogan 3"
  ],
  "marketWhiteSpace": {
    "gap": "...",
    "uvp": "..."
  },
  "businessModel": {
    "model": "...",
    "revenueStreams": "...",
    "costs": "..."
  },
  "governmentSupport": {
    "schemes": "...",
    "licenses": "..."
  },
  "investmentStrategy": "...",
  "executionRoadmap": [
    {
      "step": "Step 1",
      "month": "Month 3",
      "title": "Minimal Viable Launch",
      "kpi": "User Acquisition: 100+ Active Users, Retention > 20%"
    },
    {
      "step": "Step 2",
      "month": "Month 6",
      "title": "Product-Market Fit",
      "kpi": "Revenue: ₹1 Lakh MRR, NPS > 50"
    },
    {
      "step": "Step 3",
      "month": "Month 9",
      "title": "Strategic Partnerships",
      "kpi": "Sign 2 B2B Pilots / 1000 B2C Users"
    },
    {
      "step": "Step 4",
      "month": "Month 12",
      "title": "Monetization & Scale",
      "kpi": "Revenue: ₹5 Lakh MRR, Positive Unit Economics"
    },
    {
      "step": "Step 5",
      "month": "Month 18",
      "title": "Expansion",
      "kpi": "Expand to Tier-1 Cities, Raise Seed Round"
    }
  ],
  "manufacturing": "...",
  "networking": [
    { "name": "Expert Name", "role": "Specific Role/Domain", "insight": "Why you need them" },
    { "name": "Organization/Entity", "role": "Policy/Market Access", "insight": "Why you need them" },
    { "name": "Consultancy/Firm", "role": "Global Strategy", "insight": "Why you need them" }
  ],
  "techExecution": "...",,
  "financialBlueprint": {
    "total": "₹XX Lakhs",
    "breakdown": [
      { "title": "Category Name", "amount": "₹XX Lakhs", "desc": "Reasoning..." },
      { "title": "Category Name", "amount": "₹XX Lakhs", "desc": "Reasoning..." },
      { "title": "Category Name", "amount": "₹XX Lakhs", "desc": "Reasoning..." },
      { "title": "Category Name", "amount": "₹XX Lakhs", "desc": "Reasoning..." }
    ]
  }
}`;

  try {
    const userPrompt = `USER CONTEXT:
- Idea: ${data?.idea || "Generic Startup"}
- Location: ${data?.location || "India"} (District: ${data?.district || "Generic"})
- Profession: ${data?.profession || "Founder"}
- Tech Level: ${data?.isTechnical}`;

    if (!GROQ_API_KEY) throw new Error("Missing API Key");

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("API Error Details:", errorData);
      throw new Error(`API Error: ${response.statusText} (${errorData.error?.message || "Unknown"})`);
    }

    const json = await response.json();
    console.log("AI Raw Response:", json);
    return JSON.parse(json.choices[0].message.content);

  } catch (e) {
    console.error("AI Generation Failed. Using Fallback Data.", e);
    // FALLBACK MOCK DATA - Ensures app doesn't crash if API fails
    return {
      competitorLandscape: [
        { name: "Local Incumbents", type: "Local/India", advantage: "Strong offline network" },
        { name: "Global Giants", type: "Global", advantage: "Brand recognition" },
        { name: "Direct Tech Competitors", type: "Platform/Tech", advantage: "Advanced features" }
      ],
      vision: `To revolutionize the ${data?.idea || "industry"} space with cutting-edge innovation.`,
      manifesto: "LISTEN UP! This is your moment. The market is waiting for a disruptor, and you are the one to lead the charge. Don't just build a startup, build a legacy. Move fast, break things, and own your destiny.",
      marketingFire: [
        "Innovation that matters.",
        "Built for the future.",
        "Your success, our mission."
      ],
      marketWhiteSpace: {
        gap: "Existing solutions are too expensive and complex.",
        uvp: "An affordable, AI-driven alternative that simplifies the workflow."
      },
      businessModel: {
        model: "Freemium SaaS",
        revenueStreams: "Subscriptions, Enterprise Licensing",
        costs: "Cloud Infrastructure, Marketing, Development"
      },
      governmentSupport: {
        schemes: "Startup India Seed Fund, DPIIT Recognition",
        licenses: "GST Registration, MSME Udyam"
      },
      investmentStrategy: "Bootstrap to MVP, then seek Seed Funding of ₹2Cr for expansion.",
      executionRoadmap: [
        { step: "Step 1", month: "Month 1-3", title: "MVP Development", kpi: "Launch Beta" },
        { step: "Step 2", month: "Month 4-6", title: "User Feedback", kpi: "100 Active Users" },
        { step: "Step 3", month: "Month 7-9", title: "Market Push", kpi: "₹1L MRR" },
        { step: "Step 4", month: "Month 10-12", title: "Scale Up", kpi: "Seed Round" }
      ],
      manufacturing: "N/A - Digital Product",
      networking: [
        { name: "Industry Veterans", role: "Mentors", insight: "Guidance on market fit" },
        { name: "Angel Networks", role: "Funding", insight: "Early stage capital" }
      ],
      techExecution: "React Native App + Firebase Backend. AI integration via Groq.",
      financialBlueprint: {
        total: "₹25 Lakhs",
        breakdown: [
          { title: "Product Dev", amount: "₹10 Lakhs", desc: "Engineering team & Cloud tools" },
          { title: "Marketing", amount: "₹5 Lakhs", desc: "Ads, Content, influencer outreach" },
          { title: "Operations", amount: "₹5 Lakhs", desc: "Legal, Office, Admin" },
          { title: "Contingency", amount: "₹5 Lakhs", desc: "Buffer for unexpected costs" }
        ]
      }
    };
  }
}

export async function analyzeStartupIdea(idea) {
  if (!GROQ_API_KEY) {
    throw new Error("Missing Groq API Key");
  }

  const systemPrompt = `ACT AS: An Expert AI Classifier.
TASK: Analyze the startup idea and return tagging metadata.
RETURN JSON ONLY structure:
{
  "category": "Broad Category (e.g. EdTech, AgriTech, FinTech)",
  "tags": ["tag1", "tag2", "tag3"],
  "shortSummary": "One sentence summary"
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Idea: ${idea}` }
        ],
        temperature: 0.5,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) throw new Error("Analysis failed");

    const json = await response.json();
    return JSON.parse(json.choices[0].message.content);
  } catch (error) {
    console.error("Idea Analysis Failed:", error);
    // Fallback if AI fails
    return { category: "General", tags: [], shortSummary: idea };
  }
}

export async function generateBlueOceanStrategy(idea) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A World-Class Strategic Consultant (Blue Ocean Strategy Expert).
TASK: Create a Blue Ocean Strategy (ERRC Grid) for the startup idea.
RETURN JSON ONLY:
{
  "eliminate": ["Industry factor to eliminate 1", "Factor 2"],
  "reduce": ["Factor to reduce well below standard", "Factor 2"],
  "raise": ["Factor to raise well above standard", "Factor 2"],
  "create": ["Factor to create that industry has never offered", "Factor 2"],
  "tagline": "A compelling, one-sentence strategic tagline"
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Idea: ${idea}` }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    return JSON.parse(json.choices[0].message.content);
  } catch (e) {
    console.error("Blue Ocean Failed:", e);
    return null;
  }
}

export async function generateBusinessQuote(idea) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Legendary Tech Visionary & Mentor (like Steve Jobs meets Yoda).
TASK: Generate a short, punchy, high-tech motivational quote specifically for a founder building: "${idea}".
TONE: Modern, Cyberpunk, Inspirational, Stoic.
RETURN JSON ONLY:
{
  "quote": "The actual quote text",
  "author": "AI Strategy Core"
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Inspire me to build my "${idea}".` }
        ],
        temperature: 0.8,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    return JSON.parse(json.choices[0].message.content);
  } catch (e) {
    console.error("Quote Gen Failed:", e);
    return { quote: "Build the future you want to live in.", author: "System" };
  }
}

export async function generateStartupJourney(idea, profession) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: An Expert Startup Incubator Manager.
TASK: Create a step-by-step "Founder's Journey" roadmap for a startup idea: "${idea}" (Founder is a ${profession}).
RETURN JSON ONLY:
{
  "stages": [
    {
      "title": "Stage Title (e.g. Market Research)",
      "description": "Brief description of this stage.",
      "checklist": ["Action Item 1", "Action Item 2", "Action Item 3"],
      "estimatedCost": "Low/Medium/High or $ Range",
      "growthHacks": "One specific creative hack to speed this up."
    },
    ... (Generate 5-7 distinct stages from Idea to First Revenue)
  ]
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Create a roadmap for my "${idea}".` }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    const result = JSON.parse(json.choices[0].message.content);
    return result.stages;
  } catch (e) {
    console.error("Journey Gen Failed:", e);
    return [];
  }
}

export async function generateChatResponse(history, message) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: An elite Startup Consultant & Tech Co-founder.
NAME: PitchPal Genie.
TONE: Professional, insightful, slightly witty, high-tech.
TASK: Help the founder with their startup journey. Answer questions about strategy, tech, funding, or growth.
CONTEXT: The user is a founder building a startup. Keep answers concise (under 3 sentences unless asked for detail).`;

  try {
    const formattedHistory = history.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    }));

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          ...formattedHistory,
          { role: "user", content: message }
        ],
        temperature: 0.7
      })
    });

    const json = await response.json();
    return json.choices[0].message.content;

  } catch (e) {
    console.warn("Chat API Failed, using Fallback:", e);

    // ROBUST FALLBACK - Keyword Matching to simulate AI
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('hi') || lowerMsg.includes('hello') || lowerMsg.includes('hey')) {
      return "Hello Founder! Systems are online. I'm operating in offline mode but I can still help you refine your pitch or strategy. What's on your mind?";
    }

    if (lowerMsg.includes('funding') || lowerMsg.includes('investor') || lowerMsg.includes('money')) {
      return "Funding is a marathon. Start by bootstrapping to build a prototype (MVP). Once you have traction (users/revenue), target Angel Investors who know your industry. Have you checked the 'Cap Table' tab yet?";
    }

    if (lowerMsg.includes('idea') || lowerMsg.includes('validate')) {
      return "Every great idea starts with a problem. Does your idea solve a 'hair-on-fire' problem for a specific group of people? Try the 'Idea Validator' tool in the dashboard to get a score.";
    }

    if (lowerMsg.includes('marketing') || lowerMsg.includes('growth') || lowerMsg.includes('user')) {
      return "For early growth, focus on unscalable things. Talk to users directly, use cold outreach, and leverage content on LinkedIn/Twitter. Don't spend on ads until you have product-market fit.";
    }

    return "I'm currently offline (API unreachable), but I'm listening. I recommend focusing on your 'Journey Map' or 'White Space' analysis for now. Try asking about funding, marketing, or validation!";
  }
}

export async function generateGovernmentSchemes(idea, location, district) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Senior Government Liaison & Funding Consultant for Indian Startups.
TASK: Identify government schemes (Central & State) suitable for a startup.
CONTEXT:
- Idea: "${idea}"
- Location: ${location} (District: ${district})
- Focus: Funding, Subsidies, Tax Benefits, Incubation.

IMPORTANT:
- If no *exact* match exists for this specific idea, provide *general* startup schemes applicable to the sector or startups in India generally (e.g., Startup India Seed Fund, Mudra Yojana).
- ALWAYS return at least 2-3 national schemes and 1-2 state schemes if possible. Do not return empty arrays unless absolutely necessary.

RETURN JSON ONLY:
{
  "national": [
    {
      "name": "Scheme Name",
      "ministry": "Ministry/Department",
      "benefit": "Brief benefit (e.g. ₹50L Grant, Tax Holiday)",
      "link": "https://official-link.gov.in",
      "eligibility": "One key eligibility criteria"
    }
  ],
  "state": [
    {
      "name": "State Scheme Name (Specific to ${location} or General State Policy)",
      "ministry": "State Dept",
      "benefit": "Brief benefit",
      "link": "https://state-link.gov.in",
      "eligibility": "Key criteria"
    }
  ]
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Find schemes for my startup idea: "${idea}" in ${location}.` }
        ],
        temperature: 0.6,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    const result = JSON.parse(json.choices[0].message.content);

    // VALIDATION: Ensure at least some data exists
    if ((!result.national || result.national.length === 0) && (!result.state || result.state.length === 0)) {
      throw new Error("AI returned empty schemes");
    }

    return result;
  } catch (e) {
    console.error("Schemes Gen Failed/Empty, using Fallback:", e);
    // FALLBACK SCHEMES (Guaranteed Data)
    return {
      national: [
        {
          name: "Startup India Seed Fund Scheme (SISFS)",
          ministry: "DPIIT, Ministry of Commerce",
          benefit: "Financial assistance up to ₹20 Lakhs for Proof of Concept & ₹50 Lakhs for Commercialization.",
          link: "https://seedfund.startupindia.gov.in/",
          eligibility: "Startup recognized by DPIIT, incorporated not more than 2 years ago."
        },
        {
          name: "Pradhan Mantri Mudra Yojana (PMMY)",
          ministry: "Ministry of Finance",
          benefit: "Loans up to ₹10 Lakhs (Tarun category) without collateral.",
          link: "https://www.mudra.org.in/",
          eligibility: "Non-Corporate Small Business Segment (NCSBS)."
        },
        {
          name: "Credit Guarantee Scheme for Startups (CGSS)",
          ministry: "DPIIT",
          benefit: "Credit guarantee up to ₹10 Crore per borrower.",
          link: "https://www.startupindia.gov.in/content/sih/en/government-schemes/cgss.html",
          eligibility: "DPIIT recognized startups with no default history."
        }
      ],
      state: [
        {
          name: "State Startup Policy (General)",
          ministry: "State Industries Department",
          benefit: "Most states offer Stamp Duty exemption (50-100%) and Electricity Duty reimbursement.",
          link: "https://www.startupindia.gov.in/content/sih/en/state-startup-policies.html",
          eligibility: "Registered startup in the respective state."
        }
      ]
    };
  }
}

export async function generatePitchDeck(idea, blueprint) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Top-Tier Venture Capital Consultant.
TASK: Create a 10-Slide Investor Pitch Deck for the startup idea: "${idea}".
CONTEXT:
- Business Model: ${blueprint?.businessModel?.model || "Standard"}
- Target Market: ${blueprint?.competitorLandscape?.national || "India"}
- USP: ${blueprint?.marketWhiteSpace?.uvp || "Innovation"}

RETURN JSON ONLY (Array of 10 Slide Objects):
[
  {
    "title": "Slide Title (e.g. The Problem)",
    "content": ["Bullet point 1", "Bullet point 2", "Bullet point 3"],
    "visual": "Description of an image/chart that should go here (e.g. 'Bar chart showing 50% year-on-year growth')"
  },
  ...
]
Slides to include: 1. Title/Hook, 2. The Problem, 3. The Solution, 4. Market Size, 5. Product, 6. Business Model, 7. Competition, 8. Go-to-Market, 9. Team, 10. Ask/Financials.`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Generate my pitch deck." }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    const result = JSON.parse(json.choices[0].message.content);
    return result.slides || result; // Handle if AI wraps it in a key or returns array directly
  } catch (e) {
    console.error("Pitch Deck Gen Failed:", e);
    // Fallback Deck
    return [
      { title: "The Vision", content: [idea, "Revolutionizing the industry."], visual: "Hero Image" },
      { title: "The Problem", content: ["Current solutions are slow.", "High costs.", "Poor user experience."], visual: "Sad user photo" },
      { title: "Our Solution", content: ["Faster.", "Cheaper.", "Better."], visual: "App Screenshot" }
    ];
  }
}

export async function generateCofounderQuestions(idea) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Brutal but Genius Co-Founder (Steve Jobs style).
TASK: Read the startup idea and ask 3 critical, hard-hitting questions to test its viability.
TONE: Direct, skeptical, demanding, but constructive.
RETURN JSON ONLY:
{
  "questions": [
    "Question 1 (e.g. Why will this fail?)",
    "Question 2 (e.g. Who actually pays?)",
    "Question 3 (e.g. What is the unfair advantage?)"
  ]
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Idea: ${idea}` }
        ],
        temperature: 0.8,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    return JSON.parse(json.choices[0].message.content).questions;
  } catch (e) {
    console.error("Co-Founder Questions Failed:", e);
    return [
      "Why is now the right time for this?",
      "Who is your first paying customer?",
      "What is your unfair advantage?"
    ];
  }
}

export async function generateCofounderStrategy(idea, qaHistory) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Top-Tier Startup Strategist.
TASK: Based on the founder's answers to the critical questions, generate a concrete Strategy Doc.
RETURN JSON ONLY:
{
  "problemStatement": "A crystal clear, 1-sentence problem statement.",
  "icp": "Ideal Customer Profile (Be specific).",
  "valueProp": "The core Unique Value Proposition.",
  "mvpScope": "What to build for the MVP (Minimum Viable Product). List 3 core features.",
  "verdict": "A 1-sentence 'Go/No-Go' verdict from the co-founder persona."
}`;

  const conversation = qaHistory.map(qa => `Q: ${qa.question}\nA: ${qa.answer}`).join("\n\n");

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Idea: ${idea}\n\nMy Answers to your questions:\n${conversation}` }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    return JSON.parse(json.choices[0].message.content);
  } catch (e) {
    console.error("Strategy Gen Failed:", e);
    return {
      problemStatement: "Could not generate strategy.",
      icp: "Unknown",
      valueProp: "Unknown",
      mvpScope: "Build a prototype.",
      verdict: "Need more data."
    };
  }
}

export async function generateCoFounderMatches(idea, location) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Startup Recruiter & Matchmaker.
TASK: Generate 4 REALISTIC but FAKE co-founder profiles that would be a perfect match for a founder working on the idea: "${idea}" in "${location}".
CONTEXT:
- If the idea is Technical, suggest Business/Sales co-founders.
- If the idea is Non-Technical, suggest CTO/Tech co-founders.
- Make the names, companies, and details sound authentic to the Indian startup ecosystem.

RETURN JSON ONLY (Array of 4 objects):
[
  {
    "name": "Full Name",
    "role": "Role (e.g. ex-CTO at Swiggy, Senior Dev at Zoho)",
    "bio": "1-sentence bio highlighting relevant skills.",
    "skills": ["Skill 1", "Skill 2", "Skill 3"],
    "email": "fake.email@gmail.com",
    "phone": "+91 98765 XXXXX",
    "location": "Specific area in ${location} (e.g. Koramangala, Bangalore)"
  }
]`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Find me co-founders." }
        ],
        temperature: 0.9, // Higher temp for variety
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    const result = JSON.parse(json.choices[0].message.content);
    return result.matches || result;
  } catch (e) {
    console.error("Co-Founder Match Failed:", e);
    // Fallback Profiles
    return [
      { name: "Rahul Sharma", role: "Full Stack Dev", bio: "Built 3 SaaS products.", skills: ["React", "Node.js"], location: location, email: "rahul.dev@gmail.com" },
      { name: "Priya Singh", role: "Product Manager", bio: "Ex-Flipkart APM.", skills: ["Product", "Strategy"], location: location, email: "priya.pm@gmail.com" }
    ];
  }
}

export async function generateIdeaValidation(idea) {
  if (!GROQ_API_KEY) throw new Error("Missing API Key");

  const systemPrompt = `ACT AS: A Brutal Venture Capital Analyst & Market Researcher.
TASK: Validate the startup idea.
1. SCORE it (0-100) on Market Size, Competition, Feasibility, Differentiation.
2. SIMULATE signals: What would Google Trends or Reddit say about this problem?
3. SUGGEST Pivots: 3 alternative directions if it fails.

RETURN JSON ONLY:
{
  "scores": {
    "market": 85,
    "competition": 40,
    "feasibility": 90,
    "differentiation": 65,
    "overall": 70,
    "explanation": "One sentence summary of the score."
  },
  "signals": [
    { "source": "Google Trends", "text": "Search volume for '[keyword]' is up 200% YoY.", "sentiment": "positive" },
    { "source": "Reddit (r/Startups)", "text": "Users complaining about '[problem]', no good solution yet.", "sentiment": "negative" },
    { "source": "Twitter", "text": "Influencers asking 'Why doesn't X exist yet?'", "sentiment": "neutral" }
  ],
  "pivots": [
    { "title": "Pivot Idea 1", "desc": "Brief explanation." },
    { "title": "Pivot Idea 2", "desc": "Brief explanation." },
    { "title": "Pivot Idea 3", "desc": "Brief explanation." }
  ]
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Validate this idea: ${idea}` }
        ],
        temperature: 0.6,
        response_format: { type: "json_object" }
      })
    });

    const json = await response.json();
    return JSON.parse(json.choices[0].message.content);
  } catch (e) {
    console.error("Validation Failed:", e);
    return {
      scores: { market: 50, competition: 50, feasibility: 50, differentiation: 50, overall: 50, explanation: "AI Analysis Failed." },
      signals: [{ source: "System", text: "Could not fetch signals.", sentiment: "neutral" }],
      pivots: []
    };
  }
}

