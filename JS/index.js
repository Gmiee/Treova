"strict";

/* VARIABLES */
// for header scroll display
let lastScrollY = window.scrollY;
emailjs.init("uZ1KYvXxsIdftvRCa");

// EmailJS ids. The newsletter reuses your contact template so it works right away;
// to get a separate "new subscriber" email, create a second template in EmailJS
// and paste its id into NEWSLETTER_TEMPLATE_ID.
const EMAILJS_SERVICE_ID = "service_46rf23l";
const NEWSLETTER_TEMPLATE_ID = "template_xoum21h";

// Google Sheet web app URL (from Apps Script > Deploy > Web app). Paste it here.
const SHEET_URL = "https://script.google.com/macros/s/AKfycbxz8ikqosnMlg-eFQzJFSYDed0NEv5N-3wsg_h79SDwUeaaM_dFDDasdVq5J9wt9cQBkw/exec";

/**
 * Saves a row into the Google Sheet through the Apps Script web app.
 * @param {string} sheet - "Contacts" or "Newsletter" (tab name in the sheet).
 * @param {Object} data - Fields to save.
 */
function sendToSheet(sheet, data) {
  if (!SHEET_URL || SHEET_URL.startsWith("PASTE_")) {
    return Promise.reject(new Error("SHEET_URL is not set in index.js"));
  }
  // URL-encoded body + no-cors avoids the browser's CORS preflight, which Apps Script can't answer
  return fetch(SHEET_URL, {
    method: "POST",
    mode: "no-cors",
    body: new URLSearchParams({ sheet, ...data }),
  });
}

/**
 * Runs the sheet save and the email together. Counts as success if at least one worked,
 * so a lead is never lost just because one of the two services is down.
 */
function submitEverywhere(sheetPromise, emailPromise) {
  return Promise.allSettled([sheetPromise, emailPromise]).then(([sheetRes, emailRes]) => {
    if (sheetRes.status === "rejected") console.error("Google Sheet error:", sheetRes.reason);
    if (emailRes.status === "rejected") console.error("EmailJS error:", emailRes.reason);
    if (sheetRes.status === "rejected" && emailRes.status === "rejected") throw new Error("Both failed");
  });
}
//for mobile menu
const menuIcon = document.querySelector("#hamburger_menu");
const navListElement = document.querySelector("#list");
const navLinks = document.querySelectorAll(".list_item a");
const screenWidth = window.innerWidth;

// for request/book button click
const bookConsultBtn = document.querySelector(".hero_button");
const getProposalBtn = document.querySelector(".c_t_a-btn");
const requestQuoteBtn = document.querySelector(".list_btn");
const contactUs = document.querySelector("#contact-us");

// for scroll reveal handling
const clientRow = document.querySelector(".client_row");

// for swiper carousel guard
const swiperContainer = document.querySelector(".swiper");

// for work process accordion setup
const wpAccordionTop = document.querySelectorAll(".box-top");

// for contact form functionality
const formWrapper = document.querySelector(".form_wrapper");
const contactForm = document.querySelector("#contact");
const nameError = document.getElementById("nameError");
const phoneError = document.getElementById("phoneError");
const emailError = document.getElementById("emailError");
const msgError = document.getElementById("msgError");

// for footer and footer newsletter
const newsletterForm = document.getElementById("newsletter");
const userEmailWrapper = document.getElementById("newsletter_email_input_wrapper");
const newsletterFormWrapper = document.getElementById("newsletter_form_wrapper");
const newsletterError = document.getElementById("newsletter_error");

const footerYear = document.getElementById("year");

// for back to top
const backToTopButton = document.getElementById("backToTop");

/////////////////////

/* EVENT LISTENERS */

// Hide/Display Header on Scroll
window.addEventListener("scroll", () => {
  const header = document.getElementById("header");

  if (window.scrollY > lastScrollY) {
    header.classList.add("hidden_header");
  } else {
    header.classList.remove("hidden_header");
  }

  // Update the last scroll position
  lastScrollY = window.scrollY;
});

// Mobile Menu Toggle
if (menuIcon && navListElement) {
  menuIcon.addEventListener("click", function (e) {
    e.stopPropagation();
    this.classList.toggle("open");

    if (menuIcon.classList.contains("open")) {
      navListElement.classList.add("menu_open");
      setDocOverFlow(true);
    } else {
      navListElement.classList.remove("menu_open");
      setDocOverFlow(false);
    }
  });

  // check for change in screen width, then close menu if open
  window.addEventListener("resize", function () {
    if (menuIcon.classList.contains("open")) {
      navListElement.classList.remove("menu_open");
      menuIcon.classList.remove("open");
      setDocOverFlow(false);
    }
  });

  // check for clicks outside the navigation area to close menu
  document.addEventListener("click", function (e) {
    if (screenWidth >= 500 && screenWidth <= 1055) {
      if (menuIcon.classList.contains("open")) {
        if (!navListElement.contains(e.target) && e.target !== menuIcon) {
          navListElement.classList.remove("menu_open");
          menuIcon.classList.remove("open");
          setDocOverFlow(false);
        }
      }
    }
  });
}

