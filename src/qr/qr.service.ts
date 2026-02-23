import { Injectable, NotFoundException } from '@nestjs/common';
import { QrCode, QrCodeDocument } from './schemas/qr.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { GenerateQrDto } from './dto/generate-qr.dto';
import { nanoid } from 'nanoid';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class QrService {
  constructor(
    @InjectModel(QrCode.name) private qrModel: Model<QrCodeDocument>,
    private usersService: UsersService,
  ) {}
  async generateQr(qrData: GenerateQrDto): Promise<QrCode[]> {
    const qrCodes = [];
    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';
    for (let i = 0; i < qrData.count; i++) {
      const hash = `QR_${nanoid(17)}`;
      const shortUrl = `${baseUrl}/qr-codes/${hash}`;
      const qrCode = new this.qrModel({
        hash,
        shortUrl,
        status: 'available',
      });
      await qrCode.save();
      qrCodes.push(qrCode);
    }
    return qrCodes;
  }

  async assignQr(
    qrHash: string,
    userId: string,
    qrName: string,
  ): Promise<QrCode> {
    console.log('qrHash', qrHash);

    const qrCode = await this.qrModel.findOne({
      hash: qrHash.trim(),
      status: 'available',
    });
    console.log('qrCode', qrCode);

    if (!qrCode) {
      throw new NotFoundException('QR code not found or in use');
    }

    qrCode.status = 'assigned';
    qrCode.userId = userId;
    qrCode.name = qrName;
    qrCode.assignedAt = new Date();
    await this.usersService.assignQr(userId, qrCode.id);

    return qrCode.save();
  }

  async releaseQr(qrHash: string, userId: string): Promise<QrCode> {
    console.log('qrHash', qrHash);

    const qrCode = await this.qrModel.findOne({
      hash: qrHash.trim(),
      status: 'assigned',
    });
    console.log('qrCode', qrCode);

    if (!qrCode && qrCode.userId !== userId) {
      throw new NotFoundException(
        'QR code not found or you are not authorized to perform this action',
      );
    }

    qrCode.status = 'available';
    qrCode.userId = null;
    qrCode.name = null;
    qrCode.assignedAt = null;
    await this.usersService.releaseQr(userId, qrCode.id);
    return qrCode.save();
    // return null;
  }

  async getQrsByUser(userId: string) {
    if (userId.length > 0) {
      return this.qrModel.find({ userId: userId }).exec();
    }
  }
  async getAllQrs() {
    return this.qrModel.find().sort({ createdAt: -1 }).exec();
  }
  async getQrInfo(hash: string) {
    return this.qrModel.findOne({ hash: hash }).exec();
  }
  async getQrOwnerInfo(hash: string) {
    const qrCode = await this.qrModel.findOne({ hash: hash }).exec();
    const user = await this.usersService.findUserById(qrCode.userId);

    if (user) {
      const ownerInfo = {
        email: user.email,
        name: user.publicProfile.showName ? user.name : null,
        phone: user.publicProfile.showPhone ? user.phone : null,
        address: user.publicProfile.showAddress ? user.address : null,
      };
      return ownerInfo;
    } else {
      return {
        message: 'This QR code has not yet been assigned to a user.',
        status: 'available',
        qrInfo: {
          hash: qrCode.shortUrl,
          createdAt: qrCode.createdAt,
        },
      };
    }
  }
}
