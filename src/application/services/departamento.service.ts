import { prisma } from '../../config/database';
import { ConflictError, NotFoundError } from '../../shared/errors/exceptions';
import { CriarDepartamentoInput, ActualizarDepartamentoInput } from '../../../prisma/departamento.schema';

export async function listarDepartamentos() {
  return prisma.departamento.findMany({ orderBy: { nome: 'asc' } });
}

export async function obterDepartamentoPorId(id: string) {
  const departamento = await prisma.departamento.findUnique({ where: { id } });
  if (!departamento) throw new NotFoundError('Departamento');
  return departamento;
}

export async function criarDepartamento(dados: CriarDepartamentoInput) {
  const existente = await prisma.departamento.findUnique({ where: { nome: dados.nome } });
  if (existente) throw new ConflictError(`Já existe um departamento chamado "${dados.nome}"`);

  return prisma.departamento.create({ data: dados });
}

export async function actualizarDepartamento(id: string, dados: ActualizarDepartamentoInput) {
  await obterDepartamentoPorId(id);

  return prisma.departamento.update({ where: { id }, data: dados });
}

export async function eliminarDepartamento(id: string) {
  await obterDepartamentoPorId(id);

  return prisma.departamento.delete({ where: { id } });
}