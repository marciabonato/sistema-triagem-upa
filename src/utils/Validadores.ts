export const validarCPF = (cpf: string): boolean => {
  // 1. Remove qualquer caractere que não seja número (Regex de Higienização)
  const cpfLimpo = cpf.replace(/\D/g, "");

  // 2. Validação estrutural básica via Expressão Regular (Exatamente 11 dígitos numéricos)
  // Ajustado para usar o teste de Regex citado no README.md
  const formatoValido = /^\d{11}$/;
  if (!formatoValido.test(cpfLimpo)) return false;

  // 3. Elimina CPFs com todos os dígitos iguais (Ex: 111.111.111-11)
  const todosIguais = /^(\d)\1{10}$/;
  if (todosIguais.test(cpfLimpo)) return false;

  // ==========================================================
  // VALIDAÇÃO MATEMÁTICA DOS DÍGITOS VERIFICADORES (MÓDULO 3)
  // ==========================================================

  // Cálculo do Primeiro Dígito Verificador
  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpfLimpo.charAt(i)) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  let digitoEsperado = resto === 10 || resto === 11 ? 0 : resto;

  if (parseInt(cpfLimpo.charAt(9)) !== digitoEsperado) return false;

  // Cálculo do Segundo Dígito Verificador
  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpfLimpo.charAt(i)) * (11 - i);
  }
  resto = (soma * 10) % 11;
  digitoEsperado = resto === 10 || resto === 11 ? 0 : resto;

  if (parseInt(cpfLimpo.charAt(10)) !== digitoEsperado) return false;

  return true;
};
