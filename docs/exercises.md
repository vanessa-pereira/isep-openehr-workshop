# Exercícios

Tenha o [formulário em papel](paper-form.md) aberto noutro separador. Cada exercício tem uma
resposta possível que pode expandir.

---

## Exercício 1: Do papel aos arquétipos

Associe cada item do formulário a um arquétipo do [CKM](https://ckm.openehr.org/ckm/).

1. Para cada item, pesquise no CKM e anote o arquétipo e o elemento de dados.
2. Assinale os itens sem arquétipo adequado.

| Item do formulário | Arquétipo (CKM) | Elemento de dados |
| ------------------ | --------------- | ----------------- |
| Motivo da vinda à urgência | | |
| Tensão arterial | | |
| Frequência cardíaca | | |
| Temperatura | | |
| SpO<sub>2</sub> (+ O<sub>2</sub> suplementar) | | |
| Frequência respiratória | | |
| Intensidade da dor | | |
| Prioridade (cor) | | |
| Hora de chegada | | |
| Hora da triagem / Enfermeiro | | |

??? success "Resposta possível"
    | Item do formulário | Arquétipo (CKM) | Elemento de dados |
    | ------------------ | --------------- | ----------------- |
    | Motivo da vinda à urgência | *Reason for encounter* (EVALUATION) | Presenting problem |
    | Tensão arterial | *Blood pressure* (OBSERVATION) | Systolic, Diastolic |
    | Frequência cardíaca | *Pulse/Heart beat* (OBSERVATION) | Rate |
    | Temperatura | *Body temperature* (OBSERVATION) | Temperature |
    | SpO<sub>2</sub> (+ O<sub>2</sub>) | *Pulse oximetry* (OBSERVATION) + *Inspired oxygen* (CLUSTER) | SpO<sub>2</sub>; On air / Flow rate |
    | Frequência respiratória | *Respiration* (OBSERVATION) | Rate |
    | Intensidade da dor | *Symptom/Sign* (CLUSTER) dentro de *Story/History* (OBSERVATION) | Severity rating |
    | Prioridade (cor) | Sem arquétipo internacional adequado. Ver [Explorar mais, secção C](explorar-mais.md#c-modelar-a-prioridade-de-triagem). | – |
    | Hora de chegada | Fora do âmbito da triagem: vem do sistema de admissão | – |
    | Hora da triagem / Enfermeiro | Modelo de Referência: *composer* e *context/start_time* da composição | – |

    "Quem" e "quando" não precisam de arquétipo: todas as composições openEHR registam o autor e a hora.

---

## Exercício 2: Construir o template

### 2.1 Criar o template

- No Archetype Designer, crie um template com o arquétipo COMPOSITION **Encounter**.
- Nome: `Emergency triage numeroaluno`, com o seu número de aluno (p. ex. `Emergency triage 12345`).
- Categoria: **event**.

### 2.2 Adicionar os arquétipos

Adicione ao slot `content`, pela ordem do formulário:

1. Reason for encounter
2. Blood pressure
3. Pulse/Heart beat
4. Body temperature
5. Pulse oximetry (com Inspired oxygen no slot)
6. Respiration
7. Story/History (com Symptom/Sign no slot)

### 2.3 Restringir

- **Blood pressure**: manter só *Systolic* e *Diastolic*.
- **Pulse/Heart beat**: manter só *Rate*.
- **Body temperature**: manter só *Temperature*; unidade `°C`.
- **Pulse oximetry**: manter só *SpO<sub>2</sub>*; em *Inspired oxygen*, só *On air* e *Flow rate*.
- **Respiration**: manter só *Rate*.
- **Symptom/Sign**: nome do sintoma fixo em "Dor"; *Severity rating* limitado a `0..10`.
- Renomear os elementos com os termos do formulário (p. ex. *Tensão arterial sistólica*).
- Guardar o template.

!!! question "Discutir"
    Que campos devem ser obrigatórios, sabendo que um doente em paragem cardiorrespiratória é
    triado sem medir a temperatura?

??? success "Resposta possível"
    Sinais vitais opcionais no template; a aplicação avisa quando faltam valores, mas não bloqueia.
    Restrições obrigatórias só onde o dado tem de existir sempre.

### 2.4 Exportar o OPT

Depois de guardar o template, exporte-o como **Operational Template (OPT)**. O OPT é o ficheiro que
os repositórios clínicos (CDR) openEHR, como o EHRbase, usam para validar e guardar dados.

1. No Archetype Designer, com o template aberto, clique em **Export**.
2. Escolha **Operational Template (OPT, ADL 1.4)**.
3. Guarde o ficheiro, p. ex. `emergency_triage.opt`.

Vai carregar este ficheiro no EHRbase em [Explorar mais, secção A](explorar-mais.md#a-carregar-o-template-e-guardar-composicoes-num-cdr-ehrbase).

---

Quer explorar mais? Veja [Explorar mais](explorar-mais.md). Para dúvidas, contacte o formador: [vanessa.pereira@openehr.lu](mailto:vanessa.pereira@openehr.lu).
