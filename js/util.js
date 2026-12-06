// Utilitários compartilhados por todos os módulos de estudo.
window.Plataforma = window.Plataforma || { modulos: {} };
{
  const U = {};
  U.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  U.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  U.arred = (x, casas = 2) => Math.round(x * 10 ** casas) / 10 ** casas;
  U.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Formata número no padrão brasileiro: 1.234,5
  U.num = (x, casas = 2) => U.arred(x, casas).toLocaleString('pt-BR', { maximumFractionDigits: casas });
  U.reais = x => 'R$ ' + U.arred(x).toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(U.arred(x)) ? 0 : 2, maximumFractionDigits: 2 });
  U.pct = x => U.num(x) + '%';

  // Lê o que o aluno digitou: aceita "12,5", "12.5", "1.234,56", "R$ 40", "25%"
  U.lerNumero = txt => {
    let s = String(txt).trim().replace(/R\$|%|\s/gi, '');
    if (!s) return null;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    if (!/^-?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  };
  U.igual = (a, b) => Math.abs(a - b) < 0.011;

  U.guardar = (chave, valor) => { try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {} };
  U.carregar = (chave, padrao) => { try { const v = JSON.parse(localStorage.getItem(chave)); return v ?? padrao; } catch (e) { return padrao; } };

  window.Plataforma.U = U;
}
