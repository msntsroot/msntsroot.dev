import type { Certification } from '../types'
import ciscoNetworking from '../assets/certs/cisco-networking-essentials.webp'
import certiprofScrum from '../assets/certs/certiprof-scrum-foundation.webp'
import msCopilot from '../assets/certs/microsoft-github-copilot.webp'
import msFoundations from '../assets/certs/microsoft-github-foundations.webp'

export const certifications: Certification[] = [
  {
    name: 'GitHub Foundations',
    issuer: 'Microsoft · GitHub',
    date: 'dez/2026',
    image: msFoundations,
    alt: 'Certificado Microsoft GitHub Foundations emitido para Marcos Santos, obtido em 9 de dezembro de 2026',
    verifyUrl: ''
  },
  {
    name: 'GitHub Copilot',
    issuer: 'Microsoft · GitHub',
    date: 'nov/2026',
    image: msCopilot,
    alt: 'Certificado Microsoft GitHub Copilot emitido para Marcos Santos, obtido em 19 de novembro de 2026 e válido até 19 de novembro de 2028',
    verifyUrl: ''
  },
  {
    name: 'Scrum Foundation',
    issuer: 'Certiprof · certificado de participação',
    date: 'jan/2025',
    image: certiprofScrum,
    alt: 'Certificado de participação no curso Scrum Foundation, emitido pela Certiprof para Marcos André Santos Junior em 25 de janeiro de 2025',
    verifyUrl: ''
  },
  {
    name: 'Networking Essentials',
    issuer: 'Cisco Networking Academy · Uninove',
    date: 'jun/2021',
    image: ciscoNetworking,
    alt: 'Certificado de conclusão do curso Networking Essentials da Cisco Networking Academy, pela Universidade Nove de Julho, emitido para Marcos André Santos Junior em 11 de junho de 2021',
    verifyUrl: ''
  }
]
