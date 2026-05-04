const DB = {
  CARTOES: ['Nu Bank', 'C6 Bank', 'Itaú', 'Porto Seguro'],
  CATEGORIAS_FIXAS: { casa: 'Contas de Casa', gabriela: 'Gabriela', ulysses: 'Ulysses' },
  CORES: ['#16a085','#c0392b','#8e44ad','#2980b9','#d35400','#27ae60','#e67e22','#1abc9c','#9b59b6','#34495e'],

  getDespesas() { return JSON.parse(localStorage.getItem('g2_despesas') || '[]'); },
  getReceitas() { return JSON.parse(localStorage.getItem('g2_receitas') || '[]'); },
  getPessoas() {
    const p = JSON.parse(localStorage.getItem('g2_pessoas') || 'null');
    if (!p) {
      const def = [{ id: 1, chave: 'vinicius', nome: 'Vinicius', emoji: '👦', cor: '#16a085' }];
      localStorage.setItem('g2_pessoas', JSON.stringify(def));
      return def;
    }
    return p;
  },
  saveDespesas(d) { localStorage.setItem('g2_despesas', JSON.stringify(d)); },
  saveReceitas(r) { localStorage.setItem('g2_receitas', JSON.stringify(r)); },
  savePessoas(p) { localStorage.setItem('g2_pessoas', JSON.stringify(p)); },

  addDespesa(obj) {
    const all = this.getDespesas();
    const match = (obj.parcela || '').match(/^(\d+)\s*\/\s*(\d+)$/);
    if (match) {
      const ini = parseInt(match[1]), tot = parseInt(match[2]);
      let mes = obj.mes;
      for (let i = ini; i <= tot; i++) {
        all.push({ ...obj, id: Date.now() + i, parcela: `${i}/${tot}`, mes, criado_em: new Date().toISOString() });
        mes = this.mesProximo(mes);
      }
    } else {
      all.push({ ...obj, id: Date.now(), criado_em: new Date().toISOString() });
    }
    this.saveDespesas(all);
  },

  updateDespesa(id, upd) {
    const all = this.getDespesas();
    const idx = all.findIndex(d => d.id === id);
    if (idx === -1) return;
    const orig = all[idx];
    const match = (orig.parcela || '').match(/^(\d+)\/(\d+)$/);
    if (match) {
      const num = parseInt(match[1]), tot = parseInt(match[2]);
      for (let i = num + 1; i <= tot; i++) {
        const irma = all.find(d => d.descricao === orig.descricao && d.categoria === orig.categoria && d.parcela === `${i}/${tot}`);
        if (irma) Object.assign(irma, { categoria: upd.categoria, descricao: upd.descricao, valor: upd.valor, cartao: upd.cartao });
      }
    }
    Object.assign(all[idx], upd);
    this.saveDespesas(all);
  },

  deleteDespesa(id) { this.saveDespesas(this.getDespesas().filter(d => d.id !== id)); },

  addReceita(obj) {
    const all = this.getReceitas();
    all.push({ ...obj, id: Date.now(), criado_em: new Date().toISOString() });
    this.saveReceitas(all);
  },
  updateReceita(id, upd) {
    const all = this.getReceitas();
    const i = all.findIndex(r => r.id === id);
    if (i !== -1) { Object.assign(all[i], upd); this.saveReceitas(all); }
  },
  deleteReceita(id) { this.saveReceitas(this.getReceitas().filter(r => r.id !== id)); },

  addPessoa(obj) {
    const all = this.getPessoas();
    const chave = obj.nome.toLowerCase()
      .replace(/[ãáâà]/g,'a').replace(/[éê]/g,'e').replace(/[íî]/g,'i')
      .replace(/[óôõ]/g,'o').replace(/[úû]/g,'u').replace(/ç/g,'c')
      .replace(/[^a-z0-9]/g,'');
    const nova = { ...obj, id: Date.now(), chave };
    all.push(nova);
    this.savePessoas(all);
    return nova;
  },
  deletePessoa(id) { this.savePessoas(this.getPessoas().filter(p => p.id !== id)); },

  getMesAtual() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  },
  mesAnterior(mes) {
    const [a, m] = mes.split('-').map(Number);
    return m === 1 ? `${a-1}-12` : `${a}-${String(m-1).padStart(2,'0')}`;
  },
  mesProximo(mes) {
    const [a, m] = mes.split('-').map(Number);
    return m === 12 ? `${a+1}-01` : `${a}-${String(m+1).padStart(2,'0')}`;
  },
  getMesesDisponiveis(mesAtual) {
    const s = new Set();
    this.getDespesas().forEach(d => s.add(d.mes));
    this.getReceitas().forEach(r => s.add(r.mes));
    const atual = mesAtual || this.getMesAtual();
    s.add(atual); s.add(this.mesAnterior(atual)); s.add(this.mesProximo(atual));
    return [...s].sort().reverse();
  },
  formatarMes(mes) {
    const nomes = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
    const [, m] = mes.split('-').map(Number);
    return `${nomes[m-1]} ${mes.split('-')[0]}`;
  },
  getCategorias() {
    const cats = { ...this.CATEGORIAS_FIXAS };
    this.getPessoas().forEach(p => { cats[p.chave] = p.nome; });
    return cats;
  },
  fmt(v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
  fmt0(v) { return Math.round(v).toLocaleString('pt-BR'); }
};
