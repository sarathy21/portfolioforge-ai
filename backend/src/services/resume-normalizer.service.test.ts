import test from 'node:test';
import assert from 'node:assert';
import { normalizeResumeAnalysis } from './resume-normalizer.service';
import { ResumeAnalysis } from './nemotron.service';

test('Resume Normalizer Service', async (t) => {
  await t.test('1 & 2. Markdown email and LinkedIn cleanup & 3. URL normalization', () => {
    const input: ResumeAnalysis = {
      personal: {
        name: 'Test',
        email: '[test@example.com](mailto:test@example.com)',
        phone: null,
        location: null,
        linkedin: '[linkedin.com/in/test](https://linkedin.com/in/test)',
        github: null,
        website: ' [example.com](https://example.com) '
      },
      professional: { headline: null, summary: null },
      skills: [],
      experience: [],
      education: [],
      projects: [],
      certifications: []
    };
    
    const result = normalizeResumeAnalysis(input);
    assert.strictEqual(result.personal.email, 'test@example.com');
    assert.strictEqual(result.personal.linkedin, 'https://linkedin.com/in/test');
    assert.strictEqual(result.personal.website, 'https://example.com');
  });

  await t.test('4. Duplicate skill removal & 5. Skill casing normalization', () => {
    const input: ResumeAnalysis = {
      personal: { name: null, email: null, phone: null, location: null, linkedin: null, github: null, website: null },
      professional: { headline: null, summary: null },
      skills: [
        { name: "html", category: "Frontend", proficiency: null },
        { name: "HTML", category: "front end", proficiency: null },
        { name: "Tailwind css", category: "frontend", proficiency: null },
        { name: "React js", category: null, proficiency: null },
        { name: "react.js", category: null, proficiency: null }
      ],
      experience: [],
      education: [],
      projects: [],
      certifications: []
    };

    const result = normalizeResumeAnalysis(input);
    assert.strictEqual(result.skills.length, 3);
    
    assert.strictEqual(result.skills[0].name, 'HTML');
    assert.strictEqual(result.skills[0].category, 'Frontend'); // Uses first occurrence's category

    assert.strictEqual(result.skills[1].name, 'Tailwind CSS');
    assert.strictEqual(result.skills[1].category, 'Frontend');

    assert.strictEqual(result.skills[2].name, 'React.js');
  });

  await t.test('6. Empty string -> null & 8. Project technology normalization', () => {
    const input: ResumeAnalysis = {
      personal: { name: ' ', email: '', phone: null, location: null, linkedin: null, github: null, website: null },
      professional: { headline: null, summary: null },
      skills: [],
      experience: [],
      education: [],
      projects: [{
        name: 'My Project',
        description: '   ',
        technologies: ['html', ' React JS', ''],
        url: null,
        github: null
      }],
      certifications: []
    };

    const result = normalizeResumeAnalysis(input);
    assert.strictEqual(result.personal.name, null);
    assert.strictEqual(result.personal.email, null);
    
    assert.strictEqual(result.projects[0].description, null);
    assert.deepStrictEqual(result.projects[0].technologies, ['HTML', 'React.js']);
  });

  await t.test('7. Fresher with experience = [] remains []', () => {
    const input: ResumeAnalysis = {
      personal: { name: null, email: null, phone: null, location: null, linkedin: null, github: null, website: null },
      professional: { headline: null, summary: null },
      skills: [],
      experience: [],
      education: [],
      projects: [],
      certifications: []
    };

    const result = normalizeResumeAnalysis(input);
    assert.deepStrictEqual(result.experience, []);
  });

  await t.test('9. Original object remains unchanged (immutability)', () => {
    const input: ResumeAnalysis = {
      personal: { name: ' Test ', email: null, phone: null, location: null, linkedin: null, github: null, website: null },
      professional: { headline: null, summary: null },
      skills: [],
      experience: [],
      education: [],
      projects: [],
      certifications: []
    };

    const result = normalizeResumeAnalysis(input);
    assert.strictEqual(result.personal.name, 'Test');
    assert.strictEqual(input.personal.name, ' Test '); // Original unchanged
  });
});
