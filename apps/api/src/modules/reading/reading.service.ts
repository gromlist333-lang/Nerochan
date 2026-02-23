import { BadRequestException, Injectable } from '@nestjs/common';
import { CoinBalanceType, LedgerSourceType, LedgerType } from '@nero/db';
import { economyConfig } from '@nero/economy';
import { PrismaService } from '@/prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class ReadingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
  ) {}

  async saveProgress(userId: number, dto: { chapterId: number; scrollPercent: number; timeSpentSec: number; isCompleted?: boolean }) {
    return this.prisma.readProgress.upsert({
      where: { userId_chapterId: { userId, chapterId: dto.chapterId } },
      update: {
        scrollPercent: dto.scrollPercent,
        timeSpentSec: dto.timeSpentSec,
        isCompleted: dto.isCompleted ?? false,
      },
      create: {
        userId,
        chapterId: dto.chapterId,
        scrollPercent: dto.scrollPercent,
        timeSpentSec: dto.timeSpentSec,
        isCompleted: dto.isCompleted ?? false,
      },
    });
  }

  async complete(userId: number, dto: { chapterId: number; scrollPercent: number; timeSpentSec: number }) {
    const chapter = await this.prisma.mangaChapter.findUnique({ where: { id: dto.chapterId } });
    if (!chapter) throw new BadRequestException('Chapter not found');

    const minTimeSec = Math.max(economyConfig.reading.minSeconds, chapter.pagesCount * economyConfig.reading.secondsPerPage);
    if (dto.scrollPercent < economyConfig.reading.minScroll || dto.timeSpentSec < minTimeSec) {
      throw new BadRequestException('Completion conditions not met');
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const todayRewards = await this.prisma.coinLedger.aggregate({
      where: { userId, sourceType: LedgerSourceType.READING, type: LedgerType.CREDIT, createdAt: { gte: startOfDay } },
      _sum: { amount: true },
    });
    const alreadyRewarded = todayRewards._sum.amount ?? 0;
    const reward = economyConfig.reading.baseReward + chapter.pagesCount * economyConfig.reading.perPageReward;
    if (alreadyRewarded >= economyConfig.coins.dailyReadCap) {
      throw new BadRequestException('Daily reading reward cap reached');
    }

    return this.prisma.$transaction(async (tx) => {
      const progress = await tx.readProgress.upsert({
        where: { userId_chapterId: { userId, chapterId: dto.chapterId } },
        update: {
          scrollPercent: dto.scrollPercent,
          timeSpentSec: dto.timeSpentSec,
          isCompleted: true,
          completedAt: new Date(),
          rewardGiven: reward,
        },
        create: {
          userId,
          chapterId: dto.chapterId,
          scrollPercent: dto.scrollPercent,
          timeSpentSec: dto.timeSpentSec,
          isCompleted: true,
          completedAt: new Date(),
          rewardGiven: reward,
        },
      });

      await this.walletService.credit(tx, userId, CoinBalanceType.EARNED, reward, LedgerSourceType.READING, progress.id, { chapterId: dto.chapterId });
      return { progressId: progress.id, reward };
    });
  }
}
