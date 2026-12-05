/**
 * Madhav Tour & Travels - Public Client JavaScript
 * Live fare calculations, instant inquiry submission, vehicle modals, carousel, and mobile drawer.
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavbarScroll();
  initMobileMenu();
  initHeroBookingTabs();
  initLocationSearch();
  initQuickRouteChips();
  initFarePreview();
  initFleetFiltering();
  initCarDetailsModal();
  initQuickInquiryModal();
  initFareCalculatorSlider();
  initReviewsCarousel();
  initAnimatedCounters();
  initInquiryForm();
});

function initNavbarScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const handleScroll = () => {
    if (window.scrollY > 20) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();
}

function initMobileMenu() {
  const toggleBtn = document.querySelector(".menu-toggle-btn");
  const drawer = document.querySelector(".mobile-drawer");
  const overlay = document.querySelector(".drawer-overlay");
  const navLinks = document.querySelectorAll(".mobile-nav-link");
  const closeBtn = document.querySelector(".drawer-close-btn");

  if (!toggleBtn || !drawer || !overlay) return;

  const openMenu = () => {
    drawer.classList.add("open");
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  };

  toggleBtn.addEventListener("click", () => {
    if (drawer.classList.contains("open")) closeMenu();
    else openMenu();
  });

  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  overlay.addEventListener("click", closeMenu);
  navLinks.forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("open")) closeMenu();
  });
}

let currentTripType = "one-way";

function initHeroBookingTabs() {
  const tabs = document.querySelectorAll(".booking-tab");
  const dropGroup = document.getElementById("dropoff-group");
  const dropInput = document.getElementById("hero-dropoff");
  const returnDateGroup = document.getElementById("return-date-group");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      currentTripType = tab.dataset.tripType || "one-way";

      if (currentTripType === "airport") {
        if (dropInput) {
          dropInput.placeholder = "Airport Terminal (e.g., IGI T3 / T1 / T2)";
          dropInput.required = true;
        }
        if (dropGroup) dropGroup.style.display = "block";
        if (returnDateGroup) returnDateGroup.style.display = "none";
      } else if (currentTripType === "local") {
        if (dropGroup) dropGroup.style.display = "none";
        if (dropInput) dropInput.required = false;
        if (returnDateGroup) returnDateGroup.style.display = "none";
      } else if (currentTripType === "round-trip") {
        if (dropGroup) dropGroup.style.display = "block";
        if (dropInput) {
          dropInput.placeholder = "Destination City (e.g., Jaipur, Agra)";
          dropInput.required = true;
        }
        if (returnDateGroup) returnDateGroup.style.display = "block";
      } else {
        if (dropGroup) dropGroup.style.display = "block";
        if (dropInput) {
          dropInput.placeholder = "Destination City (e.g., Agra, Jaipur)";
          dropInput.required = true;
        }
        if (returnDateGroup) returnDateGroup.style.display = "none";
      }

      updateLiveHeroFare();
    });
  });

  // Feature Card Tab Triggers
  document.querySelectorAll(".trigger-local-tab").forEach(el => {
    el.addEventListener("click", () => {
      const tab = document.querySelector('.booking-tab[data-trip-type="local"]');
      if (tab) tab.click();
    });
  });
  document.querySelectorAll(".trigger-outstation-tab").forEach(el => {
    el.addEventListener("click", () => {
      const tab = document.querySelector('.booking-tab[data-trip-type="one-way"]');
      if (tab) tab.click();
    });
  });
  document.querySelectorAll(".trigger-airport-tab").forEach(el => {
    el.addEventListener("click", () => {
      const tab = document.querySelector('.booking-tab[data-trip-type="airport"]');
      if (tab) tab.click();
    });
  });
}

// Global cached selection coordinates
let selectedPickupLocation = null;
let selectedDropoffLocation = null;

/**
 * Google Maps-Inspired Location Autocomplete & Swap Engine
 * Supports all 28 Indian States, UTs, Airports, Pilgrimages & Global Geocoding Fallback
 */
