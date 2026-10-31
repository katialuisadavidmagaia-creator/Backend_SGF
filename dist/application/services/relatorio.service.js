"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listarRelatorios = listarRelatorios;
exports.obterRelatorioPorId = obterRelatorioPorId;
exports.criarRelatorio = criarRelatorio;
exports.gerarRelatorio = gerarRelatorio;
exports.gerarWordParaRelatorio = gerarWordParaRelatorio;
exports.eliminarRelatorio = eliminarRelatorio;
exports.listarRelatoriosPorFuncionario = listarRelatoriosPorFuncionario;
exports.listarRelatoriosPendentes = listarRelatoriosPendentes;
exports.aprovarRelatorio = aprovarRelatorio;
exports.rejeitarRelatorio = rejeitarRelatorio;
exports.obterCaminhoArquivo = obterCaminhoArquivo;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const docx_1 = require("docx");
const database_1 = require("../../config/database");
const exceptions_1 = require("../../shared/errors/exceptions");
const diretorioRelatorios = path_1.default.resolve(process.cwd(), 'uploads', 'relatorios');
if (!fs_1.default.existsSync(diretorioRelatorios)) {
    fs_1.default.mkdirSync(diretorioRelatorios, { recursive: true });
}
/* =====================================================
   LISTAR TODOS OS RELATÓRIOS
===================================================== */
async function listarRelatorios() {
    return database_1.prisma.relatorio.findMany({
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
async function obterRelatorioPorId(id) {
    const relatorio = await database_1.prisma.relatorio.findUnique({
        where: { id },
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
        throw new exceptions_1.NotFoundError('Relatório');
    }
    return relatorio;
}
/* =====================================================
   CRIAR RELATÓRIO / UPLOAD
===================================================== */
async function criarRelatorio(dados, arquivo) {
    const funcionario = await database_1.prisma.funcionario.findUnique({
        where: { id: dados.funcionarioId },
    });
    if (!funcionario) {
        throw new exceptions_1.NotFoundError('Funcionário');
    }
    return database_1.prisma.relatorio.create({
        data: {
            titulo: dados.titulo,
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
async function gerarPdfArquivo(titulo, descricao, tipo, dataInicio, dataFim) {
    const nome = `relatorio-${Date.now()}.pdf`;
    const caminho = path_1.default.join(diretorioRelatorios, nome);
    return new Promise((resolve, reject) => {
        const doc = new pdfkit_1.default({ margin: 50 });
        const stream = fs_1.default.createWriteStream(caminho);
        doc.pipe(stream);
        doc.fontSize(22).text(titulo, { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Tipo: ${tipo}`);
        if (descricao && descricao.trim() !== '') {
            doc.moveDown();
            doc.fontSize(12).text(`Descrição: ${descricao}`);
        }
        if (dataInicio || dataFim) {
            doc.moveDown();
            doc.fontSize(12).text(`Período: ${dataInicio || '—'} até ${dataFim || '—'}`);
        }
        doc.moveDown(2);
        doc.fontSize(11).text('Relatório gerado pelo Sistema de Gestão de Funcionários.');
        doc.moveDown();
        doc.fontSize(10).text(`Data de geração: ${new Date().toLocaleString('pt-PT')}`);
        doc.end();
        stream.on('finish', () => resolve(caminho));
        stream.on('error', reject);
        doc.on('error', reject);
    });
}
/* =====================================================
   GERAR ARQUIVO WORD
===================================================== */
async function gerarWordArquivo(titulo, descricao, tipo, dataInicio, dataFim) {
    const nome = `relatorio-${Date.now()}.docx`;
    const caminho = path_1.default.join(diretorioRelatorios, nome);
    const children = [
        new docx_1.Paragraph({ text: titulo, heading: docx_1.HeadingLevel.TITLE }),
        new docx_1.Paragraph({
            children: [
                new docx_1.TextRun({ text: 'Tipo: ', bold: true }),
                new docx_1.TextRun(tipo),
            ],
        }),
    ];
    if (descricao && descricao.trim() !== '') {
        children.push(new docx_1.Paragraph({
            children: [
                new docx_1.TextRun({ text: 'Descrição: ', bold: true }),
                new docx_1.TextRun(descricao),
            ],
        }));
    }
    if (dataInicio || dataFim) {
        children.push(new docx_1.Paragraph({
            children: [
                new docx_1.TextRun({ text: 'Período: ', bold: true }),
                new docx_1.TextRun(`${dataInicio || '—'} até ${dataFim || '—'}`),
            ],
        }));
    }
    children.push(new docx_1.Paragraph({ text: 'Relatório gerado pelo Sistema de Gestão de Funcionários.' }), new docx_1.Paragraph({ text: `Data de geração: ${new Date().toLocaleString('pt-PT')}` }));
    const document = new docx_1.Document({
        sections: [{ children }],
    });
    const buffer = await docx_1.Packer.toBuffer(document);
    await fs_1.default.promises.writeFile(caminho, buffer);
    return caminho;
}
/* =====================================================
   GERAR RELATÓRIO
===================================================== */
async function gerarRelatorio(dados, funcionarioId) {
    const funcionario = await database_1.prisma.funcionario.findUnique({
        where: { id: funcionarioId },
    });
    if (!funcionario) {
        throw new exceptions_1.NotFoundError('Funcionário');
    }
    const descricao = dados.descricao ?? undefined;
    const caminhoPdf = await gerarPdfArquivo(dados.titulo, descricao, dados.tipo, dados.dataInicio, dados.dataFim);
    const caminhoRelativo = path_1.default.relative(process.cwd(), caminhoPdf);
    return database_1.prisma.relatorio.create({
        data: {
            titulo: dados.titulo,
            descricao: dados.descricao ?? null,
            funcionarioId,
            caminhoArquivo: caminhoRelativo,
            nomeArquivo: path_1.default.basename(caminhoPdf),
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
   GERAR WORD PARA UM RELATÓRIO EXISTENTE
===================================================== */
async function gerarWordParaRelatorio(id) {
    const relatorio = await obterRelatorioPorId(id);
    const descricao = relatorio.descricao ?? undefined;
    return gerarWordArquivo(relatorio.titulo, descricao, 'RELATÓRIO');
}
/* =====================================================
   ELIMINAR RELATÓRIO
===================================================== */
async function eliminarRelatorio(id) {
    const relatorio = await obterRelatorioPorId(id);
    if (relatorio.caminhoArquivo) {
        const caminhoArquivo = path_1.default.resolve(process.cwd(), relatorio.caminhoArquivo);
        if (fs_1.default.existsSync(caminhoArquivo)) {
            try {
                await fs_1.default.promises.unlink(caminhoArquivo);
            }
            catch {
                /* ignora se falhar apagar ficheiro físico */
            }
        }
    }
    return database_1.prisma.relatorio.delete({
        where: { id },
    });
}
/* =====================================================
   LISTAR MEUS RELATÓRIOS
===================================================== */
async function listarRelatoriosPorFuncionario(funcionarioId) {
    return database_1.prisma.relatorio.findMany({
        where: { funcionarioId },
        orderBy: { criadoEm: 'desc' },
    });
}
/* =====================================================
   LISTAR RELATÓRIOS PENDENTES
===================================================== */
async function listarRelatoriosPendentes() {
    return database_1.prisma.relatorio.findMany({
        where: { status: 'PENDENTE' },
        include: {
            funcionario: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
        orderBy: { criadoEm: 'asc' },
    });
}
/* =====================================================
   APROVAR / REJEITAR
===================================================== */
async function aprovarRelatorio(id) {
    await obterRelatorioPorId(id);
    return database_1.prisma.relatorio.update({
        where: { id },
        data: { status: 'APROVADO' },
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
async function rejeitarRelatorio(id) {
    await obterRelatorioPorId(id);
    return database_1.prisma.relatorio.update({
        where: { id },
        data: { status: 'REJEITADO' },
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
async function obterCaminhoArquivo(id) {
    const relatorio = await obterRelatorioPorId(id);
    if (!relatorio.caminhoArquivo) {
        throw new exceptions_1.NotFoundError('Ficheiro do relatório');
    }
    const caminho = path_1.default.resolve(process.cwd(), relatorio.caminhoArquivo);
    if (!fs_1.default.existsSync(caminho)) {
        throw new exceptions_1.NotFoundError('Ficheiro do relatório');
    }
    return {
        caminho,
        nomeArquivo: relatorio.nomeArquivo || 'relatorio.pdf',
    };
}
