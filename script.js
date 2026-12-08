const searchForm = document.querySelector(".hladavanie");
const searchInput = document.querySelector("#hladat");
const offers = [...document.querySelectorAll(".ponuka")];
const noResults = document.querySelector("#bez-vysledkov");
const homeView = document.querySelector("#domov-view");
const profileView = document.querySelector("#profil-view");
const listingView = document.querySelector("#pridat-view");
const loginPanel = document.querySelector("#login-panel");
const profileDashboard = document.querySelector("#profile-dashboard");
const loginForm = document.querySelector("#login-form");
const profileForm = document.querySelector("#profile-form");
const listingForm = document.querySelector("#listing-form");
const profileSaved = document.querySelector("#profile-saved");
const listingCreated = document.querySelector("#listing-created");
const avatarFile = document.querySelector("#avatar-file");
const profileAvatar = document.querySelector(".profil-avatar");
const offerCount = document.querySelector("#offer-count");
const profileListings = document.querySelector("#profile-listings");
const profileEmpty = document.querySelector("#profile-empty");
const profileListingCount = document.querySelector("#profile-listing-count");
const photoInput = document.querySelector("#listing-photo");
const photoPreview = document.querySelector("#photo-preview");
const photoPrompt = document.querySelector("#photo-prompt");
const removePhotoButton = document.querySelector("#remove-photo");
const photoError = document.querySelector("#photo-error");
let selectedPhotoUrl = null;

let isLoggedIn = false;

function showScreen(screen, anchor) {
  const isProfileScreen = screen === "profil";
  homeView.hidden = screen !== "domov";
  profileView.hidden = !isProfileScreen;
  listingView.hidden = screen !== "pridat";
  loginPanel.hidden = !isProfileScreen || isLoggedIn;
  profileDashboard.hidden = !isProfileScreen || !isLoggedIn;
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (!isProfileScreen && anchor) {
    requestAnimationFrame(() => {
      document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
    });
  }
}

document.querySelectorAll("[data-screen]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const anchor = link.getAttribute("href");
    showScreen(link.dataset.screen, anchor?.startsWith("#") && anchor !== "#domov" ? anchor : null);
    const hash = link.dataset.screen === "profil"
      ? "#profil"
      : link.dataset.screen === "pridat"
        ? "#pridat"
        : (anchor || "#domov");
    history.replaceState(null, "", hash);
  });
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
});

function filterOffers() {
  const query = searchInput.value.trim().toLocaleLowerCase("sk");
  let visibleOffers = 0;

  for (const offer of offers) {
    const searchText = offer.dataset.search.toLocaleLowerCase("sk");
    const matches = searchText.includes(query);
    offer.hidden = !matches;
    visibleOffers += Number(matches);
  }

  noResults.textContent = query
    ? "Nenašli sa žiadne učebnice."
    : "Zatiaľ tu nie sú žiadne inzeráty.";
  noResults.hidden = visibleOffers > 0;
}

filterOffers();
searchInput.addEventListener("input", filterOffers);

