"use strict";

/* Твой ID от Formcarry */
var API_URL = "https://formcarry.com/s/Rub4NGEecDV";

/* -------------------------------------------------------------------------- */
/* Мобильная навигация                                                        */
/* -------------------------------------------------------------------------- */
var menuToggle = document.querySelector(".menu-toggle");
var navigation = document.querySelector("#main-navigation");
var dropdownToggle = document.querySelector(".nav-dropdown-toggle");
var dropdownItem = document.querySelector(".nav-item--dropdown");
var navigationLinks = document.querySelectorAll("#main-navigation a");

function closeNavigation() {
    if (menuToggle && navigation) {
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.classList.remove("is-active");
        navigation.classList.remove("is-open");
    }
    if (dropdownToggle && dropdownItem) {
        dropdownToggle.setAttribute("aria-expanded", "false");
        dropdownItem.classList.remove("is-open");
    }
}

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", function () {
        var isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.classList.toggle("is-active", !isOpen);
        navigation.classList.toggle("is-open", !isOpen);
    });
}

if (dropdownToggle && dropdownItem) {
    dropdownToggle.addEventListener("click", function () {
        var isOpen = dropdownToggle.getAttribute("aria-expanded") === "true";
        dropdownToggle.setAttribute("aria-expanded", String(!isOpen));
        dropdownItem.classList.toggle("is-open", !isOpen);
    });
}

Array.prototype.forEach.call(navigationLinks, function (link) {
    link.addEventListener("click", closeNavigation);
});

/* -------------------------------------------------------------------------- */
/* Бесконечный слайдер галереи                                                */
/* -------------------------------------------------------------------------- */
var sliderViewport = document.querySelector(".gallery-slider__viewport");
var sliderTrack = document.querySelector(".gallery-slider__track");
var previousButton = document.querySelector(".slider-arrow--prev");
var nextButton = document.querySelector(".slider-arrow--next");
var dotsContainer = document.querySelector(".slider-dots");
var counter = document.querySelector(".slider-counter");

var originalSlides = sliderTrack ? Array.prototype.slice.call(sliderTrack.children) : [];
var currentSlide = 0;
var visibleSlides = 1;

function getVisibleSlides() {
    if (window.innerWidth >= 768) return 3;
    return 1;
}

function formatNumber(number) {
    return number < 10 ? "0" + number : String(number);
}

function buildInfiniteSlider() {
    var startClones = [];
    var endClones = [];
    var index;
    var clone;

    if (!sliderTrack || originalSlides.length === 0) return;

    index = originalSlides.length - visibleSlides;
    while (index < originalSlides.length) {
        clone = originalSlides[index].cloneNode(true);
        clone.classList.add("is-clone");
        startClones.push(clone);
        index += 1;
    }

    index = 0;
    while (index < visibleSlides) {
        clone = originalSlides[index].cloneNode(true);
        clone.classList.add("is-clone");
        endClones.push(clone);
        index += 1;
    }

    sliderTrack.innerHTML = "";

    Array.prototype.forEach.call(startClones, function (slide) { sliderTrack.appendChild(slide); });
    Array.prototype.forEach.call(originalSlides, function (slide) { sliderTrack.appendChild(slide); });
    Array.prototype.forEach.call(endClones, function (slide) { sliderTrack.appendChild(slide); });

    moveTrackTo(visibleSlides + currentSlide, false);
}

function moveTrackTo(physicalIndex, animate) {
    if (!sliderTrack) return;
    sliderTrack.style.transition = animate ? "" : "none";
    
    var referenceSlide = sliderTrack.children[visibleSlides];
    if (!referenceSlide) return;

    var trackStyle = window.getComputedStyle(sliderTrack);
    var gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;
    var slideWidth = referenceSlide.getBoundingClientRect().width;

    sliderTrack.style.transform = "translateX(-" + (physicalIndex * (slideWidth + gap)) + "px)";

    if (!animate) {
        sliderTrack.offsetHeight; 
        sliderTrack.style.transition = "";
    }
}

function createSliderDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = "";
    for (var i = 0; i < originalSlides.length; i++) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "slider-dot";
        dot.setAttribute("data-slide", String(i));
        dotsContainer.appendChild(dot);
    }
}

function updateSliderInfo() {
    var dots = dotsContainer ? dotsContainer.querySelectorAll(".slider-dot") : [];
    Array.prototype.forEach.call(dots, function (dot, index) {
        dot.classList.toggle("is-active", index === currentSlide);
    });
    if (counter) {
        counter.textContent = formatNumber(currentSlide + 1) + " / " + formatNumber(originalSlides.length);
    }
}

function moveSlider(direction) {
    var lastSlide = originalSlides.length - 1;
    if (!sliderTrack || originalSlides.length === 0) return;

    sliderTrack.removeAttribute("data-reset-position");

    if (direction > 0) {
        if (currentSlide === lastSlide) {
            currentSlide = 0;
            sliderTrack.setAttribute("data-reset-position", "first");
            moveTrackTo(visibleSlides + originalSlides.length, true);
        } else {
            currentSlide += 1;
            moveTrackTo(visibleSlides + currentSlide, true);
        }
    } else if (currentSlide === 0) {
        currentSlide = lastSlide;
        sliderTrack.setAttribute("data-reset-position", "last");
        moveTrackTo(visibleSlides - 1, true);
    } else {
        currentSlide -= 1;
        moveTrackTo(visibleSlides + currentSlide, true);
    }
    updateSliderInfo();
}

