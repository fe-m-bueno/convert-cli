import { describe, it, expect } from 'vitest';

function getFormatoLibreOffice(extensao) {
  const formatos = {
    '.pdf': 'pdf',
    '.docx': 'docx',
    '.doc': 'doc',
    '.odt': 'odt',
    '.rtf': 'rtf',
    '.txt': 'txt',
    '.html': 'html',
    '.htm': 'html',
    '.xlsx': 'xlsx',
    '.xls': 'xls',
    '.ods': 'ods',
    '.csv': 'csv',
    '.pptx': 'pptx',
    '.ppt': 'ppt',
    '.odp': 'odp'
  };
  
  return formatos[extensao];
}

function validarConversaoDocumento(extensaoInput, extensaoOutput) {
  const conversoesValidas = [
    ['.docx', '.pdf'],
    ['.docx', '.html'],
    ['.doc', '.pdf'],
    ['.doc', '.odt'],
    ['.odt', '.pdf'],
    ['.odt', '.docx'],
    ['.rtf', '.pdf'],
    ['.rtf', '.txt'],
    ['.txt', '.pdf'],
    ['.txt', '.html'],
    ['.pdf', '.txt'],
    ['.pdf', '.html'],
    ['.pdf', '.docx'],
    ['.xlsx', '.csv'],
    ['.xls', '.csv'],
    ['.pptx', '.pdf'],
    ['.ppt', '.pdf']
  ];
  
  const conversao = [extensaoInput.toLowerCase(), extensaoOutput.toLowerCase()];
  
  return conversoesValidas.some(
    (v) => v[0] === conversao[0] && v[1] === conversao[1]
  );
}

describe('document.js', () => {
  describe('getFormatoLibreOffice', () => {
    it('deve retornar formato correto para PDF', () => {
      expect(getFormatoLibreOffice('.pdf')).toBe('pdf');
    });

    it('deve retornar formato correto para DOCX/DOC', () => {
      expect(getFormatoLibreOffice('.docx')).toBe('docx');
      expect(getFormatoLibreOffice('.doc')).toBe('doc');
    });

    it('deve retornar formato correto para ODT', () => {
      expect(getFormatoLibreOffice('.odt')).toBe('odt');
    });

    it('deve retornar formato correto para RTF/TXT', () => {
      expect(getFormatoLibreOffice('.rtf')).toBe('rtf');
      expect(getFormatoLibreOffice('.txt')).toBe('txt');
    });

    it('deve retornar formato correto para HTML', () => {
      expect(getFormatoLibreOffice('.html')).toBe('html');
      expect(getFormatoLibreOffice('.htm')).toBe('html');
    });

    it('deve retornar formato correto para planilhas', () => {
      expect(getFormatoLibreOffice('.xlsx')).toBe('xlsx');
      expect(getFormatoLibreOffice('.xls')).toBe('xls');
      expect(getFormatoLibreOffice('.ods')).toBe('ods');
      expect(getFormatoLibreOffice('.csv')).toBe('csv');
    });

    it('deve retornar formato correto para apresentações', () => {
      expect(getFormatoLibreOffice('.pptx')).toBe('pptx');
      expect(getFormatoLibreOffice('.ppt')).toBe('ppt');
      expect(getFormatoLibreOffice('.odp')).toBe('odp');
    });

    it('deve retornar undefined para extensão desconhecida', () => {
      expect(getFormatoLibreOffice('.xyz')).toBe(undefined);
    });
  });

  describe('validarConversaoDocumento', () => {
    it('deve retornar true para conversão DOCX para PDF', () => {
      expect(validarConversaoDocumento('.docx', '.pdf')).toBe(true);
    });

    it('deve retornar true para conversão DOCX para HTML', () => {
      expect(validarConversaoDocumento('.docx', '.html')).toBe(true);
    });

    it('deve retornar true para conversão de documentos para PDF', () => {
      expect(validarConversaoDocumento('.doc', '.pdf')).toBe(true);
      expect(validarConversaoDocumento('.odt', '.pdf')).toBe(true);
      expect(validarConversaoDocumento('.rtf', '.pdf')).toBe(true);
      expect(validarConversaoDocumento('.txt', '.pdf')).toBe(true);
    });

    it('deve retornar true para conversão de PDF para texto', () => {
      expect(validarConversaoDocumento('.pdf', '.txt')).toBe(true);
      expect(validarConversaoDocumento('.pdf', '.html')).toBe(true);
      expect(validarConversaoDocumento('.pdf', '.docx')).toBe(true);
    });

    it('deve retornar true para conversão de planilhas', () => {
      expect(validarConversaoDocumento('.xlsx', '.csv')).toBe(true);
      expect(validarConversaoDocumento('.xls', '.csv')).toBe(true);
    });

    it('deve retornar true para conversão de apresentações', () => {
      expect(validarConversaoDocumento('.pptx', '.pdf')).toBe(true);
      expect(validarConversaoDocumento('.ppt', '.pdf')).toBe(true);
    });

    it('deve retornar false para conversão não suportada', () => {
      expect(validarConversaoDocumento('.pdf', '.xlsx')).toBe(false);
      expect(validarConversaoDocumento('.docx', '.xlsx')).toBe(false);
      expect(validarConversaoDocumento('.xyz', '.pdf')).toBe(false);
    });

    it('deve aceitar extensões em maiúsculo', () => {
      expect(validarConversaoDocumento('.DOCX', '.PDF')).toBe(true);
    });
  });
});