// when mobile menu link is clicked, close menu
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (menuIcon && menuIcon.classList.contains("open")) {
      navListElement.classList.remove("menu_open");
      menuIcon.classList.remove("open");
      setDocOverFlow(false);
    }
  });
});

// Request/Book Button Click
if (contactUs) {
  if (requestQuoteBtn) {
    requestQuoteBtn.addEventListener("click", function () {
      if (menuIcon && menuIcon.classList.contains("open")) {
        navListElement.classList.remove("menu_open");
        menuIcon.classList.remove("open");
        setDocOverFlow(false);
      }

      showContactUs();
    });
  }

  if (bookConsultBtn) {
    bookConsultBtn.addEventListener("click", function () {
      showContactUs();
    });
  }

  if (getProposalBtn) {
    getProposalBtn.addEventListener("click", function () {
      showContactUs();
    });
  }
}


// Contact Us Form Functionality
if (contactForm) {
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    const isNameValid = showError(name, nameError, "Name cannot be blank");
    const isPhoneValid = showError(phone, phoneError, "Enter a valid phone number", validatePhone);
    const isEmailValid = showError(email, emailError, "Valid email is required", validateEmail);
    const isMessageValid = showError(message, msgError, "Message is required");

    if (!(isNameValid && isPhoneValid && isEmailValid && isMessageValid)) return;

    showLoading(formWrapper, "#6c8bff");

    submitEverywhere(
      sendToSheet("Contacts", {
        name: name,
        phone: phone,
        email: email,
        message: message,
        type: document.querySelector('input[name="options"]:checked')?.value || "",
      }),
      emailjs.send("service_46rf23l", "template_xoum21h", {
        name: name,
        phone: phone,
        email: email,
        message: message,
      })
    )
      .then(() => {
        const capitalizedNames = name
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(" ");

        formWrapper.innerHTML = `
          <p class="confirmation_message">
            Hi <span style="color:#fff;border:2px solid #6c8bff;border-radius:10px;padding:5px 1rem;">
              ${capitalizedNames}
            </span>
            <br><br>
            Your message has been sent successfully!
          </p>`;
      })
      .catch((err) => {
        console.error("Email send error:", err);
        formWrapper.innerHTML = `
          <p class="error_message">
            Failed to send your message. Please try again later.
          </p>`;
      });
  });
}

//   // after 2secs, displays confirmation message
//   const capitalizedNames = name
//     .split(" ")
//     .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
//     .join(" ");

//   setTimeout(() => {
//     formWrapper.innerHTML = `<p class="confirmation_message">Hi <span style="color: #000; border: 5px solid #b9ff66; padding: 5px 1rem">${capitalizedNames}</span> <br><br> Your message has been sent successfully!</p>`;
//   }, 2000);
// });

// Footer Newsletter Functionality
if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("newsletter_email").value.trim();

    let isValid = true;

    const onErrorCallback = function () {
      userEmailWrapper.style.marginTop = "1.2rem"; // ensures the email input is in the same line with the submit button
    };

    // Validates if email is in correct format or not empty; returns true/false
    const isEmailValid = showError(email, newsletterError, "Valid email is required", validateEmail, onErrorCallback);

    isValid = isEmailValid;

    if (!isValid) return;

    newsletterForm.innerHTML = "";

    showLoading(newsletterForm, "#fff");

    // sends you an email through EmailJS (same service as the contact form)
    submitEverywhere(
      sendToSheet("Newsletter", { email: email }),
      emailjs.send(EMAILJS_SERVICE_ID, NEWSLETTER_TEMPLATE_ID, {
        name: "Newsletter Subscriber",
        email: email,
        message: `New newsletter subscription from: ${email}`,
      })
    )
      .then(() => {
        newsletterForm.innerHTML = `<p class="confirmation_message" style="color: #fff; text-align: center;">You have successfully subscribed!</p>`;
      })
      .catch((err) => {
        console.error("Newsletter send error:", err);
        newsletterForm.innerHTML = `<p class="error_message" style="text-align: center;">Something went wrong. Please try again later.</p>`;
      });
  });
}


