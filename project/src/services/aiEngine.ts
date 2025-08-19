import { ResumeData, AIResponse, WorkExperience, Education } from '../types';

export class AIEngine {
  private questionFlows = [
    // Step 0: Personal Information
    {
      category: 'personal',
      questions: [
        "What's your full name?",
        "What's your email address?",
        "What's your phone number?",
        "What city and state are you located in?"
      ]
    },
    // Step 1: Work Experience - Current/Most Recent Job
    {
      category: 'current_job',
      questions: [
        "What's your current job title? If you're not working, what was your most recent job?",
        "What company do you work for (or worked for)?",
        "How long have you been in this position?",
        "What are your main responsibilities? Tell me about a typical day at work.",
        "What tools, equipment, or software do you use regularly?"
      ]
    },
    // Step 2: Work Experience - Previous Jobs
    {
      category: 'previous_jobs',
      questions: [
        "Tell me about any previous jobs you've had. What did you do before this?",
        "How long did you work at each place?",
        "What skills did you learn from these experiences?"
      ]
    },
    // Step 3: Skills and Certifications
    {
      category: 'skills',
      questions: [
        "Do you have any licenses or certifications? (like CDL, forklift license, safety certifications)",
        "What are you particularly good at? What skills make you stand out?",
        "Have you received any training or completed any courses?"
      ]
    },
    // Step 4: Education
    {
      category: 'education',
      questions: [
        "What's the highest level of education you completed?",
        "Did you go to trade school or complete any specialized training?",
        "Any other educational achievements you'd like to mention?"
      ]
    },
    // Step 5: Additional Information
    {
      category: 'additional',
      questions: [
        "Do you speak any languages other than English?",
        "Is there anything else about your experience that employers should know?",
        "Any awards, recognition, or achievements you're proud of?"
      ]
    }
  ];

  async processUserInput(input: string, currentData: ResumeData, step: number): Promise<AIResponse> {
    const cleanInput = input.toLowerCase().trim();
    const updatedData = { ...currentData };
    let stepComplete = false;
    let isComplete = false;
    let nextQuestion = '';

    switch (step) {
      case 0: // Personal Information
        this.processPersonalInfo(cleanInput, updatedData, input);
        if (updatedData.personalInfo.name && updatedData.personalInfo.email) {
          stepComplete = true;
          nextQuestion = this.questionFlows[1].questions[0];
        } else {
          nextQuestion = this.getNextPersonalQuestion(updatedData);
        }
        break;

      case 1: // Current Job
        this.processCurrentJob(cleanInput, updatedData, input);
        if (this.isCurrentJobComplete(updatedData)) {
          stepComplete = true;
          nextQuestion = this.questionFlows[2].questions[0];
        } else {
          nextQuestion = this.getNextCurrentJobQuestion(updatedData);
        }
        break;

      case 2: // Previous Jobs
        this.processPreviousJobs(cleanInput, updatedData, input);
        stepComplete = true;
        nextQuestion = this.questionFlows[3].questions[0];
        break;

      case 3: // Skills
        this.processSkills(cleanInput, updatedData, input);
        stepComplete = true;
        nextQuestion = this.questionFlows[4].questions[0];
        break;

      case 4: // Education
        this.processEducation(cleanInput, updatedData, input);
        stepComplete = true;
        nextQuestion = this.questionFlows[5].questions[0];
        break;

      case 5: // Additional Info
        this.processAdditionalInfo(cleanInput, updatedData, input);
        stepComplete = true;
        isComplete = true;
        break;

      default:
        nextQuestion = "Thank you! Let me prepare your resume.";
        isComplete = true;
    }

    return {
      updatedData,
      nextQuestion,
      stepComplete,
      isComplete
    };
  }

  private processPersonalInfo(cleanInput: string, data: ResumeData, originalInput: string) {
    if (!data.personalInfo.name && this.seemsLikeName(originalInput)) {
      data.personalInfo.name = this.extractName(originalInput);
    }

    if (this.seemsLikeEmail(originalInput)) {
      data.personalInfo.email = this.extractEmail(originalInput);
    }

    if (this.seemsLikePhone(originalInput)) {
      data.personalInfo.phone = this.extractPhone(originalInput);
    }

    if (this.seemsLikeLocation(originalInput)) {
      const location = this.extractLocation(originalInput);
      data.personalInfo.city = location.city;
      data.personalInfo.state = location.state;
    }
  }

