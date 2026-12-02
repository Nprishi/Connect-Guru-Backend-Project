import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type PaymentDocument = HydratedDocument<Payment>;

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Schema({ timestamps: true })
export class Payment {
  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  studentId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  teacherId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  packageId!: string;

  @Prop({ required: true, type: Number, min: 0 })
  amount!: number;

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @Prop({ type: String, default: null })
  transactionId!: string | null;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ studentId: 1, status: 1, createdAt: -1 });
PaymentSchema.index({ teacherId: 1, status: 1, createdAt: -1 });
PaymentSchema.index(
  { transactionId: 1 },
  {
    unique: true,
    partialFilterExpression: { transactionId: { $type: 'string' } },
  },
);
