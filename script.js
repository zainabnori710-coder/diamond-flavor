import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBM4LMhqJ8UvEbAuqnrGiprzaOJF7B9k3Y",
  authDomain: "diamond-flavor.firebaseapp.com",
  projectId: "diamond-flavor",
  storageBucket: "diamond-flavor.firebasestorage.app",
  messagingSenderId: "107188775383",
  appId: "1:107188775383:web:db2c7f4d364737e6914392",
  measurementId: "G-G6MEVFL82N"
};

// Init Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Logged-in user mock
if (!localStorage.getItem("currentUser")) {
  localStorage.setItem("currentUser", "GuestUser");
}
const currentUser = localStorage.getItem("currentUser");

let recipesData = [];

// Load recipes from Firestore
async function loadRecipes() {
  const snapshot = await getDocs(collection(db, "recipes"));
  recipesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  const query = getQueryParam("search");
  if (query) {
    searchRecipes(query.toLowerCase());
  } else {
    displayRecipes(recipesData);
  }
}

// Helper: get query param
function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// Display recipes
function displayRecipes(recipes) {
  const container = document.getElementById("recipes");
  container.innerHTML = "";

  if (!recipes.length) {
    container.innerHTML = "<p>No results found.</p>";
    return;
  }

  recipes.forEach((recipe, index) => {
    const comments = recipe.comments || [];

    let commentsHTML = `
      <div class="comments">
        <h4>Comments</h4>
        <ul id="comments-${index}">
          ${comments.map(c => `<li><strong>${c.user}</strong>: ${c.text}</li>`).join("")}
        </ul>
        <input type="text" id="commentInput-${index}" placeholder="Add a comment..." />
        <button class="add-comment-btn" data-recipe="${index}">Post</button>
      </div>
    `;

    const card = document.createElement("div");
    card.classList.add("recipe-card");
    card.innerHTML = `
      <img src="${recipe.image}" alt="${recipe.name}" />
      <h2>${recipe.name}</h2>
      <h4>${recipe.title || recipe.tilte}</h4>
      <p>${recipe.description}</p>
      <p class="views">👁️ ${recipe.view_count || 0} views</p>

      <div class="like-section">
        <button class="video-like-btn" data-recipe="${index}">
          👍 <span id="video-like-${index}">${recipe.like_count || 0}</span>
        </button>
      </div>

      <video controls>
        <source src="${recipe.video}" type="video/mp4" />
        Your browser does not support video.
      </video>

      ${commentsHTML}
    `;

    container.appendChild(card);
  });
}

// Search
function searchRecipes(query) {
  const filtered = recipesData.filter(recipe =>
    (recipe.name || "").toLowerCase().includes(query) ||
    (recipe.title || recipe.tilte || "").toLowerCase().includes(query) ||
    (recipe.description || "").toLowerCase().includes(query)
  );
  displayRecipes(filtered);
}

loadRecipes();
