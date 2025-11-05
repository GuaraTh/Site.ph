document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
      const res = await fetch("http://localhost:3006/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("tipo", data.tipo); // Armazena o tipo
        if (data.tipo === 'admin') {
          window.location.href = "adm.html";
        } else {
          window.location.href = "usuario.html";
        }
        return;
      } else {
        alert(data.error || "Falha no login");
      }
    } catch (err) {
      console.error("Erro no login:", err);
      alert("Erro ao logar: " + err.message);
    }
  });
});
