import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CropsModule } from './crops/crops.module.js';
import { ListingsModule } from './listings/listings.module.js';
import { EnquiriesModule } from './enquiries/enquiries.module.js';
import { AdminModule } from './admin/admin.module.js';

@Module({
  imports: [PrismaModule, AuthModule, CropsModule, ListingsModule,EnquiriesModule,AdminModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}