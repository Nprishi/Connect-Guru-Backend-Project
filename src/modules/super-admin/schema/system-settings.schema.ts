import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SystemSettingsDocument = HydratedDocument<SystemSettings>;

export const SYSTEM_SETTINGS_SINGLETON_KEY = 'platform';

@Schema({ timestamps: true })
export class SystemSettings {
  @Prop({
    type: String,
    required: true,
    default: SYSTEM_SETTINGS_SINGLETON_KEY,
    enum: [SYSTEM_SETTINGS_SINGLETON_KEY],
  })
  singletonKey!: string;

  @Prop({ required: true, trim: true, default: 'Connect Guru' })
  platformName!: string;

  @Prop({ required: true, trim: true, default: 'support@connectguru.com' })
  supportEmail!: string;

  @Prop({ type: Boolean, default: false })
  maintenanceMode!: boolean;

  @Prop({ type: Boolean, default: true })
  registrationEnabled!: boolean;

  @Prop({ type: Number, default: 10, min: 0, max: 100 })
  commissionPercentage!: number;

  @Prop({ type: String, default: 'USD' })
  defaultCurrency!: string;

  @Prop({ type: String, default: 'UTC' })
  timezone!: string;

  @Prop({ type: String, default: null })
  smtpHost!: string | null;

  @Prop({ type: Number, default: null })
  smtpPort!: number | null;

  @Prop({ type: String, default: null })
  smtpUser!: string | null;

  @Prop({ type: String, default: null })
  smtpPassword!: string | null;

  @Prop({ type: String, default: null })
  cloudinaryCloudName!: string | null;

  @Prop({ type: String, default: null })
  cloudinaryApiKey!: string | null;

  @Prop({ type: String, default: null })
  cloudinaryApiSecret!: string | null;

  @Prop({ type: String, default: '127.0.0.1' })
  redisHost!: string;

  @Prop({ type: Number, default: 6379 })
  redisPort!: number;

  @Prop({ type: String, default: null })
  redisPassword!: string | null;

  @Prop({ type: String, default: '15m' })
  jwtAccessTokenExpiry!: string;

  @Prop({ type: String, default: '7d' })
  jwtRefreshTokenExpiry!: string;
}

export const SystemSettingsSchema =
  SchemaFactory.createForClass(SystemSettings);
SystemSettingsSchema.index({ singletonKey: 1 }, { unique: true });
