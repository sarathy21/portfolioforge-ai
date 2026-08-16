import { createClient } from '@supabase/supabase-js';

const getSupabase = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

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

export async function trackEvent(payload: AnalyticsEventPayload) {
  // Validate event type
  const allowedEvents = ['page_view', 'project_click', 'social_click', 'contact_click'];
  if (!allowedEvents.includes(payload.eventType)) {
    throw new Error('Invalid event type');
  }

  const { error } = await getSupabase().from('portfolio_events').insert({
    portfolio_id: payload.portfolioId,
    event_type: payload.eventType,
    visitor_id: payload.visitorId,
    session_id: payload.sessionId,
    path: payload.path,
    referrer: payload.referrer,
    device_type: payload.deviceType,
    metadata: payload.metadata || {}
  });

  if (error) {
    throw error;
  }
}

export async function getPortfolioAnalyticsSummary(portfolioId: string, days: number = 30) {
  // We can just fetch the raw events and aggregate them in Node for V1 to keep it simple and portable,
  // or use PostgREST if we had a view. Given V1 scale, fetching the last X days of events and aggregating in-memory is fine.
  
  const sinceDate = new Date();
  sinceDate.setDate(sinceDate.getDate() - days);
  
  const { data: events, error } = await getSupabase()
    .from('portfolio_events')
    .select('*')
    .eq('portfolio_id', portfolioId)
    .gte('created_at', sinceDate.toISOString())
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  if (!events) {
    return { views: 0, uniqueVisitors: 0, clicks: 0, timeseries: [], topProjects: [], trafficSources: [] };
  }

  const views = events.filter(e => e.event_type === 'page_view');
  const clicks = events.filter(e => ['project_click', 'social_click', 'contact_click'].includes(e.event_type));

  const uniqueVisitors = new Set(views.map(e => e.visitor_id)).size;
  
  // Aggregate timeseries (by day)
  const timeseriesMap = new Map<string, number>();
  views.forEach(v => {
    const dateStr = new Date(v.created_at).toISOString().split('T')[0];
    timeseriesMap.set(dateStr, (timeseriesMap.get(dateStr) || 0) + 1);
  });
  const timeseries = Array.from(timeseriesMap.entries()).map(([date, count]) => ({ date, views: count }));

  // Top Projects
  const projectClicksMap = new Map<string, number>();
  events.filter(e => e.event_type === 'project_click').forEach(e => {
    const project = e.metadata?.project || 'Unknown';
    projectClicksMap.set(project, (projectClicksMap.get(project) || 0) + 1);
  });
  const topProjects = Array.from(projectClicksMap.entries())
    .map(([project, count]) => ({ project, clicks: count }))
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 5);

  // Traffic Sources
  const referrersMap = new Map<string, number>();
  views.forEach(v => {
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
    .map(([source, count]) => ({ source, views: count, percentage: Math.round((count / views.length) * 100) }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  return {
    totalViews: views.length,
    uniqueVisitors,
    totalClicks: clicks.length,
    timeseries,
    topProjects,
    trafficSources
  };
}
