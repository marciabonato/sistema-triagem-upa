export const validarCPF = (cpf: string): boolean => {
  const cpfLimpo = cpf.replace(/\D/g, "");
  const regexFormato = /^\d{11}$/;
  if (!regexFormato.test(cpfLimpo)) return false;
  const todosIguais = /^(\d)\1{10}$/;
  return !todosIguais.test(cpfLimpo);
};
