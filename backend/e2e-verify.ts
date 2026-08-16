import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runTests() {
  console.log('Starting E2E Verification...');

  // 1. Sign up test user
  const email = `test.user.${Date.now()}@portfolioforge.local`;
  const password = 'TestPassword123!';
  
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password
  });

  if (authError) {
    console.error('FAIL: Could not sign up test user', authError);
    return;
  }

  const token = authData.session?.access_token;
  const userId = authData.user?.id;

  if (!token || !userId) {
    console.error('FAIL: No session returned. Registration might require email confirmation in the remote DB.');
    return;
  }
  
  console.log(`User created: ${userId}`);

  // Insert profile for test user to satisfy FK
  await supabase.from('profiles').insert({ id: userId, full_name: 'E2E User' });

  // Helpers
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  try {
    // 2. Insert dummy resume via Supabase client (since we need it to have status 'analyzed' and fake analysis)
    console.log('Inserting dummy resume...');
    const dummyAnalysis = {
      personal: { name: 'E2E Test User', email: 'test@example.com', phone: null, location: null, linkedin: null, github: null, website: null },
      professional: { headline: 'Test', summary: 'Test summary' },
      skills: [{ name: 'React', category: 'Frontend', proficiency: 'Expert' }],
      experience: [],
      education: [],
      projects: [{ name: 'Test Project', description: 'desc', technologies: ['React'], url: null, github: null }],
      certifications: []
    };

    const { data: resumeRecord, error: resumeErr } = await supabase.from('resumes').insert({
      user_id: userId,
      s3_key: `resumes/${userId}/test.pdf`,
      original_filename: 'test.pdf',
      file_size: 1024,
      mime_type: 'application/pdf',
      status: 'analyzed',
      analysis: dummyAnalysis
    }).select().single();

    if (resumeErr) throw new Error('Resume insert failed: ' + resumeErr.message);
    const resumeId = resumeRecord.id;
    console.log(`Resume inserted: ${resumeId}`);

    // 3. Generate Portfolio A
    console.log('Generating Portfolio A...');
    const genResA = await fetch('http://localhost:4000/api/portfolios/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ resumeId })
    });
    if (!genResA.ok) throw new Error('Gen A failed: ' + await genResA.text());
    const dataA = await genResA.json();
    console.log('Portfolio A generated:', dataA.portfolio.id, 'Slug:', dataA.portfolio.slug, 'Resume ID:', dataA.portfolio.resume_id);

    // 4. Generate Portfolio B
    console.log('Generating Portfolio B...');
    const genResB = await fetch('http://localhost:4000/api/portfolios/generate', {
      method: 'POST',
      headers,
      body: JSON.stringify({ resumeId })
    });
    if (!genResB.ok) throw new Error('Gen B failed: ' + await genResB.text());
    const dataB = await genResB.json();
    console.log('Portfolio B generated:', dataB.portfolio.id, 'Slug:', dataB.portfolio.slug, 'Resume ID:', dataB.portfolio.resume_id);

    if (dataA.portfolio.id === dataB.portfolio.id) throw new Error('Multiple portfolios failed to create distinct IDs');
    if (dataA.portfolio.slug === dataB.portfolio.slug) throw new Error('Slugs are not unique');

    // 5. Regenerate Portfolio A
    console.log('Regenerating Portfolio A...');
    const regenRes = await fetch(`http://localhost:4000/api/portfolios/${dataA.portfolio.id}/regenerate`, {
      method: 'POST',
      headers
    });
    if (!regenRes.ok) throw new Error('Regen failed: ' + await regenRes.text());
    console.log('Portfolio A successfully regenerated.');

    // 6. Delete Portfolio B
    console.log('Deleting Portfolio B...');
    const delRes = await fetch(`http://localhost:4000/api/portfolios/${dataB.portfolio.id}`, {
      method: 'DELETE',
      headers
    });
    if (!delRes.ok) throw new Error('Delete B failed: ' + await delRes.text());
    console.log('Portfolio B deleted.');

    // Verify DB state
    const { data: dbPortfolios } = await supabase.from('portfolios').select('id').eq('user_id', userId);
    if (dbPortfolios?.length !== 1) throw new Error('DB should only have 1 portfolio left');
    console.log('DB verified: only Portfolio A remains.');

    console.log('\n✅ ALL BACKEND END-TO-END TESTS PASSED');
  } catch (err) {
    console.error('\n❌ TEST FAILED:', err);
  } finally {
    // Cleanup
    // Deleting the user will cascade delete resumes and portfolios because of FK... wait, Supabase auth.users delete cascades if setup correctly, but just in case:
    // We don't have admin access to delete auth.users, but we can delete from public tables.
    await supabase.from('portfolios').delete().eq('user_id', userId);
    await supabase.from('resumes').delete().eq('user_id', userId);
  }
}

runTests();
