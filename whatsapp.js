// Floating WhatsApp button shown on every page.
(function () {
  const NUMBER = "916281326417";
  // Official WhatsApp icon from the Font Awesome library
  document.head.appendChild(Object.assign(document.createElement("link"), {
    rel: "stylesheet",
    href: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
  }));
  let button = document.getElementById("waFloat");
  if (!button) {
    button = document.createElement("a");
    button.id = "waFloat";
    button.className = "whatsapp-float";
    button.href = "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent("Hi Sri QA Academy, I would like to know more about your courses.");
    document.body.appendChild(button);
  }
  button.target = "_blank";
  button.rel = "noopener";
  button.setAttribute("aria-label", "Chat on WhatsApp");
  button.style.cssText = "display:flex;align-items:center;gap:8px";
  button.innerHTML = '<i class="fa-brands fa-whatsapp" aria-hidden="true" style="font-size:1.8rem"></i><span>WhatsApp</span>';
})();
