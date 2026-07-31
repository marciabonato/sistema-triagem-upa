import { match, P } from "ts-pattern";
import { ClassificacaoRisco } from "../models/index.js";

export interface SinaisVitais {
  temperatura: number;
  saturacao: number;
  frequenciaCardiaca: number;
}

export class TriagemService {
  public avaliarRisco(
    sinais: SinaisVitais,
    queixa: string,
  ): ClassificacaoRisco {
    // Validação usando Truthiness/Falsiness para evitar erros em tempo de execução
    if (!queixa || !sinais) {
      throw new Error("Dados de triagem incompletos.");
    }

    if (
      sinais.saturacao < 0 ||
      sinais.saturacao > 100 ||
      sinais.temperatura < 0
    ) {
      throw new Error("Valores de sinais vitais anatomicamente impossíveis.");
    }

    const q = queixa.toLowerCase();

    return (
      match(sinais)
        // 1. EMERGÊNCIA (Precedência Máxima)
        .with(
          P.when(
            (s: SinaisVitais) =>
              s.saturacao < 90 ||
              s.frequenciaCardiaca > 130 ||
              s.frequenciaCardiaca < 40 ||
              q.includes("parada") ||
              q.includes("inconsciente") ||
              q.includes("dor no peito"),
          ),
          () => ClassificacaoRisco.EMERGENCIA,
        )
        // 2. URGENTE (Faixas corrigidas para evitar pontos cegos como 100.5 ou 39.45)
        .with(
          P.when(
            (s: SinaisVitais) =>
              (s.saturacao >= 90 && s.saturacao <= 94) ||
              s.temperatura >= 39.5 ||
              s.temperatura < 35 ||
              (s.frequenciaCardiaca > 100 && s.frequenciaCardiaca <= 130) ||
              q.includes("falta de ar") ||
              q.includes("fratura"),
          ),
          () => ClassificacaoRisco.URGENTE,
        )
        // 3. POUCO URGENTE (Faixa de temperatura ajustada de forma contínua: < 39.5)
        .with(
          P.when(
            (s: SinaisVitais) =>
              (s.temperatura >= 37.9 && s.temperatura < 39.5) ||
              (s.frequenciaCardiaca >= 91 && s.frequenciaCardiaca <= 100) ||
              q.includes("tosse") ||
              q.includes("gripe"),
          ),
          () => ClassificacaoRisco.POUCO_URGENTE,
        )
        // 4. NÃO URGENTE (Caso padrão / Fallback)
        .otherwise(() => ClassificacaoRisco.NAO_URGENTE)
    );
  }
}
