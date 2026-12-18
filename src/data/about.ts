import type { About } from '../types'

export const about: About = {
  story: [
    {
      note: '2010: chegam os smartphones',
      shape: 'mobile',
      question: 'como você foi parar na tecnologia?',
      messages: [
        'O plano era seguir na eletrônica, como meu tio e meu padrinho.',
        'Aí ganhei um smartphone lá por 2010, e comecei a entender onde termina o hardware e começa o software.'
      ]
    },
    {
      note: '2012: o Linux',
      shape: 'laptop',
      question: 'e o Linux, entrou quando?',
      messages: [
        'Em 2012, com o primeiro computador em mãos, instalei o Ubuntu (com a saudosa interface Unity) só para conseguir customizar um Galaxy Core.',
        'Não parei mais: montei laboratório de hackintosh, automatizei o Windows com PowerShell e passei por distribuições Linux de todo tipo.',
        'Hoje me viro tranquilamente sem interface gráfica.'
      ]
    },
    {
      note: 'Ouvir antes de codar',
      shape: 'chat',
      question: 'o que você fazia antes da TI?',
      messages: [
        'Antes da TI, trabalhei com atendimento ao público e como ajudante geral.',
        'Foi lá que aprendi a ouvir quem vai usar a solução antes de escrever a primeira linha.'
      ]
    },
    {
      note: 'O meu método',
      shape: 'bulb',
      question: 'e como você aprende tudo isso?',
      messages: [
        'Quase tudo que sei veio de desafios que eu mesmo inventei.',
        'Curiosidade, criatividade e experimentação continuam sendo o meu método.'
      ]
    }
  ],
  hobbies: [
    { title: 'Desenho', text: 'Onde a parte criativa descansa da lógica.', shape: 'pencil' },
    { title: 'Produção musical', text: 'Camadas, ritmo e paciência, como num bom refactor.', shape: 'headphones' },
    { title: 'Musculação', text: 'Constância acima de intensidade. Daí nasceu o GymWap.', shape: 'dumbbell' }
  ]
}
