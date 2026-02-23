import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUserId = createParamDecorator((_data: unknown, ctx: ExecutionContext): number => {
  const req = ctx.switchToHttp().getRequest();
  const fromHeader = req.headers['x-user-id'];
  const headerValue = Array.isArray(fromHeader) ? fromHeader[0] : fromHeader;
  return Number(headerValue ?? process.env.DEV_USER_ID ?? 1);
});
