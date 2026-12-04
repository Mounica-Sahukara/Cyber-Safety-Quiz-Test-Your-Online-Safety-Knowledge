(function(){
  var BANK = window.BANK;
  var L = ["A","B","C","D"];
  var Q = [], N = 10, seen = [];
  var i = 0, score = 0, picked = [], locked = false;
  try{ var sv = JSON.parse(localStorage.getItem("csq-seen")||"[]"); if(Array.isArray(sv)) seen = sv.filter(function(x){return typeof x==="number" && x>=0 && x<BANK.length}); }catch(e){}
  function saveSeen(){ try{localStorage.setItem("csq-seen", JSON.stringify(seen));}catch(e){} }
  function shuffle(a){ for(var m=a.length-1;m>0;m--){var r=Math.floor(Math.random()*(m+1)),t=a[m];a[m]=a[r];a[r]=t;} return a; }
  function buildQuiz(){
    var all = BANK.map(function(_,x){return x});
    var fresh = shuffle(all.filter(function(x){return seen.indexOf(x)<0}));
    var ids = fresh.slice(0,N);
    if(fresh.length < N){
      ids = fresh.concat(shuffle(all.filter(function(x){return fresh.indexOf(x)<0}))).slice(0,N);
      seen = [];
    }
    Q = ids.map(function(x){ var b=BANK[x], c=b.o[b.a], o=shuffle(b.o.slice()); return {id:x,q:b.q,o:o,a:o.indexOf(c),e:b.e}; });
  }
  function updateSeen(){ $("seenInfo").textContent = "You have seen " + seen.length + " of " + BANK.length + " questions. Every new quiz picks unseen ones first, in a shuffled order."; }
  document.addEventListener("keydown", function(ev){
    if($("quiz").classList.contains("hidden") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    var k = {"1":0,"2":1,"3":2,"4":3,"a":0,"b":1,"c":2,"d":3}[String(ev.key).toLowerCase()];
    if(k !== undefined && !locked) choose(k);
  });
  function $(id){return document.getElementById(id)}
  function show(id){["start","quiz","result"].forEach(function(s){$(s).classList.toggle("hidden", s!==id)}); window.scrollTo(0,0)}

  function render(){
    var item = Q[i]; locked = false;
    $("qcount").textContent = "Question " + (i+1) + " of " + Q.length;
    $("qscore").textContent = "Score: " + score;
    $("fill").style.width = (i/Q.length*100) + "%";
    $("qtext").textContent = item.q;
    $("why").className = "why hidden";
    $("nextBtn").disabled = true;
    $("nextBtn").textContent = (i === Q.length-1) ? "See my result" : "Next question";
    var box = $("opts"); box.textContent = "";
    item.o.forEach(function(t, k){
      var b = document.createElement("button");
      b.className = "opt"; b.type = "button";
      var m = document.createElement("b"); m.textContent = L[k];
      var s = document.createElement("span"); s.textContent = t;
      b.appendChild(m); b.appendChild(s);
      b.addEventListener("click", function(){choose(k)});
      box.appendChild(b);
    });
  }

  function choose(k){
    if(locked) return; locked = true;
    var item = Q[i]; picked[i] = k;
    if(seen.indexOf(item.id) < 0){ seen.push(item.id); saveSeen(); }
    var btns = $("opts").children, right = (k === item.a);
    if(right) score++;
    for(var n=0;n<btns.length;n++){
      btns[n].disabled = true;
      if(n === item.a) btns[n].classList.add("ok");
      else if(n === k) btns[n].classList.add("bad");
    }
    var w = $("why"); w.textContent = "";
    var st = document.createElement("strong"); st.textContent = right ? "Correct." : "Not quite.";
    var tx = document.createElement("span"); tx.textContent = item.e;
    w.appendChild(st); w.appendChild(tx);
    w.className = "why" + (right ? "" : " no");
    $("qscore").textContent = "Score: " + score;
    $("nextBtn").disabled = false;
    $("nextBtn").focus();
  }

  function finish(){
    $("fill").style.width = "100%";
    var pct = Math.round(score/Q.length*100), badge, msg;
    var f = score/Q.length;
    if(f >= 0.9){badge="Cyber Guardian"; msg="Excellent. You spot scams quickly. Share what you know with family, especially elders.";}
    else if(f >= 0.65){badge="Safety Smart"; msg="Good awareness. Review the questions you missed to close the remaining gaps.";}
    else if(f >= 0.4){badge="Getting There"; msg="You know the basics, but a few risky habits remain. Read the explanations below and retake the quiz.";}
    else {badge="Needs Practice"; msg="Do not worry, everyone starts somewhere. Read each explanation carefully and try again.";}
    $("rBadge").textContent = badge;
    $("rScore").textContent = score + " / " + Q.length + " (" + pct + "%)";
    $("rMsg").textContent = msg;
    var r = $("review"); r.textContent = "";
    Q.forEach(function(item, n){
      var ok = picked[n] === item.a;
      var d = document.createElement("div"); d.className = ok ? "r-ok" : "r-no";
      var sp = document.createElement("span"); sp.textContent = ok ? "✓" : "✗";
      var tx = document.createElement("div"); tx.style.border = "0"; tx.style.padding = "0"; tx.style.display = "block";
      tx.textContent = (n+1) + ". " + item.q + " Answer: " + item.o[item.a];
      d.appendChild(sp); d.appendChild(tx); r.appendChild(d);
    });
    show("result");
  }

  function startQuiz(){ buildQuiz(); i=0; score=0; picked=[]; show("quiz"); render(); }
  $("startBtn").addEventListener("click", startQuiz);
  $("quitBtn").addEventListener("click", function(){ show("start"); updateSeen(); });
  var lenBtns = document.querySelectorAll(".len");
  Array.prototype.forEach.call(lenBtns, function(b){ b.addEventListener("click", function(){
    N = parseInt(b.getAttribute("data-n"), 10);
    Array.prototype.forEach.call(lenBtns, function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
  }); });
  updateSeen();
  $("nextBtn").addEventListener("click", function(){ if(i < Q.length-1){i++;render();} else {finish();} });
  $("againBtn").addEventListener("click", startQuiz);
  $("homeBtn").addEventListener("click", function(){ show("start"); updateSeen(); });
})();
