/* =========================================
   APEX MOTORS — VERSION 9.1
   SUPABASE + ADMIN + ENQUIRIES
   MULTI-PHOTO UPLOADS + VEHICLE GALLERIES
========================================= */

// =========================================
// 1. SUPABASE CONFIGURATION
// =========================================

const SUPABASE_URL = "https://yayrhapwtnbbqggvpzxq.supabase.co";

// PASTE YOUR EXISTING PUBLISHABLE KEY HERE.
// Never use a service_role or secret key.

const SUPABASE_KEY = "sb_publishable_96MqmQ4KBf_WCcpxXCB77Q_LVYCGcUY";

const OWNER_ID = "2b972149-4b44-4179-b35b-d5b0febacb71";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// =========================================
// 2. GLOBAL VARIABLES
// =========================================

let vehicles = [];
let selectedVehicle = null;
let currentUser = null;
let editingVehicleId = null;

const vehiclePhotoIndexes = {};


// =========================================
// 3. SECURITY HELPER
// =========================================

function safe(value) {

  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);

}


// =========================================
// 4. OWNER CHECK
// =========================================

function isAuthorisedOwner() {

  return Boolean(
    currentUser &&
    currentUser.id === OWNER_ID
  );

}


// =========================================
// 5. VEHICLE PHOTO PREVIEW
// =========================================

const carImageInput =
  document.getElementById("car-images");

const carImagePreview =
  document.getElementById("car-image-preview");

let previewURLs = [];

if (carImageInput && carImagePreview) {

  carImageInput.addEventListener("change", () => {

    previewURLs.forEach(url => URL.revokeObjectURL(url));

    previewURLs = [];

    carImagePreview.innerHTML = "";

    const files = Array.from(carImageInput.files || []);

    files.forEach(file => {

      if (!file.type.startsWith("image/")) return;

      const imageURL = URL.createObjectURL(file);

      previewURLs.push(imageURL);

      const image = document.createElement("img");

      image.src = imageURL;

      image.alt = "Vehicle photo preview";

      carImagePreview.appendChild(image);

    });

  });

}


// =========================================
// 6. LOAD ONLINE VEHICLES
// =========================================

async function loadVehicles() {

  const container =
    document.getElementById("vehicle-list");

  if (container) {
    container.innerHTML =
      "<p>Loading online inventory...</p>";
  }

  const { data, error } = await db
    .from("vehicles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {

    if (container) {
      container.innerHTML =
        "<p>Could not load vehicles: " +
        safe(error.message) +
        "</p>";
    }

    console.error("Vehicle loading error:", error);

    return;

  }

  vehicles = data || [];

  // Remove photo indexes for vehicles no longer in inventory.

  Object.keys(vehiclePhotoIndexes).forEach(id => {

    if (!vehicles.some(car => car.id === id)) {
      delete vehiclePhotoIndexes[id];
    }

  });

  renderVehicles();

  renderAdminVehicles();

}


// =========================================
// 7. DISPLAY PUBLIC VEHICLES
// MULTI-PHOTO VEHICLE GALLERIES
// =========================================

