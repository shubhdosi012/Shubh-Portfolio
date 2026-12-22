document.addEventListener("DOMContentLoaded",function(){
  if(window.lucide){window.lucide.createIcons();}
  const root=document.documentElement;
  const themeButton=document.getElementById("themeToggle");
  let savedTheme=null;
  try{savedTheme=localStorage.getItem("shubh-theme");}catch(error){/* Storage can be unavailable in private or restricted contexts. */}
  const preferred=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
  function setTheme(theme){
    root.dataset.theme=theme;
    document.querySelector('meta[name="theme-color"]').setAttribute("content",theme==="dark"?"#0b0b0d":"#ffffff");
    themeButton.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");
    themeButton.innerHTML='<i data-lucide="'+(theme==="dark"?"sun":"moon")+'"></i>';
    if(window.lucide){window.lucide.createIcons();}
    try{localStorage.setItem("shubh-theme",theme);}catch(error){/* Theme still works for this page view. */}
  }
  setTheme(savedTheme||preferred);
  themeButton.addEventListener("click",function(){setTheme(root.dataset.theme==="dark"?"light":"dark");});

  const menuToggle=document.getElementById("menuToggle");
  const navLinks=document.getElementById("navLinks");
  menuToggle.addEventListener("click",function(){
    const open=navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded",String(open));
    menuToggle.setAttribute("aria-label",open?"Close navigation":"Open navigation");
    menuToggle.innerHTML='<i data-lucide="'+(open?"x":"menu")+'"></i>';
    if(window.lucide){window.lucide.createIcons();}
  });
  function closeMobileMenu(){
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded","false");
    menuToggle.setAttribute("aria-label","Open navigation");
    menuToggle.innerHTML='<i data-lucide="menu"></i>';
    if(window.lucide){window.lucide.createIcons();}
  }
  document.querySelectorAll(".nav-link").forEach(function(link){link.addEventListener("click",closeMobileMenu);});
  document.addEventListener("keydown",function(event){if(event.key==="Escape"&&navLinks.classList.contains("open"))closeMobileMenu();});
  document.addEventListener("click",function(event){
    if(navLinks.classList.contains("open")&&!navLinks.contains(event.target)&&!menuToggle.contains(event.target))closeMobileMenu();
  });
  window.addEventListener("resize",function(){if(window.innerWidth>760)closeMobileMenu();});

  const sections=[...document.querySelectorAll("main section[id]")];
  const links=[...document.querySelectorAll(".nav-link")];
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          links.forEach(function(link){link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id);});
        }
      });
    },{rootMargin:"-35% 0px -55% 0px"});
    sections.forEach(function(section){observer.observe(section);});
  }

  const roleText=document.getElementById("roleText");
  const roles=["AI engineering","software development","AI-powered products","machine learning"];
  let roleIndex=0;
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    setInterval(function(){roleIndex=(roleIndex+1)%roles.length;roleText.style.opacity="0";setTimeout(function(){roleText.textContent=roles[roleIndex];roleText.style.opacity="1";},180);},2600);
  }

  document.querySelectorAll(".filter-button").forEach(function(button){
    button.addEventListener("click",function(){
      const filter=button.dataset.filter;
      document.querySelectorAll(".filter-button").forEach(function(item){const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-pressed",String(active));});
      document.querySelectorAll(".project-card").forEach(function(card){const categories=card.dataset.category.split(" ");card.hidden=filter!=="all"&&!categories.includes(filter);});
    });
  });

  const dialog=document.getElementById("projectDialog");
  document.querySelectorAll(".details-button").forEach(function(button){
    button.addEventListener("click",function(){
      document.getElementById("dialogTitle").textContent=button.dataset.title;
      document.getElementById("dialogDescription").textContent=button.dataset.description;
      const stack=document.getElementById("dialogStack");
      stack.replaceChildren();
      button.dataset.stack.split(" · ").forEach(function(item){const chip=document.createElement("span");chip.textContent=item;stack.appendChild(chip);});
      dialog.showModal();
    });
  });
  document.getElementById("dialogClose").addEventListener("click",function(){dialog.close();});
  dialog.addEventListener("click",function(event){if(event.target===dialog){dialog.close();}});

  const form=document.getElementById("contactForm");
  form.addEventListener("submit",function(event){
    event.preventDefault();
    if(!form.reportValidity())return;
    const name=document.getElementById("contactName").value.trim();
    const email=document.getElementById("contactEmail").value.trim();
    const subject=document.getElementById("contactSubject").value.trim();
    const message=document.getElementById("contactMessage").value.trim();
    const body="Name: "+name+"\nEmail: "+email+"\n\n"+message;
    const url="mailto:shubhdosi012@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
    document.getElementById("formNote").textContent="Your email app should open with the message prepared. Review it and press Send in your email app.";
    window.location.href=url;
  });

  const commitFeed=document.getElementById("githubCommitFeed");
  if(commitFeed){
    fetch("https://api.github.com/users/shubhdosi012/events/public?per_page=30",{headers:{Accept:"application/vnd.github+json"}})
      .then(function(response){if(!response.ok)throw new Error("GitHub API unavailable");return response.json();})
      .then(function(events){
        const commits=[];
        events.filter(function(event){return event.type==="PushEvent";}).forEach(function(event){
          (event.payload&&event.payload.commits||[]).forEach(function(commit){
            if(commit.sha&&!commits.some(function(item){return item.sha===commit.sha;})){
              commits.push({sha:commit.sha,message:commit.message||"Commit",repo:event.repo.name,date:event.created_at});
            }
          });
        });
        commitFeed.replaceChildren();
        if(!commits.length){
          const empty=document.createElement("p");empty.className="commit-empty";empty.textContent="No recent public push events found. Visit GitHub for the full commit history.";commitFeed.appendChild(empty);return;
        }
        commits.slice(0,3).forEach(function(commit){
          const item=document.createElement("a");item.className="commit-item";
          item.href="https://github.com/"+commit.repo+"/commit/"+commit.sha;
          item.target="_blank";item.rel="noopener noreferrer";
          const message=document.createElement("strong");message.textContent=commit.message.split("\\n")[0];
          const meta=document.createElement("small");meta.textContent=commit.repo+" · "+new Date(commit.date).toLocaleDateString(undefined,{month:"short",day:"numeric"});
          const icon=document.createElement("span");icon.className="commit-arrow";icon.textContent="↗";
          item.append(message,meta,icon);commitFeed.appendChild(item);
        });
      })
      .catch(function(){
        commitFeed.replaceChildren();
        const fallback=document.createElement("p");fallback.className="commit-empty";fallback.textContent="Live commit feed is temporarily unavailable. Open GitHub for current activity.";
        const link=document.createElement("a");link.href="https://github.com/shubhdosi012?tab=repositories";link.target="_blank";link.rel="noopener noreferrer";link.textContent="Browse public repositories ↗";
        commitFeed.append(fallback,link);
      });
  }

  document.getElementById("year").textContent=new Date().getFullYear();

  const revealTargets=document.querySelectorAll(".section-heading,.about-story,.education-card,.expertise-card,.project-card,.timeline-item,.activity-card,.contact-panel,.insight-card");
  if("IntersectionObserver" in window){
    const revealObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}});
    },{threshold:.12});
    revealTargets.forEach(function(el){el.classList.add("reveal");revealObserver.observe(el);});
  }else{
    revealTargets.forEach(function(el){el.classList.add("is-visible");});
  }
});