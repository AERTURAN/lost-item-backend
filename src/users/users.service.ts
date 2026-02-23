import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}
  async createUser(userData: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const emailVerificationExpires = new Date(Date.now() + 604800000);
    const emailVerificationToken = randomBytes(32).toString('hex');

    const newUser = new this.userModel({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      emailVerificationExpires: emailVerificationExpires,
      emailVerificationToken: emailVerificationToken,
    });
    return newUser.save();
  }

  async findUserByEmail(email: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email: email });
    return user;
  }

  async findUserById(id: string): Promise<User | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      console.log('User not found');
      return null;
    }
    return user.toJSON();
  }

  async verifyEmail(verificationToken: string) {
    const user = await this.userModel.findOneAndUpdate(
      {
        emailVerificationToken: verificationToken,
      },
      {
        $set: {
          EmailVerified: true,
          emailVerificationExpires: null,
          emailVerificationToken: null,
        },
      },
      { new: true },
    );
    console.log('user', user);

    return user;
  }

  async forgotPassword(email: string, code: string) {
    const user = await this.userModel.findOne({ email });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.EmailVerified) {
      throw new BadRequestException(
        'Please verify your email first before resetting password',
      );
    }

    const updatedUser = await this.userModel.findOneAndUpdate(
      { email },
      {
        $set: {
          resetPasswordCode: code,
          resetPasswordExpires: new Date(Date.now() + 15 * 60 * 1000),
        },
      },
      { new: true },
    );

    return updatedUser;
  }
  async verifyResetCode(email: string, code: string) {
    const user = await this.userModel.findOne({
      email,
      resetPasswordCode: code,
      resetPasswordExpires: { $gt: new Date() },
    });
    return user;
  }

  async resetPassword(userId: string, newPassword: string) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const user = await this.userModel.findByIdAndUpdate(userId, {
      $set: {
        password: hashedPassword,
      },
      $unset: {
        resetPasswordCode: '',
        resetPasswordExpires: '',
      },
    });
    return user;
  }

  async updateOwnProfile(userId: string, updateData: UpdateUserDto) {
    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $set: {
            name: updateData.name,
            phone: updateData.phone,
            address: updateData.address,
            publicProfile: {
              showName: updateData.showName,
              showAddress: updateData.showAddress,
              showPhone: updateData.showPhone,
            },
          },
        },
        { new: true },
      )
      .exec();
    return user;
  }

  async assignQr(userId: string, qrId: string) {
    this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $addToSet: { qrCodes: qrId },
        },
        { new: true },
      )
      .exec();

    return null;
  }

  async releaseQr(userId: string, qrId: string) {
    this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $pull: { qrCodes: qrId },
        },
        { new: true },
      )
      .exec();

    return null;
  }
}
