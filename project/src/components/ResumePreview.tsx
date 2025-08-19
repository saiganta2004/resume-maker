import React from 'react';
import { ResumeData } from '../types';
import { MapPin, Mail, Phone, Calendar, Award, Globe } from 'lucide-react';

interface ResumePreviewProps {
  data: ResumeData;
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ data }) => {
  const { personalInfo, workExperience, skills, education, languages } = data;

  const isEmpty = !personalInfo.name && workExperience.length === 0 && skills.length === 0;

  if (isEmpty) {
    return (
      <div className="h-[500px] flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <div className="text-center">
          <Award className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-medium mb-2">Resume Preview</h3>
          <p className="text-sm">Your resume will appear here as we collect your information</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[500px] overflow-y-auto bg-white border border-gray-200 rounded-lg">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="text-center border-b border-blue-200 pb-6">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">
            {personalInfo.name || 'Your Name'}
          </h1>
          
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
            {personalInfo.email && (
              <div className="flex items-center space-x-1">
                <Mail className="w-4 h-4" />
                <span>{personalInfo.email}</span>
              </div>
            )}
            {personalInfo.phone && (
              <div className="flex items-center space-x-1">
                <Phone className="w-4 h-4" />
                <span>{personalInfo.phone}</span>
              </div>
            )}
            {(personalInfo.city || personalInfo.state) && (
              <div className="flex items-center space-x-1">
                <MapPin className="w-4 h-4" />
                <span>{`${personalInfo.city || ''}${personalInfo.city && personalInfo.state ? ', ' : ''}${personalInfo.state || ''}`}</span>
              </div>
            )}
          </div>
        </div>

        {/* Work Experience */}
        {workExperience.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-blue-900 mb-3 flex items-center">
              <Award className="w-5 h-5 mr-2" />
              Professional Experience
            </h2>
            <div className="space-y-4">
              {workExperience.map((job) => (
                <div key={job.id} className="border-l-4 border-blue-200 pl-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-blue-800">{job.jobTitle}</h3>
                      <p className="text-gray-700">{job.company}</p>
                    </div>
                    <div className="text-sm text-gray-500 flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {job.startDate}{job.endDate ? ` - ${job.endDate}` : ''}
                    </div>
                  </div>
                  {job.description && (
                    <p className="text-gray-600 text-sm mb-2 leading-relaxed">
                      {job.description}
                    </p>
                  )}
                  {job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {job.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-blue-900 mb-3">Skills & Certifications</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-block bg-orange-100 text-orange-800 text-sm px-3 py-1 rounded-lg font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-blue-900 mb-3">Education & Training</h2>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id}>
                  <h3 className="font-semibold text-blue-800">{edu.degree}</h3>
                  <p className="text-gray-700">
                    {edu.institution}
                    {edu.graduationYear && ` • ${edu.graduationYear}`}
                  </p>
                  {edu.fieldOfStudy && (
                    <p className="text-gray-600 text-sm">{edu.fieldOfStudy}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {languages.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-blue-900 mb-3 flex items-center">
              <Globe className="w-5 h-5 mr-2" />
              Languages
            </h2>
            <div className="flex flex-wrap gap-2">
              {languages.map((language, index) => (
                <span
                  key={index}
                  className="inline-block bg-green-100 text-green-800 text-sm px-3 py-1 rounded-lg font-medium"
                >
                  {language}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumePreview;