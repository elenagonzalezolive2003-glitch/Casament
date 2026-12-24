// ==========================================
// SUPABASE
// ==========================================

// Configuració pública; si canvies de projecte, actualitza també invitacio.js.
const SUPABASE_URL =
  "https://wfansspjzumocoyjfxap.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_TIOCF6TlAh-cVvyXGx2B5w_PC4ek857";

const supabaseClient =
  supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );


// ==========================================
// ELEMENTS
// ==========================================

const envelopeButton =
  document.querySelector("#envelopeButton");

const guestNameInput =
  document.querySelector("#guestName");

const guestSurnameInput =
  document.querySelector("#guestSurname");

const guestMessage =
  document.querySelector("#guestMessage");

const impostorDialog =
  document.querySelector("#impostorDialog");

const impostorContinueButton =
  document.querySelector("#impostorContinue");

const impostorCancelButton =
  document.querySelector("#impostorCancel");


// ==========================================
// OBRIR INVITACIÓ
// ==========================================

envelopeButton.addEventListener(
  "click",
  async () => {

    const name =
      guestNameInput.value.trim();

    const surname =
      guestSurnameInput.value.trim();

    // ------------------------------
    // Comprovem que hagin escrit nom
    // ------------------------------

    if (!name || !surname) {

      const missingInputs = [];

      if (!name) {
        missingInputs.push(guestNameInput);
      }

      if (!surname) {
        missingInputs.push(guestSurnameInput);
      }

      showNameValidationError(
        "Abans d’obrir la invitació, digueu-nos qui sou ♡",
        missingInputs
      );

      return;
    }

    clearNameValidation();

    const coupleGuest =
      getCoupleGuest(name, surname);

    if (coupleGuest) {
      envelopeButton.disabled = true;
      impostorDialog.showModal();
      return;
    }

    await findGuest(name, surname);
  }
);

impostorContinueButton.addEventListener(
  "click",
  () => {
    impostorDialog.close("continue");
  }
);

impostorCancelButton.addEventListener(
  "click",
  () => {
    impostorDialog.close("cancel");
  }
);

impostorDialog.addEventListener(
  "cancel",
  event => {
    event.preventDefault();
  }
);

impostorDialog.addEventListener(
  "close",
  async () => {
    if (impostorDialog.returnValue === "continue") {
      const coupleGuest =
        getCoupleGuest(
          guestNameInput.value.trim(),
          guestSurnameInput.value.trim()
        );

      if (coupleGuest) {
        await findGuest(
          coupleGuest.name,
          coupleGuest.surname
        );
      }

      return;
    }

    guestNameInput.value = "";
    guestSurnameInput.value = "";
    envelopeButton.disabled = false;
    document.querySelector("#guest-selector")?.remove();
    showMessage("");
  }
);

function getCoupleGuest(name, surname) {
  const normalize =
    value =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLocaleLowerCase("ca");

  const normalizedName =
    normalize(name);

  const normalizedSurname =
    normalize(surname);

  if (
    normalizedName === "lluc" &&
    normalizedSurname === "herrera"
  ) {
    return {
      name: "Lluc",
      surname: "Herrera"
    };
  }

  if (normalizedName === "elena" &&
    normalizedSurname === "gonzalez"
  ) {
    return {
      name: "Elena",
      surname: "González"
    };
  }

  return null;
}

async function findGuest(name, surname) {
  // ------------------------------
  // Evitem dobles clics
  // ------------------------------

  envelopeButton.disabled = true;

  showMessage(
    "Buscant la vostra invitació..."
  );


  // ------------------------------
  // Busquem coincidències
  // ------------------------------

  let data;

  try {

    const result =
      await supabaseClient.rpc(
        "find_guests",
        {
          guest_name: name,
          guest_surname: surname
        }
      );

    if (result.error) {
      throw result.error;
    }

    data = result.data;

  } catch (error) {

    console.error(
      "Error buscant el convidat:",
      error
    );

    showMessage(
      "Ups! Alguna cosa no ha anat bé. Torneu-ho a provar ♡"
    );

    envelopeButton.disabled = false;

    return;
  }


  const guests =
    Array.isArray(data)
      ? data
      : [];


  // ======================================
  // 0 RESULTATS
  // ======================================

  if (guests.length === 0) {

    showNameValidationError(
      "No us hem trobat a la llista. Reviseu el nom i el cognom ♡",
      [guestNameInput, guestSurnameInput]
    );

    envelopeButton.disabled = false;

    return;
  }


  // ======================================
  // 1 RESULTAT
  // ======================================

  if (guests.length === 1) {

    await selectGuest(
      guests[0]
    );

    return;
  }


  // ======================================
  // MÉS D'UN RESULTAT
  // ======================================

  envelopeButton.disabled = false;

  showGuestSelector(
    guests
  );
}


// ==========================================
// GUARDAR CONVIDAT SELECCIONAT
// ==========================================

