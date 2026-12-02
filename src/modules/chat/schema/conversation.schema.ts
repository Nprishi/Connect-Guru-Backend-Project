import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { MONGO_ID_STRING_PATTERN } from '../../../common/constants/mongo-id-string-pattern';

export type ConversationDocument = HydratedDocument<Conversation>;

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  participantOneId!: string;

  @Prop({ required: true, index: true, match: MONGO_ID_STRING_PATTERN })
  participantTwoId!: string;

  @Prop({ type: String, default: null })
  lastMessage!: string | null;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
ConversationSchema.pre('validate', function normalizeParticipants() {
  if (
    this.participantOneId &&
    this.participantTwoId &&
    this.participantOneId > this.participantTwoId
  ) {
    [this.participantOneId, this.participantTwoId] = [
      this.participantTwoId,
      this.participantOneId,
    ];
  }
});
ConversationSchema.index(
  { participantOneId: 1, participantTwoId: 1 },
  { unique: true },
);
