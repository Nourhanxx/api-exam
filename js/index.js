const wrapper = document.querySelector(".wrapper");
const burger = document.getElementById("hamburger");
const mealsContainer = document.getElementById("mealsContainer");
const mealDetails = document.getElementById("mealDetails");
const filterContainer = document.getElementById("filterContainer");

// Toggle menu
burger.addEventListener("click", () => {
    wrapper.classList.toggle("active-menu");
      burger.classList.toggle("active"); 
});

// Hide all sections
function hideAll() {
    mealsContainer.classList.add("d-none");
    mealDetails.classList.add("d-none");
    filterContainer.classList.add("d-none");
}

// Display meals cards — FIXED (search bar stays visible)
function displayMeals(meals) {
    mealsContainer.innerHTML = '';
    mealsContainer.classList.remove('d-none');
    mealDetails.classList.add('d-none');
    // ❌ Removed filterContainer.classList.add("d-none");

    meals.forEach(meal => {
        const div = document.createElement('div');
        div.classList.add('col-md-3', 'mb-3');
        div.innerHTML = `
    <div class="meal-img-box" onclick="showMealDetails('${meal.idMeal}')">
        <img src="${meal.strMealThumb}" class="meal-details-img" alt="${meal.strMeal}">
        <div class="meal-overlay">
            <h5 class="card-title">${meal.strMeal}</h5>
        </div>
    </div>
`;

        mealsContainer.appendChild(div);
    });
}

async function showMealDetails(id) { const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`); const data = await res.json(); const meal = data.meals[0]; hideAll(); mealDetails.classList.remove('d-none'); mealDetails.innerHTML = `<div class="meal-details-container d-flex flex-wrap"> <div class="col-md-4"> <img src="${meal.strMealThumb}" class="meal-details-img "> <h2 class="text-white">${meal.strMeal}</h2> </div> <div class="col-md-8 ps-4 text-white"> <h2>Instructions</h2> <p class="instructions-text">${meal.strInstructions}</p> <h3>Area : <span>${meal.strArea}</span></h3> <h3>Category : <span>${meal.strCategory}</span></h3> <h3>Recipes :</h3> <div class="ingredients-box"> ${getIngredients(meal) .split(",") .map(i => `<span class="ingredient-pill">${i}</span>`) .join("")} </div> <h3>Tags :</h3> <div class="tags-box"> ${(meal.strTags || "") .split(",") .map(tag => tag ? `<span class="tag-pill">${tag}</span>` : "") .join("")} </div> <div class="mt-3"> <a href="${meal.strSource}" target="_blank" class="btn btn-success me-2">Source</a> <a href="${meal.strYoutube}" target="_blank" class="btn btn-danger">YouTube</a> </div> </div> </div> `; } function getIngredients(meal) { let ingredients = []; for (let i = 1; i <= 20; i++) { if (meal[`strIngredient${i}`]) { ingredients.push(`${meal[`strIngredient${i}`]} (${meal[`strMeasure${i}`]})`); } } return ingredients.join(', '); }
// Show first 20 meals on load
window.onload = async () => {
    const res = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=');
    const data = await res.json();
    if (data.meals) displayMeals(data.meals.slice(0, 20));
};

// Menu links
const links = document.querySelectorAll(".menu-panel ul li a");

links.forEach(link => {
    link.addEventListener("click", async (e) => {

        // close menu panel
        wrapper.classList.remove("active-menu");

        // reset hamburger icon
        burger.classList.remove("active");

        hideAll();

        const text = e.target.textContent;

        if (text === "Search") showSearch();
        else if (text === "Categories") showCategories();
        else if (text === "Area") showArea();
        else if (text === "Ingredients") showIngredients();
        else if (text === "Contact Us") showContactForm();
    });
});


// ================= Search =================
function showSearch() {
    filterContainer.classList.remove('d-none');
    filterContainer.innerHTML = `
        <div class="col-md-6 mb-3">
            <input type="text" id="searchByName" class="form-control" placeholder="Search by meal name">
        </div>
        <div class="col-md-6 mb-3">
            <input type="text" id="searchByLetter" class="form-control" maxlength="1" placeholder="Search by first letter">
        </div>
    `;

    document.getElementById('searchByName').addEventListener('input', async (e) => {
        const query = e.target.value;
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
        const data = await res.json();
        if (data.meals) displayMeals(data.meals);
    });

    document.getElementById('searchByLetter').addEventListener('input', async (e) => {
        const query = e.target.value;
        if (query.length === 1) {
            const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?f=${query}`);
            const data = await res.json();
            if (data.meals) displayMeals(data.meals);
        }
    });
}

