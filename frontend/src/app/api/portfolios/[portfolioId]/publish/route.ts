import { NextRequest, NextResponse } from 'next/server';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { PortfolioSpecificationSchema } from '@/lib/server/schemas/portfolio-specification.schema';
import { getPortfolioById, updatePortfolio } from '@/lib/server/services/store.service';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  const { portfolioId } = await context.params;

  try {
    const { isPublished } = await req.json();
    if (typeof isPublished !== 'boolean') {
      return NextResponse.json({ error: 'isPublished must be a boolean' }, { status: 400 });
    }

    const existingPortfolio = await getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    if (isPublished) {
      const parsedSpec = PortfolioSpecificationSchema.safeParse(existingPortfolio.content?.specification);
      const parsedResume = ResumeAnalysisSchema.safeParse(existingPortfolio.content?.resumeAnalysis);
      if (!parsedSpec.success || !parsedResume.success) {
        return NextResponse.json({ error: 'Cannot publish portfolio with invalid data.' }, { status: 400 });
      }
    }

    const updatedPortfolio = await updatePortfolio(portfolioId, { is_published: isPublished });
    return NextResponse.json({ portfolio: updatedPortfolio });
  } catch (error: any) {
    console.error('Error publishing portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to publish portfolio: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