function initLocationSearch() {
  const pickupInput = document.getElementById("hero-pickup");
  const pickupList = document.getElementById("pickup-autocomplete-list");
  const pickupClear = document.getElementById("btn-clear-pickup");

  const dropInput = document.getElementById("hero-dropoff");
  const dropList = document.getElementById("dropoff-autocomplete-list");
  const dropClear = document.getElementById("btn-clear-dropoff");

  const swapBtn = document.getElementById("btn-swap-locations");

  if (pickupInput && pickupList) {
    setupLocationAutocomplete(pickupInput, pickupList, pickupClear, (loc) => {
      selectedPickupLocation = loc;
      const form = document.getElementById("hero-booking-form");
      if (form) form.dataset.selectedRouteKey = "";
      updateLiveHeroFare();
    });
  }

  if (dropInput && dropList) {
    setupLocationAutocomplete(dropInput, dropList, dropClear, (loc) => {
      selectedDropoffLocation = loc;
      const form = document.getElementById("hero-booking-form");
      if (form) form.dataset.selectedRouteKey = "";
      updateLiveHeroFare();
    });
  }

  // Interactive Swap Button with 180° rotation & instant recalculation
  if (swapBtn && pickupInput && dropInput) {
    swapBtn.addEventListener("click", () => {
      swapBtn.classList.add("spinning");
      setTimeout(() => swapBtn.classList.remove("spinning"), 400);

      const tempVal = pickupInput.value;
      pickupInput.value = dropInput.value;
      dropInput.value = tempVal;

      const tempLoc = selectedPickupLocation;
      selectedPickupLocation = selectedDropoffLocation;
      selectedDropoffLocation = tempLoc;

      if (pickupClear) pickupClear.style.display = pickupInput.value ? "flex" : "none";
      if (dropClear) dropClear.style.display = dropInput.value ? "flex" : "none";

      const form = document.getElementById("hero-booking-form");
      if (form) form.dataset.selectedRouteKey = "";

      updateLiveHeroFare();
    });
  }
}

function setupLocationAutocomplete(inputEl, listEl, clearBtn, onSelect) {
  let activeIndex = -1;
  let currentResults = [];

  const updateClearVisibility = () => {
    if (clearBtn) {
      clearBtn.style.display = inputEl.value.trim().length > 0 ? "flex" : "none";
    }
  };

  if (clearBtn) {
    clearBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      inputEl.value = "";
      updateClearVisibility();
      inputEl.focus();
      renderDropdown("");
    });
  }

  const renderDropdown = (query) => {
    if (typeof window.searchIndianLocations !== "function") return;

    window.searchIndianLocations(query, (results) => {
      currentResults = results || [];
      activeIndex = -1;

      if (!results || results.length === 0) {
        listEl.innerHTML = `
          <div class="autocomplete-empty-state">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            <div>
              <div style="font-weight: 700; color: #475569;">No exact match found</div>
              <div style="font-size: 0.8rem; color: #94A3B8;">Type any city, town, airport, or state across India</div>
            </div>
          </div>
        `;
        listEl.style.display = "block";
        return;
      }

      const qLower = (query || "").trim().toLowerCase();

      listEl.innerHTML = results.map((item, idx) => {
        let iconSvg = '<svg class="loc-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>';
        if (item.type === "airport") {
          iconSvg = '<svg class="loc-item-icon loc-icon-airport" viewBox="0 0 24 24" fill="none" stroke="#0284C7" stroke-width="2"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>';
        } else if (item.type === "pilgrimage") {
          iconSvg = '<svg class="loc-item-icon loc-icon-temple" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>';
        }

        let displayName = item.name;
        if (qLower && displayName.toLowerCase().includes(qLower)) {
          const sIdx = displayName.toLowerCase().indexOf(qLower);
          const eIdx = sIdx + qLower.length;
          displayName = displayName.substring(0, sIdx) + '<span class="loc-match-highlight">' + displayName.substring(sIdx, eIdx) + '</span>' + displayName.substring(eIdx);
        }

        return `
          <div class="autocomplete-item" data-index="${idx}">
            <div class="loc-item-left">
              ${iconSvg}
              <div class="loc-item-texts">
                <div class="loc-item-name">${displayName}</div>
                <div class="loc-item-state">${item.state}</div>
              </div>
            </div>
            ${item.tag ? `<span class="loc-item-badge">${item.tag}</span>` : ""}
          </div>
        `;
      }).join("");

      listEl.style.display = "block";
    });
  };

  inputEl.addEventListener("focus", () => {
    updateClearVisibility();
    renderDropdown(inputEl.value);
  });

  inputEl.addEventListener("input", () => {
    updateClearVisibility();
    renderDropdown(inputEl.value);
  });

  inputEl.addEventListener("keydown", (e) => {
    const items = listEl.querySelectorAll(".autocomplete-item");
    if (!items.length || listEl.style.display === "none") return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateActiveItem(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      updateActiveItem(items);
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && activeIndex < currentResults.length) {
        e.preventDefault();
        selectItem(currentResults[activeIndex]);
      }
    } else if (e.key === "Escape") {
      listEl.style.display = "none";
    }
  });

  function updateActiveItem(items) {
    items.forEach((it, idx) => {
      if (idx === activeIndex) {
        it.classList.add("active");
        it.scrollIntoView({ block: "nearest" });
      } else {
        it.classList.remove("active");
      }
    });
  }

  function selectItem(loc) {
    inputEl.value = loc.name;
    updateClearVisibility();
    listEl.style.display = "none";
    if (onSelect) onSelect(loc);
  }

  listEl.addEventListener("mousedown", (e) => {
    const itemEl = e.target.closest(".autocomplete-item");
    if (itemEl) {
      const idx = parseInt(itemEl.dataset.index, 10);
      if (!isNaN(idx) && currentResults[idx]) {
        selectItem(currentResults[idx]);
      }
    }
  });

  document.addEventListener("click", (e) => {
    if (!inputEl.contains(e.target) && !listEl.contains(e.target) && (!clearBtn || !clearBtn.contains(e.target))) {
      listEl.style.display = "none";
    }
  });

  updateClearVisibility();
}

