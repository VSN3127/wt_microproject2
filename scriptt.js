const API_KEY = "5f41cc504ad30aaefe6c617669ca622f";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p/w500";

const movieList = document.getElementById("movieList");
const watchlistContainer = document.getElementById("watchlistContainer");
const searchInput = document.getElementById("searchInput");

const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalGenre = document.getElementById("modalGenre");
const modalYear = document.getElementById("modalYear");
const modalSummary = document.getElementById("modalSummary");
const addWatchlistBtn = document.getElementById("addWatchlistBtn");
const toast = document.getElementById("toast");

let movies = [];
let currentPage = 1;
let currentQuery = "";
let loading = false;
let currentMovie = null;
let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

// =================== WATCHLIST PAGE ===================
if (watchlistContainer) {
    function renderWatchlist() {
        if (watchlist.length === 0) {
            watchlistContainer.innerHTML = "<p>No movies in watchlist.</p>";
            return;
        }
        watchlistContainer.innerHTML = watchlist.map(movie => `
            <div class="movie">
                <img src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/200x300?text=No+Image'}" alt="${movie.title}">
                <h3>${movie.title}</h3>
                <p>${movie.release_date ? movie.release_date.split("-")[0] : "N/A"}</p>
                <button onclick="removeFromWatchlist(${movie.id})">Remove</button>
            </div>
        `).join("");
    }

    window.removeFromWatchlist = function(id) {
        watchlist = watchlist.filter(m => m.id !== id);
        localStorage.setItem("watchlist", JSON.stringify(watchlist));
        renderWatchlist();
    }

    renderWatchlist();
}

// =================== HOME PAGE ===================
if (movieList) {
    async function fetchMovies(page = 1, query = "") {
        if (loading) return;
        loading = true;
        let url = query 
            ? `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(query)}&page=${page}&include_adult=false`
            : `${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=en-US&page=${page}`;

        const res = await fetch(url);
        const data = await res.json();
        const results = data.results || [];
        movies = page === 1 ? results : movies.concat(results);
        renderMovies();
        loading = false;
    }

    function renderMovies() {
        movieList.innerHTML = movies.map((movie, index) => `
            <div class="movie" onclick="openModal(${index})">
                <img src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/200x300?text=No+Image'}" alt="${movie.title}">
                <h3>${movie.title}</h3>
                <p>${movie.release_date ? movie.release_date.split("-")[0] : "N/A"}</p>
            </div>
        `).join("");
    }

    window.addEventListener("scroll", () => {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !loading) {
            currentPage++;
            fetchMovies(currentPage, currentQuery);
        }
    });

    window.openModal = function(index) {
        currentMovie = movies[index];
        modalPoster.src = currentMovie.poster_path ? IMG_URL + currentMovie.poster_path : 'https://via.placeholder.com/200x300?text=No+Image';
        modalTitle.textContent = currentMovie.title;
        modalGenre.textContent = currentMovie.genre_ids ? "Genres: " + currentMovie.genre_ids.join(", ") : "";
        modalYear.textContent = "Year: " + (currentMovie.release_date ? currentMovie.release_date.split("-")[0] : "N/A");
        modalSummary.textContent = currentMovie.overview || "No description available.";
        modal.style.display = "block";
    }

    closeModal.onclick = () => modal.style.display = "none";
    window.onclick = e => { if (e.target === modal) modal.style.display = "none"; }

    addWatchlistBtn.onclick = () => {
        if (currentMovie && !watchlist.find(m => m.id === currentMovie.id)) {
            watchlist.push(currentMovie);
            localStorage.setItem("watchlist", JSON.stringify(watchlist));
            showToast(`${currentMovie.title} added to watchlist`);
        }
        modal.style.display = "none";
    }

    function showToast(msg) {
        toast.textContent = msg;
        toast.className = "toast show";
        setTimeout(() => { toast.className = "toast"; }, 2000);
    }

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            currentQuery = searchInput.value.trim();
            currentPage = 1;
            fetchMovies(1, currentQuery);
        });
    }

    fetchMovies();
}
