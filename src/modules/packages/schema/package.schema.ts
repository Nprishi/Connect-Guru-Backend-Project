import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type PackageDocument = HydratedDocument<PackageItem>;

@Schema({ timestamps: true })
export class PackageItem {
  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  teacherId!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ type: Number, required: true, min: 0 })
  price!: number;

  @Prop({ type: Number, default: 1, min: 1 })
  durationInHours!: number;

  @Prop({ type: Number, default: 0, min: 0 })
  sessions!: number;

  @Prop({ type: Boolean, default: true })
  isActive!: boolean;
}

export const PackageSchema = SchemaFactory.createForClass(PackageItem);
PackageSchema.index({ teacherId: 1, isActive: 1 });
