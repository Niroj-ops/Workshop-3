const API_URL = "http://localhost:3000/movies";

const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');

let allMovies = [];

// Render
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = '';
    if (moviesToDisplay.length === 0) {
        movieListDiv.innerHTML = '<p class="empty-msg">No movies found.</p>';
        return;
    }

    moviesToDisplay.forEach(movie => {
        const movieElement = document.createElement('div');
        movieElement.classList.add('movie-item');
        movieElement.innerHTML = `
            <div class="movie-info">
                <h4>${movie.title}</h4>
                <p>${movie.genre} • ${movie.year}</p>
            </div>
            <div class="movie-actions">
                <button class="edit-btn" onclick="editMoviePrompt('${movie.id}', '${movie.title}', '${movie.genre}', ${movie.year})">✏️ Edit</button>
                <button class="delete-btn" onclick="deleteMovie('${movie.id}')">🗑️ Delete</button>
            </div>
        `;
        movieListDiv.appendChild(movieElement);
    });
}

//Fetch
function fetchMovies() {
    fetch(API_URL)
        .then(response => response.json())
        .then(movies => {
            allMovies = movies;
            renderMovies(allMovies);
        })
        .catch(error => console.error('Error fetching movies:', error));
}
fetchMovies();

//Search
searchInput.addEventListener('input', function () {
    const term = searchInput.value.toLowerCase();
    const filtered = allMovies.filter(m =>
        m.title.toLowerCase().includes(term) || m.genre.toLowerCase().includes(term)
    );
    renderMovies(filtered);
});

//Add
form.addEventListener('submit', function (event) {
    event.preventDefault();
    const newMovie = {
        title: document.getElementById('title').value,
        genre: document.getElementById('genre').value,
        year: parseInt(document.getElementById('year').value)
    };

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovie)
    })
        .then(res => {
            if (!res.ok) throw new Error('Failed to add movie');
            return res.json();
        })
        .then(() => {
            form.reset();
            fetchMovies();
        })
        .catch(err => console.error('Error adding movie:', err));
});

//Edit
function editMoviePrompt(id, currentTitle, currentGenre, currentYear) {
    const newTitle = prompt('Enter new title:', currentTitle);
    const newGenre = prompt('Enter new genre:', currentGenre);
    const newYear = prompt('Enter new year:', currentYear);

    if (newTitle && newGenre && newYear) {
        const updatedMovie = {
            title: newTitle,
            genre: newGenre,
            year: parseInt(newYear)
        };

        fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedMovie)
        })
            .then(res => {
                if (!res.ok) throw new Error('Failed to update movie');
                return res.json();
            })
            .then(() => fetchMovies())
            .catch(err => console.error('Error updating movie:', err));
    }
}

//Delete
function deleteMovie(id) {
    if (!confirm('Are you sure you want to delete this movie?')) return;

    fetch(`${API_URL}/${id}`, { method: 'DELETE' })
        .then(res => {
            if (!res.ok) throw new Error('Failed to delete movie');
            fetchMovies();
        })
        .catch(err => console.error('Error deleting movie:', err));
}