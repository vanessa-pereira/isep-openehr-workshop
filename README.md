# Triagem na Urgência – Workshop de Modelação Clínica openEHR

Workshop de modelação openEHR: uma folha de triagem em papel modelada como template, reutilizando
arquétipos do CKM. Inclui trabalho de casa opcional (arquétipo local, uso dos dados, EHRbase).

Feito com [MkDocs Material](https://squidfunk.github.io/mkdocs-material/). O modo escuro é o predefinido.

## Correr localmente

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve
```

Depois abra http://127.0.0.1:8000.

## Publicar no GitHub Pages

1. Crie um repositório GitHub e faça push desta pasta para o ramo `main`.
2. Em `mkdocs.yml`, defina `site_url` e `repo_url` (estão comentados com um TODO).
3. O workflow em `.github/workflows/deploy.yml` constrói o site a cada push para `main` e
   publica-o no ramo `gh-pages`.
4. No repositório, vá a **Settings → Pages** e defina **Source** como *Deploy from a branch*,
   ramo `gh-pages`, pasta `/ (root)`.

O site fica disponível em `https://<seu-utilizador>.github.io/<nome-do-repo>/`.

## Estrutura

```
docs/
  index.md            Visão geral e cenário
  getting-started.md  Objetivos, terminologia, preparação
  paper-form.md       O formulário de triagem em papel (imprimível)
  exercises.md        Exercícios 1–2 com respostas expansíveis
  para-ir-mais-longe.md  Trabalho de casa opcional (prioridade, dados, EHRbase)
  stylesheets/extra.css
mkdocs.yml
```

## Créditos

Formato inspirado no [workshop openEHR da freshEHR](https://github.com/freshehrteam/openehr-workshop).
Conteúdo licenciado sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
