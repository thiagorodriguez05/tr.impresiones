
import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';

@Module({
  imports: [AuthModule],
  controllers: [StorageController],
  providers: [StorageService, AdminJwtGuard],
  exports: [StorageService],
})
export class StorageModule {}
