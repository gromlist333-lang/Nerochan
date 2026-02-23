import { Controller, Get } from '@nestjs/common';
import { CurrentUserId } from '@/common/current-user-id';
import { PrismaService } from '@/prisma/prisma.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  list(@CurrentUserId() userId: number) {
    return this.prisma.userCard.findMany({
      where: { userId },
      include: { card: true },
      orderBy: { acquiredAt: 'desc' },
    });
  }
}
