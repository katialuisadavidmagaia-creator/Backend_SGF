"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordHasher = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const SALT_ROUNDS = 10;
class PasswordHasher {
    static async gerarHash(senha) {
        return bcrypt_1.default.hash(senha, SALT_ROUNDS);
    }
    static async comparar(senha, hash) {
        return bcrypt_1.default.compare(senha, hash);
    }
}
exports.PasswordHasher = PasswordHasher;
