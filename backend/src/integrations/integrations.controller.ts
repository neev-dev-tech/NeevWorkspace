import { Controller, Post, Body, Get, Delete, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { IntegrationsService } from './integrations.service';
import { ConnectIntegrationDto, SyncIntegrationDto } from './dto/connect-integration.dto';

// In production, use @UseGuards(JwtAuthGuard)
@Controller('integrations')
export class IntegrationsController {
    constructor(private readonly integrationsService: IntegrationsService) { }

    @Post('connect')
    async connect(@Body() dto: ConnectIntegrationDto) {
        // In production: const organizationId = req.user.organizationId;
        const mockUserId = 'user-123';
        const mockOrgId = 'org-123';
        return this.integrationsService.connect(mockUserId, mockOrgId, dto);
    }

    @Get('status')
    async getStatus() {
        const mockUserId = 'user-123';
        const mockOrgId = 'org-123';
        return this.integrationsService.getStatus(mockUserId, mockOrgId);
    }

    @Get('cloud-providers/status')
    async getCloudProviderStatus() {
        const mockOrgId = 'org-123';
        return this.integrationsService.getCloudProviderStatus(mockOrgId);
    }

    @Post('cloud-providers/sync')
    async syncCloudProvider(@Body() dto: SyncIntegrationDto) {
        const mockOrgId = 'org-123';
        return this.integrationsService.syncCloudProvider(mockOrgId, dto);
    }

    @Patch('cloud-providers/:id/disconnect')
    async disconnectCloudProvider(@Param('id') integrationId: string) {
        const mockOrgId = 'org-123';
        return this.integrationsService.disconnectCloudProvider(mockOrgId, integrationId);
    }

    @Delete(':provider')
    async disconnect(@Param('provider') provider: string) {
        const mockUserId = 'user-123';
        return this.integrationsService.disconnect(mockUserId, provider);
    }
}
