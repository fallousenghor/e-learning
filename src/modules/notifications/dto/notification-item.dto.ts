import { ApiProperty } from '@nestjs/swagger';

export class NotificationItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: [
    'session', 'quiz', 'certificate', 'announcement',
    // extended system types
    'COURSE_ENROLLED','PAYMENT_COMPLETED','PAYMENT_REMINDER',
    'ASSIGNMENT_SUBMITTED','ASSIGNMENT_GRADED','ASSIGNMENT_REJECTED',
    'QUIZ_COMPLETED','QUIZ_FAILED','DEADLINE_REMINDER','COURSE_ANNOUNCEMENT',
    'NEW_LESSON_AVAILABLE','SESSION_SCHEDULED','FORUM_REPLY','FORUM_UPVOTE',
    'FORUM_POST_APPROVED','CHAT_MESSAGE','CERTIFICATE_ISSUED','CERTIFICATE_READY',
    'CERTIFICATE_REVOKED','INTERNSHIP_ASSIGNED','INTERNSHIP_VALIDATED',
    'ACCOUNT_ACTIVATED','ACCOUNT_SUSPENDED','PASSWORD_CHANGED','SYSTEM','WEEKLY_PROGRESS_REPORT'
  ]})
  type: string;

  @ApiProperty()
  message: string;

  @ApiProperty()
  time: string; // relative time or ISO string

  @ApiProperty({ default: false })
  read: boolean;

  // Additional fields
  @ApiProperty({ required: false })
  title?: string;

  @ApiProperty({ required: false })
  link?: string;

  @ApiProperty({ required: false })
  sender?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl?: string;
  };
}