function renderVehicles() {

  const container =
    document.getElementById("vehicle-list");

  if (!container) return;

  if (!vehicles.length) {

    container.innerHTML =
      "<p>No vehicles available right now.</p>";

    return;

  }

  container.innerHTML = `
    <div class="vehicle-grid">

      ${vehicles.map(car => {

        const images = Array.isArray(car.images)
          ? car.images
          : [];

        const totalImages = images.length;

        const currentIndex = totalImages
          ? (vehiclePhotoIndexes[car.id] || 0) % totalImages
          : 0;

        const currentImage = images[currentIndex] || "";

        const price = Number(car.price || 0)
          .toLocaleString("en-US");

        const status = String(car.status || "Available");

        const sold = status.toLowerCase() === "sold";

        return `

          <article class="vehicle-card">

            <div class="vehicle-gallery">

              ${
                currentImage
                  ? `
                    <img
                      class="vehicle-main-image"
                      src="${safe(currentImage)}"
                      alt="${safe(car.name)}"
                      loading="lazy"
                    >
                  `
                  : `
                    <div class="vehicle-main-image vehicle-placeholder">
                      APEX MOTORS
                    </div>
                  `
              }

              ${
                totalImages > 1
                  ? `

                    <button
                      type="button"
                      class="gallery-arrow gallery-prev"
                      data-gallery-action="prev"
                      data-car-id="${safe(car.id)}"
                      aria-label="Previous photo"
                    >
                      &#10094;
                    </button>

                    <button
                      type="button"
                      class="gallery-arrow gallery-next"
                      data-gallery-action="next"
                      data-car-id="${safe(car.id)}"
                      aria-label="Next photo"
                    >
                      &#10095;
                    </button>

                    <span class="gallery-count">
                      ${currentIndex + 1} / ${totalImages}
                    </span>

                  `
                  : ""
              }

            </div>

            ${
              totalImages > 1
                ? `

                  <div class="gallery-thumbnails">

                    ${images.map((image, index) => `

                      <img
                        src="${safe(image)}"
                        alt="Photo ${index + 1} of ${safe(car.name)}"
                        class="gallery-thumb ${
                          index === currentIndex ? "active" : ""
                        }"
                        data-gallery-action="select"
                        data-car-id="${safe(car.id)}"
                        data-photo-index="${index}"
                        loading="lazy"
                      >

                    `).join("")}

                  </div>

                `
                : ""
            }

            <div class="vehicle-info">

              ${
                car.featured
                  ? `<span class="featured">FEATURED VEHICLE</span>`
                  : ""
              }

              <h3>${safe(car.name)}</h3>

              <div class="price">$${price}</div>

              <p>
                ${safe(car.year)} ·
                ${safe(car.category)}
              </p>

              <p>
                ${safe(car.mileage || "Mileage not specified")} miles ·
                ${safe(car.transmission || "Transmission not specified")}
              </p>

              <p>
                ${safe(car.fuel || "Fuel not specified")}
              </p>

              <p class="status ${sold ? "sold" : ""}">
                ${sold ? "SOLD" : "AVAILABLE"}
              </p>

              <button
                type="button"
                class="gold-button"
                data-enquiry-id="${safe(car.id)}"
                ${sold ? "disabled" : ""}
              >
                ${sold ? "Vehicle Sold" : "Enquire Now"}
              </button>

            </div>

          </article>

        `;

      }).join("")}

    </div>
  `;


  // GALLERY AND ENQUIRY CLICK HANDLER

  container.onclick = event => {

    // PHOTO GALLERY

    const galleryControl =
      event.target.closest("[data-gallery-action]");

    if (galleryControl) {

      const carId = galleryControl.dataset.carId;

      const car = vehicles.find(item => item.id === carId);

      if (!car || !Array.isArray(car.images)) return;

      const total = car.images.length;

      if (!total) return;

      const current = vehiclePhotoIndexes[carId] || 0;

      const action = galleryControl.dataset.galleryAction;

      if (action === "next") {

        vehiclePhotoIndexes[carId] =
          (current + 1) % total;

      }

      if (action === "prev") {

        vehiclePhotoIndexes[carId] =
          (current - 1 + total) % total;

      }

      if (action === "select") {

        vehiclePhotoIndexes[carId] =
          Number(galleryControl.dataset.photoIndex);

      }

      renderVehicles();

      return;

    }


    // CUSTOMER ENQUIRY BUTTON

    const enquiryButton =
      event.target.closest("[data-enquiry-id]");

    if (enquiryButton) {

      openEnquiry(enquiryButton.dataset.enquiryId);

    }

  };

}


// =========================================
// 8. CUSTOMER ENQUIRY FORM
// =========================================

function openEnquiry(vehicleId) {

  selectedVehicle =
    vehicles.find(car => car.id === vehicleId);

  if (!selectedVehicle) return;

  const carName =
    document.getElementById("enquiry-car-name");

  const message =
    document.getElementById("enquiry-message");

  const modal =
    document.getElementById("enquiry-modal");

  if (carName) {
    carName.textContent = selectedVehicle.name;
  }

  if (message) {
    message.textContent = "";
  }

  if (modal) {
    modal.hidden = false;
  }

}


