import mongoose, { Document } from "mongoose";
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    avatar?: string;
    bio: string;
    isEmailVerified: boolean;
    emailVerifyToken?: string;
    emailVerifyExpires?: Date;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    refreshTokens: {
        token: string;
        createdAt: Date;
        deviceInfo: string;
    }[];
    groqTrialUsed: number;
    groqTrialStarted?: Date;
    isTrialExpired: boolean;
    googleId?: string;
    githubId?: string;
    notificationPrefs: {
        emailNewConversation: boolean;
        emailConversationReply: boolean;
        emailLowCSAT: boolean;
        emailAllConversations: boolean;
        emailWeeklyReport: boolean;
        emailBillingAlerts: boolean;
        emailTeamUpdates: boolean;
        browserPushEnabled: boolean;
        digestFrequency: 'realtime' | '15min' | 'hourly' | 'daily';
    };
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=User.d.ts.map