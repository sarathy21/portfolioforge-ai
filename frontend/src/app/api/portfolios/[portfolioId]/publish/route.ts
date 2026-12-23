import { NextRequest, NextResponse } from 'next/server';
import { isTemplateLocked } from '@/lib/server/billing';
import { PREMIUM_REQUIRED_MESSAGE } from '@/lib/template-ids';
import { requireAuthenticatedUser } from '@/lib/auth';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { PortfolioSpecificationSchema } from '@/lib/server/schemas/portfolio-specification.schema';
import { getPortfolioById, updatePortfolio } from '@/lib/server/services/store.service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');

    const { isPublished } = await req.json();
    if (typeof isPublished !== 'boolean') {
      return NextResponse.json({ error: 'isPublished must be a boolean' }, { status: 400 });
    }

    const existingPortfolio = await getPortfolioById(user.id, portfolioId);
    if (!existingPortfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    if (isPublished) {
      const parsedSpec = PortfolioSpecificationSchema.safeParse(existingPortfolio.content?.specification);
      const parsedResume = ResumeAnalysisSchema.safeParse(existingPortfolio.content?.resumeAnalysis);
      if (!parsedSpec.success || !parsedResume.success) {
        return NextResponse.json(
          { error: 'Cannot publish portfolio with invalid data.' },
          { status: 400 }
        );
      }
      if (await isTemplateLocked(user.id, parsedSpec.data.template, existingPortfolio.free_template)) {
        return NextResponse.json({ error: PREMIUM_REQUIRED_MESSAGE }, { status: 402 });
      }
    }

    const updatedPortfolio = await updatePortfolio(user.id, portfolioId, { is_published: isPublished });
    return NextResponse.json({ portfolio: updatedPortfolio });
  } catch (error) {
    return authErrorResponse(error, 'Failed to update portfolio visibility');
  }
}
