import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboardKPIs(): Promise<any>;
    getRevenueAnalytics(period?: 'daily' | 'weekly' | 'monthly'): Promise<any>;
    getRevenueByDomain(): Promise<any>;
    getUserGrowth(period?: 'daily' | 'weekly' | 'monthly'): Promise<any>;
    getCourseCompletionRates(): Promise<any>;
    getQuizPerformance(domainId?: string): Promise<any>;
    getStudentProgressByDomain(domainId: string): Promise<any>;
    getFormateurStats(formateurId: string): Promise<any>;
    getForumActivity(): Promise<any>;
}
