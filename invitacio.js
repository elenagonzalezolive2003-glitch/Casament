// ==========================================
// SUPABASE
// ==========================================

// Configuració pública; si canvies de projecte, actualitza també script.js.
const SUPABASE_URL =
  "https://wfansspjzumocoyjfxap.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_TIOCF6TlAh-cVvyXGx2B5w_PC4ek857";

const supabaseClient =
  supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

// Clau pública d'EmailJS; els IDs de servei i plantilla són al send().
emailjs.init({
  publicKey: "dHdsT50ZH6ki086dD"
});


// ==========================================
// COMPTE ENRERE
// ==========================================

// Actualitza aquesta data si canvien el dia o l'hora de la cerimònia.
const weddingDate =
  new Date("2027-05-01T17:00:00+02:00");

const daysElement =
  document.querySelector("#days");

const hoursElement =
  document.querySelector("#hours");

const minutesElement =
  document.querySelector("#minutes");

const secondsElement =
  document.querySelector("#seconds");

const finishedMessage =
  document.querySelector("#countdown-finished");


function updateCountdown() {

  const difference =
    weddingDate - new Date();

  if (difference <= 0) {

    daysElement.textContent = "000";
    hoursElement.textContent = "00";
    minutesElement.textContent = "00";
    secondsElement.textContent = "00";

    finishedMessage.textContent =
      "Avui és el gran dia ♡";

    return;
  }

  const days =
    Math.floor(
      difference / (1000 * 60 * 60 * 24)
    );

  const hours =
    Math.floor(
      (difference / (1000 * 60 * 60)) % 24
    );

  const minutes =
    Math.floor(
      (difference / (1000 * 60)) % 60
    );

  const seconds =
    Math.floor(
      (difference / 1000) % 60
    );

  daysElement.textContent =
    String(days).padStart(3, "0");

  hoursElement.textContent =
    String(hours).padStart(2, "0");

  minutesElement.textContent =
    String(minutes).padStart(2, "0");

  secondsElement.textContent =
    String(seconds).padStart(2, "0");
}


updateCountdown();

setInterval(
  updateCountdown,
  1000
);


// ==========================================
// DADES DEL CONVIDAT PRINCIPAL
// ==========================================

const guestId =
  Number(
    sessionStorage.getItem("guestId")
  );

const storedName =
  sessionStorage.getItem("guestName") || "";

const storedSurname =
  sessionStorage.getItem("guestSurname") || "";

const storedMaxPartySize =
  Number(
    sessionStorage.getItem("maxPartySize")
  );

const maxPartySize =
  Number.isInteger(storedMaxPartySize) &&
  storedMaxPartySize > 0
    ? storedMaxPartySize
    : 1;

const canStay =
  sessionStorage.getItem("canStay") === "true";

document
  .querySelectorAll(".weekend-transition, .weekend-section")
  .forEach(section => {
    section.hidden = !canStay;
  });