const closeModal =
  document.getElementById("close-modal");

if (closeModal) {

  closeModal.addEventListener("click", () => {

    document.getElementById("enquiry-modal").hidden = true;

  });

}


const sendEnquiryButton =
  document.getElementById("send-enquiry");

if (sendEnquiryButton) {

  sendEnquiryButton.addEventListener("click", async () => {

    const message =
      document.getElementById("enquiry-message");

    const customerName =
      document.getElementById("customer-name").value.trim();

    const customerEmail =
      document.getElementById("customer-email").value.trim();

    const customerPhone =
      document.getElementById("customer-phone").value.trim();

    const customerMessage =
      document.getElementById("customer-message").value.trim();

    if (
      !selectedVehicle ||
      !customerName ||
      !customerEmail ||
      !customerPhone
    ) {

      message.textContent =
        "Please complete your name, email and phone number.";

      return;

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {

      message.textContent =
        "Please enter a valid email address.";

      return;

    }

    sendEnquiryButton.disabled = true;

    message.textContent = "Sending enquiry...";

    try {

      const { error } = await db
        .from("enquiries")
        .insert({

          vehicle_id: selectedVehicle.id,

          vehicle_name: selectedVehicle.name,

          customer_name: customerName,

          customer_email: customerEmail,

          customer_phone: customerPhone,

          message: customerMessage

        });

      if (error) throw error;

      message.textContent =
        "Enquiry submitted successfully! Thank you.";

      document.getElementById("customer-name").value = "";

      document.getElementById("customer-email").value = "";

      document.getElementById("customer-phone").value = "";

      document.getElementById("customer-message").value = "";

    } catch (error) {

      message.textContent =
        "Could not send: " + error.message;

    } finally {

      sendEnquiryButton.disabled = false;

    }

  });

}


// =========================================
// 9. ADMIN ENQUIRY DASHBOARD
// =========================================

async function loadAdminEnquiries() {

  const container =
    document.getElementById("admin-enquiry-list");

  const count =
    document.getElementById("enquiry-count");

  if (!container || !count) return;

  if (!isAuthorisedOwner()) {

    container.innerHTML = "";

    count.textContent = "Owner access required.";

    return;

  }

  container.innerHTML =
    "<p>Loading customer enquiries...</p>";

  count.textContent = "Checking database...";

  const { data, error } = await db
    .from("enquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {

    container.innerHTML =
      "<p>Could not load enquiries: " +
      safe(error.message) +
      "</p>";

    count.textContent =
      "Unable to load enquiries.";

    return;

  }

  const enquiries = data || [];

  count.textContent =
    enquiries.length +
    (
      enquiries.length === 1
        ? " customer enquiry received"
        : " customer enquiries received"
    );

  if (!enquiries.length) {

    container.innerHTML =
      "<p>No customer enquiries yet. New messages will appear here.</p>";

    return;

  }

  container.innerHTML = enquiries.map(enquiry => `

    <article class="admin-car">

      <p class="eyebrow">CUSTOMER ENQUIRY</p>

      <h3>${safe(enquiry.customer_name)}</h3>

      <p>
        <strong>Vehicle:</strong>
        ${safe(enquiry.vehicle_name)}
      </p>

      <p>
        <strong>Email:</strong>
        <a href="mailto:${safe(enquiry.customer_email)}">
          ${safe(enquiry.customer_email)}
        </a>
      </p>

      <p>
        <strong>Phone:</strong>
        <a href="tel:${safe(enquiry.customer_phone)}">
          ${safe(enquiry.customer_phone)}
        </a>
      </p>

      <p><strong>Message:</strong></p>

      <p>${safe(enquiry.message || "No message provided.")}</p>

      <p>
        <strong>Received:</strong>
        ${
          enquiry.created_at
            ? safe(new Date(enquiry.created_at).toLocaleString())
            : "Date unavailable"
        }
      </p>

    </article>

  `).join("");

}


// REFRESH ENQUIRIES

const refreshEnquiriesButton =
  document.getElementById("refresh-enquiries");

if (refreshEnquiriesButton) {

  refreshEnquiriesButton.addEventListener(
    "click",
    loadAdminEnquiries
  );

}


// =========================================
// 10. ADMIN LOGIN
// =========================================

const loginSection =
  document.getElementById("admin-login");

const dashboard =
  document.getElementById("admin-dashboard");

const loginMessage =
  document.getElementById("login-message");


const loginButton =
  document.getElementById("login-button");

if (loginButton) {

  loginButton.addEventListener("click", async () => {

    const email =
      document.getElementById("admin-email").value.trim();

    const password =
      document.getElementById("admin-password").value;

    if (!email || !password) {

      loginMessage.textContent =
        "Enter your email and password.";

      return;

    }

    loginButton.disabled = true;

    loginMessage.textContent = "Signing in...";

    try {

      const { error } = await db.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      loginMessage.textContent =
        "Checking account permissions...";

    } catch (error) {

      loginMessage.textContent =
        "Login failed: " + error.message;

    } finally {

      loginButton.disabled = false;

    }

  });

}


// =========================================
// 11. CHECK SIGNED-IN USER
// =========================================

async function updateAdminView(session) {

  currentUser = session?.user || null;

  const isOwner = isAuthorisedOwner();

  if (loginSection) {
    loginSection.hidden = isOwner;
  }

  if (dashboard) {
    dashboard.hidden = !isOwner;
  }

  if (isOwner) {

    const welcome =
      document.getElementById("admin-welcome");

    if (welcome) {

      welcome.textContent =
        "Welcome, authorised dealership owner.";

    }

    await loadVehicles();

    await loadAdminEnquiries();

  } else if (currentUser) {

    if (loginMessage) {

      loginMessage.textContent =
        "This account is not authorised to manage this dealership.";

    }

    await db.auth.signOut();

  }

}


// AUTH STATE LISTENER

db.auth.onAuthStateChange((event, session) => {

  // Run outside the auth callback to avoid blocking Supabase auth.

  Promise.resolve().then(() => updateAdminView(session));

});


// =========================================
// 12. ADMIN SIGN OUT
// =========================================

const logoutButton =
  document.getElementById("logout-button");

if (logoutButton) {

  logoutButton.addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {

      const message =
        document.getElementById("admin-message");

      if (message) {
        message.textContent = error.message;
      }

    }

  });

}