function initQuickRouteChips() {
  const chips = document.querySelectorAll(".route-chip");
  const pickupInput = document.getElementById("hero-pickup");
  const dropInput = document.getElementById("hero-dropoff");
  const pickupClear = document.getElementById("btn-clear-pickup");
  const dropClear = document.getElementById("btn-clear-dropoff");

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      const from = chip.dataset.from;
      const to = chip.dataset.to;
      const routeKey = chip.dataset.routeKey;

      if (pickupInput && from) {
        pickupInput.value = from;
        if (pickupClear) pickupClear.style.display = "flex";
        if (typeof window.findLocationByName === "function") {
          selectedPickupLocation = window.findLocationByName(from);
        }
      }
      if (dropInput && to) {
        dropInput.value = to;
        if (dropClear) dropClear.style.display = "flex";
        if (typeof window.findLocationByName === "function") {
          selectedDropoffLocation = window.findLocationByName(to);
        }
      }

      const form = document.getElementById("hero-booking-form");
      if (form && routeKey) {
        form.dataset.selectedRouteKey = routeKey;
      }

      updateLiveHeroFare();
    });
  });
}

function initFarePreview() {
  const form = document.getElementById("hero-booking-form");
  if (!form) return;

  const carSelect = document.getElementById("hero-car-select");
  const pickupInput = document.getElementById("hero-pickup");
  const dropInput = document.getElementById("hero-dropoff");

  if (carSelect) carSelect.addEventListener("change", updateLiveHeroFare);
  if (pickupInput) pickupInput.addEventListener("input", debounce(updateLiveHeroFare, 350));
  if (dropInput) dropInput.addEventListener("input", debounce(updateLiveHeroFare, 350));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submitHeroBookingInquiry(e);
  });
}

