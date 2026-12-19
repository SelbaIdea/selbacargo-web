// SELBA Cargo · web · calculadora de la página de precios (precios sin IVA; los mismos que la app)
(function(){
  var P={found:39,std:59,tfound:125,tstd:145,adm:25,resp:5,tecp:2,tect:10,pers:2,staff:39,fleet:19,maint:29,biz:29};
  function $(id){return document.getElementById(id);}
  function n(id){var v=parseInt($(id).value,10);return isNaN(v)||v<0?0:Math.min(v,50);}
  function c(id){return $(id).checked;}
  function calc(){
    var found=c("c_found"), total=c("c_total_plan"), lines=[];
    var base=total?(found?P.tfound:P.tstd):(found?P.found:P.std), std=total?P.tstd:P.std;
    lines.push([total?"CARGO Total":"Plan Core",base]);
    var a=n("c_adm"),r=n("c_resp"),tp=n("c_tecp"),tt=n("c_tect"),pe=n("c_pers");
    if(a)lines.push([a+" × Administrador",a*P.adm]);
    if(r)lines.push([r+" × Responsable",r*P.resp]);
    if(tp)lines.push([tp+" × Pack técnicos",tp*P.tecp]);
    if(tt)lines.push([tt+" × Pack temporal",tt*P.tect]);
    if(pe)lines.push([pe+" × Personal · Mi jornada",pe*P.pers]);
    // Con CARGO Total los módulos ya están incluidos; Personal necesita Staff
    ["m_staff","m_fleet","m_maint","m_biz"].forEach(function(id){$(id).disabled=total; if(total)$(id).checked=true;});
    if(!total && pe && !c("m_staff")) $("m_staff").checked=true;
    if(!total){
      if(c("m_staff"))lines.push(["Staff",P.staff]);
      if(c("m_fleet"))lines.push(["Flota",P.fleet]);
      if(c("m_maint"))lines.push(["Almacén Pro",P.maint]);
      if(c("m_biz"))lines.push(["Business",P.biz]);
    }
    var sum=lines.reduce(function(s,l){return s+l[1];},0);
    $("c_total").textContent=sum;
    $("c_lines").innerHTML=lines.map(function(l){return "<li><span>"+l[0]+"</span><span>"+l[1]+" €</span></li>";}).join("");
    $("c_note").style.display=found?"":"none";
    $("c_after").textContent=sum-base+std;
  }
  document.querySelectorAll("[data-step]").forEach(function(b){
    b.addEventListener("click",function(){var i=$(b.dataset.for);i.value=Math.max(0,Math.min(50,n(i.id)+parseInt(b.dataset.step,10)));calc();});
  });
  ["c_total_plan","c_found","c_adm","c_resp","c_tecp","c_tect","c_pers","m_staff","m_fleet","m_maint","m_biz"].forEach(function(id){$(id).addEventListener("input",calc);$(id).addEventListener("change",calc);});
  // Personal necesita Staff: al quitar Staff se ponen a 0
  $("m_staff").addEventListener("change",function(){ if(!c("m_staff")){ $("c_pers").value=0; calc(); } });
  calc();
})();