function activateListingStep(stepId, shouldScroll = false) {
  document.querySelectorAll("[data-step-target]").forEach((button) => {
    const isActive = button.dataset.stepTarget === stepId;
    button.classList.toggle("je-aktivny", isActive);
    if (isActive) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll(".karta-inzeratu").forEach((card) => {
    card.querySelector(".aktualny-krok").hidden = card.id !== stepId;
  });

  if (shouldScroll) {
    document.querySelector(`#${stepId}`).scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

document.querySelectorAll("[data-step-target]").forEach((button) => {
  button.addEventListener("click", () => activateListingStep(button.dataset.stepTarget, true));
});

document.querySelectorAll("[data-next-step]").forEach((button) => {
  button.addEventListener("click", () => {
    const currentCard = button.closest(".karta-inzeratu");
    const invalidField = [...currentCard.querySelectorAll("[required]")].find((field) => !field.checkValidity());
    if (invalidField) {
      invalidField.reportValidity();
      return;
    }

    activateListingStep(button.dataset.nextStep, true);
  });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  isLoggedIn = true;
  loginPanel.hidden = true;
  profileDashboard.hidden = false;
  loginForm.reset();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelector("#logout-button").addEventListener("click", () => {
  isLoggedIn = false;
  showScreen("profil");
});

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const firstName = profileForm.elements.firstName.value.trim();
  const lastName = profileForm.elements.lastName.value.trim();
  document.querySelector(".profil-uvod__meno h1").textContent = `${firstName} ${lastName}`;
  profileSaved.hidden = false;
});

function addProfileListing(title, price, condition, imageUrl) {
  profileEmpty.hidden = true;

  const listing = document.createElement("article");
  listing.className = "moj-inzerat";

  const photo = document.createElement("div");
  photo.className = "moj-inzerat__fotka";
  photo.setAttribute("role", "img");
  photo.setAttribute("aria-label", `Fotografia učebnice ${title} zatiaľ nebola pridaná`);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = `Fotografia učebnice ${title}`;
    photo.setAttribute("aria-label", `Fotografia učebnice ${title}`);
    photo.append(image);
  }

  const info = document.createElement("div");
  info.className = "moj-inzerat__info";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const amount = document.createElement("p");
  amount.className = "moj-inzerat__cena";
  amount.textContent = `${price} €`;
  const state = document.createElement("span");
  state.textContent = condition;
  info.append(heading, amount, state);
  listing.append(photo, info);
  profileListings.prepend(listing);

  const count = profileListings.querySelectorAll(".moj-inzerat").length;
  const plural = count === 1 ? "aktívny" : count < 5 ? "aktívne" : "aktívnych";
  profileListingCount.textContent = `${count} ${plural}`;
}

listingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(listingForm);
  const title = String(formData.get("title")).trim();
  const subject = String(formData.get("subject")).trim();
  const grade = String(formData.get("grade")).trim();
  const schoolLevel = String(formData.get("schoolLevel"));
  const condition = String(formData.get("condition"));
  const price = Number(formData.get("price")).toFixed(2);
  const email = String(formData.get("email")).trim();
  const isbn = String(formData.get("isbn")).trim();
  const description = String(formData.get("description")).trim();
  const imageUrl = selectedPhotoUrl;

  const offer = document.createElement("article");
  offer.className = "ponuka ponuka--vlastna";
  offer.dataset.search = `${title} ${subject} ${grade} ${schoolLevel} ${isbn} ${description}`.toLocaleLowerCase("sk");
  offer.dataset.contactEmail = email;

  const photo = document.createElement("div");
  photo.className = "ponuka__fotka ponuka__fotka--placeholder";
  photo.setAttribute("role", "img");
  photo.setAttribute("aria-label", `Učebnica: ${title}`);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = `Fotografia učebnice ${title}`;
    photo.append(image);
  }

  const state = document.createElement("span");
  state.className = "stav";
  state.textContent = condition;
  photo.append(state);

  const details = document.createElement("div");
  details.className = "ponuka__detaily";

  const heading = document.createElement("h3");
  heading.textContent = title;
  const amount = document.createElement("p");
  amount.textContent = `${price} €`;
  const category = document.createElement("p");
  category.textContent = `${subject} · ${grade} · ${schoolLevel}`;
  const summary = document.createElement("p");
  summary.textContent = description;
  const contact = document.createElement("a");
  contact.className = "ponuka__kontakt";
  contact.href = `mailto:${email}`;
  contact.textContent = "Kontaktovať predajcu";
  details.append(heading, amount, category, summary, contact);
  offer.append(photo, details);

  document.querySelector("#ponuky").prepend(offer);
  offers.unshift(offer);
  offerCount.textContent = offers.length.toLocaleString("sk-SK");
  addProfileListing(title, price, condition, imageUrl);
  searchInput.value = "";
  filterOffers();
  listingCreated.textContent = `Inzerát „${title}“ bol pridaný.`;
  listingCreated.hidden = false;
  listingForm.reset();
  clearPhotoPreview(false);
  activateListingStep("krok-kniha");
  isLoggedIn = true;
  showScreen("profil");
  history.replaceState(null, "", "#profil");
});

function clearPhotoPreview(revokeUrl = true) {
  if (revokeUrl && selectedPhotoUrl) {
    URL.revokeObjectURL(selectedPhotoUrl);
  }
  selectedPhotoUrl = null;
  photoInput.value = "";
  photoPreview.removeAttribute("src");
  photoPreview.hidden = true;
  photoPrompt.hidden = false;
  removePhotoButton.hidden = true;
  photoError.hidden = true;
}

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (!file) return;

  const supportedType = file.type === "image/png" || file.type === "image/jpeg";
  const maximumSize = 10 * 1024 * 1024;
  if (!supportedType || file.size > maximumSize) {
    clearPhotoPreview();
    photoError.textContent = !supportedType
      ? "Vyberte obrázok vo formáte PNG alebo JPG."
      : "Fotografia môže mať najviac 10 MB.";
    photoError.hidden = false;
    return;
  }

  clearPhotoPreview();
  selectedPhotoUrl = URL.createObjectURL(file);
  photoPreview.src = selectedPhotoUrl;
  photoPreview.hidden = false;
  photoPrompt.hidden = true;
  removePhotoButton.hidden = false;
  photoError.hidden = true;
});

removePhotoButton.addEventListener("click", () => {
  clearPhotoPreview();
  photoError.hidden = true;
});

avatarFile.addEventListener("change", () => {
  const file = avatarFile.files[0];
  if (!file) return;

  const oldImage = profileAvatar.querySelector("img");
  if (oldImage) URL.revokeObjectURL(oldImage.src);

  const image = document.createElement("img");
  image.src = URL.createObjectURL(file);
  image.alt = "Profilová fotografia";
  profileAvatar.querySelector(":scope > svg").hidden = true;
  oldImage?.remove();
  profileAvatar.prepend(image);
});

document.querySelector(".profil-avatar__kamera").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    avatarFile.click();
  }
});
