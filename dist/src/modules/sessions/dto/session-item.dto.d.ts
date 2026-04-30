export declare class SessionItemDto {
    id: string;
    title: string;
    formation: string;
    date: string;
    time: string;
    duration: string;
    type: 'live' | 'replay';
    attendees: number;
    meetingUrl?: string;
    location?: string;
}
