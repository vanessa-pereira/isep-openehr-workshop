# Explorar mais

Trabalho de casa opcional. Para dúvidas, contacte o formador: [vanessa.pereira@openehr.lu](mailto:vanessa.pereira@openehr.lu).

---

## A. Carregar o template e guardar composições num CDR (EHRbase)

Carregar o template (OPT) num repositório clínico (CDR) openEHR, criar um EHR, guardar registos e
consultá-los com AQL.

Escolha uma opção e abra-a. As duas têm os mesmos passos; muda só onde corre o EHRbase.

Os comandos são para o Terminal (macOS/Linux). No Windows, use o Git Bash ou o WSL.

??? abstract "Opção 1: EHRbase Sandbox (online, sem instalar nada)"

    !!! warning "Servidor público"
        - Não guarde dados reais de doentes.
        - Todos os utilizadores veem todos os dados.
        - O servidor é reiniciado periodicamente.

    **1. Registo e início de sessão**

    1. Abra a [EHRbase Sandbox](https://sandkiste.ehrbase.org/) e clique em **Sign In**.
    2. Registe-se (gratuito) e inicie sessão.

    Depois, siga os passos 2–7 pela página da sandbox **ou** pelo terminal.

    **Pela página da sandbox (sem terminal)**

    A maioria dos passos faz-se no menu lateral da sandbox:

    | Passo | Menu da sandbox | O que fazer |
    | ----- | --------------- | ----------- |
    | 3. Carregar o template | **Load Data Model** | Carregue o ficheiro `.opt` exportado no [Exercício 2.4](exercises.md#24-exportar-o-opt). |
    | 4. Criar um EHR | **Create EHR** | Crie o EHR do doente. O EHR ID aparece na barra superior: copie-o, vai precisar dele no formulário (secção B). |
    | 5–6. Gerar e guardar uma composição | **Store Data** | Escolha o seu template, gere uma composição de exemplo, altere os valores e guarde. |
    | Ver o que guardou | **Data Viewer** | Veja as composições guardadas no EHR. |
    | 7. Consultar com AQL | **AQL Editor** | Cole e execute as consultas AQL do passo 7 abaixo (só o bloco `sql`). |

    O passo 2 (variáveis no terminal) não é preciso na página da sandbox.

    **Pelo terminal (API REST)**

    Os mesmos passos com a API REST openEHR, que é o que a página da sandbox (e qualquer aplicação)
    usa por baixo. Defina o endereço da API:

    ```bash
    export BASE=https://sandkiste.ehrbase.org/ehrbase
    ```

    A API REST da sandbox não pede autenticação: os comandos `curl` abaixo funcionam sem credenciais.

    **2. Definir o ID do template**

    O ID do template é o nome dado no Exercício 2: `Emergency triage numeroaluno`. Os comandos usam-no
    em duas variáveis: o ID e o mesmo ID codificado para URL (espaço = `%20`). Substitua `12345` pelo
    seu número de aluno:

    ```bash
    export TEMPLATE_ID="Emergency triage 12345"
    export TEMPLATE_URL="Emergency%20triage%2012345"
    ```

    **3. Carregar o template (OPT)**

    Na pasta onde guardou o OPT exportado no [Exercício 2.4](exercises.md#24-exportar-o-opt):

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

    **4. Criar um EHR (um por doente)**

    ```bash
    curl -X POST "$BASE/rest/openehr/v1/ehr" \
      -H "Prefer: return=representation" -H "Accept: application/json"
    ```

    Guarde o valor de `ehr_id.value`:

    ```bash
    export EHR_ID=<ehr_id>
    ```

    **5. Gerar um exemplo de composição**

    O EHRbase gera uma composição de exemplo para o template, em formato FLAT:

    ```bash
    curl "$BASE/rest/openehr/v1/definition/template/adl1.4/$TEMPLATE_URL/example?format=FLAT" \
      -o triagem.json
    ```

    Edite `triagem.json`: preencha os sinais vitais e a dor com valores realistas, e defina
    `ctx/composer_name` (quem fez o registo) e `ctx/time` (a que horas).

    **6. Guardar a composição**

    ```bash
    curl -X POST "$BASE/rest/openehr/v1/ehr/$EHR_ID/composition?format=FLAT&templateId=$TEMPLATE_URL" \
      -H "Content-Type: application/json" -H "Prefer: return=minimal" -i \
      --data-binary @triagem.json
    ```

    A resposta `201 Created` traz o identificador da composição no cabeçalho `ETag`.
    Repita os passos 4–6 para criar vários doentes, ou use o [formulário web](#b-criar-um-formulario-web-para-o-template).

    **7. Consultar com AQL**

    As consultas filtram pelo seu template; na sandbox, não devolvem dados de outros utilizadores.

    Registos guardados, com autor e hora:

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

??? abstract "Opção 2: EHRbase local com Docker"

    **Requisitos:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e a correr.

    **1. Instalar e arrancar o EHRbase**

    ```bash
    curl -O https://raw.githubusercontent.com/ehrbase/ehrbase/develop/docker-compose.yml
    docker compose up -d
    export BASE=http://localhost:8080/ehrbase
    ```

    O primeiro arranque demora alguns minutos (descarrega as imagens). Confirme que está a correr:

    ```bash
    curl "$BASE/rest/status"
    ```

    **Autenticação:** veja `SECURITY_AUTHTYPE` no `docker-compose.yml`. Se for `BASIC`, acrescente
    `-u utilizador:password` a cada comando `curl` abaixo, com os valores de `SECURITY_AUTHUSER` e
    `SECURITY_AUTHPASSWORD`.

    **2. Definir o ID do template**

    O ID do template é o nome dado no Exercício 2: `Emergency triage numeroaluno`. Os comandos usam-no
    em duas variáveis: o ID e o mesmo ID codificado para URL (espaço = `%20`). Substitua `12345` pelo
    seu número de aluno:

    ```bash
    export TEMPLATE_ID="Emergency triage 12345"
    export TEMPLATE_URL="Emergency%20triage%2012345"
    ```

    **3. Carregar o template (OPT)**

    Na pasta onde guardou o OPT exportado no [Exercício 2.4](exercises.md#24-exportar-o-opt):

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

    **4. Criar um EHR (um por doente)**

    ```bash
    curl -X POST "$BASE/rest/openehr/v1/ehr" \
      -H "Prefer: return=representation" -H "Accept: application/json"
    ```

    Guarde o valor de `ehr_id.value`:

    ```bash
    export EHR_ID=<ehr_id>
    ```

    **5. Gerar um exemplo de composição**

    O EHRbase gera uma composição de exemplo para o template, em formato FLAT:

    ```bash
    curl "$BASE/rest/openehr/v1/definition/template/adl1.4/$TEMPLATE_URL/example?format=FLAT" \
      -o triagem.json
    ```

    Edite `triagem.json`: preencha os sinais vitais e a dor com valores realistas, e defina
    `ctx/composer_name` (quem fez o registo) e `ctx/time` (a que horas).

    **6. Guardar a composição**

    ```bash
    curl -X POST "$BASE/rest/openehr/v1/ehr/$EHR_ID/composition?format=FLAT&templateId=$TEMPLATE_URL" \
      -H "Content-Type: application/json" -H "Prefer: return=minimal" -i \
      --data-binary @triagem.json
    ```

    A resposta `201 Created` traz o identificador da composição no cabeçalho `ETag`.
    Repita os passos 4–6 para criar vários doentes, ou use o [formulário web](#b-criar-um-formulario-web-para-o-template).

    **7. Consultar com AQL**

    As consultas filtram pelo seu template.

    Registos guardados, com autor e hora:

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

    **Parar o EHRbase**

    ```bash
    docker compose down
    ```

!!! tip "Desafio"
    Se fez a secção C, escreva uma consulta AQL que conte triagens por cor de prioridade.

---

## B. Criar um formulário web para o template

Um formulário em HTML, CSS e JavaScript que é gerado a partir do template guardado no EHRbase.
Requer a secção A concluída até ao passo 4 (template carregado e um `EHR_ID`).

**Como funciona:**

1. Lê o template do EHRbase no formato *web template* (a versão JSON do OPT).
2. Cria um campo por cada elemento de dados do template, com o nome, a unidade e o intervalo de
   valores definidos no template. O ícone **i** mostra a definição de cada elemento.
   Um valor fora do intervalo mostra um aviso a vermelho e não é guardado.
3. Constrói uma composição em formato FLAT e envia-a para o EHRbase.
4. Mostra o **UID da composição** e uma **consulta AQL** para a verificar.

Se mudar o template (p. ex. acrescentar a prioridade da secção C), o formulário acompanha a
mudança sem alterar o código.

### B.1 Abrir o formulário

Não é preciso instalar nada. Escolha uma opção:

- **Online:** [abrir o formulário](exemplos/formulario/index.html){ .md-button .md-button--primary target="_blank" }
- **No seu computador:** guarde os três ficheiros na mesma pasta e abra o `index.html` com duplo clique.
    - [index.html](exemplos/formulario/index.html){ download }
    - [style.css](exemplos/formulario/style.css){ download }
    - [app.js](exemplos/formulario/app.js){ download }

### B.2 Usar o formulário

1. Abra o formulário (B.1).
2. **Ligação ao EHRbase:** indique o endereço, o ID do template (`Emergency triage numeroaluno`)
   e a autenticação (ver [Autenticação](#autenticacao)). Clique em **Carregar template**.
    - **Sandbox:** no endereço, use o **Testserver URL** do painel da sandbox
      (`https://sandbox.ehrbase.org/ehrbase`). Em autenticação, escolha **Utilizador e password**
      e use as credenciais da sua conta na sandbox.
    - **Docker:** `http://localhost:8080/ehrbase`.
3. **Doente:** cole o `EHR_ID` criado no passo 4 da secção A.
4. **Dados clínicos:** preencha os campos. Passe o rato sobre **i** para ver a definição.
5. **Registo:** indique o nome do profissional de saúde. A hora é registada automaticamente.
6. Clique em **Guardar no EHRbase**.

Depois de guardar, o formulário mostra:

- o **UID da composição**
- uma **consulta AQL** para a verificar, com o botão **Executar consulta**
- o comando `curl` para obter a composição completa

O botão **Pré-visualizar JSON** mostra a composição FLAT sem a enviar.

#### Autenticação

Escolha a opção que o seu servidor EHRbase usa:

| Opção | Quando usar | O que preencher |
| ----- | ----------- | --------------- |
| **Sem autenticação** | EHRbase local sem segurança ativa | Nada |
| **Utilizador e password** | Sandbox; EHRbase local com `SECURITY_AUTHTYPE: BASIC` no `docker-compose.yml` | Sandbox: as credenciais da sua conta na sandbox. Local: os valores de `SECURITY_AUTHUSER` e `SECURITY_AUTHPASSWORD` do `docker-compose.yml` |
| **Token** | Servidor que fornece um token de acesso (p. ex. OAuth2) | O token indicado pelo servidor, sem a palavra `Bearer` |

- **Sandbox:** use o **Testserver URL** indicado no painel da sandbox depois de iniciar sessão
  (`https://sandbox.ehrbase.org/ehrbase`) como endereço do EHRbase, e escolha **Utilizador e
  password** com as mesmas credenciais com que entra na sandbox.
- **Não sabe qual usar?** Experimente **Sem autenticação**. Um erro `401 Unauthorized` ao carregar
  o template significa que o servidor pede autenticação.
- **Segurança:** o utilizador, a password e o token ficam só na página aberta e não são guardados.
  O endereço, o ID do template e o EHR ID ficam guardados no navegador para a próxima vez.

!!! warning "Erro de rede ou CORS"
    O navegador pode bloquear pedidos para outro endereço (CORS). A sandbox aceita pedidos de
    qualquer origem, incluindo a página online e o `index.html` aberto do disco. Um EHRbase local só
    aceita as origens que a sua configuração permite. Com o formulário online e um EHRbase local, o
    navegador pode também pedir autorização para aceder à rede local: aceite.

    Se o pedido for bloqueado, use **Pré-visualizar JSON**, guarde o resultado em `triagem.json` e
    envie-o com o `curl` do passo 6 da secção A.

### Código

=== "index.html"

    ```html
    --8<-- "exemplos/formulario/index.html"
    ```

=== "style.css"

    ```css
    --8<-- "exemplos/formulario/style.css"
    ```

=== "app.js"

    ```js
    --8<-- "exemplos/formulario/app.js"
    ```

!!! tip "Desafio"
    Se fez a secção C, carregue de novo o template com a prioridade de triagem e veja o novo campo
    aparecer no formulário.

---

## C. Modelar a prioridade de triagem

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

## D. Usar os dados: fila e estatísticas

1. Que dados são precisos para ordenar a fila?
2. Que estatísticas quereria o diretor do serviço?
3. Falta alguma coisa no template para as produzir?

??? success "Resposta possível"
    - Fila: **prioridade** + **hora da triagem**. Dentro da mesma cor, primeiro quem espera há mais tempo.
    - Tempo chegada → triagem: precisa da **hora de chegada**, que vem do sistema de admissão.
    - Doentes por cor: contar composições por valor de *Priority* (ver consulta AQL na secção A).
