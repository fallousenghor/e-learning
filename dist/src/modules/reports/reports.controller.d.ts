import { ReportsService, DashboardOverviewDto, FormationStatsDto, StudentStatsDto, SessionStatsDto } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getDashboardOverview(): Promise<DashboardOverviewDto>;
    getFormationStats(): Promise<FormationStatsDto[]>;
    getStudentStats(): Promise<StudentStatsDto[]>;
    getSessionStats(): Promise<SessionStatsDto>;
}
