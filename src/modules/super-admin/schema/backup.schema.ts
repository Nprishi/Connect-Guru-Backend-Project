import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type BackupDocument = HydratedDocument<BackupRecord>;

@Schema({ timestamps: true })
export class BackupRecord {
  @Prop({ required: true, unique: true, trim: true })
  backupId!: string;

  @Prop({ required: true, trim: true, index: true })
  filename!: string;

  @Prop({ required: true, trim: true })
  path!: string;

  @Prop({ required: true, trim: true })
  databaseName!: string;

  @Prop({ type: String, default: 'completed' })
  status!: string;

  @Prop({ type: Number, default: 0 })
  sizeInBytes!: number;

  @Prop({
    required: true,
    trim: true,
    index: true,
    match: MONGO_ID_STRING_PATTERN,
  })
  createdBy!: string;
}

export const BackupRecordSchema = SchemaFactory.createForClass(BackupRecord);
