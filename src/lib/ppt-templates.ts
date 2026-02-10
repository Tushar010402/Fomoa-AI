// Industrial-Grade PPT Templates
// Sector-specific templates with professional layouts, color schemes, and AI prompts

export interface SlideLayout {
  type: 'title' | 'content' | 'two-column' | 'image-left' | 'image-right' | 'chart' | 'table' | 'quote' | 'team' | 'timeline' | 'comparison' | 'stats' | 'process' | 'swot' | 'pricing' | 'contact' | 'bullet-points' | 'image-full' | 'video' | 'funnel' | 'kpi-dashboard'
  title: string
  description: string
  contentHints: string[]
}

export interface ColorScheme {
  primary: string
  secondary: string
  accent: string
  background: string
  text: string
  textLight: string
  gradient?: string[]
}

export interface PptTemplate {
  id: string
  name: string
  displayName: string
  sector: string
  sectorDisplayName: string
  description: string
  icon: string
  slideStructure: SlideLayout[]
  colorScheme: ColorScheme
  aiPromptHints: string[]
  fonts: {
    title: string
    body: string
  }
  isDefault: boolean
}

// Color schemes for different sectors
const colorSchemes: Record<string, ColorScheme> = {
  tech: {
    primary: '#6366F1',
    secondary: '#8B5CF6',
    accent: '#22D3EE',
    background: '#0F172A',
    text: '#F8FAFC',
    textLight: '#94A3B8',
    gradient: ['#6366F1', '#8B5CF6', '#A855F7']
  },
  healthcare: {
    primary: '#10B981',
    secondary: '#06B6D4',
    accent: '#34D399',
    background: '#FFFFFF',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#10B981', '#06B6D4']
  },
  finance: {
    primary: '#1E40AF',
    secondary: '#3B82F6',
    accent: '#F59E0B',
    background: '#FFFFFF',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#1E40AF', '#3B82F6']
  },
  education: {
    primary: '#7C3AED',
    secondary: '#A855F7',
    accent: '#F472B6',
    background: '#FEFCE8',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#7C3AED', '#A855F7']
  },
  marketing: {
    primary: '#EC4899',
    secondary: '#F43F5E',
    accent: '#FB923C',
    background: '#FFFFFF',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#EC4899', '#F43F5E', '#FB923C']
  },
  realEstate: {
    primary: '#059669',
    secondary: '#0D9488',
    accent: '#F59E0B',
    background: '#FFFFFF',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#059669', '#0D9488']
  },
  legal: {
    primary: '#1F2937',
    secondary: '#4B5563',
    accent: '#B45309',
    background: '#FFFBEB',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#1F2937', '#4B5563']
  },
  manufacturing: {
    primary: '#DC2626',
    secondary: '#EA580C',
    accent: '#FBBF24',
    background: '#FFFFFF',
    text: '#1E293B',
    textLight: '#64748B',
    gradient: ['#DC2626', '#EA580C']
  }
}

