import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type BookingDocument = HydratedDocument<Booking>;

export enum BookingStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Schema({ timestamps: true })
export class Booking {
  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  studentId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  teacherId!: string;

  @Prop({ required: true })
  subject!: string;

  @Prop({ type: String, enum: BookingStatus, default: BookingStatus.PENDING })
  status!: BookingStatus;

  @Prop({ type: Number, default: 0, min: 0 })
  hourlyRate!: number;

  @Prop({ type: String, default: null })
  notes!: string | null;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);
BookingSchema.index({ studentId: 1, status: 1, createdAt: -1 });
BookingSchema.index({ teacherId: 1, status: 1, createdAt: -1 });
