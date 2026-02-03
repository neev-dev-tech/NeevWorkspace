import { Controller, Get, Post, Body, UseGuards, Request, Patch, Param } from '@nestjs/common';
import { VendorsService } from './vendors.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../rbac/roles.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('vendors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class VendorsController {
    constructor(private readonly vendorsService: VendorsService) { }

    @Post()
    @Roles('ORG_ADMIN', 'CONTROL_OWNER')
    create(@Request() req: any, @Body() createVendorDto: any) {
        return this.vendorsService.create(createVendorDto, req.user.organizationId);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.vendorsService.findAll(req.user.organizationId);
    }

    @Patch(':id')
    @Roles('ORG_ADMIN', 'CONTROL_OWNER')
    update(@Param('id') id: string, @Body() updateVendorDto: any) {
        return this.vendorsService.update(id, updateVendorDto);
    }
}
