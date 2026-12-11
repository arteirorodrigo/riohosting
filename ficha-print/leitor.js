// Lê o texto da página "Informações da reserva" do Airbnb e devolve os campos da ficha.
// Versão de teste. Funciona no navegador (window.lerReservaAirbnb) e no Node (para testes).
(function () {
  const MESES = {
    jan: "Jan", fev: "Fev", mar: "Mar", abr: "Abr", mai: "Mai", jun: "Jun",
    jul: "Jul", ago: "Ago", set: "Set", out: "Out", nov: "Nov", dez: "Dez",
  };
  const ORDEM_MES = Object.keys(MESES);

  // Imóveis da Rio Hosting: título do anúncio -> endereço + apto.
  // O PDF novo do Airbnb (dez/2026) não traz mais o endereço, só o título do anúncio.
  // Fonte: lista de Acomodações (11/12/2026) + site riohosting.com.br. Para mudar um título ou
  // incluir um imóvel novo, é só editar esta lista (vale o título em português e em inglês).
  const IMOVEIS = [
    { titulos: ["Excelente Apartamento no Leblon!"], endereco: "Rua General Artigas, 485", complemento: "Apto 1004" },
    { titulos: ["Coração do Leblon com Vista e Garagem!"], endereco: "Rua General Artigas, 485", complemento: "Apto 603" },
    { titulos: ["Leblon - Cobertura Gen. Artigas"], endereco: "Rua General Artigas, 485", complemento: "" },
    { titulos: ["Ótimo apartamento Leblon"], endereco: "Av. Bartolomeu Mitre, 980", complemento: "Apto 510" },
    { titulos: ["Apartamento dos Sonhos em Ipanema"], endereco: "Rua Barão da Torre, 445", complemento: "Apto 1306" },
    { titulos: ["#RioLifeStyle | Agradável Studio", "#RioLifeStyle | Lovely Studio"], endereco: "Rua Piragibe Frota Aguiar, 61", complemento: "Apto 503" },
    { titulos: ["Design e Conforto no Coração de Copacabana"], endereco: "Av. Nossa Senhora de Copacabana, 793", complemento: "Apto 908" },
    { titulos: ["Rio Hosting Studio - Copacabana"], endereco: "Av. Nossa Senhora de Copacabana, 819", complemento: "Apto 1201" },
    { titulos: ["Confortável e Espaçoso Apartamento perto da Praia"], endereco: "Av. Nossa Senhora de Copacabana, 903", complemento: "Apto 802" },
    { titulos: ["Copacabana · 1 quarto perto do metrô e da praia"], endereco: "Rua Djalma Ulrich, 183", complemento: "Apto 502" },
    { titulos: ["Maravilhoso Apartamento em Copacabana", "Marvelous Apartment in Copacabana"], endereco: "Av. Prado Júnior, 63", complemento: "Apto 306" },
    { titulos: ["Vista do mar e da Praça do Lido, perto da praia"], endereco: "Rua Ronald de Carvalho, 55", complemento: "Apto 403" },
    { titulos: ["Na Praia de Copacabana com piscina e varanda!"], endereco: "Rua Domingos Ferreira, 187", complemento: "Apto 303" },
    { titulos: ["Melhor Localização em Copacabana | Perto da Praia"], endereco: "Rua Domingos Ferreira, 187", complemento: "Apto 910" },
    { titulos: ["Perto da Praia em Copacabana | Piscina & Academia"], endereco: "Rua Domingos Ferreira, 187", complemento: "Apto 1009" },
    { titulos: ["Copacabana a Passos da Praia | Design & Rooftop"], endereco: "Rua Domingos Ferreira, 187", complemento: "Apto 1010" },
  ];

  function simples(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  function imovelPeloTitulo(ls) {
    for (const l of ls) {
      const t = simples(l);
      if (!t) continue;
      for (const im of IMOVEIS) {
        if (im.titulos.some((x) => simples(x) === t)) return { endereco: im.endereco, complemento: im.complemento };
      }
    }
    return null;
  }

  // Cidade -> UF (capitais e cidades que mais aparecem). Se não achar, fica só a cidade.
  const UF = {
    "são paulo": "SP", "campinas": "SP", "santos": "SP", "guarulhos": "SP", "ribeirão preto": "SP",
    "são josé dos campos": "SP", "sorocaba": "SP", "osasco": "SP", "santo andré": "SP", "são bernardo do campo": "SP",
    "rio de janeiro": "RJ", "niterói": "RJ", "petrópolis": "RJ", "nova iguaçu": "RJ", "duque de caxias": "RJ",
    "belo horizonte": "MG", "juiz de fora": "MG", "uberlândia": "MG", "contagem": "MG",
    "vitória": "ES", "vila velha": "ES", "curitiba": "PR", "londrina": "PR", "maringá": "PR",
    "foz do iguaçu": "PR", "cascavel": "PR", "florianópolis": "SC", "joinville": "SC", "blumenau": "SC",
    "porto alegre": "RS", "caxias do sul": "RS", "salvador": "BA", "recife": "PE", "fortaleza": "CE",
    "natal": "RN", "joão pessoa": "PB", "maceió": "AL", "aracaju": "SE", "teresina": "PI",
    "são luís": "MA", "belém": "PA", "manaus": "AM", "macapá": "AP", "boa vista": "RR",
    "porto velho": "RO", "rio branco": "AC", "palmas": "TO", "goiânia": "GO", "brasília": "DF",
    "cuiabá": "MT", "campo grande": "MS",
  };

  function linhas(texto) {
    return texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  }

  function nomeHospede(ls) {
    for (let i = 0; i < ls.length; i++) {
      const m = ls[i].match(/^Confirmada\s*(.*)$/i);
      if (m) return (m[1] || ls[i + 1] || "").trim();
    }
    // Formato novo (dez/2026): "Hóspedes Konstantin Dmitriev"
    for (const l of ls) {
      const m = l.match(/^H[óo]spedes\s+(.+)$/i);
      if (m) return m[1].trim();
    }
    return "";
  }

  function endereco(ls) {
    // Ex.: "Rua Djalma Ulrich, 183 - Apto 502 · Rua Djalma Ulrich, 183 - Copacabana"
    const l = ls.find((x) => x.includes("·") && /\d/.test(x) && !/noite/i.test(x)) || "";
    const parte = l.split("·")[0].trim();
    const m = parte.match(/^(.*?)\s*[-–]\s*((?:Apto|Apt|Apartamento|Ap|Unidade|Sala|Casa|Cobertura)\.?\s*.*)$/i);
    if (m) return { endereco: m[1].trim(), complemento: m[2].replace(/^(Apartamento|Apto|Apt|Ap)\.?\s*/i, "Apto ").trim() };
    return { endereco: parte, complemento: "" };
  }

  function datas(texto) {
    // "20 – 23 de nov. (3 noites)"  ou  "28 de nov. – 2 de dez. (4 noites)"
    const reIntervalo = /(\d{1,2})(?:\s+de\s+([a-zç]{3})[a-zç]*\.?)?\s*[–-]\s*(\d{1,2})\s+de\s+([a-zç]{3})[a-zç]*\.?/i;
    let m = texto.match(new RegExp(reIntervalo.source + /\s*\((\d+)\s+noites?\)/.source, "i"));
    let novo = false;
    if (!m) {
      // Formato novo (dez/2026): "11 – 13 de dez." numa linha e "2 noites" em outra.
      const mi = texto.match(reIntervalo);
      const mn = texto.match(/^\s*(\d+)\s+noites?\s*$/im);
      if (!mi || !mn) return "";
      m = [...mi, mn[1]];
      novo = true;
    }
    const [, d1, mes1raw, d2, mes2raw, noites] = m;
    const mes2 = mes2raw.toLowerCase();
    const mes1 = (mes1raw || mes2raw).toLowerCase();
    let ano;
    const reservado = texto.match(/Booked\s+\d{1,2}\s+de\s+([a-zç]{3})[a-zç]*\.?\s+de\s+(20\d{2})/i);
    if (novo && reservado) {
      // Ano da reserva; se a saída cai num mês "antes" do mês da reserva, é no ano seguinte.
      const anoRes = Number(reservado[2]);
      ano = String(ORDEM_MES.indexOf(mes2) < ORDEM_MES.indexOf(reservado[1].toLowerCase()) ? anoRes + 1 : anoRes);
    } else {
      const posCheckout = texto.search(/Checkout/i);
      const trecho = posCheckout >= 0 ? texto.slice(posCheckout) : texto;
      ano = ((trecho.match(/\b(20\d{2})\b/) || texto.match(/\b(20\d{2})\b/) || [])[1]) || String(new Date().getFullYear());
    }
    const n = Number(noites);
    const sufixo = `(${n} ${n === 1 ? "noite" : "noites"})`;
    if (mes1 === mes2) return `${d1} - ${d2} ${MESES[mes2]} ${ano} ${sufixo}`;
    const anoIni = ORDEM_MES.indexOf(mes1) > ORDEM_MES.indexOf(mes2) ? String(Number(ano) - 1) : ano;
    const ini = anoIni === ano ? `${d1} ${MESES[mes1]}` : `${d1} ${MESES[mes1]} ${anoIni}`;
    return `${ini} - ${d2} ${MESES[mes2]} ${ano} ${sufixo}`;
  }

  function telefone(texto) {
    // Antigo: "Telefone: +55 ..." · Novo: "Número de telefone de Fulano: +49 ..."
    const limpo = texto.replace(/[\u200e\u200f\u202a-\u202e]/g, "");
    const m = limpo.match(/Telefone(?:\s+de\s+[^:\n]+)?:\s*(\+?[\d][\d\s().-]{6,}\d)/i);
    return m ? m[1].replace(/\s+/g, " ").trim() : "";
  }

  function origem(texto) {
    const m = texto.match(/Mora em\s+([^\n]+)/i);
    if (!m) return "";
    const partes = m[1].split(",").map((s) => s.trim()).filter(Boolean);
    const cidade = partes[0] || "";
    const pais = partes[partes.length - 1] || "";
    if (partes.length === 1) return cidade;
    if (/^brasil$|^brazil$/i.test(pais)) {
      const uf = UF[cidade.toLowerCase()];
      return uf ? `${cidade} / ${uf}` : cidade;
    }
    return `${cidade} / ${pais}`;
  }

  function lerReservaAirbnb(texto) {
    const ls = linhas(texto);
    let end = endereco(ls);
    if (!end.endereco) end = imovelPeloTitulo(ls) || end;
    return {
      hospede: nomeHospede(ls),
      endereco: end.endereco,
      complemento: end.complemento,
      datas: datas(texto),
      telefone: telefone(texto),
      origem: origem(texto),
    };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { lerReservaAirbnb };
  if (typeof window !== "undefined") window.lerReservaAirbnb = lerReservaAirbnb;
})();
