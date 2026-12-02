import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type ReviewDocument = HydratedDocument<Review>;

@Schema({ timestamps: true })
export class Review {
  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  teacherId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  studentId!: string;

  @Prop({ required: true, min: 1, max: 5, type: Number })
  rating!: number;

  @Prop({ type: String, default: null })
  comment!: string | null;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
ReviewSchema.index(
  { teacherId: 1, studentId: 1 },
  { unique: true },
);
