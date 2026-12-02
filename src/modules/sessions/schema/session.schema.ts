import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type SessionDocument = HydratedDocument<Session>;

export enum SessionStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Session {
  @Prop({ required: true, match: MONGO_ID_STRING_PATTERN })
  bookingId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  studentId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  teacherId!: string;

  @Prop({ required: true })
  subject!: string;

  @Prop({ required: true, type: Date })
  scheduledAt!: Date;

  @Prop({ type: String, enum: SessionStatus, default: SessionStatus.SCHEDULED })
  status!: SessionStatus;

  @Prop({ type: Date, default: null })
  startedAt!: Date | null;

  @Prop({ type: Date, default: null })
  endedAt!: Date | null;

  @Prop({ type: String, default: null })
  notes!: string | null;
}

export const SessionSchema = SchemaFactory.createForClass(Session);
SessionSchema.index({ bookingId: 1 }, { unique: true });
SessionSchema.index({ teacherId: 1, status: 1, scheduledAt: 1 });
SessionSchema.index({ studentId: 1, status: 1, scheduledAt: 1 });
