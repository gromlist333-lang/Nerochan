import { BadRequestException, Injectable } from '@nestjs/common';
import { CardRarity, LedgerSourceType, PackOpenStatus } from '@nero/db';
import { economyConfig } from '@nero/economy';
import { PrismaService } from '@/prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class PacksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
  ) {}

  getPacks() {
    return this.prisma.pack.findMany({ where: { isActive: true }, orderBy: { createdAt: 'desc' } });
  }

  async buy(userId: number, packId: number) {
    const pack = await this.prisma.pack.findUnique({ where: { id: packId } });
    if (!pack || !pack.isActive) throw new BadRequestException('Pack not available');

    return this.prisma.$transaction(async (tx) => {
      await this.walletService.spend(tx, userId, pack.price, LedgerSourceType.PACK_BUY, pack.id);
      return tx.packOpen.create({ data: { userId, packId: pack.id, status: PackOpenStatus.PURCHASED, openedCardIds: [] } });
    });
  }

  async open(userId: number, packOpenId: number) {
    return this.prisma.$transaction(async (tx) => {
      const packOpen = await tx.packOpen.findUnique({ where: { id: packOpenId }, include: { pack: true } });
      if (!packOpen || packOpen.userId !== userId) throw new BadRequestException('Pack purchase not found');
      if (packOpen.status !== PackOpenStatus.PURCHASED) throw new BadRequestException('Pack already opened');

      const dropRows = await tx.dropTable.findMany({ where: { packId: packOpen.packId }, include: { card: true } });
      if (dropRows.length === 0) throw new BadRequestException('Pack drop table not configured');

      const cardIds: number[] = [];
      const cardsCount = packOpen.pack.cardsCount;
      const rPlusPool = dropRows.filter((d) => d.isRPlus || d.card.rarity !== CardRarity.C);

      const weightedPick = (pool: typeof dropRows): number => {
        const total = pool.reduce((sum, item) => sum + item.weight, 0);
        let roll = Math.random() * total;
        for (const item of pool) {
          roll -= item.weight;
          if (roll <= 0) return item.cardId;
        }
        return pool[pool.length - 1].cardId;
      };

      if (economyConfig.packs.guarantees.minRPlus > 0 && rPlusPool.length > 0) {
        cardIds.push(weightedPick(rPlusPool));
      }

      while (cardIds.length < cardsCount) {
        cardIds.push(weightedPick(dropRows));
      }

      for (const cardId of cardIds) {
        await tx.userCard.create({ data: { userId, cardId, acquiredFrom: 'pack_open', acquiredRefId: packOpen.id } });
      }

      const updated = await tx.packOpen.update({
        where: { id: packOpen.id },
        data: { status: PackOpenStatus.OPENED, openedAt: new Date(), openedCardIds: cardIds },
      });
      return updated;
    });
  }
}
