const cars = [
 
{
  name: "Mercedes-Benz S-Class",
  fuel: "Petrol",
  transmission: "Automatic",
  engine: "3.0L",
  type: "Sedan",
  year: 2022,
  price: 62900,
  mileage: "18,000 miles",
  image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80",
  images: [
    "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80",
    "https://img-ik.cars.co.za/news-site-za/images/2020/09/2021-mercedes-benz-s-class-rearopen.jpg?tr=w-1200%2Ch-800",
    "https://www.vegasautogallery.com/imagetag/1955/44/l/Used-2022-Mercedes-Benz-S-Class-S-580-1666039473.jpg",
    "https://ksa.motory.com/tinymce/eyjrzxkioijuzhn0b2nrl2ltywdlcy9zdg9jay83owfkotziyzm5ymzlyjc0mgmyzdgwntu5otewmgnhmwzkntdhnjq0lzixote3ov8wodg3mdjfztmwmze0ymvkotjimjiynjkynjk5njc1mdy0njnmyzixzjdfos5qcgcilcjidwnrzxqioijhdxrvznmilcjsyxn0.webp"
  ]
},
  {
  name: "Porsche 911 Carrera",
  badge: "FEATURED",
  fuel: "Petrol",
  transmission: "Automatic",
  engine: "3.0L",
  type: "Sports",
  year: 2021,
  price: 89900,
  mileage: "12,500 miles",
  image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
  images: [
    "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1550855909-f317fdd57f5a?auto=format&fit=crop&w=900&q=80",
    "https://www.clinkardcars.co.uk/blobs/Images/Stock/706/a8f53d2c-8ad6-4f34-b72e-d627ccca1bb9.jpg?height=1333&width=2000"
  ]
},
 {
  name: "BMW X5",
  badge: "LOW MILEAGE",
  fuel: "Diesel",
  transmission: "Automatic",
  engine: "3.0L",
  type: "SUV",
  year: 2022,
  price: 54900,
  mileage: "22,000 miles",
  image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",
  images: [
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1523983388277-336a66bf9bcd?auto=format&fit=crop&w=900&q=80"
  ]
},
 {
  name: "Audi A7",
  fuel: "Petrol",
  transmission: "Automatic",
  engine: "3.0L",
  type: "Sedan",
  year: 2021,
  price: 45900,
  mileage: "26,000 miles",
  image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80",
  images: [
    "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1606152421802-db97b9c7a11b?auto=format&fit=crop&w=900&q=80"
  ]
},
  {
  name: "Range Rover Sport",
  badge: "JUST ARRIVED",
  fuel: "Diesel",
  transmission: "Automatic",
  engine: "3.0L",
  type: "SUV",
  year: 2022,
  price: 71900,
  mileage: "19,000 miles",
  image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80",
  images: [
    "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1518987048-93e29699e79a?auto=format&fit=crop&w=900&q=80"
  ]
},
{
  name: "Chevrolet Corvette",
  fuel: "Petrol",
  transmission: "Automatic",
  engine: "6.2L",
  type: "Sports",
  year: 2023,
  price: 78900,
  mileage: "8,500 miles",
  image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80",
  images: [
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&w=900&q=80"
  ]
},
];

const grid = document.getElementById("carGrid");
const search = document.getElementById("search");
const category = document.getElementById("category");
const sort = document.getElementById("sort");

function renderCars() {
  const query = search.value.toLowerCase();
  const selected = category.value;
  const maxPrice = document.getElementById("maxPrice")?.value;

 let results = cars.filter(car =>
  car.name.toLowerCase().includes(query) &&
  (selected === "all" || car.type === selected) &&
  (!maxPrice || car.price <= Number(maxPrice))
);

  if (sort.value === "low") {
    results.sort((a,b) => a.price - b.price);
  }

  if (sort.value === "high") {
    results.sort((a,b) => b.price - a.price);
  }

  grid.innerHTML = results.map(car => `
    <article class="car-card">
      <img src="${car.image}" alt="${car.name}" loading="lazy">
      <div class="car-info">
        <span class="car-type">${car.type.toUpperCase()}</span>
${car.badge ? `<span class="car-badge">${car.badge}</span>` : ""}
        <h3>${car.name}</h3>
        <p class="car-specs">${car.year} &nbsp; · &nbsp; ${car.mileage}</p>
        <div class="car-price">$${car.price.toLocaleString("en-US")}</div>
        <button class="details-btn" data-name="${car.name}">
          VIEW VEHICLE DETAILS ↗
        </button>
      </div>
    </article>
  `).join("") || "<p>No vehicles found. Try another search.</p>";

  document.querySelectorAll(".details-btn").forEach(button => {
    button.addEventListener("click", () => {
      const car = cars.find(item => item.name === button.dataset.name);

      document.getElementById("modalName").textContent = car.name;
      document.getElementById("modalPrice").textContent =
        "$" + car.price.toLocaleString("en-US");
      document.getElementById("modalSpecs").textContent =
        `${car.year} · ${car.type} · ${car.mileage} · ${car.fuel} · ${car.transmission} · ${car.engine}`;
      document.getElementById("modalImage").src = car.images ? car.images[0] : car.image;
      const gallery = document.getElementById("modalGallery");
const galleryImages = car.images || [car.image];

gallery.innerHTML = galleryImages.map((image, index) => `
  <button class="gallery-thumb ${index === 0 ? "active" : ""}" type="button">
    <img src="${image}" alt="Vehicle photo ${index + 1}">
  </button>
`).join("");

gallery.querySelectorAll(".gallery-thumb").forEach((thumb, index) => {
  thumb.addEventListener("click", () => {
    document.getElementById("modalImage").src = galleryImages[index];

    gallery.querySelectorAll(".gallery-thumb").forEach(item => {
      item.classList.remove("active");
    });

    thumb.classList.add("active");
  });
});

      document.getElementById("modalEnquire").onclick = () => {
        document.getElementById("carModal").classList.remove("show");
        document.getElementById("customerMessage").value =
          `I'm interested in the ${car.name}. Please provide more information.`;
      };

      document.getElementById("carModal").classList.add("show");
    });
  });
}

search.addEventListener("input", renderCars);
category.addEventListener("change", renderCars);
document.getElementById("maxPrice").addEventListener("input", renderCars);
sort.addEventListener("change", renderCars);

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("carModal").classList.remove("show");
});

document.getElementById("carModal").addEventListener("click", event => {
  if (event.target.id === "carModal") {
    event.currentTarget.classList.remove("show");
  }
});

document.getElementById("contactForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("customerName").value;
  const email = document.getElementById("customerEmail").value;
  const message = document.getElementById("customerMessage").value;

 const subject = encodeURIComponent("Vehicle enquiry from " + name);

const body = encodeURIComponent(
  `Name: ${name}\nEmail: ${email}\n\nMessage: ${message}`
);

alert("Your enquiry has been prepared successfully!");
});

renderCars();
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.scrollY > 400) {
    backToTop.classList.add("show");
  } else {
    backToTop.classList.remove("show");
  }
});

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});