  private processCurrentJob(cleanInput: string, data: ResumeData, originalInput: string) {
    if (data.workExperience.length === 0) {
      data.workExperience.push({
        id: '1',
        jobTitle: '',
        company: '',
        startDate: '',
        endDate: '',
        description: '',
        skills: [],
        isCurrentJob: true
      });
    }

    const currentJob = data.workExperience[0];

    if (!currentJob.jobTitle && this.seemsLikeJobTitle(cleanInput)) {
      currentJob.jobTitle = this.enhanceJobTitle(originalInput);
    }

    if (!currentJob.company && this.seemsLikeCompany(cleanInput)) {
      currentJob.company = this.extractCompany(originalInput);
    }

    // Always attempt to extract and set startDate
    const timeInfo = this.extractTimeInfo(originalInput);
    if (timeInfo.startDate) {
      currentJob.startDate = timeInfo.startDate;
      currentJob.endDate = timeInfo.endDate;
      currentJob.isCurrentJob = timeInfo.isCurrent;
    }

    // Always set job description if not already set and input is non-empty
    if (!currentJob.description && originalInput.trim()) {
      currentJob.description = originalInput.trim();
    }

    if (this.seemsLikeSkills(cleanInput)) {
      const skills = this.extractSkills(originalInput);
      currentJob.skills = [...new Set([...currentJob.skills, ...skills])];
      data.skills = [...new Set([...data.skills, ...skills])];
    }
  }

  private processPreviousJobs(cleanInput: string, data: ResumeData, originalInput: string) {
    if (cleanInput.includes('no') || cleanInput.includes('none') || cleanInput.includes('first job')) {
      return; // No previous jobs
    }

    const previousJobs = this.extractPreviousJobs(originalInput);
    data.workExperience = [...data.workExperience, ...previousJobs];
  }

  private processSkills(cleanInput: string, data: ResumeData, originalInput: string) {
    const skills = this.extractSkills(originalInput);
    const certifications = this.extractCertifications(originalInput);
    
    data.skills = [...new Set([...data.skills, ...skills, ...certifications])];
  }

  private processEducation(cleanInput: string, data: ResumeData, originalInput: string) {
    const education = this.extractEducation(originalInput);
    if (education) {
      data.education.push(education);
    }
  }

  private processAdditionalInfo(cleanInput: string, data: ResumeData, originalInput: string) {
    const languages = this.extractLanguages(originalInput);
    data.languages = [...new Set([...data.languages, ...languages])];
  }

  // Helper methods for extraction and validation
  private seemsLikeName(input: string): boolean {
    return /^[a-zA-Z\s]{2,30}$/.test(input.trim()) && 
           !input.toLowerCase().includes('@') && 
           !input.includes('.')
  }