// =========================================
// 13. ADD + EDIT VEHICLES
// MULTI-PHOTO UPLOADS
// =========================================

const addCarButton =
  document.getElementById("add-car-button");

const imageInput =
  document.getElementById("car-images");

const imagePreview =
  document.getElementById("car-image-preview");


// Create a cancel-edit button automatically.

let cancelEditButton =
  document.getElementById("cancel-edit-button");

if (addCarButton && !cancelEditButton) {

  cancelEditButton = document.createElement("button");

  cancelEditButton.type = "button";
  cancelEditButton.id = "cancel-edit-button";
  cancelEditButton.className = "dark-button";
  cancelEditButton.textContent = "CANCEL EDIT";
  cancelEditButton.hidden = true;

  addCarButton.insertAdjacentElement(
    "afterend",
    cancelEditButton
  );

}


// RESET FORM

function resetVehicleForm() {

  editingVehicleId = null;

  [
    "car-name",
    "car-price",
    "car-year",
    "car-category",
    "car-mileage",
    "car-transmission",
    "car-fuel"
  ].forEach(id => {

    const field = document.getElementById(id);

    if (field) field.value = "";

  });

  if (imageInput) imageInput.value = "";

  if (imagePreview) imagePreview.innerHTML = "";

  previewURLs.forEach(url => URL.revokeObjectURL(url));

  previewURLs = [];

  const featured = document.getElementById("car-featured");

  if (featured) featured.checked = false;

  addCarButton.textContent = "ADD VEHICLE";

  cancelEditButton.hidden = true;

}


// CANCEL EDIT

if (cancelEditButton) {

  cancelEditButton.addEventListener("click", () => {

    resetVehicleForm();

    const message = document.getElementById("admin-message");

    if (message) message.textContent = "Editing cancelled.";

  });

}


