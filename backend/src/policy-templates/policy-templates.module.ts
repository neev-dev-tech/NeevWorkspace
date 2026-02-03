import { Module } from '@nestjs/common';
import { PolicyTemplatesService } from './policy-templates.service';
import { PolicyTemplatesController } from './policy-templates.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [PolicyTemplatesController],
  providers: [PolicyTemplatesService],
  exports: [PolicyTemplatesService],
})
export class PolicyTemplatesModule {}
