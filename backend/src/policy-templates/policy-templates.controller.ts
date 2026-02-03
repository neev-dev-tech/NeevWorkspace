import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PolicyTemplatesService } from './policy-templates.service';
import { CreatePolicyTemplateDto } from './dto/create-policy-template.dto';
import { UpdatePolicyTemplateDto } from './dto/update-policy-template.dto';

interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    organizationId: string;
  };
}

@Controller('policy-templates')
@UseGuards(JwtAuthGuard)
export class PolicyTemplatesController {
  constructor(private readonly policyTemplatesService: PolicyTemplatesService) {}

  @Post()
  create(@Body() createPolicyTemplateDto: CreatePolicyTemplateDto, @Req() req: AuthRequest) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }
    return this.policyTemplatesService.create(createPolicyTemplateDto, req.user.id);
  }

  @Get()
  findAll(
    @Query('framework') framework?: string,
    @Query('category') category?: string,
    @Query('published') published?: string,
  ) {
    const filters = {
      framework,
      category,
      isPublished: published === 'true' ? true : published === 'false' ? false : undefined,
    };

    return this.policyTemplatesService.findAll(filters);
  }

  @Get('by-framework/:framework')
  getByFramework(@Param('framework') framework: string) {
    return this.policyTemplatesService.getTemplatesByFramework(framework);
  }

  @Get('categories')
  getCategories() {
    return this.policyTemplatesService.getCategories();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.policyTemplatesService.findById(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePolicyTemplateDto: UpdatePolicyTemplateDto,
  ) {
    return this.policyTemplatesService.update(id, updatePolicyTemplateDto);
  }

  @Post(':id/publish')
  publish(@Param('id') id: string) {
    return this.policyTemplatesService.publish(id);
  }

  @Post(':id/unpublish')
  unpublish(@Param('id') id: string) {
    return this.policyTemplatesService.unpublish(id);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id') id: string, @Req() req: AuthRequest) {
    if (!req.user) {
      throw new BadRequestException('User not authenticated');
    }
    return this.policyTemplatesService.duplicate(id, req.user.id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.policyTemplatesService.delete(id);
  }
}