// ================= Categories =================
async function showCategories() {
    filterContainer.classList.remove('d-none');
    filterContainer.innerHTML = '';

    const res = await fetch('https://www.themealdb.com/api/json/v1/1/categories.php');
    const data = await res.json();

    const row = document.createElement('div');
    row.classList.add('row', 'g-3');
    filterContainer.appendChild(row);

    data.categories.slice(0, 20).forEach(cat => {
        const col = document.createElement('div');
        col.classList.add('col-12', 'col-sm-6', 'col-md-3');

        const card = document.createElement('div');
        card.classList.add('category-card', 'position-relative', 'text-center', 'mb-3');
        card.style.cursor = "pointer";

        // Image
        const img = document.createElement('img');
        img.src = cat.strCategoryThumb;
        img.alt = cat.strCategory;
        img.classList.add('img-fluid', 'rounded');

        // Overlay
        const overlay = document.createElement('div');
        overlay.classList.add('category-overlay');
        overlay.innerHTML = `
            <h5>${cat.strCategory}</h5>
            <p>${cat.strCategoryDescription.substring(0, 100)}...</p>
        `;

        // Click to show meals (replace categories)
        card.addEventListener('click', async () => {
            // Hide categories container
            filterContainer.classList.add('d-none');

            // Fetch meals for this category
            const resMeals = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${cat.strCategory}`);
            const dataMeals = await resMeals.json();

            // Display meals
            displayMeals(dataMeals.meals);
        });

        card.appendChild(img);
        card.appendChild(overlay);
        col.appendChild(card);
        row.appendChild(col);
    });
}

// =========================================================


// ================= Area =================
async function showArea() {
    filterContainer.classList.remove('d-none');
    filterContainer.innerHTML = '';

    const res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
    const data = await res.json();

    const row = document.createElement('div');
    row.classList.add('row', 'g-3');
    filterContainer.appendChild(row);

    data.meals.slice(0, 20).forEach(area => {
        const col = document.createElement('div');
        col.classList.add('col-12', 'col-sm-6', 'col-md-3');

        const card = document.createElement('div');
        card.classList.add('p-4', 'text-center', 'area-card', 'mb-3');
        card.style.cursor = "pointer";
        // card.style.backgroundColor = "#4a90e2"; // optional color
        card.style.borderRadius = "12px";
        card.style.color = "white";

        const icon = document.createElement('i');
        icon.classList.add('fa-solid', 'fa-house-laptop', 'fa-2x', 'mb-3');

        const title = document.createElement('h5');
        title.classList.add('fw-bold');
        title.textContent = area.strArea;

        // Click handler: fetch meals and replace area cards
        card.addEventListener('click', async () => {
            // Hide area cards
            filterContainer.classList.add('d-none');

            // Fetch meals under this area
            const resMeals = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area.strArea}`);
            const dataMeals = await resMeals.json();

            // Show meals
            displayMeals(dataMeals.meals);
        });

        card.appendChild(icon);
        card.appendChild(title);
        col.appendChild(card);
        row.appendChild(col);
    });
}

// ================= Ingredients =================
async function showIngredients() {
    filterContainer.classList.remove('d-none');
    filterContainer.innerHTML = '';

    const res = await fetch('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
    const data = await res.json();

    const row = document.createElement('div');
    row.classList.add('row', 'g-3');
    filterContainer.appendChild(row);

    data.meals.slice(0, 20).forEach(ing => {
        const col = document.createElement('div');
        col.classList.add('col-12', 'col-sm-6', 'col-md-3');

        const card = document.createElement('div');
        card.classList.add('p-3', 'text-white', 'h-100', 'text-center', 'ingredient-card');
        card.style.cursor = "pointer";
        // card.style.backgroundColor = "#e67e22"; // optional color
        card.style.borderRadius = "12px";

        const icon = document.createElement('i');
        icon.classList.add('fa-solid', 'fa-drumstick-bite', 'fa-3x', 'mb-3');

        const title = document.createElement('h5');
        title.classList.add('fw-bold', 'text-white');
        title.textContent = ing.strIngredient;

        const desc = document.createElement('p');
        desc.classList.add('text-white', 'small');
        desc.textContent = ing.strDescription
            ? ing.strDescription.slice(0, 90) + "..."
            : "No description available.";

        // Click to show meals for this ingredient
        card.addEventListener('click', async () => {
            // Hide ingredient cards
            filterContainer.classList.add('d-none');

            // Fetch meals using this ingredient
            const resMeals = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ing.strIngredient}`);
            const dataMeals = await resMeals.json();

            // Display meals
            displayMeals(dataMeals.meals); // show all meals
        });

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(desc);
        col.appendChild(card);
        row.appendChild(col);
    });
}

// ================= Contact Form =================
function showContactForm() {
    filterContainer.classList.remove('d-none');
    filterContainer.innerHTML = `
        <form id="contactForm" class="container mt-5">
            <div class="row mb-3">
                <div class="col-md-6 mb-3">
                    <input type="text" class="form-control" id="name" placeholder="Enter Your Name">
                </div>
                <div class="col-md-6 mb-3">
                    <input type="email" class="form-control" id="email" placeholder="Enter Your Email">
                </div>
            </div>

            <div class="row mb-3">
                <div class="col-md-6 mb-3">
                    <input type="text" class="form-control" id="phone" placeholder="Enter Your Phone">
                </div>
                <div class="col-md-6 mb-3">
                    <input type="number" class="form-control" id="age" placeholder="Enter Your Age">
                </div>
            </div>

            <div class="row mb-4">
                <div class="col-md-6 mb-3">
                    <input type="password" class="form-control" id="password" placeholder="Enter Your Password">
                </div>
                <div class="col-md-6 mb-3">
                    <input type="password" class="form-control" id="repassword" placeholder="Repassword">
                </div>
            </div>

            <div class="text-center">
                <button type="submit" class="btn btn-outline-danger px-4" id="submitBtn" disabled>
                    Submit
                </button>
            </div>
        </form>
    `;

    const submitBtn = document.getElementById('submitBtn');
    const inputs = document.querySelectorAll('#contactForm input');

    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const nameRegex = /^[a-zA-Z ]{3,20}$/;
            const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
            const phoneRegex = /^[0-9]{10}$/;
            const passwordRegex = /^.{6,}$/;
            const ageRegex = /^[1-9][0-9]?$/;

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const password = document.getElementById('password').value;
            const repassword = document.getElementById('repassword').value;
            const age = document.getElementById('age').value;

            submitBtn.disabled = !(
                nameRegex.test(name) &&
                emailRegex.test(email) &&
                phoneRegex.test(phone) &&
                passwordRegex.test(password) &&
                password === repassword &&
                ageRegex.test(age)
            );
        });
    });
}
