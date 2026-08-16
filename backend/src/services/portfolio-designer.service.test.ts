import test from 'node:test';
import assert from 'node:assert';
import { designPortfolio, setOpenAIClientForTest } from './portfolio-designer.service';
import { ResumeAnalysis } from './nemotron.service';

function createMockOpenAI(responses: any[]) {
  let callCount = 0;
  return {
    chat: {
      completions: {
        create: async () => {
          const responseArgs = responses[callCount] || responses[responses.length - 1];
          callCount++;
          
          if (responseArgs && responseArgs.error) {
            throw new Error(responseArgs.error);
          }

          return {
            choices: [
              {
                message: {
                  tool_calls: responseArgs.tool_calls !== undefined ? responseArgs.tool_calls : [
                    {
                      type: 'function',
                      function: {
                        name: 'design_portfolio',
                        arguments: typeof responseArgs === 'string' ? responseArgs : JSON.stringify(responseArgs)
                      }
                    }
                  ]
                }
              }
            ]
          };
        }
      }
    }
  };
}

const baseAnalysis: ResumeAnalysis = {
  personal: { name: 'Test', email: 'test@example.com', phone: null, location: null, linkedin: null, github: null, website: null },
  professional: { headline: null, summary: null },
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: []
};

const validSpec = {
  candidateType: 'student',
  template: 'modern-developer',
  theme: { mode: 'dark', accent: 'purple' },
  sections: [
    { id: 'hero', enabled: true, priority: 1 },
    { id: 'projects', enabled: true, priority: 2 }
  ],
  featuredProjects: [],
  layout: { hero: 'centered', skills: 'grouped', projects: 'grid', education: 'timeline' }
};

test('Portfolio Designer Service - Phase 6.1 Debug', async (t) => {
  await t.test('A. Valid response', async () => {
    setOpenAIClientForTest(createMockOpenAI([validSpec]));
    const result = await designPortfolio(baseAnalysis);
    assert.strictEqual(result.candidateType, 'student');
  });

  await t.test('B. Invalid candidateType (both attempts invalid)', async () => {
    setOpenAIClientForTest(createMockOpenAI([{ ...validSpec, candidateType: 'invalid_type' }]));
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Model output failed schema validation/
    );
  });

  await t.test('C. Invalid template', async () => {
    setOpenAIClientForTest(createMockOpenAI([{ ...validSpec, template: 'invalid_template' }]));
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Model output failed schema validation/
    );
  });

  await t.test('D. Theme returned as string', async () => {
    setOpenAIClientForTest(createMockOpenAI([{ ...validSpec, theme: 'dark purple' }]));
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Model output failed schema validation/
    );
  });

  await t.test('E. Sections missing', async () => {
    const invalid = { ...validSpec };
    delete (invalid as any).sections;
    setOpenAIClientForTest(createMockOpenAI([invalid]));
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Model output failed schema validation/
    );
  });

  await t.test('F. Layout returned as string', async () => {
    setOpenAIClientForTest(createMockOpenAI([{ ...validSpec, layout: 'centered layout' }]));
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Model output failed schema validation/
    );
  });

  await t.test('G. First attempt invalid -> Second attempt valid', async () => {
    const invalidSpec = { ...validSpec, theme: 'dark purple' }; // first attempt
    setOpenAIClientForTest(createMockOpenAI([invalidSpec, validSpec]));
    
    // It should transparently succeed on the second attempt
    const result = await designPortfolio(baseAnalysis);
    assert.deepStrictEqual(result.theme, { mode: 'dark', accent: 'purple' });
  });

  await t.test('H. Both attempts invalid -> failure', async () => {
    const invalidSpec1 = { ...validSpec, theme: 'dark purple' };
    const invalidSpec2 = { ...validSpec, sections: "hero, skills" };
    setOpenAIClientForTest(createMockOpenAI([invalidSpec1, invalidSpec2]));
    
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Model output failed schema validation/
    );
  });

  await t.test('I. Invented project -> failure', async () => {
    setOpenAIClientForTest(createMockOpenAI([{
      ...validSpec,
      featuredProjects: ['Hallucinated Project']
    }]));
    await assert.rejects(
      async () => designPortfolio(baseAnalysis),
      /Invented project rejected/
    );
  });
});
