// ==========================================
// COMENTARIS I PETICIONS
// ==========================================

const requestsForm =
  document.querySelector(".requests-form");

const requestTextarea =
  document.querySelector("#weekend-request");

const requestButton =
  document.querySelector(".requests-button");

const requestStatus =
  document.querySelector("#request-status");


// ==========================================
// NOM DEL CONVIDAT
// ==========================================

const guestName =
  sessionStorage.getItem("guestName") || "";

const guestSurname =
  sessionStorage.getItem("guestSurname") || "";

const fullGuestName =
  `${guestName} ${guestSurname}`.trim() ||
  "Convidat desconegut";


// ==========================================
// EMAILJS
// ==========================================

// Clau pública del client EmailJS; els IDs de servei i plantilla són al send().
emailjs.init({
  publicKey: "dHdsT50ZH6ki086dD" // Clau pública d'EmailJS
});


// ==========================================
// ENVIAR MISSATGE
// ==========================================

requestsForm.addEventListener(
  "submit",
  async event => {

    event.preventDefault();

    const message =
      requestTextarea.value.trim();


    // No permetem enviar un missatge buit
    if (!message) {

      requestStatus.textContent =
        "Escriu-nos alguna cosa abans d'enviar ♡";

      requestStatus.className =
        "request-status error";

      return;

    }


    // Estat mentre s'envia
    requestButton.disabled = true;

    requestButton.textContent =
      "Enviant...";

    requestStatus.textContent = "";


    try {

      // Mantén aquests IDs sincronitzats amb el correu RSVP d'invitacio.js.
      await emailjs.send(
        "service_i57c1i2",
        "template_qrsz62m",
        {
          guest_name: fullGuestName,
          message: message
        }
      );


      // MISSATGE CORRECTE

      requestStatus.textContent =
        "Missatge enviat correctament ♡";

      requestStatus.className =
        "request-status success";


      // BUIDEM EL TEXTAREA

      requestTextarea.value = "";


    } catch (error) {

      console.error(
        "Error enviant el correu:",
        error
      );

      requestStatus.textContent =
        "Ups! No s'ha pogut enviar. Torna-ho a provar.";

      requestStatus.className =
        "request-status error";

    } finally {

      requestButton.disabled = false;

      requestButton.textContent =
        "Enviar missatge";

    }

  }
);