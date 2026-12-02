import { NextRequest, NextResponse } from 'next/server';
import { deleteResume, getResumeById } from '@/lib/server/services/store.service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  const { resumeId } = await context.params;
  const resume = await getResumeById(resumeId);
  if (!resume) {
    return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
  }
  return NextResponse.json({ resume });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  const { resumeId } = await context.params;
  try {
    const existing = await getResumeById(resumeId);
    if (!existing) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
    }
    await deleteResume(resumeId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting resume:', error);
    return NextResponse.json(
      { error: 'Failed to delete resume: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
