import { prisma } from '../../config/database';
import { EstadoTask, PrioridadeTask } from '@prisma/client';

export interface CriarTaskDTO {
  titulo: string;
  descricao?: string | null;
  estado?: EstadoTask;
  prioridade?: PrioridadeTask;
  dataInicio?: Date | string | null;
  prazo?: Date | string | null;
  projetoId?: number | null;
  responsavelId?: number | null;
}

export interface ActualizarTaskDTO {
  titulo?: string;
  descricao?: string | null;
  estado?: EstadoTask;
  prioridade?: PrioridadeTask;
  dataInicio?: Date | string | null;
  prazo?: Date | string | null;
  projetoId?: number | null;
  responsavelId?: number | null;
}

export const tasksService = {
  async listar() {
    return prisma.task.findMany({
      include: {
        projeto: true,
        responsavel: true,
      },
      orderBy: {
        id: 'desc',
      },
    });
  },

  async obterPorId(id: number) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        projeto: true,
        responsavel: true,
      },
    }); 
  },

 async listarPorFuncionario(usuarioId: string) {
  const funcionario = await prisma.funcionario.findFirst({
    where: { usuarioId },
  });

  if (!funcionario) return [];

  return prisma.task.findMany({
    where: { responsavelId: funcionario.id },
    include: {
      projeto: true,
      responsavel: true,
    },
    orderBy: { id: 'desc' },
  });
},
  async criar(dados: CriarTaskDTO) {
    return prisma.task.create({
      data: {
        titulo: dados.titulo,
        descricao: dados.descricao ?? null,
        estado: dados.estado ?? EstadoTask.PENDENTE,
        prioridade: dados.prioridade ?? PrioridadeTask.MEDIA,
        dataInicio: dados.dataInicio ? new Date(dados.dataInicio) : null,
        prazo: dados.prazo ? new Date(dados.prazo) : null,
        projetoId: dados.projetoId ?? null,
        responsavelId: dados.responsavelId ?? null,
      },
      include: {
        projeto: true,
        responsavel: true,
      },
    });
  },

  async actualizar(id: number, dados: ActualizarTaskDTO) {
    const dataFormatted: Record<string, any> = {};

    if (dados.titulo !== undefined) dataFormatted.titulo = dados.titulo;
    if (dados.descricao !== undefined) dataFormatted.descricao = dados.descricao;
    if (dados.estado !== undefined) dataFormatted.estado = dados.estado;
    if (dados.prioridade !== undefined) dataFormatted.prioridade = dados.prioridade;
    if (dados.projetoId !== undefined) dataFormatted.projetoId = dados.projetoId;
    if (dados.responsavelId !== undefined) dataFormatted.responsavelId = dados.responsavelId;

    if (dados.dataInicio !== undefined) {
      dataFormatted.dataInicio = dados.dataInicio ? new Date(dados.dataInicio) : null;
    }
    if (dados.prazo !== undefined) {
      dataFormatted.prazo = dados.prazo ? new Date(dados.prazo) : null;
    }

    return prisma.task.update({
      where: { id },
      data: dataFormatted,
      include: {
        projeto: true,
        responsavel: true,
      },
    });
  },

  async eliminar(id: number) {
    return prisma.task.delete({
      where: { id },
    });
  },
};