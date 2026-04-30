import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Certificate } from '../../database/entities/certificate.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { CertificateService } from './certificate.service';
import { CertificateController } from './certificate.controller';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { NotificationModule } from '../notifications/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Certificate, Enrollment]),
    CloudinaryModule,
    NotificationModule,
  ],
  controllers: [CertificateController],
  providers: [CertificateService],
  exports: [CertificateService],
})
export class CertificateModule {}
