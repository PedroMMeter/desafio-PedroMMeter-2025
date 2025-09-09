class AbrigoAnimais {
  constructor() {
    this.animaisConfig = {
      Rex:  { tipo: "cão",    favoritos: ["RATO", "BOLA"] },
      Mimi: { tipo: "gato",   favoritos: ["BOLA", "LASER"] },
      Fofo: { tipo: "gato",   favoritos: ["BOLA", "RATO", "LASER"] },
      Zero: { tipo: "gato",   favoritos: ["RATO", "BOLA"] },
      Bola: { tipo: "cão",    favoritos: ["CAIXA", "NOVELO"] },
      Bebe: { tipo: "cão",    favoritos: ["LASER", "RATO", "BOLA"] },
      Loco: { tipo: "jabuti", favoritos: ["SKATE", "RATO"] },
    };

    this.brinquedosValidos = new Set(
      Object.values(this.animaisConfig).flatMap(a => a.favoritos)
    );
  }

  // Separa os parâmetros por virgula
  parseLista(lista) {
    if (typeof lista !== "string") return [];
    return lista
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);
  }

  // Valida se os itens inseridos como parâmetro têm duplicados
  temDuplicados(arr) {
    const set = new Set(arr);
    return set.size !== arr.length;
  }

  // Valida se a sequencia de brinquedos inseridos é igual à ordem dos favoritos
  isInOrder(pattern, sequence) {
    let i = 0;
    for (const item of sequence) {
      if (item === pattern[i]) i++;
      if (i === pattern.length) return true;
    }
    return i === pattern.length;
  }

  // Valida se tem todos os brinquedos necessários
  hasAll(need, have) {
    const set = new Set(have);
    return need.every(x => set.has(x));
  }

  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
    const p1 = this.parseLista(brinquedosPessoa1);
    const p2 = this.parseLista(brinquedosPessoa2);
    const ordem = this.parseLista(ordemAnimais);

    const invalidoP1 = p1.some(b => !this.brinquedosValidos.has(b));
    const invalidoP2 = p2.some(b => !this.brinquedosValidos.has(b));
    if (invalidoP1 || invalidoP2 || this.temDuplicados(p1) || this.temDuplicados(p2)) {
      return { erro: "Brinquedo inválido" };
    }

    const animaisValidos = new Set(Object.keys(this.animaisConfig));
    if (ordem.some(a => !animaisValidos.has(a)) || this.temDuplicados(ordem)) {
      return { erro: "Animal inválido" };
    }

    let adotadosP1 = 0;
    let adotadosP2 = 0;

    // Para gatos, controla os brinquedos já "reservados", referente a regra de que gatos
    // não dividem brinquedos
    const reservadosGatosP1 = new Set();
    const reservadosGatosP2 = new Set();

    // Retorna um Set com os brinquedos favoritos do gato
    const pegarBrinquedosUsadosGato = (favoritos) => new Set(favoritos);

    // Checa se uma pessoa pode adotar um animal
    const podeAdotar = (animal, pessoaIndex) => {
      const { tipo, favoritos } = this.animaisConfig[animal];
      const toys = pessoaIndex === 1 ? p1 : p2;
      const reservados = pessoaIndex === 1 ? reservadosGatosP1 : reservadosGatosP2;
      const qtdAdotados = pessoaIndex === 1 ? adotadosP1 : adotadosP2;


      if (qtdAdotados >= 3) return false;

      // Referente a regra que Loco só pode ser adotado se a pessoa já tiver adotado outro animal
      if (animal === "Loco") {
        if ((pessoaIndex === 1 ? adotadosP1 : adotadosP2) === 0) return false;
        return this.hasAll(favoritos, toys);
      }

      
      if (tipo === "gato") {
        if (favoritos.some(b => reservados.has(b))) return false;
      }

      return this.isInOrder(favoritos, toys);
    };

    const confirmarAdocao = (animal, pessoaIndex) => {
      const { tipo, favoritos } = this.animaisConfig[animal];
      if (pessoaIndex === 1) {
        adotadosP1++;
        if (tipo === "gato") {
          for (const b of pegarBrinquedosUsadosGato(favoritos)) {
            reservadosGatosP1.add(b);
          }
        }
      } else {
        adotadosP2++;
        if (tipo === "gato") {
          for (const b of pegarBrinquedosUsadosGato(favoritos)) {
            reservadosGatosP2.add(b);
          }
        }
      }
    };

    const resultado = [];

    for (const animal of ordem) {
      const p1Pode = podeAdotar(animal, 1);
      const p2Pode = podeAdotar(animal, 2);

      if (p1Pode && p2Pode) {
        resultado.push(`${animal} - abrigo`);
      } else if (p1Pode) {
        confirmarAdocao(animal, 1);
        resultado.push(`${animal} - pessoa 1`);
      } else if (p2Pode) {
        confirmarAdocao(animal, 2);
        resultado.push(`${animal} - pessoa 2`);
      } else {
        resultado.push(`${animal} - abrigo`);
      }
    }

    resultado.sort((a, b) => a.localeCompare(b, "pt-BR"));

    return { lista: resultado };
  }
}

export { AbrigoAnimais as AbrigoAnimais };