async function submitHeroBookingInquiry(e) {
  if (e) e.preventDefault();
  const form = document.getElementById("hero-booking-form");
  if (!form) return;

  const nameInput = document.getElementById("hero-name");
  const phoneInput = document.getElementById("hero-phone");
  const pickupInput = document.getElementById("hero-pickup");
  const dropInput = document.getElementById("hero-dropoff");
  const dateInput = document.getElementById("hero-date");
  const timeInput = document.getElementById("hero-time");
  const returnDateInput = document.getElementById("hero-return-date");
  const carSelect = document.getElementById("hero-car-select");
  const alertBox = document.getElementById("hero-booking-alert");
  const submitBtn = document.getElementById("btn-hero-submit");
  const fareDisplay = document.getElementById("hero-fare-amount");

  const name = nameInput ? nameInput.value.trim() : "";
  const phone = phoneInput ? phoneInput.value.trim() : "";
  const pickup = pickupInput ? pickupInput.value.trim() : "Surat";
  const drop = dropInput ? dropInput.value.trim() : "Ahmedabad";
  const travelDate = dateInput ? dateInput.value : "";
  const travelTime = timeInput ? timeInput.value : "08:00";
  const isRoundTrip = currentTripType === "round" || currentTripType === "round-trip";
  const returnDate = returnDateInput && isRoundTrip ? returnDateInput.value : "";
  const carType = carSelect ? carSelect.options[carSelect.selectedIndex].text.split("•")[0].trim() : "Any Available";

  let estimatedFare = 0;
  if (fareDisplay) {
    const cleaned = fareDisplay.textContent.replace(/[^\d]/g, "");
    estimatedFare = parseInt(cleaned, 10) || 0;
  }

  // Validate Name
  if (!name) {
    if (nameInput) {
      nameInput.focus();
      nameInput.style.borderColor = "#DC2626";
    }
    if (alertBox) {
      alertBox.style.display = "block";
      alertBox.style.background = "rgba(239, 68, 68, 0.12)";
      alertBox.style.color = "#DC2626";
      alertBox.style.border = "1.5px solid rgba(239, 68, 68, 0.3)";
      alertBox.textContent = "Please enter your Full Name.";
    }
    return;
  }

  // Validate Phone
  const cleanPhone = phone.replace(/\D/g, "");
  if (cleanPhone.length < 10) {
    if (phoneInput) {
      phoneInput.focus();
      phoneInput.style.borderColor = "#DC2626";
    }
    if (alertBox) {
      alertBox.style.display = "block";
      alertBox.style.background = "rgba(239, 68, 68, 0.12)";
      alertBox.style.color = "#DC2626";
      alertBox.style.border = "1.5px solid rgba(239, 68, 68, 0.3)";
      alertBox.textContent = "Please enter a valid 10-digit mobile number.";
    }
    return;
  }

  if (nameInput) nameInput.style.borderColor = "";
  if (phoneInput) phoneInput.style.borderColor = "";

  let tripTypeLabel = "One-Way";
  if (isRoundTrip) tripTypeLabel = "Round-Trip" + (returnDate ? ` (Return: ${returnDate})` : "");
  if (currentTripType === "airport") tripTypeLabel = "Airport Transfer";
  if (currentTripType === "local") tripTypeLabel = "Local City (8h/80km)";

  const origBtnContent = submitBtn ? submitBtn.innerHTML : "";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Saving Booking Inquiry...</span>`;
  }

  try {
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone: cleanPhone,
        pickup,
        drop: currentTripType === "local" ? "Local City Rental" : drop,
        travelDate,
        travelTime,
        carType,
        tripType: tripTypeLabel,
        estimatedFare,
        message: `Pickup Time: ${travelTime || "08:00 AM"}, Estimated Fare: ₹${estimatedFare.toLocaleString('en-IN')}`
      })
    });

    const data = await res.json();

    if (data.success) {
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.style.background = "rgba(16, 185, 129, 0.12)";
        alertBox.style.color = "#047857";
        alertBox.style.border = "1.5px solid rgba(16, 185, 129, 0.35)";
        alertBox.innerHTML = `
          <div style="font-size: 1.05rem; font-weight: 800; margin-bottom: 4px; display: flex; align-items: center; gap: 8px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Inquiry Saved in System! Reference: <code style="background:#FFFFFF; padding:2px 8px; border-radius:4px; font-size:1rem; color:#047857;">${data.reference}</code>
          </div>
          <div style="font-size: 0.9rem; color: #065F46; line-height: 1.5;">
            Thank you <strong>${name}</strong>! Your inquiry for <strong>${carType}</strong> (${pickup} &rarr; ${drop || "Local"}) has been received. Our Surat dispatch team will call you within 5 minutes.
          </div>
          <div style="margin-top: 10px; display: flex; gap: 10px; flex-wrap: wrap;">
            <a href="${data.whatsappUrl}" target="_blank" style="display: inline-flex; align-items: center; gap: 6px; background: #25D366; color: #FFFFFF; padding: 8px 16px; border-radius: 8px; font-size: 0.88rem; text-decoration: none; font-weight: 700; box-shadow: 0 2px 6px rgba(0,0,0,0.15);">
              Confirm on WhatsApp &rarr;
            </a>
          </div>
        `;
      }

      const directWa = document.getElementById("hero-direct-wa-btn");
      if (directWa && data.whatsappUrl) {
        directWa.href = data.whatsappUrl;
      }

      // Open breakdown modal with reference banner
      const lastEst = form.dataset.lastEstimate ? JSON.parse(form.dataset.lastEstimate) : null;
      if (lastEst) {
        lastEst.inquiryReference = data.reference;
        lastEst.whatsappUrl = data.whatsappUrl;
        openFareResultModal(lastEst);
      }

      // Clear all form fields cleanly after successful inquiry submission
      resetHeroBookingForm(form);
    } else {
      if (alertBox) {
        alertBox.style.display = "block";
        alertBox.style.background = "rgba(239, 68, 68, 0.12)";
        alertBox.style.color = "#DC2626";
        alertBox.style.border = "1.5px solid rgba(239, 68, 68, 0.3)";
        alertBox.textContent = data.message || "Failed to submit inquiry. Please call directly.";
      }
    }
  } catch (err) {
    console.error("Inquiry submission error:", err);
    if (alertBox) {
      alertBox.style.display = "block";
      alertBox.style.background = "rgba(239, 68, 68, 0.12)";
      alertBox.style.color = "#DC2626";
      alertBox.style.border = "1.5px solid rgba(239, 68, 68, 0.3)";
      alertBox.textContent = "Network error. Please call our 24/7 hotline directly.";
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origBtnContent;
    }
  }
}

// Clear value for each element ID in the list
function clearInputValuesById(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
}

// Reset Hero booking inputs and fare preview state after inquiry completion
function resetHeroBookingForm(form) {
  if (!form) return;
  form.reset();

  clearInputValuesById(["hero-name", "hero-phone", "hero-pickup", "hero-dropoff", "hero-return-date"]);

  ["btn-clear-pickup", "btn-clear-dropoff"].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.style.display = "none";
  });

  selectedPickupLocation = null;
  selectedDropoffLocation = null;
  delete form.dataset.selectedRouteKey;
  delete form.dataset.lastEstimate;

  currentTripType = "one-way";
  document.querySelectorAll(".booking-tab").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.tripType === "one-way");
  });
  const dropGroup = document.getElementById("dropoff-group");
  const dropInput = document.getElementById("hero-dropoff");
  const returnDateGroup = document.getElementById("return-date-group");
  if (dropGroup) dropGroup.style.display = "block";
  if (dropInput) dropInput.required = true;
  if (returnDateGroup) returnDateGroup.style.display = "none";

  const fromSummary = document.getElementById("fare-summary-from");
  const toSummary = document.getElementById("fare-summary-to");
  const kmSummary = document.getElementById("fare-summary-km");
  const timeSummary = document.getElementById("fare-summary-time");
  const fareDisplay = document.getElementById("hero-fare-amount");
  if (fromSummary) fromSummary.textContent = "Pickup City";
  if (toSummary) toSummary.textContent = "Destination";
  if (kmSummary) kmSummary.textContent = "Enter route";
  if (timeSummary) timeSummary.textContent = "--";
  if (fareDisplay) fareDisplay.textContent = "--";
}

function updateLiveHeroFare() {
  const form = document.getElementById("hero-booking-form");
  const carSelect = document.getElementById("hero-car-select");
  const pickupInput = document.getElementById("hero-pickup");
  const dropInput = document.getElementById("hero-dropoff");
  const fareDisplay = document.getElementById("hero-fare-amount");

  const fromSummary = document.getElementById("fare-summary-from");
  const toSummary = document.getElementById("fare-summary-to");
  const kmSummary = document.getElementById("fare-summary-km");
  const timeSummary = document.getElementById("fare-summary-time");
  const directWaBtn = document.getElementById("hero-direct-wa-btn");

  if (!carSelect || !fareDisplay) return;

  const carId = carSelect.value;
  const routeKey = form ? form.dataset.selectedRouteKey || "" : "";
  const pickup = pickupInput ? pickupInput.value.trim() : "Ahmedabad";
  const drop = dropInput ? dropInput.value.trim() : "Surat";

  // Calculate highway km client-side using verified route matrix or road bypass engine
  let customDistance = 0;
  if (typeof window.getRouteKey === "function" && typeof window.KNOWN_HIGHWAY_ROUTES === "object") {
    const key = routeKey || window.getRouteKey(pickup, drop);
    if (key && window.KNOWN_HIGHWAY_ROUTES[key]) {
      customDistance = window.KNOWN_HIGHWAY_ROUTES[key].distanceKm;
    }
  }
  if (!customDistance && typeof window.calculateHighwayKm === "function") {
    let loc1 = selectedPickupLocation || (window.findLocationByName ? window.findLocationByName(pickup) : null);
    let loc2 = selectedDropoffLocation || (window.findLocationByName ? window.findLocationByName(drop) : null);
    if (loc1 && loc2) {
      customDistance = window.calculateHighwayKm(loc1, loc2);
    }
  }

  // Update Boarding Pass Route Display
  if (fromSummary) fromSummary.textContent = pickup || "Ahmedabad";
  if (toSummary) {
    if (currentTripType === "local") {
      toSummary.textContent = "Local City Use (8h / 80km)";
    } else {
      toSummary.textContent = drop || "Destination";
    }
  }

  fetch("/api/estimate-fare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pickup,
      drop,
      tripType: currentTripType,
      carId,
      routeKey,
      customDistance
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        fareDisplay.textContent = data.formattedTotal;

        if (kmSummary) {
          if (currentTripType === "local") {
            kmSummary.textContent = "80 km local allowance";
          } else if (currentTripType === "airport") {
            kmSummary.textContent = "Airport terminal transfer";
          } else {
            kmSummary.textContent = `~${data.distanceKm} km highway`;
          }
        }

        if (timeSummary) {
          if (currentTripType === "local") {
            timeSummary.textContent = "8 hrs duration";
          } else {
            timeSummary.textContent = data.durationText || `~${Math.max(1, Math.round(data.distanceKm / 55))}h drive`;
          }
        }

        if (form) form.dataset.lastEstimate = JSON.stringify(data);

        if (directWaBtn && data.whatsappUrl) {
          directWaBtn.href = data.whatsappUrl;
        }
      }
    })
    .catch(err => console.warn("Fare update error:", err));
}

function executeCheckRatesAction() {
  const form = document.getElementById("hero-booking-form");
  if (!form) return;
  const str = form.dataset.lastEstimate;
  if (str) {
    try {
      openFareResultModal(JSON.parse(str));
      return;
    } catch (e) {}
  }
  updateLiveHeroFare();
  setTimeout(() => {
    if (form.dataset.lastEstimate) openFareResultModal(JSON.parse(form.dataset.lastEstimate));
  }, 400);
}

function initFleetFiltering() {
  const categoryBtns = document.querySelectorAll(".fleet-category-btn");
  const carCards = document.querySelectorAll(".fleet-card");

  categoryBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      categoryBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.category || "all";

      carCards.forEach(card => {
        if (cat === "all" || card.dataset.category === cat) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

function initCarDetailsModal() {
  const modal = document.getElementById("car-details-modal");
  const detailBtns = document.querySelectorAll(".view-car-details-btn");
  const closeBtn = modal ? modal.querySelector(".modal-close-btn") : null;
  if (!modal) return;

  detailBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const carId = btn.dataset.carId;
      fetch(`/api/fleet/${carId}`)
        .then(r => r.json())
        .then(res => {
          if (res.success && res.data) {
            populateCarModal(res.data);
            openModal(modal);
          }
        })
        .catch(err => console.error(err));
    });
  });

  if (closeBtn) closeBtn.onclick = () => closeModal(modal);
  modal.onclick = (e) => { if (e.target === modal) closeModal(modal); };
}

function populateCarModal(car) {
  const titleEl = document.getElementById("modal-car-title");
  const categoryEl = document.getElementById("modal-car-category");
  const imgEl = document.getElementById("modal-car-img");
  const rateKmEl = document.getElementById("modal-car-rate-km");
  const featuresList = document.getElementById("modal-car-features");
  const idealForEl = document.getElementById("modal-car-ideal");
  const reserveBtn = document.getElementById("modal-car-reserve-btn");

  if (titleEl) titleEl.textContent = car.name;
  if (categoryEl) categoryEl.textContent = car.categoryLabel;
  if (imgEl) imgEl.src = car.image || `/images/cars/${car.imageType ? car.imageType.replace(/^(sedan-|muv-|suv-|tempo-)/, '') : 'dzire'}.jpg`;
  if (rateKmEl) rateKmEl.textContent = `₹${car.perKm}/km`;
  if (idealForEl) idealForEl.textContent = car.idealFor || "City & Outstation trips";

  if (featuresList && car.features) {
    featuresList.innerHTML = car.features
      .map(feat => `
        <li class="car-modal-feature">
          <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
          <span>${feat}</span>
        </li>
      `)
      .join("");
  }

  if (reserveBtn) {
    const waText = encodeURIComponent(
      `Hello Madhav Tour & Travels, I would like to reserve the ${car.name} (${car.categoryLabel}). Please confirm availability.`
    );
    reserveBtn.href = `https://wa.me/917600030010?text=${waText}`;
  }
}

