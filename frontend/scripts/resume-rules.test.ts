import assert from 'node:assert/strict';
import test from 'node:test';

import { ResumeAnalysisSchema } from '../src/lib/server/services/nemotron.service';
import { extractResumeWithRules } from '../src/lib/server/services/resume-rules.service';

const SAMPLE_RESUME = `Priya Sharma
priya.sharma@example.com | +91 98765 43210 | Chennai, India
linkedin.com/in/priyasharma | https://github.com/priyasharma

Professional Summary
Full-stack developer with 2 years of experience building web apps with React and Node.js.

Technical Skills
Languages: JavaScript, TypeScript, Python, Java
Frameworks: React, Next.js, Express | Tailwind CSS
• PostgreSQL • Docker • AWS
JavaScript

Experience
Software Engineer Intern - Acme Technologies    Jun 2023 - Dec 2023
• Built a billing dashboard used by 40 internal teams
• Cut API response time by 30% with Redis caching

Frontend Developer at Startly    Jan 2024 - Present
• Shipped the onboarding flow in Next.js

Education
B.Tech in Computer Science, Anna University    2019 - 2023
CGPA 8.4

Higher Secondary, Kendriya Vidyalaya    2019

Projects
PortfolioForge - AI resume to portfolio builder
Tech Stack: Next.js, PostgreSQL, OpenAI
https://github.com/priyasharma/portfolioforge

• Weather App (React, OpenWeather API)

Certifications
AWS Certified Cloud Practitioner - Amazon Web Services, 2024
`;

test('extracts contact details, skills, education and projects from a typical resume', () => {
  const result = extractResumeWithRules(SAMPLE_RESUME);

  assert.equal(ResumeAnalysisSchema.safeParse(result).success, true);

  assert.equal(result.personal.name, 'Priya Sharma');
  assert.equal(result.personal.email, 'priya.sharma@example.com');
  assert.equal(result.personal.phone, '+91 98765 43210');
  assert.equal(result.personal.linkedin, 'https://linkedin.com/in/priyasharma');
  assert.equal(result.personal.github, 'https://github.com/priyasharma');
  assert.equal(result.personal.location, null);
  assert.match(result.professional.summary ?? '', /^Full-stack developer/);

  const skillNames = result.skills.map((s) => s.name);
  assert.ok(skillNames.length >= 3);
  for (const skill of ['JavaScript', 'React', 'Tailwind CSS', 'Docker']) {
    assert.ok(skillNames.includes(skill), `missing skill ${skill}: ${skillNames.join(', ')}`);
  }
  assert.equal(skillNames.filter((s) => s === 'JavaScript').length, 1, 'skills must be de-duplicated');
  assert.ok(result.skills.every((s) => s.category === null && s.proficiency === null));

  assert.equal(result.experience.length, 2);
  assert.equal(result.experience[0].role, 'Software Engineer Intern');
  assert.equal(result.experience[0].company, 'Acme Technologies');
  assert.equal(result.experience[0].startDate, 'Jun 2023');
  assert.equal(result.experience[0].endDate, 'Dec 2023');
  assert.equal(result.experience[0].achievements.length, 2);
  assert.equal(result.experience[1].company, 'Startly');
  assert.equal(result.experience[1].endDate, 'Present');

  assert.ok(result.education.length >= 1);
  assert.equal(result.education[0].institution, 'Anna University');
  assert.equal(result.education[0].degree, 'B.Tech');
  assert.equal(result.education[0].field, 'Computer Science');
  assert.equal(result.education[0].startDate, '2019');
  assert.equal(result.education[0].endDate, '2023');

  assert.ok(result.projects.length >= 1);
  assert.equal(result.projects[0].name, 'PortfolioForge');
  assert.deepEqual(result.projects[0].technologies, ['Next.js', 'PostgreSQL', 'OpenAI']);
  assert.equal(result.projects[0].github, 'https://github.com/priyasharma/portfolioforge');
  assert.equal(result.projects[1]?.name, 'Weather App');

  assert.equal(result.certifications.length, 1);
  assert.equal(result.certifications[0].name, 'AWS Certified Cloud Practitioner');
  assert.equal(result.certifications[0].issuer, 'Amazon Web Services');
  assert.equal(result.certifications[0].date, '2024');
});

test('unknown sections stay empty and never invent values', () => {
  const result = extractResumeWithRules('Jane Doe\njane@example.com');
  assert.equal(ResumeAnalysisSchema.safeParse(result).success, true);
  assert.equal(result.personal.name, 'Jane Doe');
  assert.equal(result.personal.phone, null);
  assert.deepEqual(result.skills, []);
  assert.deepEqual(result.experience, []);
  assert.deepEqual(result.education, []);
  assert.deepEqual(result.projects, []);
});
