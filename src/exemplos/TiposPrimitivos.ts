// Exemplos de variáveis, tipos primitivos, inferência e tipagem explícita
export function demonstrarTipos() {
  // Inferência de tipos: o TypeScript deduz que 'nomeInferred' é string
  const nomeInferred = "João";

  // Tipagem explícita
  const idadeExplicit: number = 45;
  const ativoExplicit: boolean = true;

  // Arrays com tipagem explícita e inferida
  const sintomas: string[] = ["dor de cabeça", "febre"];
  const precos = [10, 20, 30]; // inferido como number[]

  // Tupla com tipos explícitos
  const registro: [string, number, boolean] = ["Maria", 60, false];

  // União de tipos e operador ternário
  let idOuCpf: string | number = "12345678900";
  idOuCpf = 987654321; // ainda válido
  const tipoId = typeof idOuCpf === "number" ? "number" : "string";

  // Função tipada que retorna um resumo
  function criarResumo(nome: string, idade: number, ativo: boolean) {
    return `${nome} tem ${idade} anos e está ${ativo ? "ativo" : "inativo"}`;
  }

  const resumo = criarResumo(nomeInferred, idadeExplicit, ativoExplicit);

  // Expressões e operadores
  const soma = 5 + 7; // operador +
  const ehMaior = idadeExplicit > 18 && ativoExplicit; // operadores lógicos

  return {
    nomeInferred,
    idadeExplicit,
    ativoExplicit,
    sintomas,
    precos,
    registro,
    idOuCpf,
    tipoId,
    resumo,
    soma,
    ehMaior,
  };
}