function openFareResultModal(data) {
  const modal = document.getElementById("fare-result-modal");
  if (!modal || !data) return;

  const totalEl = document.getElementById("result-modal-total");
  const carNameEl = document.getElementById("result-modal-car");
  const tripTypeEl = document.getElementById("result-modal-trip-type");
  const breakdownList = document.getElementById("result-modal-breakdown");
  const waBtn = document.getElementById("result-modal-wa-btn");
  const callBtn = document.getElementById("result-modal-call-btn");

  if (totalEl) totalEl.textContent = data.formattedTotal;
  if (carNameEl) carNameEl.textContent = data.car.name + " (" + data.car.category + ")";
  if (tripTypeEl) tripTypeEl.textContent = data.tripType.toUpperCase();

  if (breakdownList && data.breakdown) {
    breakdownList.innerHTML = Object.entries(data.breakdown)
      .map(([k, v]) => `
        <div class="calc-breakdown-item">
          <span>${k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}:</span>
          <strong>${v}</strong>
        </div>
      `)
      .join("");
  }

  if (waBtn && data.whatsappUrl) waBtn.href = data.whatsappUrl;
  if (callBtn && data.callToBook) callBtn.href = data.callToBook;

  const refBanner = document.getElementById("result-modal-ref-banner");
  const refCode = document.getElementById("result-modal-ref-code");
  if (refBanner && refCode) {
    if (data.inquiryReference) {
      refCode.textContent = data.inquiryReference;
      refBanner.style.display = "block";
    } else {
      refBanner.style.display = "none";
    }
  }

  openModal(modal);

  const closeBtn = modal.querySelector(".modal-close-btn");
  if (closeBtn) closeBtn.onclick = () => closeModal(modal);
  modal.onclick = (e) => { if (e.target === modal) closeModal(modal); };
}

