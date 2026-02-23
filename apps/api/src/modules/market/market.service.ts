import { BadRequestException, Injectable } from '@nestjs/common';
import { CoinBalanceType, LedgerSourceType, MarketOrderStatus } from '@nero/db';
import { economyConfig } from '@nero/economy';
import { PrismaService } from '@/prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class MarketService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
  ) {}

  async list(filters: { rarity?: string; collection?: string; minPrice?: number; maxPrice?: number; page: number; pageSize: number }) {
    return this.prisma.marketOrder.findMany({
      where: {
        status: MarketOrderStatus.OPEN,
        price: {
          gte: filters.minPrice,
          lte: filters.maxPrice,
        },
        card: {
          rarity: filters.rarity as any,
          collection: filters.collection,
        },
      },
      include: { card: true },
      orderBy: { createdAt: 'desc' },
      skip: (filters.page - 1) * filters.pageSize,
      take: filters.pageSize,
    });
  }

  async sell(userId: number, userCardId: number, price: number) {
    return this.prisma.$transaction(async (tx) => {
      const userCard = await tx.userCard.findUnique({ where: { id: userCardId } });
      if (!userCard || userCard.userId !== userId) throw new BadRequestException('Card not owned by user');
      if (userCard.isLocked) throw new BadRequestException('Card is locked');

      await tx.userCard.update({ where: { id: userCardId }, data: { isLocked: true } });
      return tx.marketOrder.create({
        data: {
          sellerId: userId,
          userCardId,
          cardId: userCard.cardId,
          price,
          status: MarketOrderStatus.OPEN,
        },
      });
    });
  }

  async buy(userId: number, orderId: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.marketOrder.findUnique({ where: { id: orderId } });
      if (!order || order.status !== MarketOrderStatus.OPEN) throw new BadRequestException('Order not available');
      if (order.sellerId === userId) throw new BadRequestException('Cannot buy your own order');

      const feeAmount = Math.floor(order.price * economyConfig.market.feeRate);
      const sellerNet = order.price - feeAmount;

      await this.walletService.spend(tx, userId, order.price, LedgerSourceType.MARKET_BUY, order.id);
      await this.walletService.credit(tx, order.sellerId, CoinBalanceType.EARNED, sellerNet, LedgerSourceType.MARKET_SELL, order.id, { feeAmount });

      await tx.userCard.update({ where: { id: order.userCardId }, data: { userId, isLocked: false, acquiredFrom: 'market_buy', acquiredRefId: order.id } });
      await tx.marketOrder.update({ where: { id: order.id }, data: { status: MarketOrderStatus.FILLED, filledAt: new Date() } });
      return tx.marketTrade.create({
        data: {
          orderId: order.id,
          buyerId: userId,
          sellerId: order.sellerId,
          priceGross: order.price,
          feeAmount,
          priceNet: sellerNet,
        },
      });
    });
  }
}
