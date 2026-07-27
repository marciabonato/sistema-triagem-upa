import {
  Paciente,
  AtualizarPacienteInput,
  EstatisticasPorRisco,
  ClassificacaoRisco,
  StatusAtendimento,
} from "../models/index.js";
import { validarCPF } from "../utils/index.js";

export class FilaService {
  private pacientes: Paciente[] = [];

  public cadastrarPaciente(
    nome: string,
    idade: number,
    cpf: string,
    sintomas: string,
  ): Paciente {
    if (!validarCPF(cpf))
      throw new Error("CPF Inválido para cadastro hospitalar.");

    const novoPaciente: Paciente = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      nome,
      idade,
      cpf: cpf.replace(/\D/g, ""),
      sintomas,
      dataChegada: new Date(),
      prioridade: ClassificacaoRisco.NAO_URGENTE,
      status: StatusAtendimento.AGUARDANDO_TRIAGEM,
    };

    this.pacientes.push(novoPaciente);
    return novoPaciente;
  }

  public buscarPorId(id: string): Paciente | undefined {
    return this.pacientes.find((p) => p.id === id);
  }

  public atualizarPaciente(
    id: string,
    dados: AtualizarPacienteInput,
  ): Paciente {
    const paciente = this.buscarPorId(id);
    if (!paciente) throw new Error("Paciente não localizado.");
    Object.assign(paciente, dados);
    return paciente;
  }

  public obterFilaMedicaOrdenada(): Paciente[] {
    const obterPesoRisco = (risco: ClassificacaoRisco): number => {
      const pesos: Record<ClassificacaoRisco, number> = {
        [ClassificacaoRisco.EMERGENCIA]: 4,
        [ClassificacaoRisco.URGENTE]: 3,
        [ClassificacaoRisco.POUCO_URGENTE]: 2,
        [ClassificacaoRisco.NAO_URGENTE]: 1,
      };
      return pesos[risco];
    };

    const aguardandoMedico = this.pacientes.filter(
      (p) => p.status === StatusAtendimento.AGUARDANDO_MEDICO,
    );

    return aguardandoMedico.sort((a, b) => {
      const pesoRiscoA = obterPesoRisco(a.prioridade);
      const pesoRiscoB = obterPesoRisco(b.prioridade);
      if (pesoRiscoA !== pesoRiscoB) return pesoRiscoB - pesoRiscoA;

      const eIdosoA = a.idade >= 60 ? 1 : 0;
      const eIdosoB = b.idade >= 60 ? 1 : 0;
      if (eIdosoA !== eIdosoB) return eIdosoB - eIdosoA;

      const tempoA = a.dataHoraTriagem?.getTime() ?? a.dataChegada.getTime();
      const tempoB = b.dataHoraTriagem?.getTime() ?? b.dataChegada.getTime();
      return tempoA - tempoB;
    });
  }

  public gerarEstatisticas() {
    const inicializacaoPorRisco: EstatisticasPorRisco = {
      [ClassificacaoRisco.EMERGENCIA]: 0,
      [ClassificacaoRisco.URGENTE]: 0,
      [ClassificacaoRisco.POUCO_URGENTE]: 0,
      [ClassificacaoRisco.NAO_URGENTE]: 0,
    };

    const porRisco = this.pacientes.reduce((acc, p) => {
      acc[p.prioridade]++;
      return acc;
    }, inicializacaoPorRisco);

    return { totais: this.pacientes.length, porRisco };
  }

  public listarTodos(): Paciente[] {
    return [...this.pacientes];
  }
}
