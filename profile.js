/* Perfil: avatar, total acumulado, dados financeiros e pessoais, mensagens, sair e excluir conta. */
let avOpen=false,incomeNotice='',prefNotice='',prefNoticeError=false;
function motivMsgs(){
 const a=[],saved=fromCents(savedTotalCents());
 if(saved>0)a.push(`Você já guardou ${money(saved)} no total.`);
 const g=S.goals.filter(g=>g.c>0&&g.c<g.t).sort((x,y)=>y.c/y.t-x.c/x.t)[0];
 if(g)a.push(`Sua meta ${g.n} está em ${Math.round(pct(g.c,g.t))}%.`);
 const d=S.goals.filter(g=>g.c>=g.t).length;
 if(d)a.push(d==1?'Você concluiu 1 meta. Bom trabalho!':`Você concluiu ${d} metas. Bom trabalho!`);
 if(S.groups.some(G=>G.members.length>1&&ranking(G)[0].i==0&&G.members[0].c>0))a.push('Você é o 1º lugar na meta do grupo.');
 return a.length?a:['Que tal começar com um primeiro aporte? Qualquer valor conta.'];
}
function profileIncomeRow(x){
 const type=x.type=='fixed'?'Renda fixa':'Renda variável',extra=incomeExtra(x),monthly=fromCents(monthlyIncomeCents(x)),forecast=x.status=='forecast';
 return `<div class="mv"><div class="mi" aria-hidden="true">${ico(incomeIcon(x))}</div><div class="mt"><b>${esc(x.sourceLabel||x.source||'Renda')}</b><div class="mu">${type} · ${forecast?'Prevista':'Recebida'}</div>${extra?`<div class="md">${esc(extra)}</div>`:''}</div><div class="mr"><b class="${forecast?'':'pos'}">${forecast?'':'+'}${money(x.v)}</b><div class="md">${money(monthly)}/mês</div>${forecast?`<button class="o s" onclick="markIncomeReceived('${x.id}')">Marcar recebida</button>`:''}</div></div>`;
}
function profile(){
 const P=S.profile||{},saved=fromCents(savedTotalCents()),balance=fromCents(availableBalanceCents());
 const month=paidExpenseRecords().filter(x=>mkey(x.d)==mkey(Date.now())),fixedNow=sum(month.filter(x=>x.k=='fixed')),variNow=sum(month.filter(x=>x.k=='vari'));
 const incomeFixed=incomeMonthTotal('fixed'),incomeVari=incomeMonthTotal('variavel');
 const incomeEstimateTotals=incomeEstimate(),fixedEstimate=fromCents(incomeEstimateTotals.fixedCents),variableEstimate=fromCents(incomeEstimateTotals.variableCents);
 const estimatedIncome=fromCents(incomeEstimateTotals.fixedCents+incomeEstimateTotals.variableCents),incomeRecords=allI().slice().sort((a,b)=>(a.type=='fixed'?-1:1)-(b.type=='fixed'?-1:1)||b.d-a.d);
 return `${incomeNotice?`<div class="card hero" role="status">${esc(incomeNotice)}</div>`:''}<h2>Perfil</h2><div class="card hero" style="text-align:center"><button class="avbtn" aria-label="Trocar avatar" onclick="avOpen=!avOpen;render()">${avatar(72)}</button>
 <div style="margin-top:var(--s2)"><b>${esc(S.user)}</b><div class="mu">${esc(S.email||'sem e-mail')}</div></div>
 ${avOpen?`<div class="avgrid" style="margin:var(--s3) 0 0">${AVATARS.map(a=>`<button class="${P.avatar==a[0]?'on':''}" aria-label="${a[0]}" onclick="setAv('${a[0]}')">${avTile(a[0],48)}</button>`).join('')}</div>`:''}</div>
 <div class="card hero total"><div class="mu">Total acumulado em metas</div><div class="bigv">${money(saved)}</div></div>
 <div class="card">${S.goals.map(g=>`<div class="mv"><div class="mi" aria-hidden="true">${gIcon(g)}</div><div class="mt"><b>${esc(g.n)}</b>${g.c>=g.t?'<div class="mu">Concluída ✓</div>':''}</div><b>${money(g.c)}</b></div>`).join('')}
 ${S.groups.map(G=>`<div class="mv"><div class="mi" aria-hidden="true">${ico('grupo')}</div><div class="mt"><b>${esc(G.name)}</b><div class="mu">Sua parte no grupo</div></div><b>${money(G.members[0].c)}</b></div>`).join('')}</div>
 <h2>Mensagens</h2><div class="carousel">${motivMsgs().map(t=>`<div class="card">${esc(t)}</div>`).join('')}</div>
 <h2>Informações financeiras</h2><div class="card"><div class="mu">Renda mensal estimada</div><input id="pf_inc" inputmode="numeric" oninput="mm(this)" placeholder="R$ 0,00" value="${estimatedIncome?brl(estimatedIncome):''}" ${allI().length?'readonly':''}>
 <div class="row"><span class="mu">Renda fixa mensal</span><b class="pos">+${money(fixedEstimate)}</b></div><div class="row"><span class="mu">Renda variável mensal</span><b class="pos">+${money(variableEstimate)}</b></div>
 <div class="mu">Regularidade da renda</div><select id="pf_reg">${[['','Não informado'],['fixa','Fixa'],['variavel','Variável'],['mista','Mista']].map(o=>`<option value="${o[0]}" ${P.regular==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
 <div class="row"><span class="mu">Renda fixa recebida neste mês</span><b class="pos">+${money(incomeFixed)}</b></div><div class="row"><span class="mu">Renda variável recebida neste mês</span><b class="pos">+${money(incomeVari)}</b></div>
 <div class="mu" style="margin-top:var(--s2)">Fontes de renda cadastradas</div>${incomeRecords.length?incomeRecords.map(profileIncomeRow).join(''):'<div class="mu">Nenhuma fonte cadastrada.</div>'}
 <div class="row"><span class="mu">Saldo disponível</span><b class="${balance<0?'neg':'pos'}">${money(balance)}</b></div><p class="mu">Calculado com entradas e despesas registradas e o total atualmente guardado. A renda mensal estimada não é tratada como dinheiro já recebido.</p>
 <button class="o" style="width:100%;margin:var(--s2) 0" onclick="openIncome()">Registrar renda</button>
 <div class="mu">Valor fixo mensal</div><input id="pf_fx" inputmode="numeric" oninput="mm(this)" placeholder="R$ 0,00" value="${P.fixedSpend?brl(P.fixedSpend):''}">
 <div class="mu">Valor variável mensal</div><input id="pf_vr" inputmode="numeric" oninput="mm(this)" placeholder="R$ 0,00" value="${P.variableSpend?brl(P.variableSpend):''}">
 <div class="row"><span class="mu">Valor fixo registrado neste mês</span><b>${money(fixedNow)}</b></div><div class="row"><span class="mu">Valor variável registrado neste mês</span><b>${money(variNow)}</b></div>
 <div class="mu">Dia de recebimento</div><input id="pf_pd" inputmode="numeric" maxlength="2" placeholder="1 a 31" value="${P.payday||''}">
 <button style="width:100%" onclick="saveFin()">Salvar</button></div>
 <h2>Preferências</h2><div class="card"><div class="mu">Como prefere ser chamado</div><input id="pf_nick" maxlength="60" placeholder="${esc(S.user)}" value="${esc((S.prefs&&S.prefs.nick)||'')}"><button style="width:100%" onclick="savePrefs()">Salvar</button>${prefNotice?`<p class="${prefNoticeError?'err':'mu'}" role="status">${esc(prefNotice)}</p>`:''}</div>
 <h2>Informações pessoais</h2><div class="card"><div class="row"><span class="mu">Nome</span><b>${esc(S.user)}</b></div><div class="row"><span class="mu">E-mail</span><b>${esc(S.email||'—')}</b></div>
 <p class="mu" style="margin:var(--s2) 0 0">Seu nome e avatar aparecem para os outros nas metas em grupo.</p></div>
 <button class="o" style="width:100%;margin-top:var(--s4)" onclick="if(confirm('Deseja sair?')){Auth.signOut();render()}">Sair da conta</button>
 <div class="card danger"><b>Zona de risco</b><p class="mu">Excluir a conta apaga seus dados de forma definitiva.</p><button class="o" onclick="openDel()">Excluir conta</button></div>`;
}
function setAv(id){S.profile=S.profile||{};S.profile.avatar=id;avOpen=false;save();render()}
async function savePrefs(){
 const nick=$('#pf_nick').value.trim().slice(0,60);
 if(!nick){prefNotice='Informe como prefere ser chamado.';prefNoticeError=true;render();return}
 const previousUser=S.user,previousPrefs=S.prefs;
 S.prefs={...(S.prefs||{}),nick};S.user=nick;prefNotice='Salvando…';prefNoticeError=false;render();
 try{await persistNow();prefNotice='Preferência salva.'}
 catch(e){console.error('Falha ao salvar preferências',e);S.user=previousUser;S.prefs=previousPrefs;prefNotice='Não foi possível salvar agora. Verifique a conexão e tente novamente.';prefNoticeError=true}
 render();
}
function saveFin(){
 const P=S.profile=S.profile||{},pd=+$('#pf_pd').value;
 if(!allI().length){S.income=fromCents(toCents(mv($('#pf_inc'))||0));P.income=S.income||null}
 P.regular=$('#pf_reg').value||null;P.fixedSpend=fromCents(toCents(mv($('#pf_fx'))||0));P.variableSpend=fromCents(toCents(mv($('#pf_vr'))||0));P.spend=fromCents(toCents(P.fixedSpend)+toCents(P.variableSpend));P.payday=pd>=1&&pd<=31?pd:null;
 save();render();
}
function openDel(){
 const d=document.createElement('div');d.className='sheet';d.id='delsheet';
 d.innerHTML=`<div class="card" role="dialog" aria-modal="true" aria-label="Excluir conta"><b>Excluir conta</b>
 <p class="mu">Serão apagados seus dados pessoais, perfil financeiro, metas pessoais e movimentações. Nas metas em grupo, suas contribuições continuam no histórico como "Ex-participante".</p>
 <p class="mu">Para confirmar, digite <b>DELETE</b>:</p><input id="delin" autocomplete="off" oninput="$('#delgo').disabled=this.value!=='DELETE'">
 <button id="delgo" class="danger-btn" disabled onclick="delAccount()">Excluir definitivamente</button><button class="o" style="width:100%;margin-top:var(--s2)" onclick="$('#delsheet').remove()">Cancelar</button></div>`;
 document.body.appendChild(d);$('#delin').focus();
}
function delAccount(){
 if($('#delin').value!=='DELETE')return;
 if(Cloud){
  const b=$('#delgo');b.disabled=true;b.textContent='Excluindo…';S.noSync=true;clearTimeout(cloudT);
  Auth.deleteAccount().then(()=>{$('#delsheet').remove();authMode='in';avOpen=false;authNotice='Sua conta foi excluída.';render()})
   .catch(er=>{S.noSync=false;b.disabled=false;b.textContent='Excluir definitivamente';alert(er.message)});
  return;
 }
 try{localStorage.removeItem('nexo')}catch(e){}
 S=fresh();authNotice='Sua conta foi excluída.';$('#delsheet').remove();authMode='in';avOpen=false;render();
}