function formatPersonName(text) {

  return text
    .trim()
    .toLocaleLowerCase("ca")
    .replace(
      /(^|[\s'-])([a-zà-ÿ])/g,
      (match, separator, letter) =>
        separator + letter.toLocaleUpperCase("ca")
    );
}

// ==========================================
// RSVP - ELEMENTS
// ==========================================

const rsvpForm =
  document.querySelector("#rsvp-form");

const guestNameInput =
  document.querySelector("#guest-name");

const attendanceDetails =
  document.querySelector("#attendance-details");

const guestCountSelect =
  document.querySelector("#guest-count");

const sameNightsField =
  document.querySelector("#same-nights-field");

const mainStaySelect =
  document.querySelector("#main-stay");

const mainStayField =
  mainStaySelect?.closest(".rsvp-field");

const extraGuestsContainer =
  document.querySelector("#extra-guests");

const submitButton =
  document.querySelector(".rsvp-button");


// ==========================================
// MISSATGE D'ESTAT RSVP
// ==========================================

const rsvpStatusMessage =
  document.createElement("p");

rsvpStatusMessage.style.textAlign =
  "center";

rsvpStatusMessage.style.marginTop =
  "16px";

rsvpStatusMessage.style.fontStyle =
  "italic";

rsvpStatusMessage.style.color =
  "#61664A";

rsvpStatusMessage.setAttribute(
  "role",
  "status"
);

rsvpStatusMessage.setAttribute(
  "aria-live",
  "polite"
);

document
  .querySelector(".rsvp-submit-wrapper")
  .insertAdjacentElement(
    "afterend",
    rsvpStatusMessage
  );


// ==========================================
// COMPROVACIÓ DE SESSIÓ
// ==========================================

if (!guestId) {

  rsvpStatusMessage.textContent =
    "No hem pogut identificar la invitació. Torna a entrar des de la portada.";

  submitButton.disabled = true;
}


// ==========================================
// AUTOCOMPLETAR NOM PRINCIPAL
// ==========================================

const formattedMainName =
  formatPersonName(storedName);

const formattedMainSurname =
  formatPersonName(storedSurname);

guestNameInput.value =
  `${formattedMainName} ${formattedMainSurname}`.trim();

/*
  Ja no permetem modificar aquest nom,
  perquè la persona real està identificada
  internament mitjançant guestId.
*/

guestNameInput.readOnly = true;


// ==========================================
// SELECTOR SEGONS MAX_PARTY_SIZE
// ==========================================

function buildGuestCountOptions() {

  guestCountSelect.innerHTML = "";

  for (
    let number = 1;
    number <= maxPartySize;
    number++
  ) {

    const option =
      document.createElement("option");

    option.value =
      String(number);

    option.textContent =
      String(number);

    guestCountSelect.appendChild(
      option
    );
  }

  guestCountSelect.value = "1";
}


buildGuestCountOptions();

if (!canStay) {
  if (mainStayField) {
    mainStayField.hidden = true;
  }

  sameNightsField.hidden = true;

  document
    .querySelectorAll('input[name="same-nights"]')
    .forEach(input => {
      input.checked = false;
    });
}

loadPreviousRsvp();


// ==========================================
// CERIMÒNIA
// ==========================================

document
  .querySelectorAll(
    'input[name="ceremony"]'
  )
  .forEach(input => {

    input.addEventListener(
      "change",
      () => {

        const ceremony =
          document.querySelector(
            'input[name="ceremony"]:checked'
          )?.value;

        attendanceDetails.hidden =
          ceremony !== "yes";
      }
    );

  });


// ==========================================
// CONVIDATS EXTRA
// ==========================================

function updateExtraGuests() {

  const totalGuests =
    Number(guestCountSelect.value);


  if (totalGuests === 1) {

    sameNightsField.hidden = true;

    extraGuestsContainer.innerHTML = "";

    document
      .querySelectorAll(
        'input[name="same-nights"]'
      )
      .forEach(input => {
        input.checked = false;
      });

    return;
  }


  sameNightsField.hidden = !canStay;


  // Guardem dades escrites abans de regenerar

  const previousValues = {};

  extraGuestsContainer
    .querySelectorAll(
      "input, textarea, select"
    )
    .forEach(field => {

      previousValues[field.name] =
        field.value;

    });


  const sameNights =
    document.querySelector(
      'input[name="same-nights"]:checked'
    )?.value;


  extraGuestsContainer.innerHTML = "";


  const extraGuests =
    totalGuests - 1;


  for (
    let guestNumber = 1;
    guestNumber <= extraGuests;
    guestNumber++
  ) {

    const guestBlock =
      document.createElement("div");

    guestBlock.classList.add(
      "extra-guest-card"
    );


    let nightsQuestion = "";


    if (canStay && sameNights === "no") {

      nightsQuestion = `

        <div class="rsvp-field">

          <label for="guest-${guestNumber}-stay">
            Quines nits es quedarà?
          </label>

          <select
            id="guest-${guestNumber}-stay"
            name="guest-${guestNumber}-stay"
            class="rsvp-select"
          >

            <option value="">
              Selecciona una opció
            </option>

            <option value="friday-sunday">
              Divendres - Dissabte - Diumenge
            </option>

            <option value="friday-saturday">
              Divendres - Dissabte
            </option>

            <option value="saturday-sunday">
              Dissabte - Diumenge
            </option>

            <option value="none">
              No es quedarà cap nit
            </option>

          </select>

        </div>
      `;
    }


    guestBlock.innerHTML = `

      <h3 class="extra-guest-title">
        Convidat ${guestNumber}
      </h3>


      <div class="rsvp-field">

        <label for="guest-${guestNumber}-first-name">
          Nom
        </label>

        <input
          type="text"
          id="guest-${guestNumber}-first-name"
          name="guest-${guestNumber}-first-name"
          placeholder="Nom"
        >

      </div>


      <div class="rsvp-field">

        <label for="guest-${guestNumber}-surname">
          Cognom
        </label>

        <input
          type="text"
          id="guest-${guestNumber}-surname"
          name="guest-${guestNumber}-surname"
          placeholder="Cognom"
        >

      </div>


      <div class="rsvp-field">

        <label for="guest-${guestNumber}-allergies">
          Intoleràncies o restriccions alimentàries
        </label>

        <textarea
          id="guest-${guestNumber}-allergies"
          name="guest-${guestNumber}-allergies"
          rows="3"
          placeholder="Si no en té, pots deixar-ho en blanc"
        ></textarea>

      </div>

      ${nightsQuestion}
    `;


    extraGuestsContainer.appendChild(
      guestBlock
    );
  }


  Object.entries(previousValues)
    .forEach(([fieldName, value]) => {

      const field =
        extraGuestsContainer.querySelector(
          `[name="${fieldName}"]`
        );

      if (field) {
        field.value = value;
      }

    });
}

async function loadPreviousRsvp() {

  if (!guestId) {
    return;
  }


  const { data, error } =
    await supabaseClient.rpc(
      "get_rsvp_party",
      {
        p_guest_id:
          guestId
      }
    );


  if (error) {

    console.error(
      "Error carregant la resposta anterior:",
      error
    );

    return;
  }


  if (
    !Array.isArray(data) ||
    data.length === 0
  ) {
    return;
  }


  // ======================================
  // PERSONA PRINCIPAL
  // ======================================

  const mainGuest =
    data.find(
      guest =>
        Number(guest.id) ===
        Number(guestId)
    );


  if (
    !mainGuest ||
    mainGuest.rsvp_status !==
      "responded"
  ) {

    return;
  }


  sessionStorage.setItem(
    "rsvpStatus",
    "responded"
  );


  // ======================================
  // CERIMÒNIA
  // ======================================

  const ceremonyValue =
    mainGuest.ceremony === true
      ? "yes"
      : "no";


  const ceremonyRadio =
    document.querySelector(
      `input[name="ceremony"][value="${ceremonyValue}"]`
    );


  if (ceremonyRadio) {

    ceremonyRadio.checked =
      true;
  }


  attendanceDetails.hidden =
    mainGuest.ceremony !== true;


  // Si havia dit que NO ve,
  // aquí ja hem acabat.

  if (mainGuest.ceremony !== true) {
    return;
  }


  // ======================================
  // SOPAR
  // ======================================

  if (
    mainGuest.dinner !== null
  ) {

    const dinnerValue =
      mainGuest.dinner
        ? "yes"
        : "no";


    const dinnerRadio =
      document.querySelector(
        `input[name="dinner"][value="${dinnerValue}"]`
      );


    if (dinnerRadio) {

      dinnerRadio.checked =
        true;
    }
  }


  // ======================================
  // DADES PRINCIPALS
  // ======================================

  document.querySelector(
    "#main-allergies"
  ).value =
    mainGuest.allergies || "";


  if (canStay && mainStaySelect) {
    mainStaySelect.value =
      mainGuest.stay || "";
  }


  document.querySelector(
    "#comments"
  ).value =
    mainGuest.comments || "";


  // ======================================
  // ACOMPANYANTS DEL SEU GRUP
  // ======================================

  const extraGuests =
    data.filter(
      guest =>

        Number(guest.id) !==
          Number(guestId)

        &&

        Number(
          guest.invitation_group_id
        ) === Number(guestId)
    );


  const totalGuests =
    Math.min(
      1 + extraGuests.length,
      maxPartySize
    );


  guestCountSelect.value =
    String(totalGuests);


  // Si estava sol, ja està.

  if (totalGuests === 1) {

    updateExtraGuests();

    return;
  }


  // ======================================
  // MATEIXES NITS?
  // ======================================

  const everyoneSameStay =
    canStay &&
    extraGuests.every(
      guest =>
        guest.stay ===
        mainGuest.stay
    );


  if (canStay) {
    const sameNightsValue =
      everyoneSameStay
        ? "yes"
        : "no";


    const sameNightsRadio =
      document.querySelector(
        `input[name="same-nights"][value="${sameNightsValue}"]`
      );


    if (sameNightsRadio) {

      sameNightsRadio.checked =
        true;
    }
  }


  /*
    Ara generem els camps dels
    convidats extra.
  */

  updateExtraGuests();


  // ======================================
  // OMPLIM ELS ACOMPANYANTS
  // ======================================

  extraGuests
    .slice(
      0,
      maxPartySize - 1
    )
    .forEach(
      (guest, index) => {

        const number =
          index + 1;


        const nameInput =
          document.querySelector(
            `#guest-${number}-first-name`
          );


        const surnameInput =
          document.querySelector(
            `#guest-${number}-surname`
          );


        const allergiesInput =
          document.querySelector(
            `#guest-${number}-allergies`
          );


        if (nameInput) {

          nameInput.value =
            formatPersonName(
              guest.name || ""
            );
        }


        if (surnameInput) {

          surnameInput.value =
            formatPersonName(
              guest.surname || ""
            );
        }


        if (allergiesInput) {

          allergiesInput.value =
            guest.allergies || "";
        }


        // Si no dormien tots igual

        if (canStay && !everyoneSameStay) {

          const stayInput =
            document.querySelector(
              `#guest-${number}-stay`
            );


          if (stayInput) {

            stayInput.value =
              guest.stay || "";
          }
        }

      }
    );
}

guestCountSelect.addEventListener(
  "change",
  updateExtraGuests
);


document
  .querySelectorAll(
    'input[name="same-nights"]'
  )
  .forEach(input => {

    input.addEventListener(
      "change",
      updateExtraGuests
    );

  });


// ==========================================
// BUSCAR CONVIDAT EXTRA EXISTENT
// ==========================================

async function findExistingGuests(
  name,
  surname
) {

  const { data, error } =
    await supabaseClient.rpc(
      "find_existing_guests",
      {
        guest_name: name,
        guest_surname: surname
      }
    );


  if (error) {
    throw error;
  }


  return Array.isArray(data)
    ? data
    : [];
}


// ==========================================
// ELEGIR ENTRE DUPLICATS
// ==========================================

function chooseDuplicateGuest(
  matches,
  name,
  surname
) {

  return new Promise(resolve => {

    // Eliminem un modal anterior si per algun motiu existeix

    document
      .querySelector("#duplicate-guest-modal")
      ?.remove();


    // Fons fosc

    const overlay =
      document.createElement("div");

    overlay.id =
      "duplicate-guest-modal";

    overlay.className =
      "duplicate-guest-modal";


    // Caixa

    const box =
      document.createElement("div");

    box.className =
      "duplicate-guest-box";


    // Títol

    const title =
      document.createElement("p");

    title.className =
      "duplicate-guest-title";

    title.textContent =
      `Hem trobat més d'una persona anomenada ${formatPersonName(name)} ${formatPersonName(surname)}.`;


    const subtitle =
      document.createElement("p");

    subtitle.className =
      "duplicate-guest-subtitle";

    subtitle.textContent =
      "Quina d'aquestes persones és?";


    const options =
      document.createElement("div");

    options.className =
      "duplicate-guest-options";


    // Opcions existents

    matches.forEach(guest => {

      const button =
        document.createElement("button");

      button.type =
        "button";

      button.className =
        "duplicate-guest-option";

      button.textContent =
        guest.identification_label ||
        `${formatPersonName(guest.name)} ${formatPersonName(guest.surname)}`;


      button.addEventListener(
        "click",
        () => {

          overlay.remove();

          resolve({
            guest: guest
          });

        }
      );


      options.appendChild(
        button
      );

    });


    // Cap de les anteriors

    const newGuestButton =
      document.createElement("button");

    newGuestButton.type =
      "button";

    newGuestButton.className =
      "duplicate-guest-option duplicate-guest-new";

    newGuestButton.textContent =
      "Cap d'aquestes persones";


    newGuestButton.addEventListener(
      "click",
      () => {

        overlay.remove();

        resolve({
          createNew: true
        });

      }
    );


    options.appendChild(
      newGuestButton
    );


    // Cancel·lar

    const cancelButton =
      document.createElement("button");

    cancelButton.type =
      "button";

    cancelButton.className =
      "duplicate-guest-cancel";

    cancelButton.textContent =
      "Cancel·lar";


    cancelButton.addEventListener(
      "click",
      () => {

        overlay.remove();

        resolve({
          cancelled: true
        });

      }
    );


    box.appendChild(title);
    box.appendChild(subtitle);
    box.appendChild(options);
    box.appendChild(cancelButton);

    overlay.appendChild(box);

    document.body.appendChild(
      overlay
    );

  });
}

function showConfirmationModal({
  title,
  message,
  confirmText = "Sí, substituir",
  cancelText = "Mantenir la resposta anterior"
}) {

  return new Promise(resolve => {

    document
      .querySelector("#confirmation-modal")
      ?.remove();


    const overlay =
      document.createElement("div");

    overlay.id =
      "confirmation-modal";

    overlay.className =
      "duplicate-guest-modal";


    const box =
      document.createElement("div");

    box.className =
      "duplicate-guest-box";


    const titleElement =
      document.createElement("p");

    titleElement.className =
      "duplicate-guest-title";

    titleElement.textContent =
      title;


    const messageElement =
      document.createElement("p");

    messageElement.className =
      "duplicate-guest-subtitle";

    messageElement.textContent =
      message;


    const options =
      document.createElement("div");

    options.className =
      "duplicate-guest-options";


    const confirmButton =
      document.createElement("button");

    confirmButton.type = "button";

    confirmButton.className =
      "duplicate-guest-option";

    confirmButton.textContent =
      confirmText;


    confirmButton.addEventListener(
      "click",
      () => {

        overlay.remove();

        resolve(true);
      }
    );


    const cancelButton =
      document.createElement("button");

    cancelButton.type = "button";

    cancelButton.className =
      "duplicate-guest-option duplicate-guest-new";

    cancelButton.textContent =
      cancelText;


    cancelButton.addEventListener(
      "click",
      () => {

        overlay.remove();

        resolve(false);
      }
    );


    options.appendChild(
      confirmButton
    );

    options.appendChild(
      cancelButton
    );


    box.appendChild(
      titleElement
    );

    box.appendChild(
      messageElement
    );

    box.appendChild(
      options
    );


    overlay.appendChild(
      box
    );

    document.body.appendChild(
      overlay
    );

  });
}

// ==========================================
// ACTUALITZAR CONVIDAT EXISTENT
// ==========================================

async function saveExistingGuest(
  id,
  submittedBy,
  ceremony,
  dinner,
  stay,
  allergies,
  comments = "",
  partyOwnerId = guestId
) {

  const { error } =
    await supabaseClient.rpc(
      "save_guest_rsvp",
      {
        p_guest_id:
          id,

        p_submitted_by:
          submittedBy,

        p_ceremony:
          ceremony,

        p_dinner:
          dinner,

        p_stay:
          stay,

        p_allergies:
          allergies,

        p_comments:
          comments,

        p_party_owner_id:
          partyOwnerId
      }
    );


  if (error) {
    throw error;
  }
}


// ==========================================
// CREAR CONVIDAT NO EXISTENT
// ==========================================

async function createExtraGuest(
  name,
  surname,
  ceremony,
  dinner,
  stay,
  allergies
) {

  const formattedName =
    formatPersonName(name);

  const formattedSurname =
    formatPersonName(surname);


  const invitedByName =
    `${formatPersonName(storedName)} ${formatPersonName(storedSurname)}`
      .trim();


  const identificationLabel =
    `Convidat per ${invitedByName}`;


  const { data, error } =
    await supabaseClient.rpc(
      "create_extra_guest",
      {
        p_name:
          formattedName,

        p_surname:
          formattedSurname,

        p_added_by:
          guestId,

        p_ceremony:
          ceremony,

        p_dinner:
          dinner,

        p_stay:
          stay,

        p_allergies:
          allergies,

        p_identification_label:
          identificationLabel
      }
    );


  if (error) {
    throw error;
  }


  return data;
}


// ==========================================
// PROCESSAR UN CONVIDAT EXTRA
// ==========================================

async function processExtraGuest(
  extraGuest
) {

  const matches =
    await findExistingGuests(
      extraGuest.name,
      extraGuest.surname
    );


  // ------------------------------
  // NO EXISTEIX
  // ------------------------------

  if (matches.length === 0) {

    await createExtraGuest(
      extraGuest.name,
      extraGuest.surname,
      extraGuest.ceremony,
      extraGuest.dinner,
      extraGuest.stay,
      extraGuest.allergies
    );

    return true;
  }


  let existingGuest;


  // ------------------------------
  // UNA COINCIDÈNCIA
  // ------------------------------

  if (matches.length === 1) {

    existingGuest =
      matches[0];

  } else {

    // ------------------------------
    // MÚLTIPLES COINCIDÈNCIES
    // ------------------------------

    const choice =
      await chooseDuplicateGuest(
        matches,
        extraGuest.name,
        extraGuest.surname
      );


    if (choice.cancelled) {
      return false;
    }


    if (choice.createNew) {

      await createExtraGuest(
        extraGuest.name,
        extraGuest.surname,
        extraGuest.ceremony,
        extraGuest.dinner,
        extraGuest.stay,
        extraGuest.allergies
      );

      return true;
    }


    existingGuest =
      choice.guest;
  }


  // ------------------------------
  // JA HAVIA RESPOST
  // ------------------------------

  if (
  existingGuest.rsvp_status ===
  "responded"
  ) {

    const overwrite =
      await showConfirmationModal({
        title:
          `${formatPersonName(existingGuest.name)} ${formatPersonName(existingGuest.surname)} ja havia respost ♡`,

        message:
          "Aquesta persona ja té una resposta guardada. Vols substituir-la per les dades que acabes d'introduir?",

        confirmText:
          "Substituir la resposta",

        cancelText:
          "Mantenir la seva resposta"
      });


    if (!overwrite) {

      return true;
    }
  }


  // ------------------------------
  // ACTUALITZEM
  // ------------------------------

  await saveExistingGuest(
    existingGuest.id,
    guestId,
    extraGuest.ceremony,
    extraGuest.dinner,
    extraGuest.stay,
    extraGuest.allergies,
    ""
  );


  return true;
}


// ==========================================
// VALIDAR I RECOLLIR FORMULARI
// ==========================================

function collectFormData() {

  const ceremonyValue =
    document.querySelector(
      'input[name="ceremony"]:checked'
    )?.value;


  if (!ceremonyValue) {

    window.alert(
      "Indica si vindràs a la cerimònia ♡"
    );

    return null;
  }


  const ceremony =
    ceremonyValue === "yes";


  // ======================================
  // NO VE A LA CERIMÒNIA
  // ======================================

  if (!ceremony) {

    return {
      ceremony: false,
      dinner: null,
      stay: null,
      allergies: "",
      comments: "",
      extraGuests: []
    };
  }


  // ======================================
  // SÍ QUE VE
  // ======================================

  const dinnerValue =
    document.querySelector(
      'input[name="dinner"]:checked'
    )?.value;


  if (!dinnerValue) {

    window.alert(
      "Indica si et quedaràs al sopar ♡"
    );

    return null;
  }


  const dinner =
    dinnerValue === "yes";


  const mainStay =
    canStay
      ? mainStaySelect?.value || null
      : null;


  if (canStay && !mainStay) {

    window.alert(
      "Selecciona quines nits et quedaràs ♡"
    );

    return null;
  }


  const mainAllergies =
    document
      .querySelector("#main-allergies")
      .value
      .trim();


  const comments =
    document
      .querySelector("#comments")
      .value
      .trim();


  const totalGuests =
    Number(
      guestCountSelect.value
    );


  let sameNights = null;


  if (canStay && totalGuests > 1) {

    sameNights =
      document.querySelector(
        'input[name="same-nights"]:checked'
      )?.value;


    if (!sameNights) {

      window.alert(
        "Indica si us quedareu tots les mateixes nits ♡"
      );

      return null;
    }
  }


  const extraGuests = [];


  for (
    let number = 1;
    number < totalGuests;
    number++
  ) {

    const name =
      document
        .querySelector(
          `#guest-${number}-first-name`
        )
        ?.value
        .trim();


    const surname =
      document
        .querySelector(
          `#guest-${number}-surname`
        )
        ?.value
        .trim();


    if (!name || !surname) {

      window.alert(
        `Falta el nom o cognom del convidat ${number} ♡`
      );

      return null;
    }


    const allergies =
      document
        .querySelector(
          `#guest-${number}-allergies`
        )
        ?.value
        .trim() || "";


    let stay =
      canStay ? mainStay : null;


    if (canStay && sameNights === "no") {

      stay =
        document
          .querySelector(
            `#guest-${number}-stay`
          )
          ?.value;


      if (!stay) {

        window.alert(
          `Selecciona les nits del convidat ${number} ♡`
        );

        return null;
      }
    }


    extraGuests.push({
      name,
      surname,
      ceremony: true,
      dinner,
      stay,
      allergies
    });
  }


  return {
    ceremony,
    dinner,
    stay: mainStay,
    allergies: mainAllergies,
    comments,
    extraGuests
  };
}

// Adapta les dades validades al camp de missatge de la plantilla EmailJS.
function formatRsvpEmail(formData) {

  const stayLabels = {
    "friday-sunday":
      "Divendres a dissabte i dissabte a diumenge",
    "friday-saturday":
      "Divendres a dissabte",
    "saturday-sunday":
      "Dissabte a diumenge",
    none:
      "No es quedarà cap nit"
  };

  const yesNo = value =>
    value ? "Sí" : "No";

  const stayLabel = stay =>
    stayLabels[stay] || "No especificat";

  const lines = [
    `Cerimònia: ${yesNo(formData.ceremony)}`
  ];

  if (formData.ceremony) {

    lines.push(
      `Sopar: ${yesNo(formData.dinner)}`,
      `Nits: ${stayLabel(formData.stay)}`,
      `Intoleràncies o restriccions: ${formData.allergies || "Cap indicada"}`
    );

    formData.extraGuests.forEach(
      (extraGuest, index) => {

        lines.push(
          "",
          `Convidat/da ${index + 1}: ${extraGuest.name} ${extraGuest.surname}`,
          `Cerimònia: ${yesNo(extraGuest.ceremony)}`,
          `Sopar: ${yesNo(extraGuest.dinner)}`,
          `Nits: ${stayLabel(extraGuest.stay)}`,
          `Intoleràncies o restriccions: ${extraGuest.allergies || "Cap indicades"}`
        );
      }
    );

    lines.push(
      "",
      `Comentaris: ${formData.comments || "Cap"}`
    );
  }

  return lines.join("\n");
}


// ==========================================
// ENVIAR RSVP
// ==========================================

rsvpForm.addEventListener(
  "submit",
  async event => {

    event.preventDefault();

  const alreadyResponded =
  sessionStorage.getItem(
    "rsvpStatus"
  ) === "responded";


  if (alreadyResponded) {

    const overwrite =
      await showConfirmationModal({
        title:
          "Ja havies enviat una resposta ♡",

        message:
          "Ja tenim una resposta teva guardada. Vols substituir-la per les dades que acabes d'introduir?",

        confirmText:
          "Sí, substituir la resposta",

        cancelText:
          "No, mantenir l'anterior"
      });


    if (!overwrite) {

      return;
    }
  }


    if (!guestId) {
      return;
    }


    const formData =
      collectFormData();


    if (!formData) {
      return;
    }


    submitButton.disabled =
      true;

    submitButton.textContent =
      "Enviant...";

    rsvpStatusMessage.textContent =
      "";


    try {

      // ====================================
      // 1. PERSONA PRINCIPAL
      // ====================================

      await saveExistingGuest(
        guestId,
        guestId,
        formData.ceremony,
        formData.dinner,
        formData.stay,
        formData.allergies,
        formData.comments
      );


      // ====================================
      // 2. CONVIDATS EXTRA
      // ====================================

      for (
        const extraGuest
        of formData.extraGuests
      ) {

        const completed =
          await processExtraGuest(
            extraGuest
          );


        if (!completed) {

          throw new Error(
            "Procés cancel·lat per l'usuari."
          );
        }
      }


      // ====================================
      // TOT CORRECTE
      // ====================================

      sessionStorage.setItem(
        "rsvpStatus",
        "responded"
      );


      // La resposta ja és a Supabase; un error de correu no la desfà.
      try {

        // Mantén aquests IDs sincronitzats amb el formulari de finde.js.
        await emailjs.send(
          "service_i57c1i2",
          "template_qrsz62m",
          {
            guest_name:
              guestNameInput.value.trim(),
            message:
              formatRsvpEmail(formData)
          }
        );

        rsvpStatusMessage.textContent =
          "Resposta enviada correctament ♡";

        window.alert(
          "Resposta enviada correctament ♡ Moltíssimes gràcies!"
        );

      } catch (emailError) {

        console.error(
          "Error enviant el correu RSVP:",
          emailError
        );

        rsvpStatusMessage.textContent =
          "La resposta s'ha guardat correctament, però no s'ha pogut enviar el correu de notificació. Si us plau, contacteu-nos ♡";

        window.alert(
          "La resposta s'ha guardat a la base de dades, però no s'ha pogut enviar el correu de notificació."
        );
      }


    } catch (error) {

      console.error(
        "Error guardant RSVP:",
        error
      );


      rsvpStatusMessage.textContent =
        "Ups! No s'ha pogut guardar tota la resposta. Torna-ho a provar ♡";


      window.alert(
        "Hi ha hagut un problema guardant la resposta. Torna-ho a provar."
      );

    } finally {

      submitButton.disabled =
        false;

      submitButton.textContent =
        "Enviar resposta";
    }

  });


// ==========================================
// REGALS
// ==========================================

const giftImage =
  document.querySelector("#giftImage");

const giftsContent =
  document.querySelector(".gifts-content");

let giftShowsBack = false;
let giftNotesTimer;
let giftFlipPending = false;


function flipGiftImage() {

  if (
    giftImage.classList.contains(
      "is-flipping"
    ) ||
    giftFlipPending
  ) {
    return;
  }


  giftFlipPending = true;

  window.clearTimeout(
    giftNotesTimer
  );


  const startFlip = () => {

    giftImage.classList.add(
      "is-flipping"
    );


    window.setTimeout(() => {

      giftShowsBack =
        !giftShowsBack;


      giftImage.src =
        giftShowsBack
          ? "images/regalos-detras.webp"
          : "images/regalos-delante.webp";


      giftImage.alt =
        giftShowsBack
          ? "Darrere del regal"
          : "Regals";


      giftImage.setAttribute(
        "aria-pressed",
        String(giftShowsBack)
      );


      giftNotesTimer =
        window.setTimeout(() => {

          giftsContent.classList.toggle(
            "show-back-content",
            giftShowsBack
          );

        }, giftShowsBack ? 500 : 0);


    }, 300);


    window.setTimeout(() => {

      giftImage.classList.remove(
        "is-flipping"
      );

      giftFlipPending = false;

    }, 600);
  };


  if (giftShowsBack) {

    giftsContent.classList.remove(
      "show-back-content"
    );

    window.requestAnimationFrame(
      () => {
        window.requestAnimationFrame(
          startFlip
        );
      }
    );

    return;
  }


  startFlip();
}


giftImage.addEventListener(
  "click",
  flipGiftImage
);


giftImage.addEventListener(
  "keydown",
  event => {

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {

      event.preventDefault();

      flipGiftImage();
    }

  }
);

const giftCopyButton =
  document.querySelector("#giftCopyButton");

const giftCopyStatus =
  document.querySelector("#giftCopyStatus");

const giftIban =
  document.querySelector(".gift-iban");

giftCopyButton.addEventListener(
  "click",
  async () => {
    try {
      await navigator.clipboard.writeText(
        giftIban.textContent.trim()
      );

      giftCopyStatus.textContent =
        "Copiat al porta-retalls.";
    } catch (error) {
      console.error("Error copiant l'IBAN:", error);

      giftCopyStatus.textContent =
        "No s'ha pogut copiar. Manteniu premut l'IBAN per seleccionar-lo.";
    }
  }
);