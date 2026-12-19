(() => {
  const links = [
    ["Our commitments","commitments.html"],
    ["Impact & accountability","impact.html"],
    ["Privacy notice","privacy.html"],
    ["Volunteer code","volunteer-code.html"]
  ];
  const addLink = (parent,label,href) => {
    if (!parent || [...parent.querySelectorAll("a")].some(a => a.getAttribute("href") === href)) return;
    const a=document.createElement("a");a.href=href;a.textContent=label;parent.append(a);
  };
  const nav=document.querySelector(".navlinks");
  if(nav) links.slice(0,2).forEach(([label,href])=>addLink(nav,label,href));
  const frenchPages = [["Français · Nos engagements","engagements-fr.html"],["Français · Impact","impact-fr.html"],["Français · Confidentialité","confidentialite-fr.html"],["Français · Code des bénévoles","code-benevoles-fr.html"]];
  const header=document.querySelector(".top, header");
  if(header && !header.querySelector("a[href=\"engagements-fr.html\"]")){const a=document.createElement("a");a.href="engagements-fr.html";a.textContent="Français";a.style.cssText="color:#efcf62;margin-left:14px";header.append(a)}
  const footer=document.querySelector(".footer-links");
  if(footer) links.forEach(([label,href])=>addLink(footer,label,href));
  document.querySelectorAll("form").forEach(form=>{
    if(form.closest("#admin") || form.dataset.privacyLinked==="true") return;
    const note=document.createElement("p");
    note.className="rooted-privacy-note";
    note.style.cssText="font-size:12px;line-height:1.6;color:#6b776e;margin:12px 0";
    note.innerHTML='Information submitted through this form is handled under our <a href="privacy.html" style="color:#2c6544;text-decoration:underline">Privacy Notice</a>.';
    form.append(note);form.dataset.privacyLinked="true";
  });
  const style=document.createElement("style");
  style.textContent=".navlinks a[href$='commitments.html'],.navlinks a[href$='impact.html']{white-space:nowrap}.footer-links a{white-space:nowrap}.rooted-privacy-note a{font-weight:600}";
  document.head.append(style);
})();