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
    const queixaMin = queixa.toLowerCase();

    const eEmergencia =
      sinais.saturacao < 90 ||
      sinais.frequenciaCardiaca > 130 ||
      sinais.frequenciaCardiaca < 40 ||
      queixaMin.includes("parada") ||
      queixaMin.includes("inconsciente") ||
      queixaMin.includes("dor no peito");

    const eUrgente =
      (sinais.saturacao >= 90 && sinais.saturacao <= 94) ||
      sinais.temperatura >= 39.5 ||
      sinais.temperatura < 35 ||
      (sinais.frequenciaCardiaca >= 101 && sinais.frequenciaCardiaca <= 130) ||
      queixaMin.includes("falta de ar") ||
      queixaMin.includes("fratura");

    const ePoucoUrgente =
      (sinais.temperatura >= 37.9 && sinais.temperatura <= 39.4) ||
      (sinais.frequenciaCardiaca >= 91 && sinais.frequenciaCardiaca <= 100) ||
      queixaMin.includes("tosse") ||
      queixaMin.includes("gripe");

    return (() => {
      switch (true) {
        case eEmergencia:
          return ClassificacaoRisco.EMERGENCIA;
        case eUrgente:
          return ClassificacaoRisco.URGENTE;
        case ePoucoUrgente:
          return ClassificacaoRisco.POUCO_URGENTE;
        default:
          return ClassificacaoRisco.NAO_URGENTE;
      }
    })();
  }
}
