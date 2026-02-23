import { Body, Controller, Get, Post, UsePipes } from '@nestjs/common';
import { buyPackSchema, openPackSchema } from '@nero/shared';
import { CurrentUserId } from '@/common/current-user-id';
import { ZodValidationPipe } from '@/common/zod-validation.pipe';
import { PacksService } from './packs.service';

@Controller('packs')
export class PacksController {
  constructor(private readonly packsService: PacksService) {}

  @Get()
  list() {
    return this.packsService.getPacks();
  }

  @Post('buy')
  @UsePipes(new ZodValidationPipe(buyPackSchema))
  buy(@CurrentUserId() userId: number, @Body() body: { packId: number }) {
    return this.packsService.buy(userId, body.packId);
  }

  @Post('open')
  @UsePipes(new ZodValidationPipe(openPackSchema))
  open(@CurrentUserId() userId: number, @Body() body: { packOpenId: number }) {
    return this.packsService.open(userId, body.packOpenId);
  }
}
