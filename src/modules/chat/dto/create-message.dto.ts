import { IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class CreateMessageDto {
  @IsNotEmpty()
  @IsMongoId()
  recipientId!: string;

  @IsNotEmpty()
  @IsString()
  content!: string;
}
