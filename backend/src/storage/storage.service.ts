
import {
  Injectable,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

@Injectable()
export class StorageService {
  private readonly supabase: SupabaseClient;
  private readonly bucket: string;

  constructor(private readonly config: ConfigService) {
    this.bucket = this.config.getOrThrow<string>('SUPABASE_BUCKET');

    this.supabase = createClient(
      this.config.getOrThrow<string>('SUPABASE_URL'),
      this.config.getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY'),
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );
  }

  async uploadImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No se recibió ninguna imagen');
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('Formato de imagen no permitido');
    }

    const extension = file.mimetype.split('/')[1];
    const fileName = `${randomUUID()}.${extension}`;

    const { error } = await this.supabase.storage
      .from(this.bucket)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new InternalServerErrorException(
        `Error al subir la imagen: ${error.message}`,
      );
    }

    const { data } = this.supabase.storage
      .from(this.bucket)
      .getPublicUrl(fileName);

    return {
      name: fileName,
      url: data.publicUrl,
    };
  }

  async getImages() {
    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .list('', {
        limit: 100,
        sortBy: {
          column: 'created_at',
          order: 'desc',
        },
      });

    if (error) {
      throw new InternalServerErrorException(
        `Error al consultar las imágenes: ${error.message}`,
      );
    }

    return (data ?? [])
      .filter((file) => file.id && file.name)
      .map((file) => {
        const { data: publicData } = this.supabase.storage
          .from(this.bucket)
          .getPublicUrl(file.name);

        return {
          name: file.name,
          url: publicData.publicUrl,
          createdAt: file.created_at,
        };
      });
  }

  async deleteImage(fileName: string) {
    if (!fileName || fileName.includes('/')) {
      throw new BadRequestException('Nombre de imagen inválido');
    }

    const { error } = await this.supabase.storage
      .from(this.bucket)
      .remove([fileName]);

    if (error) {
      throw new InternalServerErrorException(
        `Error al eliminar la imagen: ${error.message}`,
      );
    }

    return {
      message: 'Imagen eliminada correctamente',
      name: fileName,
    };
  }
}