// LOAD VEHICLE INTO FORM

function editVehicle(vehicleId) {

  if (!isAuthorisedOwner()) return;

  const car = vehicles.find(item => item.id === vehicleId);

  if (!car) return;

  editingVehicleId = vehicleId;

  document.getElementById("car-name").value = car.name || "";
  document.getElementById("car-price").value = car.price || "";
  document.getElementById("car-year").value = car.year || "";
  document.getElementById("car-category").value = car.category || "";
  document.getElementById("car-mileage").value = car.mileage || "";
  document.getElementById("car-transmission").value = car.transmission || "";
  document.getElementById("car-fuel").value = car.fuel || "";

  document.getElementById("car-featured").checked =
    Boolean(car.featured);

  if (imageInput) imageInput.value = "";

  if (imagePreview) {

    imagePreview.innerHTML = "";

    const existingImages = Array.isArray(car.images)
      ? car.images
      : [];

    existingImages.forEach(url => {

      const image = document.createElement("img");

      image.src = url;
      image.alt = "Existing vehicle photo";

      imagePreview.appendChild(image);

    });

  }

  addCarButton.textContent = "SAVE CHANGES";

  cancelEditButton.hidden = false;

  const message = document.getElementById("admin-message");

  if (message) {
    message.textContent =
      "Editing " + car.name + ". Existing photos will be kept.";
  }

  document.getElementById("car-name").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

}


// ADD OR SAVE VEHICLE