async function submitModalQuickInquiry(e) {
  if (e) e.preventDefault();
  const nameEl = document.getElementById("modal-quick-name");
  const phoneEl = document.getElementById("modal-quick-phone");
  const pickupEl = document.getElementById("modal-quick-pickup");
  const dropEl = document.getElementById("modal-quick-drop");
  const dateEl = document.getElementById("modal-quick-date");
  const carEl = document.getElementById("modal-quick-car");
  const alertEl = document.getElementById("modal-quick-alert");
  const submitBtn = document.getElementById("modal-quick-submit-btn");

  const name = nameEl ? nameEl.value.trim() : "";
  const phone = phoneEl ? phoneEl.value.trim() : "";
  const pickup = pickupEl ? pickupEl.value.trim() : "Surat";
  const drop = dropEl ? dropEl.value.trim() : "Ahmedabad";
  const travelDate = dateEl ? dateEl.value : "";
  const carType = carEl ? carEl.value : "Any Available";

  const cleanPhone = phone.replace(/\D/g, "");
  if (!name || cleanPhone.length < 10) {
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.style.background = "rgba(239, 68, 68, 0.15)";
      alertEl.style.color = "#DC2626";
      alertEl.textContent = "Please enter your Name and a valid 10-digit mobile number.";
    }
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving to Dispatch...";
  }

  try {
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone: cleanPhone,
        pickup,
        drop,
        travelDate,
        carType,
        tripType: "Outstation",
        message: "Submitted via Express Quick Modal"
      })
    });
    const data = await res.json();
    if (data.success) {
      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(16, 185, 129, 0.15)";
        alertEl.style.color = "#047857";
        alertEl.innerHTML = `✓ Inquiry Saved! Ref: <code>${data.reference}</code><br>We will call you in 5 minutes. <a href="${data.whatsappUrl}" target="_blank" style="color:#047857; text-decoration:underline; font-weight:700;">Confirm on WhatsApp &rarr;</a>`;
      }
      // Clear quick modal fields once booking inquiry succeeds
      const modalForm = document.getElementById("modal-quick-form");
      if (modalForm) modalForm.reset();
      clearInputValuesById(["modal-quick-name", "modal-quick-phone", "modal-quick-pickup", "modal-quick-drop", "modal-quick-date"]);
      setTimeout(() => {
        window.open(data.whatsappUrl, "_blank");
      }, 1200);
    } else {
      if (alertEl) {
        alertEl.style.display = "block";
        alertEl.style.background = "rgba(239, 68, 68, 0.15)";
        alertEl.style.color = "#DC2626";
        alertEl.textContent = data.message || "Failed to submit inquiry.";
      }
    }
  } catch (err) {
    if (alertEl) {
      alertEl.style.display = "block";
      alertEl.style.background = "rgba(239, 68, 68, 0.15)";
      alertEl.style.color = "#DC2626";
      alertEl.textContent = "Network error. Please call directly.";
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Inquiry to Dispatch";
    }
  }
}

