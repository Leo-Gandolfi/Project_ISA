import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiOperation } from '@nestjs/swagger';
import { TokenDto } from './dtos/token.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('sign-in')
    @ApiOperation({ summary: 'Authenticate user using an encrypted token from the portal' })
    @HttpCode(HttpStatus.OK)
    async signIn(@Body() encryptToken: TokenDto): Promise<{ access_token: string }> {
        return await this.authService.signIn(encryptToken.token);
    }
    
    @Post('encrypt-token-portal')
    @ApiOperation({ summary: 'Encrypt a raw token received from the portal' })
    @HttpCode(HttpStatus.OK)
    async encryptTokenFromPortal(@Body() tokenPortal: TokenDto): Promise<{ encrypt_token: string }> {
        return await this.authService.encryptToken(tokenPortal.token);
    } 
}