import fs from 'fs';
import path from 'path';

import PDFDocument from 'pdfkit';

import {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  TextRun,
} from 'docx';

import { prisma } from '../../config/database';

import {
  NotFoundError,
} from '../../shared/errors/exceptions';

import type {
  CriarRelatorioInput,
  GerarRelatorioInput,
} from '../schemas/relatorio.schema';

/* =====================================================
   DIRETÓRIO DOS RELATÓRIOS
===================================================== */

const diretorioRelatorios = path.resolve(
  process.cwd(),
  'uploads',
  'relatorios'
);

if (!fs.existsSync(diretorioRelatorios)) {
  fs.mkdirSync(diretorioRelatorios, {
    recursive: true,
  });
}

/* =====================================================
   LISTAR TODOS OS RELATÓRIOS
===================================================== */

export async function listarRelatorios() {
  return prisma.relatorio.findMany({
    include: {
      funcionario: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },

    orderBy: {
      criadoEm: 'desc',
    },
  });
}

/* =====================================================
   OBTER RELATÓRIO POR ID
===================================================== */

export async function obterRelatorioPorId(id: number) {
  const relatorio = await prisma.relatorio.findUnique({
    where: {
      id,
    },

    include: {
      funcionario: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!relatorio) {
    throw new NotFoundError('Relatório');
  }

  return relatorio;
}

/* =====================================================
   CRIAR RELATÓRIO / UPLOAD
===================================================== */

export async function criarRelatorio(
  dados: CriarRelatorioInput,
  arquivo: {
    caminho: string;
    nomeOriginal: string;
  }
) {
  const funcionario = await prisma.funcionario.findUnique({
    where: {
      id: dados.funcionarioId,
    },
  });

  if (!funcionario) {
    throw new NotFoundError('Funcionário');
  }

  return prisma.relatorio.create({
    data: {
      titulo: dados.titulo,

      // O Prisma aceita null.
      // Se vier undefined, guardamos null.
      descricao: dados.descricao ?? null,

      funcionarioId: dados.funcionarioId,

      caminhoArquivo: arquivo.caminho,

      nomeArquivo: arquivo.nomeOriginal,

      status: 'PENDENTE',
    },

    include: {
      funcionario: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

/* =====================================================
   GERAR ARQUIVO PDF
===================================================== */

async function gerarPdfArquivo(
  titulo: string,
  descricao: string | undefined,
  tipo: string,
  dataInicio?: string,
  dataFim?: string
): Promise<string> {
  const nome = `relatorio-${Date.now()}.pdf`;

  const caminho = path.join(
    diretorioRelatorios,
    nome
  );

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      margin: 50,
    });

    const stream = fs.createWriteStream(caminho);

    doc.pipe(stream);

    /* TÍTULO */

    doc
      .fontSize(22)
      .text(titulo, {
        align: 'center',
      });

    doc.moveDown();

    /* TIPO */

    doc
      .fontSize(12)
      .text(`Tipo: ${tipo}`);

    /* DESCRIÇÃO */

    if (descricao && descricao.trim() !== '') {
      doc.moveDown();

      doc
        .fontSize(12)
        .text(`Descrição: ${descricao}`);
    }

    /* PERÍODO */

    if (dataInicio || dataFim) {
      doc.moveDown();

      doc
        .fontSize(12)
        .text(
          `Período: ${
            dataInicio || '—'
          } até ${
            dataFim || '—'
          }`
        );
    }

    doc.moveDown(2);

    /* RODAPÉ / INFORMAÇÃO */

    doc
      .fontSize(11)
      .text(
        'Relatório gerado pelo Sistema de Gestão de Funcionários.'
      );

    doc.moveDown();

    doc
      .fontSize(10)
      .text(
        `Data de geração: ${new Date().toLocaleString(
          'pt-PT'
        )}`
      );

    doc.end();

    stream.on('finish', () => {
      resolve(caminho);
    });

    stream.on('error', reject);

    doc.on('error', reject);
  });
}

/* =====================================================
   GERAR ARQUIVO WORD
===================================================== */

async function gerarWordArquivo(
  titulo: string,
  descricao: string | undefined,
  tipo: string,
  dataInicio?: string,
  dataFim?: string
): Promise<string> {
  const nome = `relatorio-${Date.now()}.docx`;

  const caminho = path.join(
    diretorioRelatorios,
    nome
  );

  const children: Paragraph[] = [];

  /* TÍTULO */

  children.push(
    new Paragraph({
      text: titulo,
      heading: HeadingLevel.TITLE,
    })
  );

  /* TIPO */

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: 'Tipo: ',
          bold: true,
        }),

        new TextRun(tipo),
      ],
    })
  );

  /* DESCRIÇÃO */

  if (descricao && descricao.trim() !== '') {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Descrição: ',
            bold: true,
          }),

          new TextRun(descricao),
        ],
      })
    );
  }

  /* PERÍODO */

  if (dataInicio || dataFim) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: 'Período: ',
            bold: true,
          }),

          new TextRun(
            `${dataInicio || '—'} até ${
              dataFim || '—'
            }`
          ),
        ],
      })
    );
  }

  /* INFORMAÇÃO DO SISTEMA */

  children.push(
    new Paragraph({
      text:
        'Relatório gerado pelo Sistema de Gestão de Funcionários.',
    })
  );

  /* DATA */

  children.push(
    new Paragraph({
      text:
        `Data de geração: ${new Date().toLocaleString(
          'pt-PT'
        )}`,
    })
  );

  const document = new Document({
    sections: [
      {
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(document);

  await fs.promises.writeFile(
    caminho,
    buffer
  );

  return caminho;
}

/* =====================================================
   GERAR RELATÓRIO
===================================================== */

export async function gerarRelatorio(
  dados: GerarRelatorioInput,
  funcionarioId: number
) {
  /* VERIFICAR FUNCIONÁRIO */

  const funcionario =
    await prisma.funcionario.findUnique({
      where: {
        id: funcionarioId,
      },
    });

  if (!funcionario) {
    throw new NotFoundError('Funcionário');
  }

  /*
   * IMPORTANTE:
   * O Prisma permite descricao = null,
   * mas os geradores recebem string | undefined.
   *
   * Portanto transformamos null em undefined.
   */

  const descricao =
    dados.descricao ?? undefined;

  /* GERAR PDF */

  const caminhoPdf =
    await gerarPdfArquivo(
      dados.titulo,
      descricao,
      dados.tipo,
      dados.dataInicio,
      dados.dataFim
    );

  /* CAMINHO RELATIVO */

  const caminhoRelativo =
    path.relative(
      process.cwd(),
      caminhoPdf
    );

  /* GUARDAR NO BANCO */

  const relatorio =
    await prisma.relatorio.create({
      data: {
        titulo: dados.titulo,

        descricao:
          dados.descricao ?? null,

        funcionarioId,

        caminhoArquivo:
          caminhoRelativo,

        nomeArquivo:
          path.basename(caminhoPdf),

        status: 'PENDENTE',
      },

      include: {
        funcionario: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

  return relatorio;
}

/* =====================================================
   GERAR WORD PARA UM RELATÓRIO EXISTENTE
===================================================== */

export async function gerarWordParaRelatorio(
  id: number
) {
  const relatorio =
    await obterRelatorioPorId(id);

  /*
   * CORREÇÃO DO ERRO:
   *
   * Prisma:
   * descricao = string | null
   *
   * função:
   * descricao = string | undefined
   *
   * Então transformamos null em undefined.
   */

  const descricao =
    relatorio.descricao ?? undefined;

  const caminho =
    await gerarWordArquivo(
      relatorio.titulo,
      descricao,
      'RELATÓRIO'
    );

  return caminho;
}

/* =====================================================
   ELIMINAR RELATÓRIO
===================================================== */

export async function eliminarRelatorio(
  id: number
) {
  const relatorio =
    await obterRelatorioPorId(id);

  const caminhoArquivo =
    path.resolve(
      process.cwd(),
      relatorio.caminhoArquivo
    );

  if (fs.existsSync(caminhoArquivo)) {
    try {
      await fs.promises.unlink(
        caminhoArquivo
      );
    } catch {
      /*
       * Se o ficheiro não puder ser apagado,
       * ainda eliminamos o registo da BD.
       */
    }
  }

  return prisma.relatorio.delete({
    where: {
      id,
    },
  });
}

/* =====================================================
   LISTAR MEUS RELATÓRIOS
===================================================== */

export async function listarRelatoriosPorFuncionario(
  funcionarioId: number
) {
  return prisma.relatorio.findMany({
    where: {
      funcionarioId,
    },

    orderBy: {
      criadoEm: 'desc',
    },
  });
}

/* =====================================================
   LISTAR RELATÓRIOS PENDENTES
===================================================== */

export async function listarRelatoriosPendentes() {
  return prisma.relatorio.findMany({
    where: {
      status: 'PENDENTE',
    },

    include: {
      funcionario: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },

    orderBy: {
      criadoEm: 'asc',
    },
  });
}

/* =====================================================
   APROVAR
===================================================== */

export async function aprovarRelatorio(
  id: number
) {
  await obterRelatorioPorId(id);

  return prisma.relatorio.update({
    where: {
      id,
    },

    data: {
      status: 'APROVADO',
    },

    include: {
      funcionario: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

/* =====================================================
   REJEITAR
===================================================== */

export async function rejeitarRelatorio(
  id: number
) {
  await obterRelatorioPorId(id);

  return prisma.relatorio.update({
    where: {
      id,
    },

    data: {
      status: 'REJEITADO',
    },

    include: {
      funcionario: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

/* =====================================================
   OBTER CAMINHO ABSOLUTO DO FICHEIRO
===================================================== */

export async function obterCaminhoArquivo(
  id: number
) {
  const relatorio =
    await obterRelatorioPorId(id);

  const caminho =
    path.resolve(
      process.cwd(),
      relatorio.caminhoArquivo
    );

  if (!fs.existsSync(caminho)) {
    throw new NotFoundError(
      'Ficheiro do relatório'
    );
  }

  return {
    caminho,

    nomeArquivo:
      relatorio.nomeArquivo,
  };
}