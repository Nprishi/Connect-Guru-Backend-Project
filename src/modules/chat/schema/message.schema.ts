import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type MessageDocument = HydratedDocument<Message>;

@Schema({ timestamps: true })
export class Message {
  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  conversationId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  senderId!: string;

  @Prop({ required: true })
  content!: string;

  @Prop({ type: Boolean, default: false })
  isRead!: boolean;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
MessageSchema.index({ conversationId: 1, createdAt: 1 });
MessageSchema.index({ conversationId: 1, isRead: 1 });
