import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { ReadingModule } from './modules/reading/reading.module';
import { PacksModule } from './modules/packs/packs.module';
import { MarketModule } from './modules/market/market.module';
import { MangaModule } from './modules/manga/manga.module';
import { InventoryModule } from './modules/inventory/inventory.module';

@Module({
  imports: [PrismaModule, RedisModule, WalletModule, ReadingModule, PacksModule, MarketModule, MangaModule, InventoryModule],
})
export class AppModule {}
