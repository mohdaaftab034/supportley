import mongoose, { Schema, Document } from "mongoose";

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
  refreshTokens: { token: string; createdAt: Date; deviceInfo: string }[];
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

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: null },
    bio: { type: String, maxlength: 300, default: '' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifyToken: { type: String },
    emailVerifyExpires: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    refreshTokens: [
      {
        token: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        deviceInfo: { type: String, default: "" },
      },
    ],
    groqTrialUsed: { type: Number, default: 0 },
    groqTrialStarted: { type: Date },
    isTrialExpired: { type: Boolean, default: false },
    googleId: { type: String },
    githubId: { type: String },
    notificationPrefs: {
      emailNewConversation: { type: Boolean, default: true },
      emailConversationReply: { type: Boolean, default: true },
      emailLowCSAT: { type: Boolean, default: true },
      emailAllConversations: { type: Boolean, default: false },
      emailWeeklyReport: { type: Boolean, default: true },
      emailBillingAlerts: { type: Boolean, default: true },
      emailTeamUpdates: { type: Boolean, default: true },
      browserPushEnabled: { type: Boolean, default: false },
      digestFrequency: { type: String, enum: ['realtime', '15min', 'hourly', 'daily'], default: 'realtime' },
    },
  },
  { timestamps: true }
);

userSchema.index({ resetPasswordToken: 1 });
userSchema.index({ emailVerifyToken: 1 });

export default mongoose.model<IUser>("User", userSchema);
