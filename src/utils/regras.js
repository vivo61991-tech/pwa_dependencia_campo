// Regras de negócio (extraídas sem alteração de app.js, linhas 5 e 9-12)
export const FORMATO = 3;                           // formato da cópia salva no aparelho
export const JANELA = 7;                            // colunas nos gráficos: 7 dias / 6 meses anteriores + atual
export const ATENCAO = 0.10;                        // até 10% acima da mediana = Em atenção; acima disso = Crítico
export const SEM_REGIONAL = 'Não identificado';
export const OBRIG = ['PERIODO', 'DATA', 'QUANTIDADE_DIAS', 'REGIONAL', 'CLUSTER_', 'QTD_ATIVIDADES', 'QTD_ATIVIDADES_COM_CHAMADA'];
