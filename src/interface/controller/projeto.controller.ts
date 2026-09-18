import {
  Request,
  Response,
} from 'express';

import * as projetoService
  from '../../application/services/projeto.service';

import {
  resumoProjetos,
} from '../../application/services/projeto.service';

export class ProjetoController {

  async criar(
    req: Request,
    res: Response
  ) {
    const projeto =
      await projetoService.criarProjeto(
        req.body
      );

    res
      .status(201)
      .json(projeto);
  }

  async listarTodos(
    req: Request,
    res: Response
  ) {
    const projetos =
      await projetoService.listarProjetos();

    res.json(projetos);
  }

  async obterPorId(
    req: Request,
    res: Response
  ) {
    const projetoId =
      Number(req.params.projetoId);

    const projeto =
      await projetoService.obterProjetoPorId(
        projetoId
      );

    res.json(projeto);
  }

  async listarPorFuncionario(
    req: Request,
    res: Response
  ) {
    const funcionarioId =
      req.params.funcionarioId
        ? Number(
            req.params.funcionarioId
          )
        : (req as any)
            .utilizador!.id;

    const projetos =
      await projetoService
        .listarProjetosPorFuncionario(
          funcionarioId
        );

    res.json(projetos);
  }

  async atribuirFuncionario(
    req: Request,
    res: Response
  ) {
    const projetoId =
      Number(req.params.projetoId);

    const funcionarioId =
      Number(req.body.funcionarioId);

    const resultado =
      await projetoService
        .atribuirFuncionario(
          projetoId,
          funcionarioId
        );

    res
      .status(201)
      .json(resultado);
  }

  async atualizarStatus(
    req: Request,
    res: Response
  ) {
    const projetoId =
      Number(req.params.projetoId);

    const funcionarioId =
      Number(req.params.funcionarioId);

    const { status } =
      req.body;

    const resultado =
      await projetoService
        .atualizarStatusFuncionario(
          projetoId,
          funcionarioId,
          status
        );

    res.json(resultado);
  }

  async actualizar(
    req: Request,
    res: Response
  ) {
    const projetoId =
      Number(req.params.projetoId);

    const projeto =
      await projetoService.actualizarProjeto(
        projetoId,
        req.body
      );

    res.json(projeto);
  }

  async eliminar(
    req: Request,
    res: Response
  ) {
    const projetoId =
      Number(req.params.projetoId);

    await projetoService.eliminarProjeto(
      projetoId
    );

    res
      .status(204)
      .send();
  }
}

export async function resumo(
  _req: Request,
  res: Response
) {
  const dados =
    await resumoProjetos();

  res.json(dados);
}