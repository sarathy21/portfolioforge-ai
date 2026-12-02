import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { deleteResume, getResumeById } from '@/lib/server/services/store.service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { resumeId } = await context.params;
    assertValidUuid(resumeId, 'resumeId');
    const resume = await getResumeById(user.id, resumeId);
    if (!resume) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
    }
    return NextResponse.json({ resume });
  } catch (error) {
    return authErrorResponse(error, 'Failed to fetch resume');
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ resumeId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { resumeId } = await context.params;
    assertValidUuid(resumeId, 'resumeId');
    const deleted = await deleteResume(user.id, resumeId);
    if (!deleted) {
      return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return authErrorResponse(error, 'Failed to delete resume');
  }
}
