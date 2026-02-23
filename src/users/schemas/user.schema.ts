import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose from 'mongoose';

export type UserDocument = User & Document & { password: string };

@Schema({
  collection: 'users',
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret: any) => {
      delete ret._id;
      delete ret.password;
      return ret;
    },
  },
})
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  password: string;

  get id(): string {
    return this._id.toString();
  }
  @Prop({ default: false })
  EmailVerified: boolean;

  @Prop()
  emailVerificationToken?: string;

  @Prop()
  emailVerificationExpires?: Date;

  @Prop()
  resetPasswordCode?: string;

  @Prop()
  resetPasswordExpires?: Date;

  @Prop({ default: 'member' })
  role: 'member' | 'admin';

  @Prop({ trim: true, default: null })
  phone: string;

  @Prop({ default: null })
  address: string;

  @Prop({
    _id: false,
    type: {
      showName: { type: Boolean, default: true },
      showAddress: { type: Boolean, default: false },
      showPhone: { type: Boolean, default: false },
    },
    default: {},
  })
  publicProfile: {
    showName: boolean;
    showAddress: boolean;
    showPhone: boolean;
  };

  @Prop({ type: [{ type: 'ObjectId', ref: 'QrCode' }], default: [] })
  qrCodes: mongoose.Types.ObjectId[];

  _id?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.virtual('id').get(function () {
  return this._id.toString();
});
