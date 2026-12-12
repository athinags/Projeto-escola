import { useMemo, useState } from 'react'
import './style.css'

type Area = 'Informática' | 'Inglês'

// O filtro pode ser uma área OU "Geral" (mostra tudo)
type Filtro = 'Geral' | Area

// 1 = segunda ... 5 = sexta (mesmo valor da coluna "dia" em Matriculado)
type DiaSemana = 1 | 2 | 3 | 4 | 5

// Uma linha do resultado do JOIN Matriculado + Aluno + Curso
interface Matricula {
    id: string          // identificador único, usado só como "key" do React
    curso: string       // Curso.nome
    area: Area          // Curso.área
    aluno: string       // Aluno.nome + ' ' + Aluno.sobrenome
    sala: string        // Matriculado.nome_sala
    horario: number     // Matriculado.horário (hora de início: 9, 14, 16, 18)
    diaSemana: DiaSemana // Matriculado.dia
}

/* ------------------------------------------------------------------ */
/* Constantes de layout (o "esqueleto" do quadro)                      */
/* ------------------------------------------------------------------ */

const FILTROS: Filtro[] = ['Geral', 'Informática', 'Inglês']

// Para exibir sexta-feira, basta adicionar { numero: 5, nome: 'Sexta-feira' }
const DIAS: { numero: DiaSemana; nome: string }[] = [
    { numero: 1, nome: 'Segunda-feira' },
    { numero: 2, nome: 'Terça-feira' },
    { numero: 3, nome: 'Quarta-feira' },
    { numero: 4, nome: 'Quinta-feira' },
]

const FAIXAS: { inicio: number; fim: number }[] = [
    { inicio: 9, fim: 11 },
    { inicio: 14, fim: 16 },
    { inicio: 16, fim: 18 },
    { inicio: 18, fim: 20 },
]

/* ------------------------------------------------------------------ */
/* Dados de exemplo (depois serão substituídos pelo backend)           */
/* ------------------------------------------------------------------ */

const MATRICULAS_MOCK: Matricula[] = [
    { id: '1', curso: 'Programação Web',     area: 'Informática', aluno: 'João Miguel', sala: 'A101', horario: 9,  diaSemana: 1 },
    { id: '2', curso: 'Programação Web',     area: 'Informática', aluno: 'Ana Cecília', sala: 'A101', horario: 9,  diaSemana: 1 },
    { id: '3', curso: 'Banco de Dados',      area: 'Informática', aluno: 'Pedro',       sala: 'A102', horario: 14, diaSemana: 1 },
    { id: '4', curso: 'Inglês Intermediário', area: 'Inglês',     aluno: 'Sofia',       sala: 'B201', horario: 14, diaSemana: 1 },
    { id: '5', curso: 'Inglês Intermediário', area: 'Inglês',     aluno: 'Julia',       sala: 'B201', horario: 14, diaSemana: 1 },
    // Extras só para você testar outros dias (pode apagar):
    { id: '6', curso: 'Inglês Básico',       area: 'Inglês',      aluno: 'Lucas Prado',  sala: 'B201', horario: 16, diaSemana: 3 },
    { id: '7', curso: 'Programação Web',     area: 'Informática', aluno: 'Marina Alves', sala: 'A101', horario: 9,  diaSemana: 4 },
]

/* ------------------------------------------------------------------ */
/* Componente                                                          */
/* ------------------------------------------------------------------ */

function Horarios() {
    // Depois: trocar por dados vindos do backend (veja a explicação)
    const matriculas = MATRICULAS_MOCK

    // Qual botão de filtro está ativo
    const [filtro, setFiltro] = useState<Filtro>('Geral')

    // Agrupa as matrículas por "dia-horário" já aplicando o filtro.
    // Resultado: Map { '1-9' => [João, Ana], '1-14' => [Pedro, Sofia, Julia], ... }
    // useMemo evita refazer esse cálculo se nada mudou.
    const porFaixa = useMemo(() => {
        const mapa = new Map<string, Matricula[]>()

        for (const m of matriculas) {
            if (filtro !== 'Geral' && m.area !== filtro) continue

            const chave = `${m.diaSemana}-${m.horario}`
            const lista = mapa.get(chave) ?? []
            lista.push(m)
            mapa.set(chave, lista)
        }

        return mapa
    }, [matriculas, filtro])

    return (
        <section className="horarios">
            <div className="horarios__filtros" role="group" aria-label="Filtrar por área">
                {FILTROS.map(opcao => (
                    <button
                        key={opcao}
                        type="button"
                        className={opcao === filtro ? 'opCursoOn' : 'opCursoOff'}
                        aria-pressed={opcao === filtro}
                        onClick={() => setFiltro(opcao)}
                    >
                        {opcao}
                    </button>
                ))}
            </div>

            {DIAS.map(dia => (
                <section key={dia.numero} className="dia" aria-labelledby={`dia-${dia.numero}`}>
                    <h2 id={`dia-${dia.numero}`} className="dia__titulo">{dia.nome}</h2>

                    <div className="dia__faixas">
                        {FAIXAS.map(faixa => {
                            const alunos = porFaixa.get(`${dia.numero}-${faixa.inicio}`) ?? []
                            const vazia = alunos.length === 0

                            return (
                                <div
                                    key={faixa.inicio}
                                    className={vazia ? 'faixa faixa--vazia' : 'faixa'}
                                >
                                    <h3 className="faixa__hora">
                                        {faixa.inicio}h-{faixa.fim}h
                                    </h3>

                                    {!vazia && (
                                        <ul className="faixa__alunos">
                                            {alunos.map(m => (
                                                <li key={m.id} className="faixa__aluno">
                                                    {m.aluno}
                                                    <span className="tag">{m.area}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </section>
            ))}
        </section>
    )
}

export default Horarios