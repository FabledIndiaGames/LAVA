function lavaCleanSingle(v,max){v=String(v||"");v=v.replace(/[\u0000-\u001F\u007F]+/g," ");v=v.replace(/[<>]/g,"");v=v.replace(/\s+/g," ");v=v.trim();if(v.length>max){v=v.slice(0,max)}return v}
function lavaCleanLine(v,max){v=String(v||"");v=v.replace(/[\u0000-\u001F\u007F]+/g," ");v=v.replace(/[<>]/g,"");v=v.replace(/\s+/g," ");v=v.trim();if(v.length>max){v=v.slice(0,max)}return v}
function lavaGetRadio(name){var els=document.querySelectorAll('input[name="'+name+'"]');for(var i=0;i<els.length;i++){if(els[i].checked){return els[i].value}}return ""}
function lavaVal(id){var el=document.getElementById(id);return el?el.value:""}
function lavaPrune(){try{var raw=localStorage.getItem("lava_sprint_times");var arr=raw?JSON.parse(raw):[];var now=Date.now();var out=[];for(var i=0;i<arr.length;i++){if(now-arr[i]<3600000){out.push(arr[i])}}localStorage.setItem("lava_sprint_times",JSON.stringify(out));return out}catch(e){return[]}}
function lavaCanSend(){var now=Date.now();var last=0;try{last=parseInt(localStorage.getItem("lava_sprint_last")||"0",10)||0}catch(e){}if(now-last<300000){return{ok:false,wait:Math.ceil((300000-(now-last))/1000)}}var times=lavaPrune();if(times.length>=3){return{ok:false,hour:true}}return{ok:true}}
function lavaRecord(){var now=Date.now();try{localStorage.setItem("lava_sprint_last",String(now));var raw=localStorage.getItem("lava_sprint_times");var arr=raw?JSON.parse(raw):[];arr.push(now);localStorage.setItem("lava_sprint_times",JSON.stringify(arr))}catch(e){}}
(function(){
  var FORMSPREE_URL="https://formspree.io/f/xjywnodg";
  var form=document.getElementById("agencySurveyForm");
  if(!form){return}
  var btn=document.getElementById("surveySubmitBtn");
  var statusEl=document.getElementById("surveyStatus");
  var copyBtn=document.getElementById("surveyCopyBtn");
  var follow=document.getElementById("tailoredFollow");
  var lastBody="";
  var origBtnText=btn?btn.textContent:"";
  function setStatus(msg,isErr){
    if(!statusEl){return}
    statusEl.textContent=msg;
    statusEl.classList.remove("error");
    statusEl.classList.remove("ok");
    if(msg){statusEl.classList.add(isErr?"error":"ok")}
  }
  function refreshFollow(){
    if(!follow){return}
    var v=lavaGetRadio("q_tailored");
    follow.hidden=!(v==="Yes");
  }
  var radios=form.querySelectorAll('input[type="radio"]');
  for(var i=0;i<radios.length;i++){radios[i].addEventListener("change",refreshFollow)}
  refreshFollow();
  function buildBody(d){
    var L=[];
    L.push("LAVA AGENCY RAPID SURVEY");
    L.push("Date: "+new Date().toISOString());
    L.push("");
    L.push("CONTACT");
    L.push("Business email: "+d.email);
    L.push("First name: "+d.firstName);
    L.push("Institution: "+d.institution);
    L.push("Office: "+d.office);
    L.push("");
    L.push("TAILORED HELP");
    L.push("Provide 1-on-1 tailored resume help: "+d.tailored);
    L.push("Note: "+d.tailored_c);
    L.push("Wait resume and cover letter: "+d.wait_resume);
    L.push("Note: "+d.resume_c);
    L.push("Wait job-hunting help: "+d.wait_hunt);
    L.push("Note: "+d.hunt_c);
    L.push("");
    L.push("BARRIER AND OFFER");
    L.push("Biggest barrier jobseekers: "+d.barrier);
    L.push("Note: "+d.barrier_c);
    L.push("Offer feeling: "+d.offer);
    L.push("Note: "+d.offer_c);
    L.push("If understand pilot would you: "+d.nextStep);
    L.push("Note: "+d.next_c);
    L.push("");
    L.push("UNDERSTANDING");
    L.push("AI to train and reduce workload clear: "+d.ai);
    L.push("Note: "+d.ai_c);
    L.push("LAVA works and value clear: "+d.lava);
    L.push("Note: "+d.lava_c);
    L.push("Familiar on-device edge AI: "+d.edge);
    L.push("Note: "+d.edge_c);
    L.push("");
    L.push("PLATFORM");
    L.push("Chrome extension positive: "+d.ext);
    L.push("Note: "+d.ext_c);
    L.push("Desktop software positive: "+d.soft);
    L.push("Note: "+d.soft_c);
    L.push("Web access positive: "+d.web);
    L.push("Note: "+d.web_c);
    L.push("Web based client usage report useful: "+d.report);
    L.push("Aware offline zero token cost: "+d.offline);
    L.push("Note: "+d.offline_c);
    L.push("");
    L.push("END");
    return L.join("\n");
  }
  if(copyBtn){
    copyBtn.hidden=true;
    copyBtn.addEventListener("click",function(){
      if(!lastBody){return}
      function done(ok){
        copyBtn.textContent=ok?"Copied":"Copy failed";
        setStatus(ok?"Survey text copied.":"Copy failed.",!ok);
        setTimeout(function(){copyBtn.textContent="Copy survey text"},2000);
      }
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(lastBody).then(function(){done(true)},function(){done(false)});
      }else{
        var t=document.createElement("textarea");
        t.value=lastBody;
        document.body.appendChild(t);
        t.select();
        try{document.execCommand("copy");done(true)}catch(e){done(false)}
        document.body.removeChild(t);
      }
    });
  }
  form.addEventListener("submit",async function(ev){
    ev.preventDefault();
    setStatus("",false);
    var hp=document.getElementById("survey_hp");
    if(hp&&hp.value){setStatus("Thanks. Your response was recorded.",false);return}
    var gate=lavaCanSend();
    if(!gate.ok){
      if(gate.hour){setStatus("Rate limit: maximum 3 per hour. Try again later.",true)}
      else{var mins=Math.ceil(gate.wait/60);setStatus("Rate limit: wait "+mins+" min before sending again.",true)}
      return;
    }
    var email=lavaCleanSingle(lavaVal("s_email"),254);
    if(email){
      var re=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if(!re.test(email)){setStatus("Enter a valid business email or leave blank.",true);return}
    }else{email="-"}
    var d={
      email:email,
      firstName:lavaCleanSingle(lavaVal("s_first"),60)||"-",
      institution:lavaCleanSingle(lavaVal("s_inst"),120)||"-",
      office:lavaCleanSingle(lavaVal("s_office"),120)||"-",
      tailored:lavaCleanLine(lavaGetRadio("q_tailored"),40)||"-",
      tailored_c:lavaCleanLine(lavaVal("s_tailored_c"),150)||"-",
      wait_resume:lavaCleanLine(lavaGetRadio("q_wait_resume"),40)||"-",
      resume_c:lavaCleanLine(lavaVal("s_resume_c"),150)||"-",
      wait_hunt:lavaCleanLine(lavaGetRadio("q_wait_hunt"),40)||"-",
      hunt_c:lavaCleanLine(lavaVal("s_hunt_c"),150)||"-",
      barrier:lavaCleanLine(lavaGetRadio("q_barrier"),60)||"-",
      barrier_c:lavaCleanLine(lavaVal("s_barrier_c"),150)||"-",
      offer:lavaCleanLine(lavaGetRadio("q_offer"),40)||"-",
      offer_c:lavaCleanLine(lavaVal("s_offer_c"),150)||"-",
      nextStep:lavaCleanLine(lavaGetRadio("q_next"),60)||"-",
      next_c:lavaCleanLine(lavaVal("s_next_c"),150)||"-",
      ai:lavaCleanLine(lavaGetRadio("q_ai"),10)||"-",
      ai_c:lavaCleanLine(lavaVal("s_ai_c"),150)||"-",
      lava:lavaCleanLine(lavaGetRadio("q_lava"),10)||"-",
      lava_c:lavaCleanLine(lavaVal("s_lava_c"),150)||"-",
      edge:lavaCleanLine(lavaGetRadio("q_edge"),10)||"-",
      edge_c:lavaCleanLine(lavaVal("s_edge_c"),150)||"-",
      ext:lavaCleanLine(lavaGetRadio("q_ext"),10)||"-",
      ext_c:lavaCleanLine(lavaVal("s_ext_c"),150)||"-",
      soft:lavaCleanLine(lavaGetRadio("q_soft"),10)||"-",
      soft_c:lavaCleanLine(lavaVal("s_soft_c"),150)||"-",
      web:lavaCleanLine(lavaGetRadio("q_web"),10)||"-",
      web_c:lavaCleanLine(lavaVal("s_web_c"),150)||"-",
      report:lavaCleanLine(lavaGetRadio("q_report"),10)||"-",
      offline:lavaCleanLine(lavaGetRadio("q_offline"),10)||"-",
      offline_c:lavaCleanLine(lavaVal("s_offline_c"),150)||"-"
    };
    var body=buildBody(d);
    if(body.length>7500){setStatus("Response too long. Shorten notes.",true);return}
    lastBody=body;
    try{window.lavaLastBody=body}catch(e){}
    var instShort=d.institution;
    if(instShort==="-"||!instShort){instShort="survey"}
    if(instShort.length>60){instShort=instShort.slice(0,60)}
    var subject="LAVA Agency Survey - "+instShort;
    var payload={_subject:subject,message:body,business_email:d.email,first_name:d.firstName,institution:d.institution,office:d.office,tailored:d.tailored,tailored_c:d.tailored_c,wait_resume:d.wait_resume,resume_c:d.resume_c,wait_hunt:d.wait_hunt,hunt_c:d.hunt_c,barrier:d.barrier,barrier_c:d.barrier_c,offer:d.offer,offer_c:d.offer_c,next_step:d.nextStep,next_c:d.next_c,ai:d.ai,ai_c:d.ai_c,lava:d.lava,lava_c:d.lava_c,edge:d.edge,edge_c:d.edge_c,ext:d.ext,ext_c:d.ext_c,soft:d.soft,soft_c:d.soft_c,web:d.web,web_c:d.web_c,report:d.report,offline:d.offline,offline_c:d.offline_c};
    if(d.email&&d.email!=="-"){payload._replyto=d.email}
    if(btn){btn.setAttribute("disabled","");btn.textContent="Sending..."}
    if(copyBtn){copyBtn.hidden=false}
    setStatus("Sending...",false);
    try{
      var res=await fetch(FORMSPREE_URL,{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(payload)});
      if(res.ok){
        lavaRecord();
        if(btn){setTimeout(function(){btn.removeAttribute("disabled");btn.textContent=origBtnText},60000)}
        setStatus("Thanks. Survey sent.",false);
      }else{
        var msg="Send failed. Use Copy survey text as backup.";
        try{var j=await res.json();if(j&&j.errors&&j.errors.length&&j.errors[0].message){msg="Send failed: "+String(j.errors[0].message)}}catch(e){}
        if(btn){btn.removeAttribute("disabled");btn.textContent=origBtnText}
        setStatus(msg,true);
      }
    }catch(e){
      if(btn){btn.removeAttribute("disabled");btn.textContent=origBtnText}
      setStatus("Send failed. Check connection and retry, or use Copy survey text.",true);
    }
  });
})();