async function selectGuest(guest) {

  /*
    A partir d'ara l'identificador important
    és guestId.

    Nom i cognom els continuem guardant
    perquè els utilitzem visualment i a
    finde.js.
  */

  sessionStorage.setItem(
    "guestId",
    String(guest.id)
  );

  sessionStorage.setItem(
    "guestName",
    guest.name || ""
  );

  sessionStorage.setItem(
    "guestSurname",
    guest.surname || ""
  );

  sessionStorage.setItem(
    "maxPartySize",
    String(
      guest.max_party_size || 1
    )
  );

  sessionStorage.setItem(
    "canStay",
    guest.can_stay === true ? "true" : "false"
  );

  sessionStorage.setItem(
    "rsvpStatus",
    guest.rsvp_status || "pending"
  );


  if (guest.identification_label) {

    sessionStorage.setItem(
      "identificationLabel",
      guest.identification_label
    );

  } else {

    sessionStorage.removeItem(
      "identificationLabel"
    );
  }


  // ------------------------------
  // Animació de sortida
  // ------------------------------

  document.body.classList.add(
    "is-leaving"
  );


  if (
    !window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {

    await new Promise(resolve => {

      window.setTimeout(
        resolve,
        450
      );

    });

  }


  // ------------------------------
  // Anem a la invitació
  // ------------------------------

  window.location.href =
    "invitacio.html";
}


// ==========================================
// SELECTOR PER NOMS DUPLICATS
// ==========================================

function showGuestSelector(guests) {

  // Si ja existia un selector anterior,
  // l'eliminem.

  const existingSelector =
    document.querySelector(
      "#guest-selector"
    );

  if (existingSelector) {
    existingSelector.remove();
  }


  // Traiem el missatge anterior

  guestMessage.textContent = "";

  guestMessage.classList.remove(
    "visible"
  );


  // ------------------------------
  // Creem el contenidor
  // ------------------------------

  const selector =
    document.createElement("div");

  selector.id =
    "guest-selector";

  selector.className =
    "guest-selector";


  // ------------------------------
  // Títol
  // ------------------------------

  const title =
    document.createElement("p");

  title.className =
    "guest-selector-title";

  title.textContent =
    "Hem trobat més d’una persona amb aquest nom. Qui ets?";

  selector.appendChild(
    title
  );


  // ------------------------------
  // Opcions
  // ------------------------------

  const optionsContainer =
    document.createElement("div");

  optionsContainer.className =
    "guest-selector-options";


  guests.forEach(
    (guest, index) => {

      const label =
        document.createElement("label");

      label.className =
        "guest-selector-option";


      const radio =
        document.createElement("input");

      radio.type = "radio";

      radio.name =
        "guest-choice";

      radio.value =
        String(index);


      const text =
        document.createElement("span");

      /*
        identification_label és el text
        que tu hauràs escrit a Supabase
        per diferenciar els duplicats.
      */

      text.textContent =
        guest.identification_label ||
        `Opció ${index + 1}`;


      label.appendChild(
        radio
      );

      label.appendChild(
        text
      );

      optionsContainer.appendChild(
        label
      );

    }
  );


  selector.appendChild(
    optionsContainer
  );


  // ------------------------------
  // Botó continuar
  // ------------------------------

  const continueButton =
    document.createElement("button");

  continueButton.type =
    "button";

  continueButton.className =
    "guest-selector-button";

  continueButton.textContent =
    "Continuar";


  continueButton.addEventListener(
    "click",
    async () => {

      const selected =
        selector.querySelector(
          'input[name="guest-choice"]:checked'
        );


      if (!selected) {

        showMessage(
          "Selecciona quina invitació és la teva ♡"
        );

        return;
      }


      const selectedGuest =
        guests[
          Number(selected.value)
        ];


      continueButton.disabled =
        true;

      continueButton.textContent =
        "Entrant...";


      await selectGuest(
        selectedGuest
      );

    }
  );


  selector.appendChild(
    continueButton
  );


  // ------------------------------
  // El posem sota el formulari
  // ------------------------------

  const guestForm =
    document.querySelector(
      ".guest-form"
    );

  guestForm.insertAdjacentElement(
    "afterend",
    selector
  );
}


// ==========================================
// MISSATGES
// ==========================================

function showNameValidationError(message, invalidInputs) {
  clearNameValidation();

  invalidInputs.forEach(input => {
    void input.offsetWidth;
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
  });

  showMessage(message, true);
}

function clearNameValidation() {
  [guestNameInput, guestSurnameInput].forEach(input => {
    input.classList.remove("is-invalid");
    input.setAttribute("aria-invalid", "false");
  });
}

function showMessage(message, isError = false) {

  guestMessage.textContent =
    message;

  guestMessage.classList.toggle(
    "is-error",
    isError
  );

  guestMessage.classList.toggle(
    "visible",
    Boolean(message)
  );
}

[guestNameInput, guestSurnameInput].forEach(input => {
  input.addEventListener("input", () => {
    const hadError =
      guestMessage.classList.contains("is-error");

    clearNameValidation();

    if (hadError) {
      showMessage("");
    }
  });
});