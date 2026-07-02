export declare function sendEmail(to: string, subject: string, html: string): Promise<void>;
export declare function sendVerificationEmail(email: string, token: string): Promise<void>;
export declare function sendPasswordResetEmail(email: string, token: string): Promise<void>;
export declare function sendInviteEmail(email: string, workspaceName: string, invitedByName: string): Promise<void>;
export declare function sendInvitationEmail(invitation: any, workspace: any, inviter: any, frontendUrl?: string): Promise<void>;
//# sourceMappingURL=email.service.d.ts.map