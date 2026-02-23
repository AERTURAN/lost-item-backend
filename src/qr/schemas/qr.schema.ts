import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export type QrCodeDocument = QrCode & Document;

@Schema({ timestamps: true, collection: 'qr_codes' })
export class QrCode {
  @Prop({ required: true, unique: true })
  hash: string;
  @Prop({ required: true })
  shortUrl: string; // "https://lib.com/q/A1B2C3D4"
  @Prop({
    required: true,
    enum: ['available', 'assigned'],
    default: 'available',
  })
  status: string;
  @Prop({ ref: 'User', default: null })
  userId?: string; // Sonradan kitaba atanacak

  @Prop({ default: null })
  name?: string;
  @Prop()
  assignedAt?: Date;
  createdAt?: Date;
}

export const QrCodeSchema = SchemaFactory.createForClass(QrCode);
