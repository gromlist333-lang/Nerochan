import { Controller, Get, Param } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';

@Controller('manga')
export class MangaController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list() {
    return this.prisma.mangaTitle.findMany({ include: { chapters: true }, orderBy: { createdAt: 'desc' } });
  }

  @Get('chapter/:id')
  chapter(@Param('id') id: string) {
    return this.prisma.mangaChapter.findUnique({ where: { id: Number(id) }, include: { title: true } });
  }
}
