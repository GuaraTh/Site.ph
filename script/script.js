// Menu Responsivo
const menuToggle = document.getElementById("menu-toggle");
const navbar = document.getElementById("navbar");

menuToggle.addEventListener("click", () => {
  navbar.classList.toggle("active");
});

// Efeito de aparecer ao rolar
const fadeSections = document.querySelectorAll(".fade-section");

window.addEventListener("scroll", () => {
  fadeSections.forEach(section => {
    const sectionTop = section.getBoundingClientRect().top;
    if (sectionTop < window.innerHeight - 100) {
      section.classList.add("visible");
    }
  });
});

// Botão "Voltar ao Topo"
const toTopBtn = document.getElementById("toTopBtn");

window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    toTopBtn.style.display = "block";
  } else {
    toTopBtn.style.display = "none";
  }
});

toTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Alerta de envio de formulário (simples)
document.querySelector(".contato-form").addEventListener("submit", (e) => {
  e.preventDefault();
  alert("Mensagem enviada com sucesso! Entraremos em contato em breve.");
  e.target.reset();
});

document.addEventListener('DOMContentLoaded', () => {
  const waNumber = window.WA_NUMBER;
  const waMessage = window.WA_MESSAGE;
  const waLink = `https://wa.me/${waNumber}?text=${waMessage}`;

  const waMobile = document.getElementById('mobile-whatsapp');
  if (waMobile) waMobile.setAttribute('href', waLink);
});