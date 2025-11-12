import { HttpService } from '@nestjs/axios';
import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { CurrentUser, UserPortal, UserPortalIntegration } from 'src/common/interfaces/user.interface';
import { extractAxiosErrorMessage } from 'src/common/utils/extract-axios-message';
import { ConfigService } from 'src/config/config.service';
import { PrismaService } from 'src/database/prisma.service';
import { CustomHttpError } from '../common/utils/custom-http-error';
import { ErrorCodes } from './dtos/error-codes.enum';

@Injectable()
export class AuthService {
    private cachedToken: string | null = null;
    private tokenExpiration: number | null = null;
    private readonly apiUrl: string;

    constructor(
        private readonly jwtService: JwtService,
        private readonly httpService: HttpService,
        private readonly prisma: PrismaService,
        private readonly configService: ConfigService
    ) { this.apiUrl = this.configService.getApiPortalUrl(); }

    async getIntegrationToken(): Promise<string> {
        const now = Math.floor(Date.now() / 1000);

        if (this.cachedToken && this.tokenExpiration && now < this.tokenExpiration - 60) {
            return this.cachedToken;
        }

        const authResult = await this.authenticateUser(
            process.env.USER_INTEGRATION_NAME!,
            process.env.USER_INTEGRATION_PASSWORD!
        );

        this.cachedToken = authResult.token;

        const payloadBase64 = authResult.token.split('.')[1];
        const payload = JSON.parse(Buffer.from(payloadBase64, 'base64').toString());
        this.tokenExpiration = payload.exp;

        return this.cachedToken;
    }

    async signIn(encryptToken: string): Promise<{ access_token: string }> {
        const integrationToken = await this.getIntegrationToken();

        const decryptToken = await this.decryptToken(integrationToken, encryptToken);

        const user = await this.getPortalProfile(decryptToken);

        await this.createUserIfNotExists(user);

        const payload = await this.generateUserPayload(user);

        const token = this.jwtService.sign(payload);

        return {
            access_token: token
        };
    }

    async encryptToken(tokenPortal: string) {
        try {
            const { data } = await firstValueFrom(this.httpService.post<string>(
                `${this.apiUrl}/users/api/v1/Auth/encryptToken`, {}, {
                headers: { Authorization: 'Bearer ' + tokenPortal }
            }
            ))

            return {
                encrypt_token: data
            }
        }
        catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);

            throw new CustomHttpError('Não foi possível criptografar o token',
                ErrorCodes.ENCRYPT_FAILED,
                HttpStatus.BAD_REQUEST,
                originalMessage
            )
        }
    }

    private async decryptToken(userIntegrationToken: string, encryptToken: string): Promise<string> {
        try {
            const { data } = await firstValueFrom(this.httpService.post<string>(
                `${this.apiUrl}/users/api/v1/Auth/decryptToken`, {}, {
                params: { token: encryptToken },
                headers: { Authorization: 'Bearer ' + userIntegrationToken }
            }
            ))

            return data
        }
        catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);

            throw new CustomHttpError('Token de acesso inválido ou expirado',
                ErrorCodes.DECRYPT_FAILED,
                HttpStatus.UNAUTHORIZED,
                originalMessage
            )
        }
    }

    private async getPortalProfile(token: string): Promise<UserPortal> {
        try {
            const userPortal = await firstValueFrom(
                this.httpService.get<UserPortal>(
                    `${this.apiUrl}/users/api/v1/Me/getme`,
                    {
                        headers: { Authorization: 'Bearer ' + token },
                    }
                ).pipe(map(res => res.data))
            );

            return userPortal
        }
        catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);

            throw new CustomHttpError(
                'Usuário não encontrado no sistema externo.',
                ErrorCodes.PORTAL_PROFILE_NOT_FOUND,
                HttpStatus.NOT_FOUND,
                originalMessage
            );
        }
    }

    private async generateUserPayload(user: UserPortal): Promise<CurrentUser> {
        const userApplication = await this.prisma.user.findUnique({
            where: { sso_id: user.id },
            select: {
                id: true,
                token_version: true
            },
        })

        if (!userApplication) {
            throw new CustomHttpError('Usuário não encontrado no banco local',
                ErrorCodes.PORTAL_PROFILE_NOT_FOUND,
                HttpStatus.UNAUTHORIZED
            )
        }

        const roles: string[] = (user.roles ?? []).map(r => r.id as string);

        const payload = {
            id: userApplication.id,
            sso_id: user.id,
            roles: roles,
            userVersion: userApplication!.token_version,
        };

        return payload;
    }

    private async createUserIfNotExists(user: UserPortal): Promise<void> {
        const existingUser = await this.prisma.user.findUnique({
            where: { sso_id: user.id }
        });

        if (!existingUser) {
            await this.prisma.user.create({
                data: {
                    sso_id: user.id
                }
            })
        }
    }

    async authenticateUser(userName: string, password: string): Promise<UserPortalIntegration> {
        try {
            const { data } = await firstValueFrom(this.httpService.post<UserPortalIntegration>
                (`${this.apiUrl}/users/api/v1/Auth/authenticate`, {
                    userName,
                    password,
                    logoutOthersSessions: true,
                }))

            if (!data?.token) {
                throw new Error("Autenticação falhou. Faltando token.");
            }

            return data;
        }
        catch (error) {
            const originalMessage = extractAxiosErrorMessage(error);

            throw new CustomHttpError('Credenciais inválidas',
                ErrorCodes.INVALID_CREDENCIALS,
                HttpStatus.UNAUTHORIZED,
                originalMessage
            )
        }
    }
}