  private extractName(input: string): string {
    return input.trim().split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  private seemsLikeEmail(input: string): boolean {
    return /\S+@\S+\.\S+/.test(input);
  }

  private extractEmail(input: string): string {
    const emailMatch = input.match(/\S+@\S+\.\S+/);
    return emailMatch ? emailMatch[0] : '';
  }

  private seemsLikePhone(input: string): boolean {
    return /\d{10,}/.test(input.replace(/\D/g, ''));
  }

  private extractPhone(input: string): string {
    const digits = input.replace(/\D/g, '');
    if (digits.length >= 10) {
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
    }
    return input;
  }

  private seemsLikeLocation(input: string): boolean {
    const locationPatterns = [
      /\b[A-Z][a-z]+,\s*[A-Z]{2}\b/,  // City, ST
      /\bin\s+[A-Z][a-z]+/i,          // in CityName
      /\b[A-Z][a-z]+\s+(city|town|area)/i
    ];
    return locationPatterns.some(pattern => pattern.test(input));
  }

  private extractLocation(input: string): { city: string; state: string } {
    const cityStateMatch = input.match(/([A-Z][a-z]+),?\s*([A-Z]{2})/);
    if (cityStateMatch) {
      return { city: cityStateMatch[1], state: cityStateMatch[2] };
    }
    
    const cityMatch = input.match(/(?:in|from|at)\s+([A-Z][a-z]+)/i);
    if (cityMatch) {
      return { city: cityMatch[1], state: '' };
    }
    
    return { city: '', state: '' };
  }

  private seemsLikeJobTitle(input: string): boolean {
  // Accept any non-empty string as a job title unless it looks like an email or phone number
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (this.seemsLikeEmail(trimmed) || this.seemsLikePhone(trimmed)) return false;
  return true;
  }

  private enhanceJobTitle(input: string): string {
    const enhancements: { [key: string]: string } = {
      'driver': 'Professional Driver',
      'delivery': 'Delivery Associate',
      'warehouse': 'Warehouse Operations Specialist',
      'factory': 'Manufacturing Associate',
      'construction': 'Construction Worker',
      'maintenance': 'Maintenance Technician',
      'security': 'Security Officer',
      'cleaner': 'Facilities Maintenance Specialist',
      'cook': 'Kitchen Associate',
      'cashier': 'Customer Service Associate'
    };

    const lowerInput = input.toLowerCase();
    for (const [key, enhanced] of Object.entries(enhancements)) {
      if (lowerInput.includes(key)) {
        return enhanced;
      }
    }

    return input.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  private seemsLikeCompany(input: string): boolean {
  // Accept any non-empty string as a company name unless it looks like an email or phone number
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (this.seemsLikeEmail(trimmed) || this.seemsLikePhone(trimmed)) return false;
  return true;
  }

  private extractCompany(input: string): string {
    // Remove common prefixes
    const cleaned = input.replace(/^(work at|company is|at)\s*/i, '').trim();
    return cleaned.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  private seemsLikeTimeReference(input: string): boolean {
  // Accept any non-empty string as a time reference unless it looks like an email or phone number
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (this.seemsLikeEmail(trimmed) || this.seemsLikePhone(trimmed)) return false;
  return true;
  }

  private extractTimeInfo(input: string): { startDate: string; endDate: string; isCurrent: boolean } {
    const lowerInput = input.toLowerCase();
    let startDate = '';
    let endDate = '';
    let isCurrent = true;

    // Check if currently employed
    if (lowerInput.includes('current') || lowerInput.includes('still') || lowerInput.includes('now')) {
      isCurrent = true;
      endDate = 'Present';
    }

    // Extract years
    const yearMatch = input.match(/(\d+)\s*year/);
    if (yearMatch) {
      const yearsAgo = parseInt(yearMatch[1]);
      const currentYear = new Date().getFullYear();
      startDate = `${currentYear - yearsAgo}`;
      if (isCurrent) {
        endDate = 'Present';
      }
    }

    // Extract specific dates
    const dateMatch = input.match(/(\d{4})/);
    if (dateMatch) {
      startDate = dateMatch[1];
    }

    // If no year or date found, use the raw input as startDate
    if (!startDate && input.trim()) {
      startDate = input.trim();
    }

    return { startDate, endDate, isCurrent };
  }

  private seemsLikeJobDescription(input: string): boolean {
  // Accept any non-empty string as a job description unless it looks like an email or phone number
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (this.seemsLikeEmail(trimmed) || this.seemsLikePhone(trimmed)) return false;
  return true;
  }

  private enhanceJobDescription(input: string): string {
    const enhancements: { [key: string]: string } = {
      'drive truck': 'Operate commercial vehicles safely and efficiently',
      'deliver food': 'Ensure timely and safe delivery of food orders to customers',
      'work in warehouse': 'Manage inventory and coordinate warehouse operations',
      'load unload': 'Handle loading and unloading of cargo with proper safety protocols',
      'clean': 'Maintain cleanliness and sanitation standards',
      'fix': 'Perform maintenance and repair tasks',
      'help customers': 'Provide excellent customer service and support'
    };

    let enhanced = input;
    const lowerInput = input.toLowerCase();
    
    for (const [key, enhancement] of Object.entries(enhancements)) {
      if (lowerInput.includes(key)) {
        enhanced = enhancement;
        break;
      }
    }

    // Ensure it starts with capital letter and ends with period
    enhanced = enhanced.charAt(0).toUpperCase() + enhanced.slice(1);
    if (!enhanced.endsWith('.')) {
      enhanced += '.';
    }

    return enhanced;
  }

  private seemsLikeSkills(input: string): boolean {
    const skillKeywords = [
      'use', 'operate', 'tools', 'equipment', 'software', 'machine',
      'forklift', 'crane', 'computer', 'system', 'good at', 'skilled'
    ];
    return skillKeywords.some(keyword => input.toLowerCase().includes(keyword));
  }

  private extractSkills(input: string): string[] {
    const commonSkills: { [key: string]: string } = {
      'forklift': 'Forklift Operation',
      'crane': 'Crane Operation',
      'welding': 'Welding',
      'electrical': 'Electrical Work',
      'plumbing': 'Plumbing',
      'carpentry': 'Carpentry',
      'driving': 'Professional Driving',
      'cdl': 'Commercial Driver\'s License (CDL)',
      'safety': 'Safety Protocols',
      'maintenance': 'Equipment Maintenance',
      'computer': 'Basic Computer Skills',
      'customer service': 'Customer Service',
      'team work': 'Teamwork',
      'leadership': 'Leadership'
    };

    const skills: string[] = [];
    const lowerInput = input.toLowerCase();

    for (const [key, skill] of Object.entries(commonSkills)) {
      if (lowerInput.includes(key)) {
        skills.push(skill);
      }
    }

    return skills;
  }

  private extractCertifications(input: string): string[] {
    const certifications: string[] = [];
    const lowerInput = input.toLowerCase();

    const certMap: { [key: string]: string } = {
      'cdl': 'Commercial Driver\'s License (CDL)',
      'osha': 'OSHA Safety Certification',
      'first aid': 'First Aid Certification',
      'cpr': 'CPR Certification',
      'forklift': 'Forklift Operator License',
      'hazmat': 'HazMat Certification'
    };

    for (const [key, cert] of Object.entries(certMap)) {
      if (lowerInput.includes(key)) {
        certifications.push(cert);
      }
    }

    return certifications;
  }

  private extractPreviousJobs(input: string): WorkExperience[] {
    // Simplified extraction - in a real app, this would be more sophisticated
    const jobs: WorkExperience[] = [];
    
    if (input.toLowerCase().includes('delivery') || input.toLowerCase().includes('driver')) {
      jobs.push({
        id: Date.now().toString(),
        jobTitle: 'Delivery Driver',
        company: 'Previous Employer',
        startDate: '2020',
        endDate: '2023',
        description: 'Delivered goods safely and efficiently to customers.',
        skills: ['Professional Driving', 'Customer Service'],
        isCurrentJob: false
      });
    }

    return jobs;
  }

  private extractEducation(input: string): Education | null {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('high school') || lowerInput.includes('diploma')) {
      return {
        id: Date.now().toString(),
        institution: 'High School',
        degree: 'High School Diploma',
        graduationYear: '2020'
      };
    }

    if (lowerInput.includes('trade school') || lowerInput.includes('technical')) {
      return {
        id: Date.now().toString(),
        institution: 'Trade School',
        degree: 'Technical Certificate',
        fieldOfStudy: 'Technical Training'
      };
    }

    if (lowerInput.includes('college')) {
      return {
        id: Date.now().toString(),
        institution: 'College',
        degree: 'Associate Degree'
      };
    }

    return null;
  }

  private extractLanguages(input: string): string[] {
    const languages: string[] = [];
    const lowerInput = input.toLowerCase();

    const languageMap: { [key: string]: string } = {
      'spanish': 'Spanish',
      'english': 'English',
      'french': 'French',
      'chinese': 'Chinese',
      'hindi': 'Hindi',
      'arabic': 'Arabic',
      'portuguese': 'Portuguese',
      'russian': 'Russian'
    };

    for (const [key, language] of Object.entries(languageMap)) {
      if (lowerInput.includes(key)) {
        languages.push(language);
      }
    }

    // Always include English as default
    if (languages.length === 0) {
      languages.push('English');
    }

    return languages;
  }

  // Helper methods for question flow
  private getNextPersonalQuestion(data: ResumeData): string {
    if (!data.personalInfo.name) return "What's your full name?";
    if (!data.personalInfo.email) return "What's your email address?";
    if (!data.personalInfo.phone) return "What's your phone number?";
    if (!data.personalInfo.city) return "What city and state are you located in?";
    return this.questionFlows[1].questions[0];
  }

  private getNextCurrentJobQuestion(data: ResumeData): string {
    if (data.workExperience.length === 0) return this.questionFlows[1].questions[0];
    
    const currentJob = data.workExperience[0];
    if (!currentJob.jobTitle) return "What's your current job title?";
    if (!currentJob.company) return "What company do you work for?";
    if (!currentJob.startDate) return "How long have you been in this position?";
    if (!currentJob.description) return "What are your main responsibilities at work?";
    if (currentJob.skills.length === 0) return "What tools or equipment do you use regularly?";
    
    return this.questionFlows[2].questions[0];
  }

  private isCurrentJobComplete(data: ResumeData): boolean {
  if (data.workExperience.length === 0) return false;
  const currentJob = data.workExperience[0];
  // Require jobTitle, company, startDate, and description to be set
  return !!(currentJob.jobTitle && currentJob.company && currentJob.startDate && currentJob.description);
  }
}