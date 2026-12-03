# Primeiros passos

## Objetivos

- Distinguir arquétipo de template
- Pesquisar arquétipos no CKM
- Construir e restringir um template no Archetype Designer
- Saber onde ficam "quem" e "quando" no Modelo de Referência openEHR

## Pré-requisitos

- Portátil com Chrome ou Firefox
- Acesso à internet
- Não é necessária experiência em openEHR
- **Conta GitHub**, usada para iniciar sessão no Archetype Designer
- **Repositório GitHub** `numeroaluno-openehr` (p. ex. `12345-openehr`), com um `README.md`
- Repositório **ligado ao Archetype Designer** antes da aula

!!! warning "Fazer antes da aula"
    Complete os passos 1 a 3 abaixo antes da sessão. Na aula não há tempo para criar contas.

## Preparação (antes da aula)

### 1. Criar a conta GitHub

1. Vá a [github.com/signup](https://github.com/signup).
2. Crie a conta e confirme o e-mail.

Se já tem conta GitHub, passe ao passo 2.

### 2. Criar o repositório

1. Em GitHub, clique em **+** (canto superior direito) → **New repository**.
2. **Repository name**: `numeroaluno-openehr`, com o seu número de aluno (p. ex. `12345-openehr`).
3. Visibilidade: **Public** ou **Private**.
4. Assinale **Add a README file**.
5. Clique em **Create repository**.

O `README.md` é obrigatório: um repositório vazio não tem ramo (`main`) e não pode ser ligado ao Archetype Designer.

### 3. Ligar o repositório ao Archetype Designer

1. Abra o [Archetype Designer](https://tools.openehr.org/designer/).
2. Clique em **Log in with GitHub** e autorize o acesso do Archetype Designer à sua conta.
3. Na lista de repositórios, clique em **Add repository** (ou **New repository**).
4. Escolha **GitHub** como tipo de repositório.
5. Selecione `<utilizador>/numeroaluno-openehr` e o ramo `main`.
6. Guarde e abra o repositório. Deve aparecer vazio, sem arquétipos nem templates.

Os arquétipos e templates que criar ou importar ficam guardados como ficheiros neste repositório GitHub.

!!! tip "Problemas?"
    Se o repositório não aparecer na lista, confirme que tem o `README.md` e que autorizou o
    Archetype Designer no GitHub (**Settings → Applications → Authorized OAuth Apps**).
    Se o problema continuar, contacte o formador: [vanessa.pereira@openehr.lu](mailto:vanessa.pereira@openehr.lu).

## No início da aula

1. Inicie sessão no [Archetype Designer](https://tools.openehr.org/designer/) com **Log in with GitHub**.
2. Abra o repositório `numeroaluno-openehr`.
3. Abra o [CKM](https://ckm.openehr.org/ckm/) noutro separador.
4. Abra o [formulário em papel](paper-form.md) num terceiro separador.

Avance para os [Exercícios](exercises.md).