function initQuickInquiryModal() {
  const modal = document.getElementById("quick-inquiry-modal");
  const triggers = document.querySelectorAll(".trigger-quick-inquiry");
  const closeBtn = modal ? modal.querySelector(".modal-close-btn") : null;
  if (!modal) return;

  triggers.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(modal);
    });
  });

  if (closeBtn) closeBtn.onclick = () => closeModal(modal);
  modal.onclick = (e) => { if (e.target === modal) closeModal(modal); };
}

function openModal(modal) {
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.classList.remove("open");
  document.body.style.overflow = "";
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-backdrop.open").forEach(closeModal);
  }
});

function initFareCalculatorSlider() {
  const slider = document.getElementById("interactive-km-slider");
  const kmDisplay = document.getElementById("slider-km-val");
  const carSelect = document.getElementById("calc-car-select");
  const tripTypeSelect = document.getElementById("calc-trip-type");
  const totalDisplay = document.getElementById("calc-total-display");
  const breakdownContainer = document.getElementById("calc-live-breakdown");
  const waBtn = document.getElementById("calc-wa-action");

  if (!slider || !kmDisplay || !carSelect) return;

  const compute = () => {
    const km = parseInt(slider.value) || 200;
    kmDisplay.textContent = `${km} km`;
    const carId = carSelect.value;
    const tripType = tripTypeSelect ? tripTypeSelect.value : "one-way";

    fetch("/api/estimate-fare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customDistance: km, carId, tripType })
    })
      .then(r => r.json())
      .then(res => {
        if (res.success) {
          if (totalDisplay) totalDisplay.textContent = res.formattedTotal;
          if (waBtn && res.whatsappUrl) waBtn.href = res.whatsappUrl;
          if (breakdownContainer && res.breakdown) {
            breakdownContainer.innerHTML = `
              <div class="calc-breakdown-item">
                <span>Distance:</span>
                <strong>${res.distanceKm} km</strong>
              </div>
              <div class="calc-breakdown-item">
                <span>Vehicle:</span>
                <strong>${res.car.name} (${res.car.perKm}/km)</strong>
              </div>
              <div class="calc-breakdown-item">
                <span>Tolls & Taxes:</span>
                <strong>${res.breakdown.tollStateTax || "Included"}</strong>
              </div>
            `;
          }
        }
      })
      .catch(err => console.error(err));
  };

  slider.addEventListener("input", compute);
  carSelect.addEventListener("change", compute);
  if (tripTypeSelect) tripTypeSelect.addEventListener("change", compute);
  compute();
}