if (addCarButton) {

  addCarButton.addEventListener("click", async () => {

    const message =
      document.getElementById("admin-message");

    if (!isAuthorisedOwner()) {

      message.textContent =
        "Please sign in as the authorised owner.";

      return;

    }

    const name =
      document.getElementById("car-name").value.trim();

    const price =
      Number(document.getElementById("car-price").value);

    const year =
      Number(document.getElementById("car-year").value);

    const category =
      document.getElementById("car-category").value.trim();

    const files =
      Array.from(imageInput?.files || []);

    if (!name || !price || !year || !category) {

      message.textContent =
        "Please complete name, price, year and category.";

      return;

    }

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(year) ||
      year < 1900 ||
      year > new Date().getFullYear() + 1
    ) {

      message.textContent =
        "Please enter a valid price and vehicle year.";

      return;

    }

    if (files.length > 10) {

      message.textContent =
        "Please select no more than 10 new photos.";

      return;

    }

    const invalidFile = files.find(file =>
      !file.type.startsWith("image/") ||
      file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {

      message.textContent =
        "Use image files smaller than 5 MB each.";

      return;

    }

    addCarButton.disabled = true;

    const uploadedPaths = [];
    const newImageURLs = [];

    try {

      // UPLOAD NEW PHOTOS

      message.textContent = "Uploading photos...";

      for (const file of files) {

        const extension =
          (file.name.split(".").pop() || "jpg")
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

        const filePath =
          `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await db.storage
          .from("vehicle-images")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false
          });

        if (uploadError) throw uploadError;

        uploadedPaths.push(filePath);

        const { data } = db.storage
          .from("vehicle-images")
          .getPublicUrl(filePath);

        newImageURLs.push(data.publicUrl);

      }


      // VEHICLE DETAILS

      const vehicleData = {

        name,

        price,

        year,

        category,

        mileage:
          document.getElementById("car-mileage").value.trim(),

        transmission:
          document.getElementById("car-transmission").value.trim(),

        fuel:
          document.getElementById("car-fuel").value.trim(),

        featured:
          document.getElementById("car-featured").checked

      };


      // EDIT EXISTING VEHICLE

      if (editingVehicleId) {

        const existingCar =
          vehicles.find(car => car.id === editingVehicleId);

        if (!existingCar) {
          throw new Error("Vehicle could not be found.");
        }

        const existingImages =
          Array.isArray(existingCar.images)
            ? existingCar.images
            : [];

        vehicleData.images = [
          ...existingImages,
          ...newImageURLs
        ];

        message.textContent = "Saving vehicle changes...";

        const { error } = await db
          .from("vehicles")
          .update(vehicleData)
          .eq("id", editingVehicleId);

        if (error) throw error;

        message.textContent =
          "Vehicle updated successfully!";

      } else {

        // ADD NEW VEHICLE

        vehicleData.status = "Available";
        vehicleData.images = newImageURLs;

        message.textContent =
          "Saving new vehicle...";

        const { error } = await db
          .from("vehicles")
          .insert(vehicleData);

        if (error) throw error;

        message.textContent =
          "Vehicle and photos added successfully!";

      }


      // SUCCESS

      resetVehicleForm();

      await loadVehicles();

    } catch (error) {

      console.error("Vehicle save error:", error);

      // CLEAN UP NEW PHOTOS IF SAVE FAILS

      if (uploadedPaths.length) {

        const { error: cleanupError } = await db.storage
          .from("vehicle-images")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Photo cleanup failed:", cleanupError);
        }

      }

      message.textContent =
        "Could not save vehicle: " + error.message;

    } finally {

      addCarButton.disabled = false;

    }

  });

}




// =========================================
// 14. ADMIN INVENTORY CONTROLS
// =========================================

function renderAdminVehicles() {

  const container =
    document.getElementById("admin-vehicle-list");

  if (!container) return;

  if (!vehicles.length) {

    container.innerHTML =
      "<p>No vehicles to manage.</p>";

    return;

  }

  container.innerHTML = vehicles.map(car => `

    <div class="admin-car">

      <strong>${safe(car.name)}</strong>

      <p>
        ${safe(car.status)}
        ·
        $${Number(car.price || 0).toLocaleString("en-US")}
      </p>

      <button
        type="button"
        class="dark-button"
        data-admin-action="edit"
        data-car-id="${safe(car.id)}"
      >
        EDIT
      </button>

      <button
        type="button"
        class="dark-button"
        data-admin-action="toggle"
        data-car-id="${safe(car.id)}"
      >
        MARK ${
          String(car.status).toLowerCase() === "available"
            ? "SOLD"
            : "AVAILABLE"
        }
      </button>

      <button
        type="button"
        class="dark-button"
        data-admin-action="delete"
        data-car-id="${safe(car.id)}"
      >
        DELETE
      </button>

    </div>

  `).join("");


  container.onclick = event => {

    const button =
      event.target.closest("[data-admin-action]");

    if (!button) return;

    const vehicleId = button.dataset.carId;

    const action = button.dataset.adminAction;

    if (action === "edit") {
      editVehicle(vehicleId);
    }

    if (action === "toggle") {
      toggleVehicleStatus(vehicleId);
    }

    if (action === "delete") {
      deleteVehicle(vehicleId);
    }

  };

}


// =========================================
// 15. CHANGE VEHICLE STATUS
// =========================================

async function toggleVehicleStatus(vehicleId) {

  const car =
    vehicles.find(vehicle => vehicle.id === vehicleId);

  if (!car || !isAuthorisedOwner()) return;

  const newStatus =
    String(car.status).toLowerCase() === "available"
      ? "Sold"
      : "Available";

  const { error } = await db
    .from("vehicles")
    .update({ status: newStatus })
    .eq("id", vehicleId);

  if (error) {

    alert("Update failed: " + error.message);

    return;

  }

  await loadVehicles();

}


// =========================================
// 16. DELETE VEHICLE
// =========================================

async function deleteVehicle(vehicleId) {

  if (!isAuthorisedOwner()) return;

  const confirmed =
    confirm("Are you sure you want to delete this vehicle?");

  if (!confirmed) return;

  const { error } = await db
    .from("vehicles")
    .delete()
    .eq("id", vehicleId);

  if (error) {

    alert("Delete failed: " + error.message);

    return;

  }

  delete vehiclePhotoIndexes[vehicleId];

  await loadVehicles();

}


// =========================================
// 17. START WEBSITE
// =========================================

async function startWebsite() {

  await loadVehicles();

  const { data, error } = await db.auth.getSession();

  if (error) {

    console.error(
      "Session check failed:",
      error.message
    );

    return;

  }

  await updateAdminView(data.session);

}

startWebsite();
