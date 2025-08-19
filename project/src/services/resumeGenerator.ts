import { ResumeData } from '../types';

export class ResumeGenerator {
  generatePDF(data: ResumeData): void {
    // Create a new window with the resume content
    const resumeWindow = window.open('', '_blank');
    
    if (!resumeWindow) {
      alert('Please allow popups to download your resume');
      return;
    }

    const resumeHTML = this.generateHTML(data);
    
    resumeWindow.document.write(resumeHTML);
    resumeWindow.document.close();
    
    // Trigger print dialog which allows saving as PDF
    setTimeout(() => {
      resumeWindow.print();
    }, 500);
  }

  private generateHTML(data: ResumeData): string {
    const { personalInfo, workExperience, skills, education, languages } = data;

    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${personalInfo.name || 'Resume'}</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: 'Arial', sans-serif;
                line-height: 1.6;
                color: #333;
                background: white;
            }
            
            .resume {
                max-width: 8.5in;
                margin: 0 auto;
                padding: 1in;
                background: white;
            }
            
            .header {
                text-align: center;
                margin-bottom: 2rem;
                padding-bottom: 1rem;
                border-bottom: 3px solid #2563eb;
            }
            
            .name {
                font-size: 2.5rem;
                font-weight: bold;
                color: #1e40af;
                margin-bottom: 0.5rem;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            .contact-info {
                display: flex;
                justify-content: center;
                flex-wrap: wrap;
                gap: 1rem;
                font-size: 1rem;
                color: #64748b;
            }
            
            .contact-item {
                display: flex;
                align-items: center;
                gap: 0.25rem;
            }
            
            .section {
                margin-bottom: 2rem;
            }
            
            .section-title {
                font-size: 1.5rem;
                font-weight: bold;
                color: #1e40af;
                margin-bottom: 1rem;
                padding-bottom: 0.5rem;
                border-bottom: 2px solid #e5e7eb;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .experience-item {
                margin-bottom: 1.5rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid #f1f5f9;
            }
            
            .job-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 0.5rem;
                flex-wrap: wrap;
            }
            
            .job-title {
                font-size: 1.25rem;
                font-weight: bold;
                color: #1e40af;
            }
            
            .company {
                font-size: 1.1rem;
                color: #475569;
                margin-bottom: 0.25rem;
            }
            
            .dates {
                font-size: 1rem;
                color: #64748b;
                font-style: italic;
            }
            
            .job-description {
                margin: 0.75rem 0;
                color: #374151;
                line-height: 1.7;
            }
            
            .skills-list {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
                margin-top: 0.5rem;
            }
            
            .skill-tag {
                background: #eff6ff;
                color: #1e40af;
                padding: 0.25rem 0.75rem;
                border-radius: 1rem;
                font-size: 0.9rem;
                border: 1px solid #bfdbfe;
            }
            
            .education-item {
                margin-bottom: 1rem;
            }
            
            .degree {
                font-size: 1.1rem;
                font-weight: bold;
                color: #1e40af;
            }
            
            .institution {
                font-size: 1rem;
                color: #475569;
                margin-bottom: 0.25rem;
            }
            
            .languages-list {
                display: flex;
                flex-wrap: wrap;
                gap: 1rem;
            }
            
            .language-item {
                background: #fef3c7;
                color: #92400e;
                padding: 0.5rem 1rem;
                border-radius: 0.5rem;
                font-weight: 500;
                border: 1px solid #fcd34d;
            }
            
            @media print {
                .resume {
                    padding: 0.5in;
                }
                
                body {
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
            }
        </style>
    </head>
    <body>
        <div class="resume">
            <!-- Header -->
            <header class="header">
                <h1 class="name">${personalInfo.name || 'Your Name'}</h1>
                <div class="contact-info">
                    ${personalInfo.email ? `<div class="contact-item">📧 ${personalInfo.email}</div>` : ''}
                    ${personalInfo.phone ? `<div class="contact-item">📞 ${personalInfo.phone}</div>` : ''}
                    ${personalInfo.city && personalInfo.state ? `<div class="contact-item">📍 ${personalInfo.city}, ${personalInfo.state}</div>` : ''}
                </div>
            </header>

            <!-- Work Experience -->
            ${workExperience.length > 0 ? `
            <section class="section">
                <h2 class="section-title">Professional Experience</h2>
                ${workExperience.map(job => `
                    <div class="experience-item">
                        <div class="job-header">
                            <div>
                                <div class="job-title">${job.jobTitle}</div>
                                <div class="company">${job.company}</div>
                            </div>
                            <div class="dates">${job.startDate}${job.endDate ? ` - ${job.endDate}` : ''}</div>
                        </div>
                        ${job.description ? `<p class="job-description">${job.description}</p>` : ''}
                        ${job.skills.length > 0 ? `
                            <div class="skills-list">
                                ${job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </section>
            ` : ''}

            <!-- Skills -->
            ${skills.length > 0 ? `
            <section class="section">
                <h2 class="section-title">Skills & Certifications</h2>
                <div class="skills-list">
                    ${skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                </div>
            </section>
            ` : ''}

            <!-- Education -->
            ${education.length > 0 ? `
            <section class="section">
                <h2 class="section-title">Education & Training</h2>
                ${education.map(edu => `
                    <div class="education-item">
                        <div class="degree">${edu.degree}</div>
                        <div class="institution">${edu.institution}${edu.graduationYear ? ` • ${edu.graduationYear}` : ''}</div>
                        ${edu.fieldOfStudy ? `<div class="field-of-study">${edu.fieldOfStudy}</div>` : ''}
                    </div>
                `).join('')}
            </section>
            ` : ''}

            <!-- Languages -->
            ${languages.length > 0 ? `
            <section class="section">
                <h2 class="section-title">Languages</h2>
                <div class="languages-list">
                    ${languages.map(language => `<span class="language-item">${language}</span>`).join('')}
                </div>
            </section>
            ` : ''}
        </div>
    </body>
    </html>
    `;
  }
}