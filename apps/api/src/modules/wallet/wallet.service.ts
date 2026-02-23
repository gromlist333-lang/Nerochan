import { BadRequestException, Injectable } from '@nestjs/common';
import { CoinBalanceType, LedgerSourceType, LedgerType, Prisma } from '@nero/db';
import { PrismaService } from '@/prisma/prisma.service';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async getWallet(userId: number) {
    const wallet = await this.prisma.coinWallet.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
    return { ...wallet, total: wallet.balanceEarned + wallet.balancePaid };
  }

  async getLedger(userId: number, page: number, pageSize: number) {
    return this.prisma.coinLedger.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
  }

  async credit(
    tx: Prisma.TransactionClient,
    userId: number,
    balanceType: CoinBalanceType,
    amount: number,
    sourceType: LedgerSourceType,
    sourceId?: number,
    metaJson?: Prisma.InputJsonValue,
  ) {
    await tx.coinWallet.upsert({ where: { userId }, update: {}, create: { userId } });
    await tx.coinLedger.create({ data: { userId, type: LedgerType.CREDIT, balanceType, amount, sourceType, sourceId, metaJson } });
    await tx.coinWallet.update({
      where: { userId },
      data: balanceType === CoinBalanceType.EARNED ? { balanceEarned: { increment: amount } } : { balancePaid: { increment: amount } },
    });
  }

  async spend(
    tx: Prisma.TransactionClient,
    userId: number,
    amount: number,
    sourceType: LedgerSourceType,
    sourceId?: number,
    metaJson?: Prisma.InputJsonValue,
  ) {
    const wallet = await tx.coinWallet.upsert({ where: { userId }, update: {}, create: { userId } });
    if (wallet.balanceEarned + wallet.balancePaid < amount) {
      throw new BadRequestException('Insufficient balance');
    }

    let remaining = amount;
    const takeEarned = Math.min(wallet.balanceEarned, remaining);
    if (takeEarned > 0) {
      await tx.coinLedger.create({ data: { userId, type: LedgerType.DEBIT, balanceType: CoinBalanceType.EARNED, amount: takeEarned, sourceType, sourceId, metaJson } });
      remaining -= takeEarned;
    }

    if (remaining > 0) {
      await tx.coinLedger.create({ data: { userId, type: LedgerType.DEBIT, balanceType: CoinBalanceType.PAID, amount: remaining, sourceType, sourceId, metaJson } });
    }

    await tx.coinWallet.update({
      where: { userId },
      data: {
        balanceEarned: { decrement: takeEarned },
        balancePaid: { decrement: remaining },
      },
    });
  }
}
