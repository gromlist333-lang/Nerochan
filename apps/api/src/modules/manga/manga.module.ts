import { Module } from '@nestjs/common';
import { MangaController } from './manga.controller';

@Module({ controllers: [MangaController] })
export class MangaModule {}
