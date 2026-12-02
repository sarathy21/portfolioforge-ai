import { insertPortfolioEvent, listPortfolioEventsSince } from './store.service';

export type AnalyticsEventType = 'page_view' | 'project_click' | 'social_click' | 'contact_click';

export interface AnalyticsEventPayload {
  portfolioId: string;
  eventType: AnalyticsEventType;
  visitorId: string;
  sessionId: string;
  path?: string;
  referrer?: string;
  deviceType?: string;
  metadata?: any;
}

export async function trackEvent(payload: AnalyticsEventPayload): Promise<boolean> {
  const allowedEvents = ['page_view', 'project_click', 'social_click', 'contact_click'];
  if (!allowedEvents.includes(payload.eventType)) {
    throw new Error('Invalid event type');
  }

  const inserted = await insertPortfolioEvent({
    portfolio_id: payload.portfolioId,
    event_type: payload.eventType,
    visitor_id: payload.visitorId,
    session_id: payload.sessionId,
    path: payload.path,
    referrer: payload.referrer,
    device_type: payload.deviceType,
    metadata: payload.metadata || {},
  });

  return !!inserted;
}

export async function getPortfolioAnalyticsSummary(
  userId: string,
  portfolioId: string,
  days: number = 30
) {
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);

  const events = await listPortfolioEventsSince(userId, portfolioId, sinceDate.toISOString());

  if (!events || events.length === 0) {
    return { totalViews: 0, uniqueVisitors: 0, totalClicks: 0, timeseries: [], topProjects: [], trafficSources: [] };
  }

  const views = events.filter((e) => e.event_type === 'page_view');
  const clicks = events.filter((e) => ['project_click', 'social_click', 'contact_click'].includes(e.event_type));

  const uniqueVisitors = new Set(views.map((e) => e.visitor_id)).size;

  const timeseriesMap = new Map<string, number>();
  views.forEach((v) => {
    const dateStr = new Date(v.created_at).toISOString().split('T')[0];
    timeseriesMap.set(dateStr, (timeseriesMap.get(dateStr) || 0) + 1);
  });
  const timeseries = Array.from(timeseriesMap.entries()).map(([date, count]) => ({ date, views: count }));

  const projectClicksMap = new Map<string, number>();
  events
    .filter((e) => e.event_type === 'project_click')
    .forEach((e) => {
      const project = e.metadata?.project || 'Unknown';
      projectClicksMap.set(project, (projectClicksMap.get(project) || 0) + 1);
    });
  const topProjects = Array.from(projectClicksMap.entries())
    .map(([project, count]) => ({ project, clicks: count }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 5);

  const referrersMap = new Map<string, number>();
  views.forEach((v) => {
    let source = 'Direct';
    if (v.referrer) {
      try {
        const url = new URL(v.referrer);
        source = url.hostname.replace('www.', '');
      } catch {
        source = v.referrer;
      }
    }
    referrersMap.set(source, (referrersMap.get(source) || 0) + 1);
  });
  const trafficSources = Array.from(referrersMap.entries())
    .map(([source, count]) => ({
      source,
      views: count,
      percentage: views.length > 0 ? Math.round((count / views.length) * 100) : 0,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  return {
    totalViews: views.length,
    uniqueVisitors,
    totalClicks: clicks.length,
    timeseries,
    topProjects,
    trafficSources,
  };
}
