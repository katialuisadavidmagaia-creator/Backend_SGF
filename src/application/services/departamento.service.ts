import { prisma } from '../../config/database';
import { ConflictError, NotFoundError } from '../../shared/errors/exceptions';
import {
  CriarDepartamentoInput,
  ActualizarDepartamentoInput,
} from '../schemas/departamento.schema';
import { t } from '../../config/i18n';
import { number } from 'zod';

const SELECT_PADRAO = {
  id: true,
  nome: true,
  codigo: true,
  descricao: true,
  ativo: true,
  createdAt: true,
  responsavel: { select: { id: true, name: true } },
  _count: { select: { funcionarios: true } },
} as const;

export async function listarDepartamentos() {
  const departamentos = await prisma.departamento.findMany({
    select: SELECT_PADRAO,
    orderBy: { nome: 'asc' },
  });

  return departamentos.map((d) => ({
    ...d,
    responsavelNome: d.responsavel?.name ?? null,
    totalFuncionarios: d._count.funcionarios,
  }));
}

export async function obterDepartamentoPorId(id: string) {
  const departamento = await prisma.departamento.findUnique({
    where: { id:Number(id) },
    select: SELECT_PADRAO,
  });

  if (!departamento) {
    throw new NotFoundError(t('department.notFound'));
  }

  return departamento;
}

export async function criarDepartamento(dados: CriarDepartamentoInput) {
  console.log('Dados recebidos:', dados);

  const existente = await prisma.departamento.findFirst({
    where: {
      ativo: true,
      OR: [{ nome: dados.nome }, { codigo: dados.codigo }],
    },
  });

  console.log('Departamento existente encontrado:', existente);

  if (existente) {
    throw new ConflictError(t('department.alreadyExists'));
  }
  

  // Se existir um desativado com o mesmo nome/código, reativa-o em vez de criar duplicado
  const desativado = await prisma.departamento.findFirst({
    where: {
      ativo: false,
      OR: [{ nome: dados.nome }, { codigo: dados.codigo }],
    },
  });

  if (desativado) {
    return prisma.departamento.update({
      where: { id: desativado.id },
      data: { ...dados, ativo: true },
      select: SELECT_PADRAO,
    });
  }

  return prisma.departamento.create({ data: dados, select: SELECT_PADRAO });
}

export async function actualizarDepartamento(
  id: string,
  dados: ActualizarDepartamentoInput
) {
  await obterDepartamentoPorId(id);

  return prisma.departamento.update({
    where: { id:Number(id) },
    data: dados,
    select: SELECT_PADRAO,
  });
}

export async function desativarDepartamento(id: string) {
  await obterDepartamentoPorId(id);

  return prisma.departamento.update({
    where: { id:Number(id) },
    data: { ativo: false },
    select: SELECT_PADRAO,
  });
}