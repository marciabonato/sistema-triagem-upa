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
    if (!nome || !nome.trim()) throw new Error("Nome é obrigatório.");
    if (idade < 0 || idade > 125)
      throw new Error("Idade inválida para cadastro.");
    if (!validarCPF(cpf))
      throw new Error("CPF Inválido para cadastro hospitalar.");

    const novoPaciente: Paciente = {
      id: Math.random().toString(36).substring(2, 11).toUpperCase(),
      nome: nome.trim(),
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

  // REQUISITO R04 ATENDIDO: Uso do método .find()
  public buscarPorId(id: string): Paciente | undefined {
    return this.pacientes.find((paciente) => paciente.id === id);
  }

  public atualizarPaciente(
    id: string,
    dados: AtualizarPacienteInput,
  ): Paciente {
    const paciente = this.buscarPorId(id);
    if (!paciente) throw new Error("Paciente não localizado.");

    if ("id" in dados || "cpf" in dados || "dataChegada" in dados) {
      throw new Error("Campos de registro críticos não podem ser alterados.");
    }

    if (dados.prioridade !== undefined) paciente.prioridade = dados.prioridade;
    if (dados.status !== undefined) paciente.status = dados.status;
    if (dados.sintomas !== undefined) paciente.sintomas = dados.sintomas;
    if (dados.dataHoraTriagem !== undefined)
      paciente.dataHoraTriagem = dados.dataHoraTriagem;

    return paciente;
  }

  // REQUISITO R04 ATENDIDO: Uso do método .filter() para isolar o status
  public obterFilaMedicaOrdenada(): Paciente[] {
    const obterPesoRisco = (risco: ClassificacaoRisco): number => {
      switch (risco) {
        case ClassificacaoRisco.EMERGENCIA:
          return 4;
        case ClassificacaoRisco.URGENTE:
          return 3;
        case ClassificacaoRisco.POUCO_URGENTE:
          return 2;
        case ClassificacaoRisco.NAO_URGENTE:
          return 1;
        default:
          return 0;
      }
    };

    const aguardandoMedico = this.pacientes.filter(
      (p) => p.status === StatusAtendimento.AGUARDANDO_MEDICO,
    );

    return aguardandoMedico.sort((a: Paciente, b: Paciente) => {
      const pesoRiscoA = obterPesoRisco(a.prioridade);
      const pesoRiscoB = obterPesoRisco(b.prioridade);
      if (pesoRiscoA !== pesoRiscoB) return pesoRiscoB - pesoRiscoA;

      const eIdosoA = a.idade >= 60 ? 1 : 0;
      const eIdosoB = b.idade >= 60 ? 1 : 0;
      if (eIdosoA !== eIdosoB) return eIdosoB - eIdosoA;

      if (eIdosoA === 1 && a.idade !== b.idade) {
        return b.idade - a.idade;
      }

      const tempoA = a.dataHoraTriagem?.getTime() ?? a.dataChegada.getTime();
      const tempoB = b.dataHoraTriagem?.getTime() ?? b.dataChegada.getTime();
      return tempoA - tempoB;
    });
  }

  // REQUISITO R04 ATENDIDO: Uso do método .reduce() para consolidação estatística
  public gerarEstatisticas() {
    const inicialPorRisco: EstatisticasPorRisco = {
      [ClassificacaoRisco.EMERGENCIA]: 0,
      [ClassificacaoRisco.URGENTE]: 0,
      [ClassificacaoRisco.POUCO_URGENTE]: 0,
      [ClassificacaoRisco.NAO_URGENTE]: 0,
    };

    const porRisco = this.pacientes.reduce((acc, p) => {
      acc[p.prioridade]++;
      return acc;
    }, inicialPorRisco);

    return { totais: this.pacientes.length, porRisco };
  }

  // REQUISITO R04 COMPLEMENTAR: Exemplo usando .map() e .some() se necessário validar condições gerais
  public verificarSeHaEmergenciasAtivas(): boolean {
    return this.pacientes.some(
      (p) =>
        p.prioridade === ClassificacaoRisco.EMERGENCIA &&
        p.status !== StatusAtendimento.FINALIZADO,
    );
  }

  public listarTodos(): Paciente[] {
    return [...this.pacientes];
  }
}
