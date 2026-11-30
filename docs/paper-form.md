# O formulário em papel

A folha de triagem usada hoje pelos enfermeiros. É o documento de requisitos para os exercícios.

!!! note "Nota"
    Formulário fictício, criado para formação.

<p class="form-actions">
  <button type="button" class="md-button md-button--primary" onclick="window.print()">Imprimir / guardar como PDF</button>
</p>

<div class="paper-form" markdown="0">
  <div class="pf-header">
    <div>
      <div class="pf-hospital">HOSPITAL ____________________</div>
      <div class="pf-service">Serviço de Urgência</div>
    </div>
    <div class="pf-title">FOLHA DE TRIAGEM</div>
    <div class="pf-label">Etiqueta do doente<br><span>(nome · n.º processo · data de nascimento)</span></div>
  </div>

  <div class="pf-row">
    <div class="pf-field"><span class="pf-lbl">Data</span><span class="pf-line">____ / ____ / ________</span></div>
    <div class="pf-field"><span class="pf-lbl">Hora de chegada</span><span class="pf-line">____ : ____</span></div>
    <div class="pf-field"><span class="pf-lbl">Hora da triagem</span><span class="pf-line">____ : ____</span></div>
  </div>

  <div class="pf-section">1. Motivo da vinda à urgência</div>
  <div class="pf-box pf-box-text"></div>

  <div class="pf-section">2. Sinais vitais</div>
  <table class="pf-table">
    <tr><th>Parâmetro</th><th>Valor</th><th>Unidade</th></tr>
    <tr><td>Tensão arterial (sistólica / diastólica)</td><td>______ / ______</td><td>mmHg</td></tr>
    <tr><td>Frequência cardíaca</td><td>______</td><td>bpm</td></tr>
    <tr><td>Temperatura</td><td>____ , __</td><td>°C</td></tr>
    <tr><td>Saturação de O<sub>2</sub> (SpO<sub>2</sub>)<br><small>☐ ar ambiente &nbsp; ☐ com O<sub>2</sub> ____ L/min</small></td><td>______</td><td>%</td></tr>
    <tr><td>Frequência respiratória</td><td>______</td><td>cpm</td></tr>
  </table>

  <div class="pf-section">3. Intensidade da dor <small>(escala numérica 0 – 10)</small></div>
  <div class="pf-pain">
    <span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span>
  </div>
  <div class="pf-pain-legend"><span>Sem dor</span><span>Dor máxima</span></div>

  <div class="pf-section">4. Prioridade atribuída <small>(assinalar uma)</small></div>
  <div class="pf-priority">
    <div class="pr pr-red">☐ VERMELHO<br><small>Emergente · imediato</small></div>
    <div class="pr pr-orange">☐ LARANJA<br><small>Muito urgente · 10 min</small></div>
    <div class="pr pr-yellow">☐ AMARELO<br><small>Urgente · 60 min</small></div>
    <div class="pr pr-green">☐ VERDE<br><small>Pouco urgente · 120 min</small></div>
    <div class="pr pr-blue">☐ AZUL<br><small>Não urgente · 240 min</small></div>
  </div>

  <div class="pf-section">5. Enfermeiro(a) de triagem</div>
  <div class="pf-row">
    <div class="pf-field pf-grow"><span class="pf-lbl">Nome</span><span class="pf-line">______________________________</span></div>
    <div class="pf-field"><span class="pf-lbl">N.º mecanográfico</span><span class="pf-line">__________</span></div>
  </div>
  <div class="pf-row">
    <div class="pf-field pf-grow"><span class="pf-lbl">Assinatura</span><span class="pf-line">______________________________</span></div>
  </div>

  <div class="pf-footer">Mod. URG-01 · Exemplo para formação · não usar em contexto clínico</div>
</div>

## Perguntas a ter em mente

- Que itens são **observações**, **avaliações clínicas** ou **dados administrativos**?
- Que itens **já existem** como arquétipos no CKM?
- *Hora de chegada* e *Hora da triagem*: onde fica cada uma?
- Com 3 minutos por doente, o que deve ser **obrigatório**?