// All templates
export const pptTemplates: PptTemplate[] = [
  // TECH SECTOR
  {
    id: 'tech-startup-pitch',
    name: 'startup-pitch',
    displayName: 'Startup Pitch Deck',
    sector: 'tech',
    sectorDisplayName: 'Technology & IT',
    description: 'Professional pitch deck for startups seeking investment',
    icon: 'Rocket',
    slideStructure: [
      { type: 'title', title: 'Title Slide', description: 'Company name and tagline', contentHints: ['Company name', 'One-line value proposition', 'Founder names'] },
      { type: 'content', title: 'Problem', description: 'The problem you solve', contentHints: ['Market pain point', 'Current solutions limitations', 'Real statistics on problem impact'] },
      { type: 'content', title: 'Solution', description: 'Your product/service solution', contentHints: ['How you solve the problem', 'Key differentiators', 'Technology stack'] },
      { type: 'stats', title: 'Market Opportunity', description: 'TAM, SAM, SOM analysis', contentHints: ['Total Addressable Market with real numbers', 'Serviceable market size', 'Growth projections'] },
      { type: 'image-right', title: 'Product Demo', description: 'Product screenshots or demo', contentHints: ['Key features', 'User interface', 'Workflow demonstration'] },
      { type: 'chart', title: 'Traction', description: 'Growth metrics and milestones', contentHints: ['User growth', 'Revenue metrics', 'Key milestones achieved'] },
      { type: 'comparison', title: 'Competitive Advantage', description: 'Market positioning', contentHints: ['Competitor comparison', 'Unique selling points', 'Barriers to entry'] },
      { type: 'process', title: 'Business Model', description: 'Revenue streams', contentHints: ['Pricing model', 'Customer acquisition cost', 'Lifetime value'] },
      { type: 'team', title: 'Team', description: 'Founding team and advisors', contentHints: ['Founder backgrounds', 'Key hires', 'Advisory board'] },
      { type: 'stats', title: 'The Ask', description: 'Investment details', contentHints: ['Funding amount', 'Use of funds', 'Milestones with this round'] },
      { type: 'contact', title: 'Contact', description: 'Contact information', contentHints: ['Email', 'Website', 'LinkedIn'] }
    ],
    colorScheme: colorSchemes.tech,
    aiPromptHints: [
      'Include real funding statistics from similar startups',
      'Reference actual market research reports (Gartner, CB Insights, etc.)',
      'Use real competitor names and their valuations',
      'Include recent industry news and trends',
      'Add specific growth percentages from comparable companies'
    ],
    fonts: { title: 'Inter', body: 'Inter' },
    isDefault: true
  },
  {
    id: 'tech-product-launch',
    name: 'product-launch',
    displayName: 'Product Launch',
    sector: 'tech',
    sectorDisplayName: 'Technology & IT',
    description: 'Launch announcement for new tech products',
    icon: 'Zap',
    slideStructure: [
      { type: 'title', title: 'Product Announcement', description: 'Product name and launch date', contentHints: ['Product name', 'Launch date', 'Tagline'] },
      { type: 'content', title: 'The Vision', description: 'Why we built this', contentHints: ['Market need', 'Our approach', 'Impact goals'] },
      { type: 'stats', title: 'Key Features', description: 'Top features with metrics', contentHints: ['Feature 1 with benefit', 'Feature 2 with metrics', 'Feature 3 with comparison'] },
      { type: 'image-full', title: 'Product Showcase', description: 'Visual product demo', contentHints: ['Main interface', 'Key workflows', 'Unique elements'] },
      { type: 'comparison', title: 'Before & After', description: 'Transformation comparison', contentHints: ['Old way problems', 'New way benefits', 'Time/cost savings'] },
      { type: 'chart', title: 'Performance', description: 'Speed and efficiency metrics', contentHints: ['Performance benchmarks', 'Comparison with alternatives', 'Real test results'] },
      { type: 'pricing', title: 'Pricing Plans', description: 'Pricing tiers and features', contentHints: ['Free tier', 'Pro tier', 'Enterprise tier'] },
      { type: 'timeline', title: 'Roadmap', description: 'Future development plans', contentHints: ['Q1 features', 'Q2 features', 'Long-term vision'] },
      { type: 'contact', title: 'Get Started', description: 'Call to action', contentHints: ['Sign up link', 'Demo request', 'Contact sales'] }
    ],
    colorScheme: colorSchemes.tech,
    aiPromptHints: [
      'Include specific performance metrics (speed improvements, efficiency gains)',
      'Reference real competitor products for comparison',
      'Use actual pricing from similar products in the market',
      'Include beta testing results if applicable'
    ],
    fonts: { title: 'Inter', body: 'Inter' },
    isDefault: false
  },

  // HEALTHCARE SECTOR
  {
    id: 'healthcare-research',
    name: 'medical-research',
    displayName: 'Medical Research Presentation',
    sector: 'healthcare',
    sectorDisplayName: 'Healthcare',
    description: 'Academic medical research presentation format',
    icon: 'Microscope',
    slideStructure: [
      { type: 'title', title: 'Research Title', description: 'Study title and authors', contentHints: ['Study title', 'Author names and affiliations', 'Date'] },
      { type: 'content', title: 'Abstract', description: 'Study summary', contentHints: ['Objective', 'Methods summary', 'Key findings'] },
      { type: 'content', title: 'Background', description: 'Literature review', contentHints: ['Current knowledge', 'Research gap', 'Study rationale'] },
      { type: 'content', title: 'Objectives', description: 'Study aims', contentHints: ['Primary objective', 'Secondary objectives', 'Hypothesis'] },
      { type: 'process', title: 'Methodology', description: 'Study design and methods', contentHints: ['Study design', 'Patient population', 'Data collection methods'] },
      { type: 'table', title: 'Patient Demographics', description: 'Study population characteristics', contentHints: ['Age distribution', 'Gender ratio', 'Baseline characteristics'] },
      { type: 'chart', title: 'Results - Primary Outcome', description: 'Main findings', contentHints: ['Primary endpoint results', 'Statistical significance', 'Confidence intervals'] },
      { type: 'chart', title: 'Results - Secondary Outcomes', description: 'Additional findings', contentHints: ['Secondary endpoints', 'Subgroup analyses', 'Safety data'] },
      { type: 'content', title: 'Discussion', description: 'Interpretation of results', contentHints: ['Key findings interpretation', 'Comparison with literature', 'Clinical implications'] },
      { type: 'bullet-points', title: 'Limitations', description: 'Study limitations', contentHints: ['Design limitations', 'Population limitations', 'Generalizability'] },
      { type: 'content', title: 'Conclusions', description: 'Key takeaways', contentHints: ['Main conclusions', 'Clinical recommendations', 'Future research'] },
      { type: 'content', title: 'References', description: 'Citations', contentHints: ['Key references', 'Funding disclosure', 'Conflicts of interest'] }
    ],
    colorScheme: colorSchemes.healthcare,
    aiPromptHints: [
      'Use proper medical terminology and abbreviations',
      'Include real statistical measures (p-values, CI, OR, RR)',
      'Reference actual published studies in the field',
      'Follow CONSORT/STROBE guidelines format',
      'Include real FDA approval dates where relevant'
    ],
    fonts: { title: 'Roboto', body: 'Roboto' },
    isDefault: true
  },
  {
    id: 'healthcare-patient-education',
    name: 'patient-education',
    displayName: 'Patient Education',
    sector: 'healthcare',
    sectorDisplayName: 'Healthcare',
    description: 'Easy-to-understand patient health information',
    icon: 'Heart',
    slideStructure: [
      { type: 'title', title: 'Health Topic', description: 'Condition or procedure name', contentHints: ['Topic title', 'Healthcare provider info', 'Date'] },
      { type: 'content', title: 'What Is It?', description: 'Simple explanation', contentHints: ['Definition in simple terms', 'How common it is', 'Who is affected'] },
      { type: 'image-left', title: 'How It Works', description: 'Visual explanation', contentHints: ['Anatomy overview', 'How the condition develops', 'Risk factors'] },
      { type: 'bullet-points', title: 'Symptoms', description: 'Warning signs', contentHints: ['Common symptoms', 'When to seek help', 'Emergency signs'] },
      { type: 'process', title: 'Diagnosis', description: 'How it\'s diagnosed', contentHints: ['Tests and exams', 'What to expect', 'Timeline'] },
      { type: 'comparison', title: 'Treatment Options', description: 'Available treatments', contentHints: ['Medication options', 'Procedures', 'Lifestyle changes'] },
      { type: 'bullet-points', title: 'Prevention', description: 'How to prevent', contentHints: ['Lifestyle tips', 'Screening recommendations', 'Risk reduction'] },
      { type: 'content', title: 'Living With It', description: 'Daily management', contentHints: ['Daily care tips', 'Support resources', 'Follow-up care'] },
      { type: 'contact', title: 'Questions?', description: 'Contact information', contentHints: ['Healthcare team contact', 'Emergency numbers', 'Resources'] }
    ],
    colorScheme: colorSchemes.healthcare,
    aiPromptHints: [
      'Use 6th-grade reading level language',
      'Include real statistics from CDC, WHO, or medical associations',
      'Avoid medical jargon or explain terms clearly',
      'Reference actual support organizations and resources'
    ],
    fonts: { title: 'Roboto', body: 'Roboto' },
    isDefault: false
  },

  // FINANCE SECTOR
  {
    id: 'finance-investor-report',
    name: 'investor-report',
    displayName: 'Investor Report',
    sector: 'finance',
    sectorDisplayName: 'Finance & Business',
    description: 'Quarterly or annual investor presentation',
    icon: 'TrendingUp',
    slideStructure: [
      { type: 'title', title: 'Investor Report', description: 'Company and period', contentHints: ['Company name', 'Reporting period', 'Report date'] },
      { type: 'kpi-dashboard', title: 'Executive Summary', description: 'Key metrics at a glance', contentHints: ['Revenue', 'EBITDA', 'Growth rate', 'Key achievements'] },
      { type: 'chart', title: 'Revenue Performance', description: 'Revenue trends', contentHints: ['Quarterly revenue', 'YoY comparison', 'Revenue by segment'] },
      { type: 'chart', title: 'Profitability', description: 'Profit margins', contentHints: ['Gross margin', 'Operating margin', 'Net income'] },
      { type: 'table', title: 'Financial Highlights', description: 'Key financial metrics', contentHints: ['Income statement summary', 'Balance sheet highlights', 'Cash flow'] },
      { type: 'chart', title: 'Market Performance', description: 'Stock performance', contentHints: ['Stock price trend', 'Market cap', 'Trading volume'] },
      { type: 'process', title: 'Strategic Initiatives', description: 'Current strategies', contentHints: ['Growth initiatives', 'Cost optimization', 'Market expansion'] },
      { type: 'stats', title: 'Operational Metrics', description: 'KPIs and metrics', contentHints: ['Customer metrics', 'Efficiency ratios', 'Market share'] },
      { type: 'chart', title: 'Guidance', description: 'Future outlook', contentHints: ['Revenue guidance', 'Margin expectations', 'Investment plans'] },
      { type: 'content', title: 'Risk Factors', description: 'Key risks', contentHints: ['Market risks', 'Operational risks', 'Regulatory considerations'] },
      { type: 'contact', title: 'Investor Relations', description: 'Contact info', contentHints: ['IR contact', 'Upcoming events', 'Resources'] }
    ],
    colorScheme: colorSchemes.finance,
    aiPromptHints: [
      'Include real financial metrics and ratios',
      'Reference actual market indices (S&P 500, NASDAQ, etc.)',
      'Use industry-standard financial terminology',
      'Include real economic indicators and forecasts',
      'Reference actual analyst reports where applicable'
    ],
    fonts: { title: 'Roboto', body: 'Roboto' },
    isDefault: true
  },
  {
    id: 'finance-budget-proposal',
    name: 'budget-proposal',
    displayName: 'Budget Proposal',
    sector: 'finance',
    sectorDisplayName: 'Finance & Business',
    description: 'Annual or project budget presentation',
    icon: 'DollarSign',
    slideStructure: [
      { type: 'title', title: 'Budget Proposal', description: 'Title and fiscal year', contentHints: ['Proposal title', 'Fiscal year', 'Department'] },
      { type: 'content', title: 'Executive Summary', description: 'Budget overview', contentHints: ['Total budget request', 'Key priorities', 'Expected outcomes'] },
      { type: 'chart', title: 'Historical Spending', description: 'Past budget performance', contentHints: ['3-year trend', 'Variance analysis', 'Lessons learned'] },
      { type: 'table', title: 'Budget Breakdown', description: 'Detailed allocation', contentHints: ['Personnel costs', 'Operating expenses', 'Capital expenditures'] },
      { type: 'comparison', title: 'Year-over-Year Comparison', description: 'Budget changes', contentHints: ['New initiatives', 'Eliminated items', 'Net change'] },
      { type: 'chart', title: 'Revenue Projections', description: 'Expected income', contentHints: ['Revenue sources', 'Growth assumptions', 'Sensitivity analysis'] },
      { type: 'process', title: 'Key Initiatives', description: 'Strategic investments', contentHints: ['Initiative 1 with cost', 'Initiative 2 with ROI', 'Timeline'] },
      { type: 'stats', title: 'ROI Analysis', description: 'Return expectations', contentHints: ['Expected returns', 'Payback period', 'NPV/IRR'] },
      { type: 'content', title: 'Risk Mitigation', description: 'Budget risks', contentHints: ['Contingency plans', 'Risk factors', 'Mitigation strategies'] },
      { type: 'contact', title: 'Approval Request', description: 'Next steps', contentHints: ['Decision needed', 'Timeline', 'Contact person'] }
    ],
    colorScheme: colorSchemes.finance,
    aiPromptHints: [
      'Use actual industry benchmark costs',
      'Include realistic inflation assumptions',
      'Reference real market rates for salaries and supplies',
      'Include actual ROI examples from similar projects'
    ],
    fonts: { title: 'Roboto', body: 'Roboto' },
    isDefault: false
  },

  // EDUCATION SECTOR
  {
    id: 'education-course-overview',
    name: 'course-overview',
    displayName: 'Course Overview',
    sector: 'education',
    sectorDisplayName: 'Education & Training',
    description: 'Course syllabus and overview presentation',
    icon: 'BookOpen',
    slideStructure: [
      { type: 'title', title: 'Course Title', description: 'Course name and instructor', contentHints: ['Course name', 'Instructor name', 'Term/Semester'] },
      { type: 'content', title: 'Course Description', description: 'What the course covers', contentHints: ['Course overview', 'Prerequisites', 'Target audience'] },
      { type: 'bullet-points', title: 'Learning Objectives', description: 'What students will learn', contentHints: ['Objective 1', 'Objective 2', 'Objective 3', 'Objective 4'] },
      { type: 'timeline', title: 'Course Schedule', description: 'Weekly/module breakdown', contentHints: ['Week 1-4 topics', 'Week 5-8 topics', 'Week 9-12 topics'] },
      { type: 'table', title: 'Grading Structure', description: 'Assessment breakdown', contentHints: ['Assignments percentage', 'Exams percentage', 'Projects percentage'] },
      { type: 'bullet-points', title: 'Required Materials', description: 'Textbooks and resources', contentHints: ['Required textbooks', 'Software needed', 'Additional resources'] },
      { type: 'content', title: 'Course Policies', description: 'Attendance and conduct', contentHints: ['Attendance policy', 'Late work policy', 'Academic integrity'] },
      { type: 'process', title: 'How to Succeed', description: 'Study tips', contentHints: ['Study strategies', 'Office hours', 'Support resources'] },
      { type: 'contact', title: 'Contact Information', description: 'Instructor availability', contentHints: ['Office location', 'Office hours', 'Email'] }
    ],
    colorScheme: colorSchemes.education,
    aiPromptHints: [
      'Include actual textbook recommendations with ISBNs',
      'Reference real learning management systems (Canvas, Blackboard)',
      'Use Bloom\'s taxonomy for learning objectives',
      'Include real student success statistics'
    ],
    fonts: { title: 'Poppins', body: 'Open Sans' },
    isDefault: true
  },
  {
    id: 'education-training-workshop',
    name: 'training-workshop',
    displayName: 'Training Workshop',
    sector: 'education',
    sectorDisplayName: 'Education & Training',
    description: 'Corporate or professional training presentation',
    icon: 'Users',
    slideStructure: [
      { type: 'title', title: 'Workshop Title', description: 'Training name and date', contentHints: ['Workshop title', 'Trainer name', 'Date and location'] },
      { type: 'content', title: 'Workshop Overview', description: 'What we\'ll cover', contentHints: ['Purpose', 'Expected outcomes', 'Duration'] },
      { type: 'timeline', title: 'Agenda', description: 'Session breakdown', contentHints: ['Session 1', 'Break', 'Session 2', 'Session 3'] },
      { type: 'content', title: 'Topic 1', description: 'First learning module', contentHints: ['Key concepts', 'Examples', 'Application'] },
      { type: 'content', title: 'Exercise 1', description: 'Hands-on activity', contentHints: ['Instructions', 'Expected outcome', 'Time allowed'] },
      { type: 'content', title: 'Topic 2', description: 'Second learning module', contentHints: ['Key concepts', 'Real-world examples', 'Best practices'] },
      { type: 'content', title: 'Group Activity', description: 'Collaborative exercise', contentHints: ['Team formation', 'Task description', 'Presentation guidelines'] },
      { type: 'bullet-points', title: 'Key Takeaways', description: 'Summary of learnings', contentHints: ['Takeaway 1', 'Takeaway 2', 'Takeaway 3'] },
      { type: 'process', title: 'Action Plan', description: 'Next steps', contentHints: ['Immediate actions', '30-day goals', 'Resources for continued learning'] },
      { type: 'contact', title: 'Questions & Feedback', description: 'Q&A and evaluation', contentHints: ['Q&A time', 'Feedback form', 'Contact for follow-up'] }
    ],
    colorScheme: colorSchemes.education,
    aiPromptHints: [
      'Include real industry case studies',
      'Reference actual certification programs',
      'Use evidence-based learning techniques',
      'Include real statistics on skill importance'
    ],
    fonts: { title: 'Poppins', body: 'Open Sans' },
    isDefault: false
  },

  // MARKETING SECTOR
  {
    id: 'marketing-campaign-pitch',
    name: 'campaign-pitch',
    displayName: 'Campaign Pitch',
    sector: 'marketing',
    sectorDisplayName: 'Marketing',
    description: 'Marketing campaign proposal presentation',
    icon: 'Megaphone',
    slideStructure: [
      { type: 'title', title: 'Campaign Proposal', description: 'Campaign name and client', contentHints: ['Campaign name', 'Brand/Client name', 'Agency name'] },
      { type: 'content', title: 'Campaign Overview', description: 'The big idea', contentHints: ['Campaign concept', 'Key message', 'Tagline'] },
      { type: 'stats', title: 'Market Research', description: 'Audience insights', contentHints: ['Market size', 'Consumer trends', 'Competitive landscape'] },
      { type: 'content', title: 'Target Audience', description: 'Who we\'re reaching', contentHints: ['Demographics', 'Psychographics', 'Media habits'] },
      { type: 'content', title: 'Creative Strategy', description: 'How we\'ll communicate', contentHints: ['Key visuals', 'Tone of voice', 'Creative examples'] },
      { type: 'process', title: 'Channel Strategy', description: 'Media mix', contentHints: ['Digital channels', 'Traditional media', 'Influencer partnerships'] },
      { type: 'table', title: 'Media Plan', description: 'Channel allocation', contentHints: ['Channel', 'Budget allocation', 'Expected reach'] },
      { type: 'timeline', title: 'Campaign Timeline', description: 'Launch schedule', contentHints: ['Pre-launch', 'Launch week', 'Sustain period'] },
      { type: 'kpi-dashboard', title: 'KPIs & Metrics', description: 'Success measurement', contentHints: ['Reach goals', 'Engagement targets', 'Conversion targets'] },
      { type: 'table', title: 'Budget', description: 'Investment breakdown', contentHints: ['Creative production', 'Media spend', 'Agency fees'] },
      { type: 'contact', title: 'Next Steps', description: 'Approval and kickoff', contentHints: ['Approval needed', 'Timeline', 'Team contacts'] }
    ],
    colorScheme: colorSchemes.marketing,
    aiPromptHints: [
      'Include real social media benchmarks (engagement rates, CPM, CPC)',
      'Reference actual successful campaigns as examples',
      'Use real platform statistics (Meta, Google, TikTok)',
      'Include current industry conversion rate benchmarks'
    ],
    fonts: { title: 'Montserrat', body: 'Open Sans' },
    isDefault: true
  },
  {
    id: 'marketing-brand-guidelines',
    name: 'brand-guidelines',
    displayName: 'Brand Guidelines',
    sector: 'marketing',
    sectorDisplayName: 'Marketing',
    description: 'Brand identity and usage guidelines',
    icon: 'Palette',
    slideStructure: [
      { type: 'title', title: 'Brand Guidelines', description: 'Brand name and version', contentHints: ['Brand name', 'Version date', 'Confidentiality'] },
      { type: 'content', title: 'Brand Story', description: 'Who we are', contentHints: ['Mission', 'Vision', 'Values'] },
      { type: 'image-full', title: 'Logo', description: 'Primary logo', contentHints: ['Primary logo', 'Clear space', 'Minimum size'] },
      { type: 'comparison', title: 'Logo Variations', description: 'Logo versions', contentHints: ['Color variations', 'Single color', 'Reversed'] },
      { type: 'comparison', title: 'Logo Don\'ts', description: 'Incorrect usage', contentHints: ['Don\'t stretch', 'Don\'t change colors', 'Don\'t add effects'] },
      { type: 'content', title: 'Color Palette', description: 'Brand colors', contentHints: ['Primary colors with HEX', 'Secondary colors', 'Usage guidelines'] },
      { type: 'content', title: 'Typography', description: 'Font families', contentHints: ['Primary typeface', 'Secondary typeface', 'Usage hierarchy'] },
      { type: 'image-right', title: 'Photography Style', description: 'Image guidelines', contentHints: ['Photo style', 'Subject matter', 'Treatment'] },
      { type: 'content', title: 'Voice & Tone', description: 'How we speak', contentHints: ['Brand voice attributes', 'Tone variations', 'Examples'] },
      { type: 'comparison', title: 'Applications', description: 'Brand in use', contentHints: ['Business cards', 'Social media', 'Advertising'] },
      { type: 'contact', title: 'Brand Contacts', description: 'For questions', contentHints: ['Brand team email', 'Asset library link', 'Approval process'] }
    ],
    colorScheme: colorSchemes.marketing,
    aiPromptHints: [
      'Include real color psychology references',
      'Reference actual typography best practices',
      'Use industry-standard accessibility guidelines (WCAG)',
      'Include real brand examples for inspiration'
    ],
    fonts: { title: 'Montserrat', body: 'Open Sans' },
    isDefault: false
  },

  // REAL ESTATE SECTOR
  {
    id: 'realestate-property-showcase',
    name: 'property-showcase',
    displayName: 'Property Showcase',
    sector: 'real-estate',
    sectorDisplayName: 'Real Estate',
    description: 'Property listing and showcase presentation',
    icon: 'Home',
    slideStructure: [
      { type: 'title', title: 'Property Title', description: 'Address and price', contentHints: ['Property address', 'Asking price', 'Agent info'] },
      { type: 'image-full', title: 'Property Overview', description: 'Hero image', contentHints: ['Exterior photo', 'Property type', 'Quick facts'] },
      { type: 'stats', title: 'Key Features', description: 'Property highlights', contentHints: ['Bedrooms/Bathrooms', 'Square footage', 'Lot size', 'Year built'] },
      { type: 'image-left', title: 'Living Spaces', description: 'Interior photos', contentHints: ['Living room', 'Kitchen', 'Dining area'] },
      { type: 'image-right', title: 'Bedrooms & Baths', description: 'Bedroom photos', contentHints: ['Master suite', 'Additional bedrooms', 'Bathrooms'] },
      { type: 'image-left', title: 'Outdoor Spaces', description: 'Exterior photos', contentHints: ['Backyard', 'Patio/Deck', 'Landscaping'] },
      { type: 'content', title: 'Neighborhood', description: 'Location benefits', contentHints: ['Schools nearby', 'Shopping/Dining', 'Parks and recreation'] },
      { type: 'stats', title: 'Market Analysis', description: 'Property value context', contentHints: ['Comparable sales', 'Price per sq ft', 'Market trends'] },
      { type: 'table', title: 'Property Details', description: 'Full specifications', contentHints: ['Rooms breakdown', 'Features list', 'Utilities'] },
      { type: 'contact', title: 'Schedule a Viewing', description: 'Agent contact', contentHints: ['Agent name and phone', 'Open house dates', 'Booking link'] }
    ],
    colorScheme: colorSchemes.realEstate,
    aiPromptHints: [
      'Include real market statistics from Zillow, Redfin, etc.',
      'Reference actual school ratings',
      'Use real neighborhood demographics',
      'Include actual comparable property prices'
    ],
    fonts: { title: 'Playfair Display', body: 'Open Sans' },
    isDefault: true
  },

  // LEGAL SECTOR
  {
    id: 'legal-case-summary',
    name: 'case-summary',
    displayName: 'Case Summary',
    sector: 'legal',
    sectorDisplayName: 'Legal',
    description: 'Legal case overview and analysis',
    icon: 'Scale',
    slideStructure: [
      { type: 'title', title: 'Case Title', description: 'Case name and citation', contentHints: ['Case name', 'Case number', 'Jurisdiction'] },
      { type: 'content', title: 'Case Overview', description: 'Summary of the matter', contentHints: ['Parties involved', 'Nature of dispute', 'Relief sought'] },
      { type: 'timeline', title: 'Procedural History', description: 'Case timeline', contentHints: ['Filing date', 'Key motions', 'Current status'] },
      { type: 'content', title: 'Facts of the Case', description: 'Factual background', contentHints: ['Background facts', 'Key events', 'Disputed facts'] },
      { type: 'bullet-points', title: 'Legal Issues', description: 'Questions presented', contentHints: ['Issue 1', 'Issue 2', 'Issue 3'] },
      { type: 'content', title: 'Applicable Law', description: 'Relevant statutes and precedents', contentHints: ['Statutes', 'Case precedents', 'Regulations'] },
      { type: 'comparison', title: 'Arguments', description: 'Both sides', contentHints: ['Plaintiff arguments', 'Defendant arguments'] },
      { type: 'content', title: 'Analysis', description: 'Legal analysis', contentHints: ['Strengths', 'Weaknesses', 'Likely outcomes'] },
      { type: 'content', title: 'Recommendation', description: 'Strategic advice', contentHints: ['Recommended action', 'Risk assessment', 'Settlement considerations'] },
      { type: 'contact', title: 'Legal Team', description: 'Attorney contacts', contentHints: ['Lead attorney', 'Case team', 'Firm info'] }
    ],
    colorScheme: colorSchemes.legal,
    aiPromptHints: [
      'Reference actual legal precedents and citations',
      'Use proper legal terminology and format',
      'Include real statute numbers and sections',
      'Reference actual court rules and procedures'
    ],
    fonts: { title: 'Georgia', body: 'Times New Roman' },
    isDefault: true
  },

  // MANUFACTURING SECTOR
  {
    id: 'manufacturing-process-improvement',
    name: 'process-improvement',
    displayName: 'Process Improvement',
    sector: 'manufacturing',
    sectorDisplayName: 'Manufacturing',
    description: 'Lean manufacturing and process optimization',
    icon: 'Factory',
    slideStructure: [
      { type: 'title', title: 'Process Improvement', description: 'Project title', contentHints: ['Project title', 'Department', 'Date'] },
      { type: 'content', title: 'Executive Summary', description: 'Project overview', contentHints: ['Current state issue', 'Proposed solution', 'Expected benefits'] },
      { type: 'stats', title: 'Current State Metrics', description: 'Baseline performance', contentHints: ['Cycle time', 'Defect rate', 'OEE', 'Cost per unit'] },
      { type: 'process', title: 'Current Process Flow', description: 'As-is process', contentHints: ['Step 1', 'Step 2', 'Step 3', 'Pain points'] },
      { type: 'swot', title: 'Root Cause Analysis', description: 'Problem analysis', contentHints: ['5 Whys results', 'Fishbone diagram', 'Data analysis'] },
      { type: 'process', title: 'Proposed Process', description: 'To-be process', contentHints: ['Improved step 1', 'Improved step 2', 'Automation points'] },
      { type: 'chart', title: 'Expected Improvements', description: 'Projected gains', contentHints: ['Efficiency gains', 'Quality improvements', 'Cost savings'] },
      { type: 'timeline', title: 'Implementation Plan', description: 'Rollout schedule', contentHints: ['Phase 1', 'Phase 2', 'Full implementation'] },
      { type: 'table', title: 'Resource Requirements', description: 'What we need', contentHints: ['Equipment', 'Training', 'Budget'] },
      { type: 'stats', title: 'ROI Analysis', description: 'Financial impact', contentHints: ['Investment cost', 'Annual savings', 'Payback period'] },
      { type: 'contact', title: 'Project Team', description: 'Team contacts', contentHints: ['Project lead', 'Team members', 'Sponsor'] }
    ],
    colorScheme: colorSchemes.manufacturing,
    aiPromptHints: [
      'Include real OEE (Overall Equipment Effectiveness) benchmarks',
      'Reference Six Sigma and Lean methodologies',
      'Use actual industry cycle time standards',
      'Include real cost per unit benchmarks'
    ],
    fonts: { title: 'Roboto', body: 'Roboto' },
    isDefault: true
  }
]