function initReviewsCarousel() {
  const track = document.getElementById("reviews-track");
  const cards = document.querySelectorAll(".compact-review-card");
  const prevBtn = document.querySelector(".carousel-prev-btn");
  const nextBtn = document.querySelector(".carousel-next-btn");
  const dots = document.querySelectorAll(".reviews-pill-dots .carousel-dot");
  const container = document.querySelector(".reviews-compact-container");

  // Fallback for legacy review-card if ever used
  if (!track) {
    const legacyCards = document.querySelectorAll(".review-card");
    if (!legacyCards.length) return;
    let curr = 0;
    setInterval(() => {
      legacyCards.forEach(c => c.style.display = "none");
      curr = (curr + 1) % legacyCards.length;
      legacyCards[curr].style.display = "block";
    }, 4000);
    return;
  }

  if (cards.length === 0) return;

  let currentIndex = 0;
  let autoSlideTimer = null;
  const AUTO_INTERVAL = 3600; // Auto slide every 3.6 seconds
  let isPaused = false;

  const showSlide = (idx) => {
    currentIndex = (idx + cards.length) % cards.length;
    // Hardware accelerated smooth slide
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    // Update active dot with expanding pill animation
    dots.forEach((dot, i) => {
      if (i === currentIndex) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });
  };

  const nextSlide = () => showSlide(currentIndex + 1);
  const prevSlide = () => showSlide(currentIndex - 1);

  const startAutoSlide = () => {
    stopAutoSlide();
    autoSlideTimer = setInterval(() => {
      if (!isPaused) {
        nextSlide();
      }
    }, AUTO_INTERVAL);
  };

  const stopAutoSlide = () => {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  };

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      nextSlide();
      startAutoSlide();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      prevSlide();
      startAutoSlide();
    });
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => {
      showSlide(idx);
      startAutoSlide();
    });
  });

  // Pause auto-sliding on hover so user can read peacefully
  if (container) {
    container.addEventListener("mouseenter", () => {
      isPaused = true;
    });
    container.addEventListener("mouseleave", () => {
      isPaused = false;
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    container.addEventListener("touchstart", (e) => {
      isPaused = true;
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].screenX;
      }
    }, { passive: true });

    container.addEventListener("touchend", (e) => {
      isPaused = false;
      if (e.changedTouches && e.changedTouches[0]) {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (diff > 40) {
          nextSlide();
          startAutoSlide();
        } else if (diff < -40) {
          prevSlide();
          startAutoSlide();
        }
      }
    }, { passive: true });
  }

  // Keyboard navigation when user is near the section
  document.addEventListener("keydown", (e) => {
    const rect = track.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (isVisible) {
      if (e.key === "ArrowLeft") {
        prevSlide();
        startAutoSlide();
      } else if (e.key === "ArrowRight") {
        nextSlide();
        startAutoSlide();
      }
    }
  });

  // Start initial auto slide
  showSlide(0);
  startAutoSlide();
}

function initAnimatedCounters() {
  const counters = document.querySelectorAll(".stat-counter-val");
  if (counters.length === 0) return;
  let done = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !done) {
        done = true;
        counters.forEach(counter => {
          const target = parseInt(counter.dataset.target) || 0;
          const suffix = counter.dataset.suffix || "";
          const steps = 60;
          const inc = target / steps;
          let val = 0;
          const t = setInterval(() => {
            val += inc;
            if (val >= target) {
              counter.textContent = target.toLocaleString("en-IN") + suffix;
              clearInterval(t);
            } else {
              counter.textContent = Math.floor(val).toLocaleString("en-IN") + suffix;
            }
          }, 25);
        });
      }
    });
  }, { threshold: 0.2 });

  const sec = document.querySelector(".trust-stats-section");
  if (sec) observer.observe(sec);
}

function initInquiryForm() {
  const form = document.getElementById("main-inquiry-form");
  if (!form) return;

  const alertBox = document.getElementById("form-alert");
  const submitBtn = form.querySelector("button[type='submit']");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const pickup = form.pickup.value.trim();
    const drop = form.drop.value.trim();
    const travelDate = form.travelDate.value;
    const carType = form.carType.value;
    const tripType = form.tripType.value;
    const message = form.message.value.trim();

    if (!name || !phone) {
      showAlert(alertBox, "Please provide your Full Name and a valid 10-digit Phone Number.", "error");
      return;
    }

    const clean = phone.replace(/\D/g, "");
    if (clean.length < 10) {
      showAlert(alertBox, "Please enter a valid 10-digit mobile number.", "error");
      return;
    }

    const orig = submitBtn.innerHTML;
    submitBtn.innerHTML = "Submitting Booking...";
    submitBtn.disabled = true;

    fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, pickup, drop, travelDate, carType, tripType, message })
    })
      .then(r => r.json())
      .then(res => {
        submitBtn.innerHTML = orig;
        submitBtn.disabled = false;
        if (res.success) {
          showAlert(
            alertBox,
            `✓ Booking Request [${res.reference}] Received and saved to database! Our manager will call you immediately. <br><a href="${res.whatsappUrl}" target="_blank" style="text-decoration:underline;font-weight:bold;margin-top:6px;display:inline-block;">Click here for Instant WhatsApp Confirmation</a>`,
            "success"
          );
          form.reset();
        } else {
          showAlert(alertBox, res.message || "Failed to submit. Please call us directly.", "error");
        }
      })
      .catch(() => {
        submitBtn.innerHTML = orig;
        submitBtn.disabled = false;
        showAlert(alertBox, "Network error. Please call our 24/7 hotline directly.", "error");
      });
  });
}

function showAlert(box, msg, type) {
  if (!box) return;
  box.className = `form-feedback-alert ${type}`;
  box.innerHTML = msg;
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function debounce(fn, ms) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

