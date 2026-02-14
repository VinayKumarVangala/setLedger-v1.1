import { authenticator } from '@otplib/preset-default';
import * as qrcode from 'qrcode';
import { randomBytes, createCipheriv, createDecipheriv, scryptSync, createHash } from 'crypto';

interface EncryptionConfig {
    algorithm: string;
    key: Buffer;
}

export class TOTPService {
    private encryptionConfig: EncryptionConfig;

    constructor() {
        const keyString = process.env.TOTP_ENCRYPTION_KEY;
        if (!keyString) {
            throw new Error('TOTP_ENCRYPTION_KEY environment variable is not set');
        }
        // Ensure key is 32 bytes for aes-256-gcm
        // Ideally user provides a 32-char string or check length
        // For safety, we can pad or hash it if it's not correct length, but strict is better.
        // Assuming simple string key provided, using scrypt to derive a buffer key
        this.encryptionConfig = {
            algorithm: 'aes-256-gcm',
            key: scryptSync(keyString, 'salt', 32),
        };
    }

    generateSecret(): string {
        return authenticator.generateSecret();
    }

    encryptSecret(secret: string): string {
        const iv = randomBytes(16);
        const cipher = createCipheriv(this.encryptionConfig.algorithm, this.encryptionConfig.key, iv) as any;

        let encrypted = cipher.update(secret, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag().toString('hex');

        // Format: iv:authTag:encrypted
        return `${iv.toString('hex')}:${authTag}:${encrypted}`;
    }

    decryptSecret(encryptedString: string): string {
        const [ivHex, authTagHex, encryptedHex] = encryptedString.split(':');
        if (!ivHex || !authTagHex || !encryptedHex) {
            throw new Error('Invalid encrypted string format');
        }

        const iv = Buffer.from(ivHex, 'hex');
        const authTag = Buffer.from(authTagHex, 'hex');
        const decipher = createDecipheriv(this.encryptionConfig.algorithm, this.encryptionConfig.key, iv) as any;

        decipher.setAuthTag(authTag);
        let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
        decrypted += decipher.final('utf8');

        return decrypted;
    }

    async generateQRCode(email: string, secret: string): Promise<string> {
        const otpauth = authenticator.keyuri(email, 'SetLedger', secret);
        return qrcode.toDataURL(otpauth);
    }

    verifyToken(secret: string, token: string): boolean {
        try {
            return authenticator.check(token, secret);
        } catch (err) {
            return false;
        }
    }

    generateBackupCodes(count: number = 10): string[] {
        const codes: string[] = [];
        for (let i = 0; i < count; i++) {
            // Generate 8-character hex code
            codes.push(randomBytes(4).toString('hex'));
        }
        return codes;
    }

    // Backup codes MUST be hashed before storage according to requirements
    hashBackupCode(code: string): string {
        return createHash('sha256').update(code).digest('hex');
    }

    // Verify a backup code against a list of hashed codes
    verifyBackupCode(code: string, hashedCodes: string[]): boolean {
        const hash = this.hashBackupCode(code);
        return hashedCodes.includes(hash);
    }
}
