import { Body, Controller, Get, Post, Query, UsePipes } from '@nestjs/common';
import { marketBuySchema, marketFilterSchema, marketSellSchema } from '@nero/shared';
import { CurrentUserId } from '@/common/current-user-id';
import { ZodValidationPipe } from '@/common/zod-validation.pipe';
import { MarketService } from './market.service';

@Controller('market')
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @Get('orders')
  @UsePipes(new ZodValidationPipe(marketFilterSchema))
  list(@Query() query: any) {
    return this.marketService.list(query);
  }

  @Post('sell')
  @UsePipes(new ZodValidationPipe(marketSellSchema))
  sell(@CurrentUserId() userId: number, @Body() body: { userCardId: number; price: number }) {
    return this.marketService.sell(userId, body.userCardId, body.price);
  }

  @Post('buy')
  @UsePipes(new ZodValidationPipe(marketBuySchema))
  buy(@CurrentUserId() userId: number, @Body() body: { orderId: number }) {
    return this.marketService.buy(userId, body.orderId);
  }
}
