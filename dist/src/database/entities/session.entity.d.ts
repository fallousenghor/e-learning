import { BaseEntityClass } from './base.entity';
import { SessionType } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
import { Course } from './course.entity';
export declare class Session extends BaseEntityClass {
    title: string;
    description: string;
    sessionType: SessionType;
    startAt: Date;
    endAt: Date;
    meetingUrl: string;
    meetingId: string;
    location: string;
    maxParticipants: number;
    currentParticipants: number;
    isRecorded: boolean;
    recordingUrl: string;
    isOnline: boolean;
    domain: Domain;
    course: Course;
    host: User;
    participants: User[];
}