/* BACK TO TOP */
if (backToTopButton) {
  window.onscroll = function () {
    if (document.body.scrollTop > 2000 || document.documentElement.scrollTop > 2000) {
      backToTopButton.style.display = "block";
    } else {
      backToTopButton.style.display = "none";
    }
  };

  backToTopButton.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

/* SCROLL HANDLING */

// for client scroll
if (clientRow) {
  window.addEventListener("scroll", function () {
    const scrollPosition = this.scrollY;

    const speed = 0.15;

    const translateValue = scrollPosition * speed;

    if (this.innerWidth <= 500) {
      clientRow.style.transform = "translate(0)";
    } else {
      clientRow.style.transform = `translateX(-${translateValue}px)`;
    }
  });
}


/////////////////////

/* WORK PROCESS ACCORDION */
wpAccordionTop.forEach((accordion) => {
  accordion.addEventListener("click", function () {
    const parentBox = accordion.parentElement;

    const isActive = parentBox.classList.contains("active");

    document.querySelectorAll(".work_process_bottom_box.active").forEach((activeBox) => {
      activeBox.classList.remove("active");
      activeBox.querySelector(".box-top").classList.remove("active");
      activeBox.querySelector(".box-bottom").classList.remove("active");
    });

    if (!isActive) {
      parentBox.classList.toggle("active");
      accordion.nextElementSibling.classList.toggle("active");
      accordion.classList.toggle("active");
    }
  });
});

/////////////////////

/* SWIPER CAROUSEL */
let swiper;
if (swiperContainer) {
  swiper = new Swiper(".swiper", {
    slidesPerView: "auto",
    spaceBetween: 50,
    centeredSlides: true,
    initialSlide: 1,
    spaceBetween: 50,

    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },

    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
  });

  swiper.on("transitionEnd", function () {
    onAuthorVisibility();
  });
}

/////////////////////

/* FOOTER YEAR */
if (footerYear) {
  footerYear.innerText = new Date().getFullYear();
}

/////////////////////

/* FUNCTIONS */

/**
 * Sets the overflow property of the document based on the provided boolean value.
 *
 * @param {boolean} isOpen - If true, disables scrolling by setting overflow to hidden. If false, restores scrolling by resetting overflow properties.
 */
function setDocOverFlow(isOpen) {
  if (isOpen) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }
}

/**
 * Scrolls to contact us section of the page when called
 */
function showContactUs() {
  contactUs.scrollIntoView({ behavior: "smooth" });
}

/**
 * Controls the visibility of author details in the Swiper slides.
 */
function onAuthorVisibility() {
  const allSlides = document.querySelectorAll(".swiper-slide");

  allSlides.forEach((slide, index) => {
    const author = slide.querySelector(".author");

    if (author) {
      const activeIndex = swiper.activeIndex;

      if (index === activeIndex) {
        author.classList.remove("hidden");
      } else {
        author.classList.add("hidden");
      }
    }
  });
}
onAuthorVisibility(); //initialize when document loads

/**
 * showLoading displays a simple spinner loader when data is being fetched or submitted.
 * It clears the existing content of the container and replaces it with a loading spinner.
 * @param {HTMLElement} container - The container element where the loading spinner should be displayed.
 * @param {string} color - The color of the loading spinner, provided as a CSS-compatible color value.
 */
function showLoading(container, color) {
  const loading = document.createElement("div");
  loading.id = "loading";
  loading.innerHTML = `<div class="spinner" style="border-left-color:${color}; border-left-width: 4px; border-left-style: solid;"></div>`;

  container.innerHTML = "";
  container.appendChild(loading);
}

/**
 * validateEmail checks if the provided email address is in a valid format.
 *
 * @param {string} email - The email address to be validated.
 * @returns {boolean} - Returns true if the email address is valid, otherwise false.
 */
function validateEmail(email) {
  const emailPattern = /^[^@]+@[^@]+\.[a-zA-Z]{2,}$/;
  return emailPattern.test(email);
}

/**
 * validatePhone accepts common phone-number formatting while requiring 7-15 digits.
 *
 * @param {string} phone - The phone number to be validated.
 * @returns {boolean} - Returns true if the phone number is valid.
 */
function validatePhone(phone) {
  const phonePattern = /^\+?[0-9\s().-]+$/;
  const digitCount = phone.replace(/\D/g, "").length;
  return phonePattern.test(phone) && digitCount >= 10 && digitCount <= 10;
}

/**
 * showError validates a value and displays an error message if validation fails.
 *
 * @param {string} value - The input value to validate.
 * @param {HTMLElement} errorEl - The HTML element where the error message should be displayed.
 * @param {string} errorMessage - The message to display if validation fails.
 * @param {function} [validateEmailFn=null] - Optional function to validate the email (or other) value. If provided, it should return true if the value is valid, otherwise false.
 * @param {function} [onErrorCallback=null] - Optional callback function that gets executed when an error occurs.
 *
 * @returns {boolean} - Returns true if the value is valid, otherwise false.
 */
function showError(value, errorEl, errorMessage, validateEmailFn = null, onErrorCallback = null) {
  errorEl.innerText = "";

  if (validateEmailFn) {
    if (!validateEmailFn(value)) {
      errorEl.innerText = errorMessage;
      if (onErrorCallback) onErrorCallback();
      return false;
    }
  } else {
    if (value === "") {
      errorEl.innerText = errorMessage;
      return false;
    }
  }

  return true;
}