if (sliderTrack && originalSlides.length > 0) {
    visibleSlides = Math.min(getVisibleSlides(), originalSlides.length - 1);
    buildInfiniteSlider();
    createSliderDots();
    updateSliderInfo();

    if (previousButton) previousButton.addEventListener("click", function () { moveSlider(-1); });
    if (nextButton) nextButton.addEventListener("click", function () { moveSlider(1); });

    if (dotsContainer) {
        dotsContainer.addEventListener("click", function (event) {
            if (event.target.classList.contains("slider-dot")) {
                var requestedSlide = parseInt(event.target.getAttribute("data-slide"), 10);
                if (!isNaN(requestedSlide)) {
                    currentSlide = requestedSlide;
                    sliderTrack.removeAttribute("data-reset-position");
                    moveTrackTo(visibleSlides + currentSlide, true);
                    updateSliderInfo();
                }
            }
        });
    }

    sliderTrack.addEventListener("transitionend", function (event) {
        if (event.target !== sliderTrack) return;
        if (sliderTrack.getAttribute("data-reset-position")) {
            sliderTrack.removeAttribute("data-reset-position");
            moveTrackTo(visibleSlides + currentSlide, false);
        }
    });

    window.addEventListener("resize", function () {
        var nextVisibleSlides = Math.min(getVisibleSlides(), originalSlides.length - 1);
        if (nextVisibleSlides !== visibleSlides) {
            visibleSlides = nextVisibleSlides;
            buildInfiniteSlider();
        } else {
            moveTrackTo(visibleSlides + currentSlide, false);
        }
    });
}

/* -------------------------------------------------------------------------- */
/* Валидация формы                                                            */
/* -------------------------------------------------------------------------- */
var contactForm = document.querySelector("#contact-form");
var formStatus = document.querySelector("#form-status");
var submitButton = contactForm ? contactForm.querySelector("button[type='submit']") : null;
var consentCheckbox = document.querySelector("#consent");
var fieldsToValidate = contactForm ? contactForm.querySelectorAll("[data-validate]") : [];
var isSubmitting = false;

function showFormMessage(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = "form-status " + (message ? (type === "success" ? "is-success" : "is-error") : "");
}

function isFieldValid(field) {
    var value = field.value.trim();
    var type = field.getAttribute("data-validate");
    if (type === "name") return /^[A-Za-zА-Яа-яЁё]+(?:[ -][A-Za-zА-Яа-яЁё]+)*$/.test(value);
    if (type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (type === "phone") {
        var digits = value.replace(/\D/g, "");
        return /^\+?[0-9()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
    }
    if (type === "message") return value.length >= 10;
    return false;
}

function updateFieldState(field) {
    var value = field.value.trim();
    if (!field.dataset.touched && value === "") {
        field.classList.remove("is-valid", "is-invalid");
        return false;
    }
    var isValid = isFieldValid(field);
    field.classList.toggle("is-valid", isValid);
    field.classList.toggle("is-invalid", !isValid);
    return isValid;
}

function filterFieldInput(field) {
    var oldValue = field.value;
    var cursorPosition = field.selectionStart;
    var filteredValue = oldValue;

    if (field.getAttribute("data-validate") === "name") {
        filteredValue = oldValue.replace(/[^A-Za-zА-Яа-яЁё -]/g, "").replace(/^(\s*[A-Za-zА-Яа-яЁё])/, function(l) { return l.toUpperCase(); });
    } else if (field.getAttribute("data-validate") === "phone") {
        filteredValue = oldValue.replace(/[^0-9()+-]/g, "");
    } else { return; }

    if (filteredValue !== oldValue) {
        field.value = filteredValue;
        field.setSelectionRange(cursorPosition, cursorPosition);
    }
}

function updateSubmitButton() {
    if (submitButton) {
        submitButton.disabled = !consentCheckbox || !consentCheckbox.checked || isSubmitting;
    }
}

if (contactForm && submitButton && consentCheckbox) {
    Array.prototype.forEach.call(fieldsToValidate, function (field) {
        field.addEventListener("input", function () {
            field.dataset.touched = "true";
            filterFieldInput(field);
            updateFieldState(field);
            showFormMessage("", "error");
        });
        field.addEventListener("blur", function () {
            field.dataset.touched = "true";
            updateFieldState(field);
        });
    });

    consentCheckbox.addEventListener("change", updateSubmitButton);
    updateSubmitButton();

    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var invalidFields = [];

        Array.prototype.forEach.call(fieldsToValidate, function (field) {
            field.dataset.touched = "true";
            if (!updateFieldState(field)) invalidFields.push(field);
        });

        if (invalidFields.length > 0) {
            showFormMessage("Проверьте выделенные поля.", "error");
            invalidFields[0].focus();
            return;
        }

        isSubmitting = true;
        updateSubmitButton();
        submitButton.textContent = "Отправляем...";
        showFormMessage("", "error");

        var payload = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            message: document.getElementById("message").value,
            consent: "yes"
        };

        fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload)
        })
        .then(function (res) {
            if (!res.ok) throw new Error("Ошибка отправки");
            return res.text();
        })
        .then(function () {
            showFormMessage("Спасибо! Сообщение отправлено.", "success");
            contactForm.reset();
            Array.prototype.forEach.call(fieldsToValidate, function (field) {
                field.classList.remove("is-valid", "is-invalid");
                field.dataset.touched = "";
            });
        })
        .catch(function (err) {
            showFormMessage(err.message || "Ошибка сети.", "error");
        })
        .then(function () {
            isSubmitting = false;
            submitButton.textContent = "Отправить сообщение";
            updateSubmitButton();
        });
    });
}
