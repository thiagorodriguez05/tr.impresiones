
import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { StorageService } from './storage.service';
import { AdminJwtGuard } from './guards/admin-jwt.guard';

@Controller('admin/images')
@UseGuards(AdminJwtGuard)
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Get()
  getImages() {
    return this.storageService.getImages();
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  uploadImage(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 5 * 1024 * 1024,
          }),
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.storageService.uploadImage(file);
  }

  @Delete(':name')
  deleteImage(@Param('name') name: string) {
    return this.storageService.deleteImage(name);
  }
}
