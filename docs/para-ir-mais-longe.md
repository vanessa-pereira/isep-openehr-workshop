# Para ir mais longe

Trabalho de casa opcional. Para dúvidas, contacte o formador.

---

## A. Modelar a prioridade de triagem

Não existe um arquétipo internacional adequado para a cor de triagem. Depois de pesquisar no CKM,
crie um arquétipo local.

1. Escolha o tipo de entrada: OBSERVATION, EVALUATION, INSTRUCTION, ACTION ou ADMIN_ENTRY?
2. Crie o arquétipo `Triage priority` com:
    - **Priority** (texto codificado, obrigatório): Vermelho – Emergente, Laranja – Muito urgente,
      Amarelo – Urgente, Verde – Pouco urgente, Azul – Não urgente
    - **Target time** (duração, opcional): tempo-alvo até à primeira observação médica
    - **Triage system** (texto, opcional): protocolo usado
3. Adicione-o ao template `Emergency triage numeroaluno`.

??? success "Resposta possível"
    **EVALUATION**: a prioridade é um juízo clínico feito a partir das observações.
    Texto codificado em vez de texto livre, para permitir ordenar e contar. Registar o protocolo
    evita misturar dados quando o hospital muda de sistema de triagem.

---

## B. Usar os dados: fila e estatísticas

1. Que dados são precisos para ordenar a fila?
2. Que estatísticas quereria o diretor do serviço?
3. Falta alguma coisa no template para as produzir?

??? success "Resposta possível"
    - Fila: **prioridade** + **hora da triagem**. Dentro da mesma cor, primeiro quem espera há mais tempo.
    - Tempo chegada → triagem: precisa da **hora de chegada**, que vem do sistema de admissão.
    - Doentes por cor: contar composições por valor de *Priority* (ver consulta AQL na secção C).

---

## C. Guardar composições num CDR (EHRbase)

Carregar o template num repositório clínico (CDR) openEHR, guardar registos de triagem e consultá-los com AQL.

**Requisitos:** `curl`, e [Docker](https://www.docker.com/) se instalar localmente.

### C.1 Arrancar o EHRbase

Escolha uma opção.

#### Opção 1: Sandbox online (sem instalar nada)

1. Abra a [EHRbase Sandbox](https://sandkiste.ehrbase.org/) e clique em **Sign In**.
2. Registe-se (gratuito).
3. Depois de iniciar sessão, copie o endereço da API e as credenciais de acesso indicados na sandbox.
4. Defina `BASE` com esse endereço (terminado antes de `/rest/openehr/v1`) e acrescente as credenciais a cada comando `curl`.

!!! warning "Servidor público"
    - Não guarde dados reais de doentes.
    - Todos os utilizadores veem todos os dados.
    - O servidor é reiniciado periodicamente.

#### Opção 2: Instalar localmente com Docker

```bash
curl -O https://raw.githubusercontent.com/ehrbase/ehrbase/develop/docker-compose.yml
docker compose up -d
export BASE=http://localhost:8080/ehrbase
```

Se a autenticação estiver ativa, veja as variáveis `SECURITY_*` no `docker-compose.yml` e acrescente
`-u utilizador:password` a cada comando `curl`.

### C.2 Definir o ID do template

O ID do template é o nome dado no Exercício 2: `Emergency triage numeroaluno`.
Os comandos seguintes usam-no em duas variáveis: o ID e o mesmo ID codificado para URL
(espaço = `%20`). Substitua `12345` pelo seu número de aluno:

```bash
export TEMPLATE_ID="Emergency triage 12345"
export TEMPLATE_URL="Emergency%20triage%2012345"
```

### C.3 Exportar o template

No Archetype Designer, exporte o template como **Operational Template (OPT, ADL 1.4)**.
Guarde-o como `emergency_triage.opt`.

### C.4 Carregar o template

```bash
curl -X POST "$BASE/rest/openehr/v1/definition/template/adl1.4" \
  -H "Content-Type: application/xml" \
  --data-binary @emergency_triage.opt
```

Confirmar que o template aparece na lista:

```bash
curl "$BASE/rest/openehr/v1/definition/template/adl1.4"
```

Um erro `409 Conflict` significa que já existe um template com este ID.

### C.5 Criar um EHR (um por doente)

```bash
curl -X POST "$BASE/rest/openehr/v1/ehr" \
  -H "Prefer: return=representation" -H "Accept: application/json"
```

Guarde o valor de `ehr_id.value`:

```bash
export EHR_ID=<ehr_id>
```

### C.6 Gerar um exemplo de composição

O EHRbase gera uma composição de exemplo para o template, em formato FLAT:

```bash
curl "$BASE/rest/openehr/v1/definition/template/adl1.4/$TEMPLATE_URL/example?format=FLAT" \
  -o triagem.json
```

Edite `triagem.json`: preencha os sinais vitais e a dor com valores realistas, e defina
`ctx/composer_name` (quem fez a triagem) e `ctx/time` (a que horas).

### C.7 Guardar a composição

```bash
curl -X POST "$BASE/rest/openehr/v1/ehr/$EHR_ID/composition?format=FLAT&templateId=$TEMPLATE_URL" \
  -H "Content-Type: application/json" -H "Prefer: return=minimal" -i \
  --data-binary @triagem.json
```

A resposta `201 Created` traz o identificador da composição no cabeçalho `ETag`.
Repita C.5–C.7 para criar vários doentes.

### C.8 Consultar com AQL

As consultas filtram pelo seu template; na sandbox, não devolvem dados de outros utilizadores.

Triagens guardadas, com autor e hora:

```sql
SELECT
    e/ehr_id/value,
    c/composer/name,
    c/context/start_time/value
FROM EHR e
    CONTAINS COMPOSITION c
WHERE c/archetype_details/template_id/value = 'Emergency triage 12345'
```

Com `curl`:

```bash
curl -X POST "$BASE/rest/openehr/v1/query/aql" -H "Content-Type: application/json" -d "{
  \"q\": \"SELECT e/ehr_id/value, c/composer/name, c/context/start_time/value FROM EHR e CONTAINS COMPOSITION c WHERE c/archetype_details/template_id/value = '$TEMPLATE_ID'\"
}"
```

Tensão arterial de todas as triagens:

```sql
SELECT
    bp/data[at0001]/events[at0006]/data[at0003]/items[at0004]/value/magnitude AS sistolica,
    bp/data[at0001]/events[at0006]/data[at0003]/items[at0005]/value/magnitude AS diastolica
FROM EHR e
    CONTAINS COMPOSITION c
        CONTAINS OBSERVATION bp[openEHR-EHR-OBSERVATION.blood_pressure.v2]
WHERE c/archetype_details/template_id/value = 'Emergency triage 12345'
```

Com `curl`:

```bash
curl -X POST "$BASE/rest/openehr/v1/query/aql" -H "Content-Type: application/json" -d "{
  \"q\": \"SELECT bp/data[at0001]/events[at0006]/data[at0003]/items[at0004]/value/magnitude AS sistolica, bp/data[at0001]/events[at0006]/data[at0003]/items[at0005]/value/magnitude AS diastolica FROM EHR e CONTAINS COMPOSITION c CONTAINS OBSERVATION bp[openEHR-EHR-OBSERVATION.blood_pressure.v2] WHERE c/archetype_details/template_id/value = '$TEMPLATE_ID'\"
}"
```

!!! tip "Desafio"
    Se fez a secção A, escreva uma consulta AQL que conte triagens por cor de prioridade.
