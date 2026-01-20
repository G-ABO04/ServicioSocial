const pregunta = {
  texto: "¿Qué debes hacer ANTES de una erupción volcánica?",
  respuestas: [
    "Conocer rutas de evacuación",
    "Preparar mochila de emergencia",
    "Mantenerse informado",
    "Proteger documentos importantes",
    "Identificar refugios"
  ]
};

let errores = 0;
let respuestasMostradas = [];

const input = document.getElementById("respuesta");
const btn = document.getElementById("btnEnviar");
const answers = document.querySelectorAll(".answer");
const errorXs = document.querySelectorAll(".errors span");

document.getElementById("questionText").textContent = pregunta.texto;

btn.addEventListener("click", verificarRespuesta);

function verificarRespuesta() {
  const texto = input.value.trim().toLowerCase();
  if (!texto) return;

  let acerto = false;

  pregunta.respuestas.forEach((resp, index) => {
    if (
      texto === resp.toLowerCase() &&
      !respuestasMostradas.includes(index)
    ) {
      answers[index].textContent = resp;
      respuestasMostradas.push(index);
      acerto = true;
    }
  });

  if (!acerto) {
    marcarError();
  }

  input.value = "";
}

function marcarError() {
  if (errores < errorXs.length) {
    errorXs[errores].classList.add("active");
    errores++;
  }
}
