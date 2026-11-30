# Triagem na Urgência

### Workshop de Modelação Clínica openEHR

Modelar uma folha de triagem em papel como template openEHR, reutilizando arquétipos do CKM.

## O que é o openEHR

Uma norma aberta para guardar e partilhar dados clínicos, independente de fornecedor e de aplicação.

**O problema**

- Cada aplicação define o seu próprio modelo de dados: os dados ficam presos ao fornecedor.
- O mesmo conceito (p. ex. tensão arterial) é guardado de forma diferente em cada sistema.
- Mudar um formulário obriga a mudar a base de dados e o código.
- Os clínicos dependem dos informáticos para definir o conteúdo clínico.

**A solução: modelação em dois níveis**

| Nível | O quê | Quem define |
| ----- | ----- | ----------- |
| **Modelo de Referência** | Estrutura técnica estável: EHR, composições, tipos de dados, autor, hora | Norma openEHR |
| **Arquétipos e templates** | Conteúdo clínico: o que é uma tensão arterial, o que tem uma triagem | Clínicos e modeladores, no CKM |

**O que melhora**

- **Dados independentes da aplicação**: os dados sobrevivem à troca de software.
- **Reutilização**: um arquétipo do CKM serve todos os hospitais e aplicações.
- **Mudanças sem programar**: um novo formulário é um novo template, não uma nova base de dados.
- **Clínicos no centro**: o conteúdo clínico é definido e revisto por clínicos.
- **Consultas normalizadas**: a mesma consulta AQL funciona em qualquer repositório openEHR.
- **Interoperabilidade**: pode ser mapeado para HL7 FHIR e terminologias como SNOMED CT e LOINC.

## Caso prático

O cenário que vai modelar nos exercícios, no final da aula.

!!! abstract "Cenário clínico"
    Na urgência, o **enfermeiro de triagem** recebe cada doente e tem **cerca de 3 minutos por doente**.

    Regista o **motivo da visita** e mede os **sinais vitais**: tensão arterial, frequência cardíaca,
    temperatura, saturação de oxigénio e frequência respiratória. Avalia a **intensidade da dor** e
    atribui uma **prioridade (cor de triagem)**.

    O registo tem de mostrar **quem fez a triagem e a que horas**. A prioridade é usada para
    **ordenar a fila** e para **estatísticas do serviço**.

## Conteúdo

1. [Primeiros passos](getting-started.md): objetivos, terminologia e preparação
2. [O formulário em papel](paper-form.md): a folha de triagem a modelar
3. [Exercícios](exercises.md): do papel ao template
4. [Para ir mais longe](para-ir-mais-longe.md): trabalho de casa opcional

!!! info "Referências"
    - [openEHR Clinical Knowledge Manager (CKM)](https://ckm.openehr.org/ckm/)
    - [Clinical Content Models](https://openehr.atlassian.net/wiki/x/cQAt) (wiki openEHR)
