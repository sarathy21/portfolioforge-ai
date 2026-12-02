import { NextRequest, NextResponse } from 'next/server';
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
  const { portfolioId } = await context.params;
  const portfolio = await getPortfolioById(portfolioId);
  if (!portfolio) {
    return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
  }
  return NextResponse.json({ portfolio });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  const { portfolioId } = await context.params;

  try {
    const { content } = await req.json();
    if (!content || !content.specification || !content.resumeAnalysis) {
      return NextResponse.json({ error: 'Malformed payload: missing specification or resumeAnalysis' }, { status: 400 });
    }

    const existingPortfolio = await getPortfolioById(portfolioId);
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

    const updatedPortfolio = await updatePortfolio(portfolioId, {
      content: {
        specification: parsedSpec.data,
        resumeAnalysis: parsedResume.data,
      },
      template: parsedSpec.data.template,
    });

    return NextResponse.json({ portfolio: updatedPortfolio });
  } catch (error: any) {
    console.error('Error updating portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to update portfolio: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  const { portfolioId } = await context.params;
  try {
    const existing = await getPortfolioById(portfolioId);
    if (!existing) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }
    await deletePortfolio(portfolioId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to delete portfolio: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
