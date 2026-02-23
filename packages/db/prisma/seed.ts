import { PrismaClient, CardRarity, PackType, PackOpenStatus, MarketOrderStatus, LedgerSourceType, LedgerType, CoinBalanceType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.marketTrade.deleteMany();
  await prisma.marketOrder.deleteMany();
  await prisma.packOpen.deleteMany();
  await prisma.dropTable.deleteMany();
  await prisma.pack.deleteMany();
  await prisma.userCard.deleteMany();
  await prisma.card.deleteMany();
  await prisma.readProgress.deleteMany();
  await prisma.mangaChapter.deleteMany();
  await prisma.mangaTitle.deleteMany();
  await prisma.questProgress.deleteMany();
  await prisma.quest.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.coinLedger.deleteMany();
  await prisma.coinWallet.deleteMany();
  await prisma.user.deleteMany();

  const user = await prisma.user.create({
    data: { id: 1, nickname: 'seed-user', avatarUrl: 'https://placehold.co/128x128' },
  });

  await prisma.coinWallet.create({ data: { userId: user.id, balanceEarned: 500, balancePaid: 200 } });

  await prisma.coinLedger.createMany({
    data: [
      { userId: user.id, type: LedgerType.CREDIT, balanceType: CoinBalanceType.EARNED, amount: 500, sourceType: LedgerSourceType.ADMIN, metaJson: { reason: 'seed earned' } },
      { userId: user.id, type: LedgerType.CREDIT, balanceType: CoinBalanceType.PAID, amount: 200, sourceType: LedgerSourceType.PAYMENT, metaJson: { reason: 'seed paid' } },
    ],
  });

  const titles = await Promise.all([
    prisma.mangaTitle.create({
      data: {
        slug: 'shadow-blade',
        name: 'Shadow Blade',
        description: 'A swordsman fights in neon Tokyo',
        chapters: { create: [{ chapterNo: 1, name: 'Neon Start', pagesCount: 14 }, { chapterNo: 2, name: 'Underground', pagesCount: 18 }] },
      },
    }),
    prisma.mangaTitle.create({
      data: {
        slug: 'sky-archive',
        name: 'Sky Archive',
        description: 'Flying islands and forgotten cards',
        chapters: { create: [{ chapterNo: 1, name: 'Cloud Gate', pagesCount: 16 }] },
      },
    }),
  ]);

  const rarities = [CardRarity.C, CardRarity.R, CardRarity.SR, CardRarity.SSR];
  const cards = await Promise.all(
    Array.from({ length: 16 }).map((_, i) =>
      prisma.card.create({
        data: {
          name: `Card #${i + 1}`,
          rarity: rarities[i % rarities.length],
          collection: i % 2 === 0 ? 'shadow-blade' : 'sky-archive',
          imageUrl: `https://placehold.co/300x420?text=Card+${i + 1}`,
        },
      }),
    ),
  );

  const starterUserCards = await Promise.all(
    cards.slice(0, 6).map((card, idx) =>
      prisma.userCard.create({
        data: {
          userId: user.id,
          cardId: card.id,
          acquiredFrom: 'seed',
          acquiredRefId: idx + 1,
        },
      }),
    ),
  );

  const normalPack = await prisma.pack.create({
    data: { code: 'normal-v1', name: 'Normal Pack', type: PackType.NORMAL, price: 50, cardsCount: 5 },
  });

  const limitedPack = await prisma.pack.create({
    data: { code: 'limited-v1', name: 'Limited Night Pack', type: PackType.LIMITED, price: 120, cardsCount: 5 },
  });

  await prisma.dropTable.createMany({
    data: cards.map((card) => ({
      packId: normalPack.id,
      cardId: card.id,
      weight: card.rarity === CardRarity.C ? 40 : card.rarity === CardRarity.R ? 30 : card.rarity === CardRarity.SR ? 20 : 10,
      isRPlus: card.rarity !== CardRarity.C,
    })),
  });

  await prisma.dropTable.createMany({
    data: cards.map((card) => ({
      packId: limitedPack.id,
      cardId: card.id,
      weight: card.rarity === CardRarity.C ? 20 : card.rarity === CardRarity.R ? 30 : card.rarity === CardRarity.SR ? 30 : 20,
      isRPlus: card.rarity !== CardRarity.C,
    })),
  });

  await prisma.marketOrder.createMany({
    data: [
      { sellerId: user.id, userCardId: starterUserCards[0].id, cardId: starterUserCards[0].cardId, price: 90, status: MarketOrderStatus.OPEN },
      { sellerId: user.id, userCardId: starterUserCards[1].id, cardId: starterUserCards[1].cardId, price: 120, status: MarketOrderStatus.OPEN },
      { sellerId: user.id, userCardId: starterUserCards[2].id, cardId: starterUserCards[2].cardId, price: 180, status: MarketOrderStatus.OPEN },
    ],
  });

  await prisma.userCard.updateMany({
    where: { id: { in: [starterUserCards[0].id, starterUserCards[1].id, starterUserCards[2].id] } },
    data: { isLocked: true },
  });

  await prisma.quest.createMany({
    data: [
      { code: 'read-3-chapters', title: 'Read 3 chapters', rewardCoins: 30 },
      { code: 'open-2-packs', title: 'Open 2 packs', rewardCoins: 20 },
    ],
  });

  await prisma.packOpen.create({
    data: { userId: user.id, packId: normalPack.id, status: PackOpenStatus.PURCHASED, openedCardIds: [] },
  });

  console.log(`Seed complete. Titles: ${titles.length}, Cards: ${cards.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
