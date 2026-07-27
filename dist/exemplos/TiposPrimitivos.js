export function demonstrarTipos() {
    const nomeInferred = "João";
    const idadeExplicit = 45;
    const ativoExplicit = true;
    const sintomas = ["dor de cabeça", "febre"];
    const precos = [10, 20, 30];
    const registro = ["Maria", 60, false];
    let idOuCpf = "12345678900";
    idOuCpf = 987654321;
    const tipoId = typeof idOuCpf === "number" ? "number" : "string";
    function criarResumo(nome, idade, ativo) {
        return `${nome} tem ${idade} anos e está ${ativo ? "ativo" : "inativo"}`;
    }
    const resumo = criarResumo(nomeInferred, idadeExplicit, ativoExplicit);
    const soma = 5 + 7;
    const ehMaior = idadeExplicit > 18 && ativoExplicit;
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