// Get templates by sector
export function getTemplatesBySector(sector: string): PptTemplate[] {
  return pptTemplates.filter(t => t.sector === sector)
}

// Get default template for a sector
export function getDefaultTemplate(sector: string): PptTemplate | undefined {
  return pptTemplates.find(t => t.sector === sector && t.isDefault)
}

// Get all sectors
export function getAllSectors(): { id: string, name: string, icon: string }[] {
  const sectorMap: Record<string, { name: string, icon: string }> = {
    'tech': { name: 'Technology & IT', icon: 'Laptop' },
    'healthcare': { name: 'Healthcare', icon: 'Heart' },
    'finance': { name: 'Finance & Business', icon: 'TrendingUp' },
    'education': { name: 'Education & Training', icon: 'GraduationCap' },
    'marketing': { name: 'Marketing', icon: 'Megaphone' },
    'real-estate': { name: 'Real Estate', icon: 'Home' },
    'legal': { name: 'Legal', icon: 'Scale' },
    'manufacturing': { name: 'Manufacturing', icon: 'Factory' }
  }

  return Object.entries(sectorMap).map(([id, data]) => ({
    id,
    ...data
  }))
}

// Get template by ID
export function getTemplateById(id: string): PptTemplate | undefined {
  return pptTemplates.find(t => t.id === id)
}

// Search templates
export function searchTemplates(query: string): PptTemplate[] {
  const lowerQuery = query.toLowerCase()
  return pptTemplates.filter(t =>
    t.displayName.toLowerCase().includes(lowerQuery) ||
    t.description.toLowerCase().includes(lowerQuery) ||
    t.sectorDisplayName.toLowerCase().includes(lowerQuery)
  )
}

export default pptTemplates
