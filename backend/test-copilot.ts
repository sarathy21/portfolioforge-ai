import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import { runCopilot } from './src/services/portfolio-copilot.service';

async function test() {
  try {
    console.log('Testing Copilot...');
    const result = await runCopilot(
      'rewrite',
      'summary',
      'I am a software engineer.',
      'Make it more impressive',
      { summary: 'Software Engineer with 5 years of experience.' }
    );
    console.log('SUCCESS:', JSON.stringify(result, null, 2));
  } catch (err: any) {
    console.error('FAILED:', err.message);
  }
}

test();
