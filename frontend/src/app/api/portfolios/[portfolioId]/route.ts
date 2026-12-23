import { NextRequest, NextResponse } from 'next/server';
import { isTemplateLocked } from '@/lib/server/billing';
import { PREMIUM_REQUIRED_MESSAGE } from '@/lib/template-ids';
import { requireAuthenticatedUser } from '@/lib/auth';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { PortfolioSpecificationSchema } from '@/lib/server/schemas/portfolio-specification.schema';
import {
  deletePortfolio,
  getPortfolioById,
  updatePortfolio,
} from '@/lib/server/services/store.service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');
    const portfolio = await getPortfolioById(user.id, portfolioId);
    if (!portfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }
    return NextResponse.json({ portfolio });
  } catch (error) {
    return authErrorResponse(error, 'Failed to fetch portfolio');
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');
    const { content } = await req.json();

    if (!content || !content.specification || !content.resumeAnalysis) {
      return NextResponse.json({ error: 'Malformed payload: missing specification or resumeAnalysis' }, { status: 400 });
    }

    const existingPortfolio = await getPortfolioById(user.id, portfolioId);
    if (!existingPortfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    const parsedSpec = PortfolioSpecificationSchema.safeParse(content.specification);
    const parsedResume = ResumeAnalysisSchema.safeParse(content.resumeAnalysis);

    if (!parsedSpec.success) {
      return NextResponse.json({ error: 'Invalid specification', details: parsedSpec.error.issues }, { status: 400 });
    }
    if (!parsedResume.success) {
      return NextResponse.json({ error: 'Invalid resume data', details: parsedResume.error.issues }, { status: 400 });
    }

    const actualProjects = parsedResume.data.projects.map((p: any) => p.name);
    for (const fp of parsedSpec.data.featuredProjects) {
      if (!actualProjects.includes(fp)) {
        return NextResponse.json(
          { error: `Featured project "${fp}" does not exist in projects list.` },
          { status: 400 }
        );
      }
    }

    const currentTemplate = existingPortfolio.content?.specification?.template ?? existingPortfolio.template;
    if (parsedSpec.data.template !== currentTemplate && (await isTemplateLocked(user.id, parsedSpec.data.template, existingPortfolio.free_template))) {
      return NextResponse.json({ error: PREMIUM_REQUIRED_MESSAGE }, { status: 402 });
    }

    const updatedPortfolio = await updatePortfolio(user.id, portfolioId, {
      content: {
        specification: parsedSpec.data,
        resumeAnalysis: parsedResume.data,
      },
      template: parsedSpec.data.template,
    });

    return NextResponse.json({ portfolio: updatedPortfolio });
  } catch (error) {
    return authErrorResponse(error, 'Failed to update portfolio');
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');
    const deleted = await deletePortfolio(user.id, portfolioId);
    if (!deleted) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return authErrorResponse(error, 'Failed to delete portfolio');
  }
}
