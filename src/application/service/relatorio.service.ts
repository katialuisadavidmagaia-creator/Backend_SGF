import { prisma } from "../../config/database";
import { Response } from 'express';
import PDFDocument from 'pdfkit';

export class RelatorioService {
  async criar(projetoId: string, conteudo: string) {
    return prisma.relatorio.upsert({
      where: { projetoId },
      update: { conteudo },
      create: { projetoId, conteudo }
    });
  }

  async buscarPorProjeto(projetoId: string) {
    return prisma.relatorio.findUnique({
      where: { projetoId },
      include: { projeto: true }
    });
  }

  async gerarPDF(projetoId: string, res: Response) {
    const relatorio = await this.buscarPorProjeto(projetoId);
    if (!relatorio) {
      res.status(404).json({ sucesso: false, mensagem: 'Relatório não encontrado.' });
      return;
    }

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=relatorio-${relatorio.projeto.nome}.pdf`);
    doc.pipe(res);

    doc.font('Helvetica-Bold').fontSize(20).text('Relatório de Projeto', { align: 'center' });
    doc.moveDown();
    doc.font('Helvetica-Bold').fontSize(14).text(`Projeto: ${relatorio.projeto.nome}`);
    doc.font('Helvetica').fontSize(10).fillColor('#555555')
      .text(`Início: ${relatorio.projeto.dataInicio.toLocaleDateString('pt-PT')}`);
    if (relatorio.projeto.dataFim) {
      doc.text(`Conclusão: ${relatorio.projeto.dataFim.toLocaleDateString('pt-PT')}`);
    }
    doc.fillColor('#000000').moveDown();

    if (relatorio.projeto.descricao) {
      doc.fontSize(11).text(relatorio.projeto.descricao, { align: 'justify' });
      doc.moveDown();
    }

    doc.font('Helvetica-Bold').fontSize(13).text('Detalhes', { underline: true });
    doc.moveDown(0.5);
    doc.font('Helvetica').fontSize(11).text(relatorio.conteudo, { align: 'justify' });

    doc.end();
  }
}
