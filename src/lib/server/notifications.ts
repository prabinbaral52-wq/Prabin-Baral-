import 'server-only';

export type MembershipNotification =
  | {
      kind: 'application-submitted';
      referenceId: string;
      applicantName: string;
      status: 'Submitted';
      applicantEmail: string;
    }
  | {
      kind: 'application-reviewed';
      referenceId: string;
      status: 'Approved' | 'Declined';
      applicantEmail: string;
    };

export interface MembershipNotificationProvider {
  send(notification: MembershipNotification): Promise<void>;
}
