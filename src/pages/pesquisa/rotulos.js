// Pequenos auxiliares da página Pesquisa (app.js linhas 1030-1031 e 1068-1070).
import { S, rotuloCurto, diaCurto } from '../../domain/estado.js';

export const TIPOS_PQ = ['R', 'C', 'U', 'M', 'E', 'A'];
export const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const UN = () => S.per === 'DIA' ? ['dia', 'dias'] : S.per === 'SEMANA' ? ['semana', 'semanas'] : ['mês', 'meses'];
export const curto = p => p.tipo === 'DIA' ? diaCurto(p.inicio) : rotuloCurto(p);
