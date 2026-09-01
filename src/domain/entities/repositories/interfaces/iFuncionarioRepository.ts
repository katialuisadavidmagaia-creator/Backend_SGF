import { Funcionario } from "@prisma/client";
import { CreateFuncionarioDTO } from "../../../../application/dto/createFuncionarioDTO";

export interface IFuncionarioRepository {
  create(data: CreateFuncionarioDTO): Promise<Funcionario>;
  findById(id: number): Promise<Funcionario | null>;
  findByEmail(email: string): Promise<Funcionario | null>;
  findAll(): Promise<Funcionario[]>;
  update(id: number, data: Partial<Funcionario>): Promise<Funcionario>;
  delete(id: number): Promise<void>;
}