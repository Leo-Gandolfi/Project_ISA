import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom, map } from 'rxjs';
import { AuthService } from 'src/auth/auth.service';
import { EmployeePortal } from 'src/common/interfaces/user.interface';
import { extractAxiosErrorMessage } from 'src/common/utils/extract-axios-message';
import { ConfigService } from 'src/config/config.service';

@Injectable()
export class EmployeePortalService {
    private readonly apiUrl: string;

    constructor(
        private readonly authService: AuthService,
        private readonly httpService: HttpService,
        private readonly configService: ConfigService
    ) { this.apiUrl = this.configService.getApiPortalUrl(); }

    async getUserNameBySsoId(ssoId: string): Promise<string> {
        try {
            const integrationToken = await this.authService.getIntegrationToken();

            const employeePortal = await firstValueFrom(
                this.httpService
                    .get<EmployeePortal>(
                        `${this.apiUrl}/employee/api/v1/Employees/${ssoId}`,
                        { headers: { Authorization: 'Bearer ' + integrationToken } },
                    )
                    .pipe(map(res => res.data))
            );

            return employeePortal.name;
        } catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);
            console.warn(
                `Falha ao buscar nome do SSO ${ssoId}: ${originalMessage}`,
            );
            return "Usuário desconhecido";
        }
    }

    async searchIntegrationUserByName(userName: string): Promise<any | null> {
        try {
            const integrationToken = await this.authService.getIntegrationToken();

            const search = await firstValueFrom(
                this.httpService
                    .get<any>(`${this.apiUrl}/users/api/v1/Integrations/users`, {
                        params: { Search: userName, PageIndex: 0, PageSize: 1 },
                        headers: { Authorization: `Bearer ${integrationToken}` },
                    })
                    .pipe(map((res) => res.data)),
            );

            return search?.items?.[0] ?? null;
        } catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);
            console.warn(
                `Falha ao buscar usuário '${userName}' no provedor de SSO/Integração: ${originalMessage}`,
            );
            throw error;
        }
    }

    async updateIntegrationUserRoles(ssoId: string, roles: string[]): Promise<void> {
        try {
            const integrationToken = await this.authService.getIntegrationToken();

            const integrationKey = process.env.INTEGRATION_KEY as string;
            if (!integrationKey) {
                throw new Error('INTEGRATION_KEY não configurada no ambiente');
            }

            await firstValueFrom(
                this.httpService.put(
                    `${this.apiUrl}/users/api/v1/Integrations/users/${ssoId}/roles`,
                    {
                        integrationKey,
                        roles,
                    },
                    {
                        headers: { Authorization: `Bearer ${integrationToken}` },
                    },
                ),
            );
        } catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);
            console.warn(
                `Falha ao atualizar roles do usuário SSO ${ssoId}: ${originalMessage}`,
            );
            throw error;
        }
    }
}
