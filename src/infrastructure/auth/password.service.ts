import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

export class PasswordHasher {
  static async gerarHash(senha: string): Promise<string> {
    return bcrypt.hash(senha, SALT_ROUNDS);
  }

  static async comparar(senha: string, hash: string): Promise<boolean> {
    return bcrypt.compare(senha, hash);
  }
}