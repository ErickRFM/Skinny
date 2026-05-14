import crypto from 'crypto';

export class ApiKeyVault {
  private readonly key: Buffer;

  constructor(keyBase64 = process.env.AES_KEY_BASE64 ?? '') {
    const decoded = Buffer.from(keyBase64, 'base64');
    this.key = decoded.length === 32 ? decoded : crypto.createHash('sha256').update('dev-only-replace-me').digest();
  }

  encrypt(secret: string) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);
    const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('base64')}.${tag.toString('base64')}.${encrypted.toString('base64')}`;
  }

  decrypt(payload: string) {
    const [ivRaw, tagRaw, encryptedRaw] = payload.split('.');
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, Buffer.from(ivRaw, 'base64'));
    decipher.setAuthTag(Buffer.from(tagRaw, 'base64'));
    return Buffer.concat([decipher.update(Buffer.from(encryptedRaw, 'base64')), decipher.final()]).toString('utf8');
  }
}
