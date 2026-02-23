import { Controller, Get, Query, UsePipes } from '@nestjs/common';
import { paginationSchema } from '@nero/shared';
import { CurrentUserId } from '@/common/current-user-id';
import { ZodValidationPipe } from '@/common/zod-validation.pipe';
import { WalletService } from './wallet.service';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  getWallet(@CurrentUserId() userId: number) {
    return this.walletService.getWallet(userId);
  }

  @Get('ledger')
  @UsePipes(new ZodValidationPipe(paginationSchema))
  getLedger(@CurrentUserId() userId: number, @Query() query: { page: number; pageSize: number }) {
    return this.walletService.getLedger(userId, query.page, query.pageSize);
  }
}
